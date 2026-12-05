#!/usr/bin/env python3
"""Exchange the OAuth code from callback.html for tokens and store them (encrypted).

    python3 scripts/tiktok_connect.py --state-dir state --code <code> --redirect-uri <uri>
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tiktok  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--state-dir", default="state")
    ap.add_argument("--code", required=True)
    ap.add_argument("--redirect-uri", required=True)
    a = ap.parse_args()
    sd = Path(a.state_dir)
    tiktok.use_state_settings(sd)
    acc_path = sd / "tiktok-account.json"
    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    try:
        tok = tiktok.exchange_code(a.code, a.redirect_uri)
        tiktok.save_token(sd, tok)
        acc = {"connectedAt": now, "openId": tok.get("open_id"), "scope": tok.get("scope")}
        try:
            acc.update(tiktok.creator_info(tok["access_token"]))
        except tiktok.TikTokError as e:  # e.g. only video.upload scope granted
            acc["note"] = f"creator_info nicht verfügbar: {e}"
        acc_path.write_text(json.dumps(acc, ensure_ascii=False, indent=2) + "\n")
        print("Verbunden als", acc.get("nickname") or acc.get("openId"))
        return 0
    except Exception as e:  # noqa: BLE001
        acc_path.write_text(json.dumps({"error": str(e), "failedAt": now}, ensure_ascii=False, indent=2) + "\n")
        print("FEHLER:", e)
        return 1


if __name__ == "__main__":
    sys.exit(main())
