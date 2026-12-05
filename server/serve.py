#!/usr/bin/env python3
"""Local host for the website:  python3 server/serve.py  →  http://localhost:8080

- serves docs/ (with HTTP range requests, so videos also play in Safari)
- /api/state/<file>   read/write the app state in .local-state/  (when no GitHub token is set in the app)
- /api/publish        runs scripts/publish.py locally (TikTok keys from .env)
- /api/tiktok-connect runs scripts/tiktok_connect.py locally
Also reachable from your phone in the same Wi-Fi (address is printed on start).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import socket
import subprocess
import sys
import threading
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
STATE = ROOT / ".local-state"
FILES = {"state.json", "publish-log.json", "tiktok-account.json"}


def load_env():
    env = dict(os.environ)
    f = ROOT / ".env"
    if f.exists():
        for line in f.read_text().splitlines():
            m = re.match(r"\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$", line)
            if m and not line.lstrip().startswith("#"):
                env[m.group(1)] = m.group(2).strip().strip('"').strip("'")
    return env


def run_bg(args: list[str]):
    def go():
        r = subprocess.run([sys.executable, *args], cwd=ROOT, env=load_env(), capture_output=True, text=True)
        print(r.stdout, r.stderr, sep="\n")
    threading.Thread(target=go, daemon=True).start()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DOCS), **kw)

    def log_message(self, fmt, *args):
        if "/api/" in self.path or os.environ.get("VERBOSE"):
            super().log_message(fmt, *args)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n) or b"{}")

    # ------------------------------------------------------------ API
    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/ping":
            return self._json({"ok": True, "mode": "local"})
        m = re.fullmatch(r"/api/state/([\w.-]+)", path)
        if m:
            name = m.group(1)
            if name not in FILES:
                return self._json({"error": "unknown file"}, 404)
            f = STATE / name
            if not f.exists():
                return self._json({"state.json": {"version": 1, "items": {}, "settings": {}, "requests": []},
                                   "publish-log.json": {"items": {}}}.get(name))
            return self._json(json.loads(f.read_text()))
        return self._range_get()

    def do_PUT(self):
        m = re.fullmatch(r"/api/state/([\w.-]+)", self.path.split("?")[0])
        if not m or m.group(1) != "state.json":
            return self._json({"error": "read only"}, 403)
        STATE.mkdir(exist_ok=True)
        (STATE / "state.json").write_text(json.dumps(self._body(), ensure_ascii=False, indent=2) + "\n")
        return self._json({"ok": True})

    def do_POST(self):
        path = self.path.split("?")[0]
        STATE.mkdir(exist_ok=True)
        if path == "/api/publish":
            run_bg(["scripts/publish.py", "--state-dir", str(STATE), "--docs", str(DOCS)])
            return self._json({"ok": True, "started": True})
        if path == "/api/tiktok-connect":
            b = self._body()
            run_bg(["scripts/tiktok_connect.py", "--state-dir", str(STATE), "--code", b["code"], "--redirect-uri", b["redirect_uri"]])
            return self._json({"ok": True, "started": True})
        return self._json({"error": "not found"}, 404)

    # ------------------------------------------------------------ static files with Range support
    def _range_get(self):
        rng = self.headers.get("Range")
        f = Path(self.translate_path(self.path))
        if not rng or not f.is_file():
            return super().do_GET()
        m = re.match(r"bytes=(\d*)-(\d*)", rng)
        size = f.stat().st_size
        start = int(m.group(1)) if m and m.group(1) else 0
        end = int(m.group(2)) if m and m.group(2) else size - 1
        if m and not m.group(1) and m.group(2):  # suffix range: last N bytes
            start, end = max(0, size - int(m.group(2))), size - 1
        end = min(end, size - 1)
        if start > end:
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return
        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-Type", self.guess_type(str(f)))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        with f.open("rb") as fh:
            fh.seek(start)
            remaining = end - start + 1
            while remaining > 0:
                chunk = fh.read(min(65536, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    break
                remaining -= len(chunk)


def lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8080)
    ap.add_argument("--host", default="0.0.0.0", help="0.0.0.0 = auch im WLAN erreichbar, 127.0.0.1 = nur dieser PC")
    a = ap.parse_args()
    Handler.extensions_map.update({".mp4": "video/mp4", ".webmanifest": "application/manifest+json", ".js": "text/javascript"})
    srv = ThreadingHTTPServer((a.host, a.port), Handler)
    print(f"Fact Drop läuft:  http://localhost:{a.port}")
    ip = lan_ip()
    if ip and a.host == "0.0.0.0":
        print(f"Am Handy (gleiches WLAN): http://{ip}:{a.port}")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
