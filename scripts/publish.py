#!/usr/bin/env python3
"""Post every video that was swiped right (status "queued") to TikTok.

Autopilot ("Post = Zeit" on the website): at every posting time the oldest video the owner has
not decided on yet is posted automatically – no swipe needed. Swiping left before that keeps it back.
Own time per video (Plan tab → state.postAt {id: ISO time}): that video goes out exactly then, in both modes.

    python3 scripts/publish.py --state-dir state --docs docs [--only <video-id>] [--dry-run]

state-dir holds the app-state branch files: state.json (decisions from the website),
publish-log.json (written here), tiktok-account.json, tiktok-token.enc.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import time
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tiktok  # noqa: E402

FINAL = {"published", "inbox"}
RUNNING = {"uploading", "processing"}
AUTO_WINDOW_MIN = 90  # a posting time counts as due for this long (GitHub's 15-min cron is often late)
BUDGET_S = 12 * 60  # the whole run must finish well inside the workflow's step timeout – otherwise nothing gets saved
MAX_ATTEMPTS = 2  # an upload TikTok never finishes is sent again once by itself; after that the owner decides (Erneut posten)
STUCK_FAIL_H = 6  # an upload still "processing" after this long counts as failed
# Drafts (inbox): from 15.12. TikTok's status check kept saying PROCESSING_UPLOAD – TikTok held the drafts back while unfinished
# drafts piled up in the owner's inbox and delivered all of them later at once (the wombat video arrived ~12× because every
# re-upload was held too). Once the owner had cleared the inbox (18.12.), new uploads arrived within seconds (SEND_TO_USER_INBOX).
# So an accepted draft upload counts as delivered ("inbox", unconfirmed) after this long – never re-upload a draft by itself.
INBOX_UNCONFIRMED_S = 4 * 60
UNCONFIRMED_CHECK_H = 48  # keep asking TikTok about unconfirmed drafts this long (a later FAILED is still reported)
CUSTOM_WINDOW_H = 12  # an own time per video (Plan tab) is still posted this long after it passed


def now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def load(p: Path, default):
    return json.loads(p.read_text()) if p.exists() else default


def due_items(state: dict, log: dict, only: str | None, connected: str = "") -> list[str]:
    """connected = when TikTok was (re)connected on the website: uploads that hung before that get a fresh try right away."""
    out = []
    now = dt.datetime.now(dt.timezone.utc)
    for vid, it in (state.get("items") or {}).items():
        if only and vid != only:
            continue
        if it.get("status") != "queued" or not it.get("post"):
            continue
        at = it["post"].get("scheduleAt")
        if at and dt.datetime.fromisoformat(at.replace("Z", "+00:00")) > now:
            continue
        lg = log["items"].get(vid)
        if lg:
            retried = it.get("retryAt") and it["retryAt"] > lg.get("at", "")
            if arrived(it, lg):
                continue  # owner tapped "Ist angekommen" on the website
            hung_draft = lg["status"] == "processing" and lg.get("mode") == "inbox" and lg.get("publishId")
            if connected > lg.get("at", "") and not hung_draft and (lg["status"] in RUNNING or "PROCESSING_UPLOAD" in (lg.get("error") or "")):
                retried = True  # reconnected after it hung: try once more with the new connection
            if lg["status"] in FINAL and not retried:
                continue
            if hung_draft and not retried:
                continue  # the draft usually arrives although TikTok says "processing" – the status check below settles it
            if lg["status"] in RUNNING and not retried:
                # stuck for > 30 min? try again, otherwise leave it alone
                started = dt.datetime.fromisoformat(lg["at"].replace("Z", "+00:00"))
                if (now - started).total_seconds() < 1800:
                    continue
            if lg["status"] == "failed" and not retried:
                continue
        out.append(vid)
    return out


def arrived(it: dict, lg: dict) -> bool:
    """Owner confirmed on the website that the draft is in the TikTok app (newer than the upload and than any "Erneut posten")."""
    a = (it or {}).get("arrivedAt") or ""
    return bool(a) and a > (lg or {}).get("at", "") and a >= (it.get("retryAt") or "")


def parse_ts(x: str) -> dt.datetime:
    return dt.datetime.fromisoformat(x.replace("Z", "+00:00"))


def due_slots(settings: dict, now: dt.datetime) -> list[tuple[str, dt.datetime]]:
    """Posting times (settings.posting.times, local tz) that passed within the last AUTO_WINDOW_MIN minutes."""
    posting = settings.get("posting") or {}
    if posting.get("mode") != "time":
        return []
    tz = ZoneInfo((settings.get("production") or {}).get("tz") or "Europe/Berlin")
    times = sorted({t for t in posting.get("times") or [] if re.fullmatch(r"\d\d:\d\d", str(t))})
    today = now.astimezone(tz).date()
    out = []
    for d in (today - dt.timedelta(days=1), today):
        for t in times:
            h, m = map(int, t.split(":"))
            at = dt.datetime(d.year, d.month, d.day, h, m, tzinfo=tz)
            if dt.timedelta(0) <= now - at <= dt.timedelta(minutes=AUTO_WINDOW_MIN):
                out.append((f"{d.isoformat()} {t}", at))
    return out


def auto_posts(state: dict, log: dict, videos: dict, docs: Path, now: dt.datetime, plan: list | None = None) -> list[tuple[str, dict]]:
    """Autopilot: fill each due, still free posting time with the oldest undecided video."""
    settings = state.get("settings") or {}
    slots = due_slots(settings, now)
    if not slots:
        return []
    items = state.get("items") or {}
    custom = own_times(state, now, plan)
    # times already covered by a video the owner scheduled himself (swipe right in "Post = Zeit" or own time in the plan)
    taken = [parse_ts(it["post"]["scheduleAt"]) for it in items.values()
             if it.get("status") == "queued" and (it.get("post") or {}).get("scheduleAt")] + list(custom.values())
    cands = [v for v in sorted(videos.values(), key=lambda v: (v.get("date") or "", str(v.get("slot") or ""), v["id"]))
             if not v.get("archived") and v["id"] not in items and v["id"] not in log["items"] and v["id"] not in custom]
    out = []
    for key, at in slots:
        if key in log.get("slots", {}) or any(abs((x - at).total_seconds()) < 600 for x in taken):
            continue
        pick = None
        while cands and not pick:
            pick = auto_post(cands.pop(0), settings, docs)
        if not pick:
            break
        vid, post = pick
        post["slot"] = key
        out.append((vid, post))
    return out


def own_times(state: dict, now: dt.datetime, plan: list | None = None) -> dict[str, dt.datetime]:
    """Own posting time per video that is still upcoming or at most CUSTOM_WINDOW_H old: set in the Plan tab
    (state.postAt) or on a topic wish (requests[].postAt -> the plan entry Claude built from it, via requestAt)."""
    times = {}
    by_req = {x.get("requestAt"): x["id"] for x in plan or [] if x.get("requestAt")}
    for r in state.get("requests") or []:
        if r.get("postAt") and r.get("at") in by_req:
            times[by_req[r["at"]]] = r["postAt"]
    times.update(state.get("postAt") or {})  # a time set on the plan entry itself wins
    out = {}
    for vid, at in times.items():
        try:
            t = parse_ts(at)
        except (TypeError, ValueError, AttributeError):
            continue
        if now - t <= dt.timedelta(hours=CUSTOM_WINDOW_H):
            out[vid] = t
    return out


def custom_posts(state: dict, log: dict, videos: dict, docs: Path, now: dt.datetime, plan: list | None = None) -> list[tuple[str, dict]]:
    """Videos whose own time (Plan tab) has come – posted like the Autopilot, in both posting modes."""
    items = state.get("items") or {}
    out = []
    for vid, at in sorted(own_times(state, now, plan).items(), key=lambda x: x[1]):
        v = videos.get(vid)
        if at > now or not v or v.get("archived") or vid in items or vid in log["items"]:
            continue
        pick = auto_post(v, state.get("settings") or {}, docs)
        if pick:
            pick[1]["ownTime"] = at.isoformat()
            out.append(pick)
    return out


def auto_post(v: dict, settings: dict, docs: Path) -> tuple[str, dict] | None:
    """Post settings for a video nobody swiped: caption + hashtags of the first active language, privacy/upload from settings."""
    langs = settings.get("languages") or ["en"]
    posting = settings.get("posting") or {}
    lang = next((l for l in langs if l in v.get("langs", {})), next(iter(v.get("langs") or {}), None))
    if not lang or not (docs / v["langs"][lang]["video"]).exists():
        return None
    L = v["langs"][lang]
    desc = L.get("caption") or L.get("title") or ""
    tags = list(L.get("hashtags") or [])
    return v["id"], {
        "lang": lang, "description": desc, "hashtags": tags,
        "text": desc + ("\n\n" + " ".join(tags) if tags else ""),
        "privacy": posting.get("privacy") or "SELF_ONLY", "mode": posting.get("upload") or "direct",
        "allowComments": True, "allowDuet": True, "allowStitch": True, "aigc": True,
        "coverMs": v.get("coverMs", 1000), "auto": True, "slot": None,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--state-dir", default="state")
    ap.add_argument("--docs", default="docs")
    ap.add_argument("--only")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    t0 = time.monotonic()

    sd, docs = Path(a.state_dir), Path(a.docs)
    tiktok.use_state_settings(sd)
    state = load(sd / "state.json", {"items": {}})
    log_path = sd / "publish-log.json"
    log = load(log_path, {"items": {}})
    log.setdefault("items", {})
    videos = {v["id"]: v for v in load(docs / "data" / "videos.json", {"videos": []})["videos"]}

    connected = (load(sd / "tiktok-account.json", {}) or {}).get("connectedAt") or ""
    changed = False
    for vid, lg in log["items"].items():  # "Ist angekommen" on the website -> draft is in the app
        if (lg.get("status") not in FINAL or lg.get("unconfirmed")) and arrived((state.get("items") or {}).get(vid), lg) and not a.dry_run:
            log["items"][vid] = {**lg, "status": "inbox", "unconfirmed": False, "error": None, "confirmedBy": "owner", "at": now_iso()}
            changed = True
            print(f"✓ {vid}: laut Webseite in der TikTok-App angekommen")
    if changed:
        log["updatedAt"] = now_iso()
        log_path.write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n")
    todo = [(vid, state["items"][vid]["post"]) for vid in due_items(state, log, a.only, connected)]
    if not a.only:
        now = dt.datetime.now(dt.timezone.utc)
        plan = load(docs / "data" / "plan.json", {"items": []}).get("items") or []
        todo += custom_posts(state, log, videos, docs, now, plan) + auto_posts(state, log, videos, docs, now, plan)
    # fresh uploads first, re-tries of uploads TikTok left hanging last (they are the least likely to work)
    todo.sort(key=lambda x: (log["items"].get(x[0]) or {}).get("status") in RUNNING)
    ids = [vid for vid, _ in todo]
    now0 = dt.datetime.now(dt.timezone.utc)
    pending = [vid for vid, lg in log["items"].items() if lg.get("publishId") and vid not in ids and (
        lg.get("status") == "processing" or (lg.get("status") == "inbox" and lg.get("unconfirmed")
                                             and now0 - parse_ts(lg["at"]) < dt.timedelta(hours=UNCONFIRMED_CHECK_H)))]
    names = [vid + (f" (eigene Zeit {p['ownTime']})" if p.get("ownTime") else f" (automatisch {p['slot']})" if p.get("auto") else "")
             for vid, p in todo]
    print(f"{len(todo)} Video(s) zu posten: {names}" + (f" · {len(pending)} in Verarbeitung" if pending else ""))
    if not todo and not pending:
        return 0

    def write(vid, **kw):
        if a.dry_run:
            return
        log["items"][vid] = {**log["items"].get(vid, {}), **kw, "at": now_iso()}
        log["updatedAt"] = now_iso()
        log_path.write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n")

    try:
        token = tiktok.fresh_token(sd)
        info = tiktok.creator_info(token)
        acc_path = sd / "tiktok-account.json"
        acc = load(acc_path, {}) or {}
        acc.update(info)
        acc_path.write_text(json.dumps(acc, ensure_ascii=False, indent=2) + "\n")
    except Exception as e:  # noqa: BLE001
        if a.dry_run:
            print("Dry-run ohne TikTok-Verbindung:", e)
            info, token = {"privacyOptions": [], "username": "dry_run"}, ""
        else:
            for vid, _ in todo:
                write(vid, status="failed", error=str(e))
            print("FEHLER:", e)
            return 1
    if a.dry_run:
        pending = []

    def unconfirmed(vid, st):
        write(vid, status="inbox", unconfirmed=True, tiktokStatus=st, error=None)
        print(f"  ✓ {vid}: Entwurf hochgeladen – TikTok meldet noch {st}, gilt als angekommen (nicht bestätigt)")

    # finish posts that TikTok was still processing during an earlier run (+ drafts it never confirmed)
    for vid in pending:
        lg = log["items"][vid]
        try:
            s = tiktok.status(token, lg["publishId"])
            st = s.get("status")
            print(f"Status {vid}: {st} (fail_reason={s.get('fail_reason')}, uploaded_bytes={s.get('uploaded_bytes')}, downloaded_bytes={s.get('downloaded_bytes')})")
            if st == "PUBLISH_COMPLETE":
                ids = s.get("publicaly_available_post_id") or []
                write(vid, status="published", postId=str(ids[0]) if ids else None, unconfirmed=False,
                      url=f"https://www.tiktok.com/@{info.get('username')}/video/{ids[0]}" if ids and info.get("username") else None)
            elif st == "SEND_TO_USER_INBOX":
                if lg["status"] != "inbox" or lg.get("unconfirmed"):
                    write(vid, status="inbox", unconfirmed=False)
            elif st == "FAILED":
                write(vid, status="failed", error=f"TikTok meldet Fehler: {s.get('fail_reason')}", unconfirmed=False)
            elif lg["status"] == "inbox":
                pass  # still unconfirmed – leave it as it is
            elif lg.get("mode") == "inbox" and dt.datetime.now(dt.timezone.utc) - parse_ts(lg["at"]) > dt.timedelta(seconds=INBOX_UNCONFIRMED_S):
                unconfirmed(vid, st)
            elif dt.datetime.now(dt.timezone.utc) - parse_ts(lg["at"]) > dt.timedelta(hours=STUCK_FAIL_H):
                write(vid, status="failed", error=f"TikTok hat den Upload nach {STUCK_FAIL_H} Std. noch nicht verarbeitet "
                      f"({s.get('status')}). Bitte in der TikTok-App nachsehen – sonst auf der Webseite „Erneut posten“.")
                print(f"  ✗ {vid}: seit über {STUCK_FAIL_H} Std. nicht verarbeitet – als fehlgeschlagen markiert")
        except Exception as e:  # noqa: BLE001
            print("Statusabfrage fehlgeschlagen:", vid, e)

    failures, waiting = 0, []  # waiting: uploads of this run whose TikTok status is checked together at the end
    for vid, post in todo:
        if time.monotonic() - t0 > BUDGET_S - 120:
            print(f"  ⏸ {vid}: keine Zeit mehr in diesem Lauf – kommt beim nächsten Lauf dran")
            continue
        # a re-try of an upload that hung: ask TikTok about the old one first – it may have arrived after all
        old = log["items"].get(vid) or {}
        it = (state.get("items") or {}).get(vid) or {}
        by_owner = bool(it.get("retryAt") and it["retryAt"] > old.get("at", ""))
        attempt = 1
        if not a.dry_run and old.get("status") in RUNNING and old.get("publishId"):
            try:
                s = tiktok.status(token, old["publishId"])
                if s.get("status") in ("SEND_TO_USER_INBOX", "PUBLISH_COMPLETE"):
                    ids = s.get("publicaly_available_post_id") or s.get("publicly_available_post_id") or []
                    done = dict(status="inbox") if s["status"] == "SEND_TO_USER_INBOX" else dict(
                        status="published", postId=str(ids[0]) if ids else None,
                        url=f"https://www.tiktok.com/@{info.get('username')}/video/{ids[0]}" if ids and info.get("username") else None)
                    write(vid, **done)
                    print(f"✓ {vid}: früherer Upload doch angekommen ({s['status']}) – kein neuer Upload")
                    continue
                print(f"Früherer Upload {vid}: {s.get('status')} (Versuch {old.get('attempts', 1)})")
            except Exception as e:  # noqa: BLE001
                print("Statusabfrage fehlgeschlagen:", vid, e)
            attempt = 1 if by_owner or connected > old.get("at", "") else old.get("attempts", 1) + 1
            if attempt > MAX_ATTEMPTS:
                failures += 1
                msg = (f"TikTok hat den Upload {old.get('attempts', 1)}× angenommen, aber nie fertig verarbeitet "
                       "(hängt bei PROCESSING_UPLOAD). Bitte in der TikTok-App unter Posteingang/Entwürfe nachsehen "
                       "und alte Entwürfe löschen – dann auf der Webseite „Erneut posten“.")
                write(vid, status="failed", error=msg)
                print("  ✗", vid, msg)
                continue
        v = videos.get(vid)
        extra = {}
        if post.get("auto"):
            # take the posting time right away: a failing video must not pull the next one into the same slot
            if post.get("slot"):
                log.setdefault("slots", {})[post["slot"]] = vid
            extra = dict(auto=True, slot=post.get("slot"), ownTime=post.get("ownTime"),
                         post={k: post[k] for k in ("lang", "text", "privacy", "mode", "coverMs")})
        try:
            if not v:
                raise tiktok.TikTokError("Video nicht im Katalog (docs/data/videos.json)")
            lang = post.get("lang") or next(iter(v["langs"]))
            L = v["langs"][lang]
            file = docs / L["video"]
            if not file.exists():
                raise tiktok.TikTokError(f"Datei fehlt: {file}")
            if info.get("maxDurationSec") and L.get("duration", 0) > info["maxDurationSec"]:
                raise tiktok.TikTokError(f"Video zu lang ({L['duration']:.0f}s > {info['maxDurationSec']}s)")
            inbox = post.get("mode") == "inbox"
            privacy = post.get("privacy") or "SELF_ONLY"
            if not inbox and info["privacyOptions"] and privacy not in info["privacyOptions"]:
                raise tiktok.TikTokError(f"Sichtbarkeit {privacy} gibt es für dein Konto gerade nicht (erlaubt: {', '.join(info['privacyOptions'])}) – "
                                         "wurde das Konto zwischen privat/öffentlich umgestellt? Unter „Bearbeiten“ neu wählen.")
            post_info = None if inbox else {
                "title": (post.get("text") or post.get("description") or "")[:2200],
                "privacy_level": privacy,
                "disable_comment": not post.get("allowComments", True) or info.get("commentDisabled", False),
                "disable_duet": not post.get("allowDuet", True) or info.get("duetDisabled", False),
                "disable_stitch": not post.get("allowStitch", True) or info.get("stitchDisabled", False),
                "video_cover_timestamp_ms": int(post.get("coverMs", v.get("coverMs", 1000))),
                "brand_content_toggle": bool(post.get("disclose") and post.get("branded")),
                "brand_organic_toggle": bool(post.get("disclose") and post.get("yourBrand")),
                "is_aigc": bool(post.get("aigc", True)),
            }
            print(f"→ {vid} [{lang}] {'Entwurf' if inbox else privacy}: {file} ({file.stat().st_size / 1e6:.1f} MB), Versuch {attempt}")
            if a.dry_run:
                print(json.dumps(post_info, ensure_ascii=False, indent=2))
                continue
            write(vid, status="uploading", lang=lang, mode="inbox" if inbox else "direct", error=None, attempts=attempt,
                  unconfirmed=False, confirmedBy=None, tiktokStatus=None, **extra)
            t_up = time.monotonic()
            pid = tiktok.upload(token, file, post_info, inbox=inbox)
            write(vid, status="processing", publishId=pid)
            print(f"  hochgeladen in {time.monotonic() - t_up:.0f} s – publish_id {pid[:30]}…")
            waiting.append((vid, pid, time.monotonic(), inbox))
        except Exception as e:  # noqa: BLE001
            failures += 1
            msg = str(e)
            if "unaudited_client" in msg:
                msg += " – Deine TikTok-App ist noch nicht geprüft: Konto muss privat sein und Sichtbarkeit „Nur ich“ (siehe README)."
            if "spam_risk" in msg or "too_many" in msg:
                msg += " – TikTok lässt gerade keine weiteren Entwürfe zu (höchstens 5 offene in 24 Std.). Alte Entwürfe in der App posten oder löschen."
            write(vid, status="failed", error=msg, **extra)
            print("  ✗", msg)

    # wait for TikTok to finish the uploads of this run – all together, within the time budget
    last = {}
    while waiting and time.monotonic() - t0 < BUDGET_S:
        time.sleep(max(8, 2.5 * len(waiting)))  # TikTok allows ~30 status calls per minute
        for w in list(waiting):
            vid, pid, t_up, inbox = w
            try:
                s = tiktok.status(token, pid)
            except Exception as e:  # noqa: BLE001
                print("Statusabfrage fehlgeschlagen:", vid, e)
                continue
            st = last[vid] = s.get("status")
            if st == "PUBLISH_COMPLETE":
                ids = s.get("publicaly_available_post_id") or s.get("publicly_available_post_id") or []
                url = f"https://www.tiktok.com/@{info.get('username')}/video/{ids[0]}" if ids and info.get("username") else None
                write(vid, status="published", postId=str(ids[0]) if ids else None, url=url)
            elif st == "SEND_TO_USER_INBOX":
                write(vid, status="inbox")
            elif st == "FAILED":
                failures += 1
                write(vid, status="failed", error=f"TikTok meldet Fehler: {s.get('fail_reason')}")
            elif inbox and time.monotonic() - t_up > INBOX_UNCONFIRMED_S:
                unconfirmed(vid, st)
                waiting.remove(w)
                continue
            else:
                continue
            print(f"  ✓ {vid}: {st}" if st != "FAILED" else f"  ✗ {vid}: TikTok meldet Fehler {s.get('fail_reason')}")
            waiting.remove(w)
    for vid, _, _, inbox in waiting:
        if inbox:
            unconfirmed(vid, last.get(vid))
        else:
            print(f"  … {vid}: TikTok verarbeitet noch ({last.get(vid)}) – Status wird beim nächsten Lauf geprüft")
    print(f"Fertig nach {time.monotonic() - t0:.0f} s")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
