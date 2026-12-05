#!/usr/bin/env python3
"""Post every video that was swiped right (status "queued") to TikTok.

    python3 scripts/publish.py --state-dir state --docs docs [--only <video-id>] [--dry-run]

state-dir holds the app-state branch files: state.json (decisions from the website),
publish-log.json (written here), tiktok-account.json, tiktok-token.enc.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tiktok  # noqa: E402

FINAL = {"published", "inbox"}
RUNNING = {"uploading", "processing"}


def now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def load(p: Path, default):
    return json.loads(p.read_text()) if p.exists() else default


def due_items(state: dict, log: dict, only: str | None) -> list[str]:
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
            if lg["status"] in FINAL and not retried:
                continue
            if lg["status"] in RUNNING and not retried:
                # stuck for > 30 min? try again, otherwise leave it alone
                started = dt.datetime.fromisoformat(lg["at"].replace("Z", "+00:00"))
                if (now - started).total_seconds() < 1800:
                    continue
            if lg["status"] == "failed" and not retried:
                continue
        out.append(vid)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--state-dir", default="state")
    ap.add_argument("--docs", default="docs")
    ap.add_argument("--only")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    sd, docs = Path(a.state_dir), Path(a.docs)
    tiktok.use_state_settings(sd)
    state = load(sd / "state.json", {"items": {}})
    log_path = sd / "publish-log.json"
    log = load(log_path, {"items": {}})
    log.setdefault("items", {})
    videos = {v["id"]: v for v in load(docs / "data" / "videos.json", {"videos": []})["videos"]}

    todo = due_items(state, log, a.only)
    pending = [vid for vid, lg in log["items"].items() if lg.get("status") == "processing" and lg.get("publishId") and vid not in todo]
    print(f"{len(todo)} Video(s) zu posten: {todo}" + (f" · {len(pending)} in Verarbeitung" if pending else ""))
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
            for vid in todo:
                write(vid, status="failed", error=str(e))
            print("FEHLER:", e)
            return 1
    if a.dry_run:
        pending = []

    # finish posts that TikTok was still processing during an earlier run
    for vid in pending:
        try:
            s = tiktok.status(token, log["items"][vid]["publishId"])
            if s.get("status") == "PUBLISH_COMPLETE":
                ids = s.get("publicaly_available_post_id") or []
                write(vid, status="published", postId=str(ids[0]) if ids else None,
                      url=f"https://www.tiktok.com/@{info.get('username')}/video/{ids[0]}" if ids and info.get("username") else None)
            elif s.get("status") == "SEND_TO_USER_INBOX":
                write(vid, status="inbox")
            elif s.get("status") == "FAILED":
                write(vid, status="failed", error=f"TikTok meldet Fehler: {s.get('fail_reason')}")
        except Exception as e:  # noqa: BLE001
            print("Statusabfrage fehlgeschlagen:", vid, e)

    failures = 0
    for vid in todo:
        it = state["items"][vid]
        post = it["post"]
        v = videos.get(vid)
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
                raise tiktok.TikTokError(f"Sichtbarkeit {privacy} ist für dieses Konto nicht erlaubt ({', '.join(info['privacyOptions'])})")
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
            print(f"→ {vid} [{lang}] {'Entwurf' if inbox else privacy}: {file} ({file.stat().st_size / 1e6:.1f} MB)")
            if a.dry_run:
                print(json.dumps(post_info, ensure_ascii=False, indent=2))
                continue
            write(vid, status="uploading", lang=lang, mode="inbox" if inbox else "direct", error=None)
            pid = tiktok.upload(token, file, post_info, inbox=inbox)
            write(vid, status="processing", publishId=pid)
            final = None
            for _ in range(36):  # up to ~3 minutes
                time.sleep(5)
                s = tiktok.status(token, pid)
                st = s.get("status")
                if st == "PUBLISH_COMPLETE":
                    ids = s.get("publicaly_available_post_id") or s.get("publicly_available_post_id") or []
                    url = f"https://www.tiktok.com/@{info.get('username')}/video/{ids[0]}" if ids and info.get("username") else None
                    final = dict(status="published", postId=str(ids[0]) if ids else None, url=url)
                    break
                if st == "SEND_TO_USER_INBOX":
                    final = dict(status="inbox")
                    break
                if st == "FAILED":
                    raise tiktok.TikTokError(f"TikTok meldet Fehler: {s.get('fail_reason')}")
            if final:
                write(vid, **final)
                print(f"  ✓ {final['status']}")
            else:
                print("  … TikTok verarbeitet noch – Status wird beim nächsten Lauf geprüft")
        except Exception as e:  # noqa: BLE001
            failures += 1
            msg = str(e)
            if "unaudited_client" in msg:
                msg += " – Deine TikTok-App ist noch nicht geprüft: Konto muss privat sein und Sichtbarkeit „Nur ich“ (siehe README)."
            write(vid, status="failed", error=msg)
            print("  ✗", msg)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
