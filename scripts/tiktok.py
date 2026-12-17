"""Minimal TikTok API client: OAuth tokens, creator info, Content Posting API (direct post + inbox draft).

Docs: https://developers.tiktok.com/doc/content-posting-api-get-started
"""
from __future__ import annotations

import base64
import datetime as dt
import hashlib
import json
import os
import time
from pathlib import Path

import requests

API = "https://open.tiktokapis.com"
TIMEOUT = 60


class TikTokError(RuntimeError):
    pass


def _now() -> float:
    return time.time()


# ------------------------------------------------------------------ token storage
# On GitHub the token lives encrypted on the app-state branch (key = secret TIKTOK_TOKEN_KEY).
# Locally (server/serve.py) it may be stored unencrypted in .local-state/ if no key is set.

def use_state_settings(state_dir: Path) -> None:
    """The client key may be entered on the website (state.json -> settings.tiktok.clientKey)
    or in docs/config.json – then only the secret TIKTOK_CLIENT_SECRET is needed on GitHub."""
    if os.environ.get("TIKTOK_CLIENT_KEY"):
        return
    candidates = []
    try:
        candidates.append(((json.loads((state_dir / "state.json").read_text()).get("settings") or {}).get("tiktok") or {}).get("clientKey"))
    except (OSError, ValueError):
        pass
    try:
        cfg = Path(__file__).resolve().parent.parent / "docs" / "config.json"
        candidates.append((json.loads(cfg.read_text()).get("tiktok") or {}).get("clientKey"))
    except (OSError, ValueError):
        pass
    for ck in candidates:
        if ck and ck.strip():
            os.environ["TIKTOK_CLIENT_KEY"] = ck.strip()
            return


def _fernet():
    # own secret TIKTOK_TOKEN_KEY if set, otherwise derived from the client secret (one secret less to manage)
    key = os.environ.get("TIKTOK_TOKEN_KEY", "") or (
        "token-key:" + os.environ["TIKTOK_CLIENT_SECRET"] if os.environ.get("TIKTOK_CLIENT_SECRET") else "")
    if not key:
        return None
    from cryptography.fernet import Fernet

    return Fernet(base64.urlsafe_b64encode(hashlib.sha256(key.encode()).digest()))


def save_token(state_dir: Path, tok: dict) -> None:
    f = _fernet()
    raw = json.dumps(tok).encode()
    if f:
        (state_dir / "tiktok-token.enc").write_bytes(f.encrypt(raw))
    elif os.environ.get("GITHUB_ACTIONS"):
        raise TikTokError("Secret TIKTOK_CLIENT_SECRET fehlt – siehe README, Schritt TikTok.")
    else:
        (state_dir / "tiktok-token.json").write_bytes(raw)


def load_token(state_dir: Path) -> dict | None:
    enc, plain = state_dir / "tiktok-token.enc", state_dir / "tiktok-token.json"
    f = _fernet()
    if enc.exists() and f:
        return json.loads(f.decrypt(enc.read_bytes()))
    if plain.exists():
        return json.loads(plain.read_text())
    return None


# ------------------------------------------------------------------ OAuth

def _client():
    ck, cs = os.environ.get("TIKTOK_CLIENT_KEY"), os.environ.get("TIKTOK_CLIENT_SECRET")
    if not ck or not cs:
        raise TikTokError("TikTok Client Key (Webseite → Einstellungen) oder Secret TIKTOK_CLIENT_SECRET (GitHub) fehlt.")
    return ck, cs


def _token_request(data: dict) -> dict:
    ck, cs = _client()
    r = requests.post(f"{API}/v2/oauth/token/", timeout=TIMEOUT, data={"client_key": ck, "client_secret": cs, **data},
                      headers={"Content-Type": "application/x-www-form-urlencoded", "Cache-Control": "no-cache"})
    j = r.json()
    if "access_token" not in j:
        raise TikTokError(f"Token-Fehler: {j.get('error')} – {j.get('error_description') or j}")
    j["obtained_at"] = _now()
    return j


def exchange_code(code: str, redirect_uri: str) -> dict:
    return _token_request({"code": code, "grant_type": "authorization_code", "redirect_uri": redirect_uri})


def fresh_token(state_dir: Path) -> str:
    """Return a valid access token, refreshing (and saving) it if it expires within 10 minutes."""
    tok = load_token(state_dir)
    if not tok:
        raise TikTokError("TikTok ist nicht verbunden – in der App unter Einstellungen → TikTok verbinden.")
    if tok["obtained_at"] + tok.get("expires_in", 0) - 600 > _now():
        return tok["access_token"]
    if tok["obtained_at"] + tok.get("refresh_expires_in", 0) < _now():
        raise TikTokError("TikTok-Verbindung abgelaufen – bitte in der App neu verbinden.")
    new = _token_request({"grant_type": "refresh_token", "refresh_token": tok["refresh_token"]})
    save_token(state_dir, new)
    return new["access_token"]


# ------------------------------------------------------------------ API calls

# German hints for the errors the owner is most likely to see (shown in the app's publish log)
HINTS = {
    "unaudited_client_can_only_post_to_private_accounts":
        "Solange die TikTok-App nicht geprüft ist, geht Posten nur mit privatem Konto "
        "(TikTok → Einstellungen → Privatsphäre → Privates Konto) und Sichtbarkeit „Nur ich“",
    "privacy_level_option_mismatch": "Diese Sichtbarkeit ist für das Konto gerade nicht erlaubt – „Nur ich“ wählen",
    "spam_risk_too_many_posts": "TikTok-Tageslimit für Posts erreicht – später erneut versuchen",
    "spam_risk_user_banned_from_posting": "TikTok hat das Posten für dieses Konto vorübergehend gesperrt",
    "reached_active_user_cap": "Tageslimit der TikTok-App erreicht – morgen erneut versuchen",
    "access_token_invalid": "TikTok-Verbindung abgelaufen – in der App neu verbinden",
    "scope_not_authorized": "Berechtigung fehlt – in der App neu mit TikTok verbinden",
}


def _post(path: str, token: str, body: dict | None = None) -> dict:
    r = requests.post(f"{API}{path}", timeout=TIMEOUT, json=body or {},
                      headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json; charset=UTF-8"})
    try:
        j = r.json()
    except ValueError:
        raise TikTokError(f"HTTP {r.status_code}: {r.text[:200]}")
    err = j.get("error", {})
    if err.get("code") not in (None, "ok"):
        hint = HINTS.get(err.get("code"))
        raise TikTokError(f"{hint + ' – ' if hint else ''}{err.get('code')}: {err.get('message')} (log_id {err.get('log_id')})")
    return j.get("data", {})


def _get(path: str, token: str, params: dict | None = None) -> dict:
    r = requests.get(f"{API}{path}", timeout=TIMEOUT, params=params or {}, headers={"Authorization": f"Bearer {token}"})
    try:
        j = r.json()
    except ValueError:
        raise TikTokError(f"HTTP {r.status_code}: {r.text[:200]}")
    err = j.get("error", {})
    if err.get("code") not in (None, "ok"):
        hint = HINTS.get(err.get("code"))
        raise TikTokError(f"{hint + ' – ' if hint else ''}{err.get('code')}: {err.get('message')} (log_id {err.get('log_id')})")
    return j.get("data", {})


def creator_info(token: str) -> dict:
    d = _post("/v2/post/publish/creator_info/query/", token)
    return {
        "nickname": d.get("creator_nickname"), "username": d.get("creator_username"), "avatarUrl": d.get("creator_avatar_url"),
        "privacyOptions": d.get("privacy_level_options", []), "commentDisabled": d.get("comment_disabled", False),
        "duetDisabled": d.get("duet_disabled", False), "stitchDisabled": d.get("stitch_disabled", False),
        "maxDurationSec": d.get("max_video_post_duration_sec"),
        "checkedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
    }


def _chunks(size: int) -> tuple[int, int]:
    """TikTok rules: chunks 5–64 MB; a file < 64 MB may go up as one chunk; the last chunk takes the remainder."""
    if size <= 64 * 1024 * 1024:
        return size, 1
    cs = 10 * 1024 * 1024
    return cs, size // cs


def upload(token: str, video: Path, post_info: dict | None, inbox: bool = False) -> str:
    """Start a FILE_UPLOAD post and push the bytes. Returns publish_id."""
    size = video.stat().st_size
    chunk_size, count = _chunks(size)
    body = {"source_info": {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": chunk_size, "total_chunk_count": count}}
    if inbox:
        d = _post("/v2/post/publish/inbox/video/init/", token, body)
    else:
        d = _post("/v2/post/publish/video/init/", token, {"post_info": post_info, **body})
    url, pid = d["upload_url"], d["publish_id"]
    data = video.read_bytes()
    for i in range(count):
        start = i * chunk_size
        end = size - 1 if i == count - 1 else start + chunk_size - 1
        part = data[start:end + 1]
        r = requests.put(url, data=part, timeout=300, headers={
            "Content-Type": "video/mp4", "Content-Length": str(len(part)), "Content-Range": f"bytes {start}-{end}/{size}"})
        if r.status_code not in (200, 201, 206):
            raise TikTokError(f"Upload-Fehler Teil {i + 1}/{count}: HTTP {r.status_code} {r.text[:200]}")
        # for diagnosis: 201 = TikTok has the whole file, 206 = it still waits for more bytes
        print(f"  Teil {i + 1}/{count}: HTTP {r.status_code}, Range-Antwort {r.headers.get('Range') or r.headers.get('Content-Range') or '–'}")
    return pid


def status(token: str, publish_id: str) -> dict:
    return _post("/v2/post/publish/status/fetch/", token, {"publish_id": publish_id})
