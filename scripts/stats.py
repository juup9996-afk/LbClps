#!/usr/bin/env python3
"""TikTok-Statistik holen: Aufrufe, Likes, Kommentare, Shares pro Video + Follower des Kontos → <state-dir>/stats.json.

Braucht die Berechtigungen `video.list` (Videos + Zahlen) und `user.info.stats` (Follower). Fehlen sie, steht in
stats.json nur ein Hinweis (`error`) – die Webseite zeigt dann, was zu tun ist. Läuft im Workflow „TikTok posten“
höchstens einmal pro Stunde (`--min-age`).

Jedes TikTok-Video wird einem eigenen Video (ID aus docs/data/videos.json) zugeordnet: direkt über die Post-ID im
publish-log, sonst über Beschreibungstext, Länge und Zeitpunkt (die Inbox-Entwürfe postet der Besitzer selbst –
den Text darf er dabei ändern). Einmal gefundene Zuordnungen bleiben gespeichert (`map`).

  python scripts/stats.py --state-dir state --docs docs
"""
from __future__ import annotations

import argparse
import datetime as dt
import difflib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tiktok  # noqa: E402

FIELDS = "id,create_time,title,video_description,duration,view_count,like_count,comment_count,share_count,share_url,cover_image_url"
KEEP_DAYS = 30


def load(p: Path, default):
    try:
        return json.loads(p.read_text())
    except (OSError, ValueError):
        return default


def now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def norm(s: str) -> str:
    s = re.sub(r"#\S+", " ", (s or "").lower())
    return " ".join(re.sub(r"[^a-z0-9äöüß ]+", " ", s).split())


def video_list(token: str) -> list[dict]:
    out, cursor = [], None
    for _ in range(10):  # bis 200 Videos
        body = {"max_count": 20, **({"cursor": cursor} if cursor else {})}
        d = tiktok._post(f"/v2/video/list/?fields={FIELDS}", token, body)
        out += d.get("videos") or []
        if not d.get("has_more"):
            break
        cursor = d.get("cursor")
    return out


def user_stats(token: str) -> dict:
    d = tiktok._get("/v2/user/info/", token, {"fields": "follower_count,following_count,likes_count,video_count"})
    u = d.get("user") or {}
    return {"followers": u.get("follower_count"), "likes": u.get("likes_count"), "videos": u.get("video_count")}


def match(tv: list[dict], videos: dict, log: dict, known: dict) -> dict:
    """TikTok-ID → eigene ID."""
    res = {k: v for k, v in known.items() if v in videos}
    by_post = {str(lg.get("postId")): vid for vid, lg in log.items() if lg.get("postId")}
    taken = set(res.values())
    cands = []
    for t in tv:
        tid = str(t["id"])
        if tid in res:
            continue
        if tid in by_post:
            res[tid] = by_post[tid]
            taken.add(by_post[tid])
            continue
        made = dt.datetime.fromtimestamp(t.get("create_time") or 0, dt.timezone.utc)
        desc = norm(t.get("video_description") or t.get("title") or "")
        for vid, v in videos.items():
            lg = log.get(vid) or {}
            if lg.get("status") not in ("inbox", "published", "processing") or not lg.get("at"):
                continue
            up = dt.datetime.fromisoformat(lg["at"])
            if made < up - dt.timedelta(minutes=30):          # vor dem Upload gepostet → kann es nicht sein
                continue
            L = (v.get("langs") or {}).get(lg.get("lang") or "en") or {}
            dur_ok = abs((t.get("duration") or 0) - (L.get("duration") or 0)) <= 1.5
            text = difflib.SequenceMatcher(None, desc, norm(L.get("caption") or L.get("title") or "")).ratio()
            days = (made - up).total_seconds() / 86400
            score = text * 2 + (1 if dur_ok else -1) - min(days, 10) * 0.05
            if score > 0.9:
                cands.append((score, tid, vid))
    for score, tid, vid in sorted(cands, reverse=True):
        if tid not in res and vid not in taken:
            res[tid] = vid
            taken.add(vid)
    return res


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--state-dir", default="state")
    ap.add_argument("--docs", default="docs")
    ap.add_argument("--min-age", type=int, default=55, help="Minuten seit dem letzten Abruf, vorher nichts tun")
    a = ap.parse_args()
    sd, docs = Path(a.state_dir), Path(a.docs)
    path = sd / "stats.json"
    old = load(path, {}) or {}
    if old.get("at") and not old.get("error"):
        age = dt.datetime.now(dt.timezone.utc) - dt.datetime.fromisoformat(old["at"])
        if age < dt.timedelta(minutes=a.min_age):
            print(f"Statistik ist {int(age.total_seconds() // 60)} Min. alt – nichts zu tun")
            return 0

    tiktok.use_state_settings(sd)
    acc = load(sd / "tiktok-account.json", {}) or {}
    scope = acc.get("scope") or ""
    out = {**old, "at": now_iso()}
    out.pop("error", None)
    if "video.list" not in scope:
        out["error"] = "scope"
        print("Keine Berechtigung video.list – Statistik übersprungen (TikTok neu verbinden, sobald freigegeben)")
        if old.get("error") == "scope":
            return 0  # schon vermerkt – nicht alle 15 Min. neu committen
        path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
        return 0
    try:
        token = tiktok.fresh_token(sd)
        tv = video_list(token)
        if "user.info.stats" in scope:
            out["account"] = user_stats(token)
    except Exception as e:  # noqa: BLE001
        out["error"] = str(e)[:300]
        print("FEHLER:", e)
        path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
        return 1

    videos = {v["id"]: v for v in load(docs / "data" / "videos.json", {"videos": []})["videos"]}
    log = (load(sd / "publish-log.json", {"items": {}}) or {}).get("items") or {}
    mp = match(tv, videos, log, old.get("map") or {})
    today = dt.date.today().isoformat()
    prev = {str(x["tiktokId"]): x for x in old.get("videos") or []}
    rows = []
    for t in tv:
        tid = str(t["id"])
        cur = {"views": t.get("view_count") or 0, "likes": t.get("like_count") or 0,
               "comments": t.get("comment_count") or 0, "shares": t.get("share_count") or 0}
        hist = [h for h in (prev.get(tid) or {}).get("history") or [] if h.get("d") != today]
        hist = (hist + [{"d": today, **cur}])[-KEEP_DAYS:]
        rows.append({"tiktokId": tid, "id": mp.get(tid),
                     "postedAt": dt.datetime.fromtimestamp(t.get("create_time") or 0, dt.timezone.utc).isoformat(timespec="seconds"),
                     "duration": t.get("duration"), "title": (t.get("title") or t.get("video_description") or "")[:150],
                     "url": t.get("share_url"), **cur, "history": hist})
    out.update(videos=rows, map=mp)
    path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
    tot = sum(r["views"] for r in rows)
    print(f"{len(rows)} TikTok-Videos, {sum(1 for r in rows if r['id'])} zugeordnet, {tot} Aufrufe gesamt"
          + (f", {out['account'].get('followers')} Follower" if out.get("account") else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
