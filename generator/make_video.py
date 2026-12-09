#!/usr/bin/env python3
"""Turn a script (content/<id>/script.json) into finished TikTok videos (languages from config / website).

    python3 generator/make_video.py content/2026-12-05-1/script.json [--lang de] [--fast]

Steps per language: TTS per sentence -> word timings -> timeline -> frames (Playwright) -> MP4 + cover.
Result: docs/media/<id>/<lang>.mp4, cover-{de,en}.jpg and an updated docs/data/videos.json.
"""
from __future__ import annotations

import argparse
import base64
import datetime as dt
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import music  # noqa: E402
import tts  # noqa: E402

MARK = re.compile(r"\{([^|{}]+)\|([^{}]+)\}")  # {display|spoken}
LANGS = ("de", "en")
LENGTHS = ("short", "long", "mix")
# settings.pauses: silence after each sentence / scene in seconds – the music swells up in every pause (ducking)
PAUSES = {"short": (0.22, 0.4), "medium": (0.45, 0.85), "long": (0.7, 1.3)}


def load_config(state_path: str | None) -> dict:
    """generator/config.json, overridden by what the owner chose on the website (state.json -> settings)."""
    cfg = json.loads((HERE / "config.json").read_text())
    if state_path and Path(state_path).exists():
        st = json.loads(Path(state_path).read_text()).get("settings") or {}
        for lang, v in (st.get("voices") or {}).items():
            if v and v.get("provider"):
                cfg["voices"][lang] = v
        if st.get("languages"):
            cfg["langs"] = [l for l in st["languages"] if l in LANGS] or cfg["langs"]
        if isinstance(st.get("brand"), dict):
            cfg["brand"] = {**cfg.get("brand", {}), **{k: v for k, v in st["brand"].items() if v is not None}}
        if st.get("music"):
            cfg["music"] = st["music"]
        if isinstance(st.get("musicLevel"), (int, float)):
            cfg["musicLevel"] = max(-30.0, min(-4.0, float(st["musicLevel"])))
        if isinstance(st.get("speed"), (int, float)):
            cfg["speed"] = max(0.75, min(1.25, float(st["speed"])))
        if st.get("pauses") in PAUSES:
            cfg["pauses"] = st["pauses"]
            sent, scene = PAUSES[st["pauses"]]
            cfg["gaps"] = {**cfg["gaps"], "sentence": sent, "scene": scene}
        if (st.get("production") or {}).get("length") in LENGTHS:
            cfg["length"] = st["production"]["length"]
    return cfg


def length_target(cfg: dict, script: dict) -> tuple[str, float, float]:
    """Wanted video length (settings.production.length): short ~30 s, long > 1 min (TikTok Creator Rewards
    only counts videos over 60 s, so keep a safety margin), mix = morning short, evening long."""
    mode = cfg.get("length", "short")
    long = mode == "long" or (mode == "mix" and script.get("slot") == 2)
    return ("lang", 62.0, 80.0) if long else ("kurz", 25.0, 35.0)


def check_length(vid: str, lang: str, duration: float, cfg: dict, script: dict) -> None:
    kind, lo, hi = length_target(cfg, script)
    ok = lo <= duration <= hi
    print(f"[{vid}] {lang}: Länge {duration:.1f} s – Ziel {kind} ({lo:.0f}–{hi:.0f} s){'' if ok else '  !! AUSSERHALB – Skript anpassen'}")


def voice_for(cfg: dict, lang: str) -> dict:
    """Voice of a language with the owner's speaking tempo (settings.speed, 1.0 = normal) applied."""
    v = dict(cfg["voices"][lang])
    k = float(cfg.get("speed", 1.0))
    if v.get("provider") == "kokoro":
        v["speed"] = round(v.get("speed", 0.9) * k, 3)
    elif v.get("provider") == "piper":
        v["length_scale"] = round(v.get("length_scale", 1.12) / k, 3)
    return v


def brand_text(cfg: dict) -> str:
    b = cfg.get("brand") or {}
    if isinstance(b, str):
        return b
    handle = (b.get("handle") or "").strip()
    if handle and not handle.startswith("@"):
        handle = "@" + handle
    return handle or (b.get("name") or "").strip()


def inline_images(script: dict, base: Path) -> None:
    """Photo scenes: embed the image file (path relative to the script folder) as a data URI for the player."""
    for sc in script.get("scenes", []):
        if sc.get("image"):
            f = base / sc["image"]
            mime = "image/png" if f.suffix.lower() == ".png" else "image/jpeg"
            sc["src"] = f"data:{mime};base64," + base64.b64encode(f.read_bytes()).decode()


def pick(v, lang):
    """Resolve {"de": .., "en": ..} objects recursively to one language."""
    if isinstance(v, dict):
        if v and set(v.keys()) <= set(LANGS):
            return v.get(lang, v.get("en", v.get("de")))
        return {k: pick(x, lang) for k, x in v.items()}
    if isinstance(v, list):
        return [pick(x, lang) for x in v]
    return v


def display(text: str) -> str:
    return MARK.sub(lambda m: m.group(1), text)


def spoken(text: str) -> str:
    return MARK.sub(lambda m: m.group(2), text).replace("*", "")


def sentences(text: str) -> list[str]:
    # protect markup from splitting
    parts, buf, depth = [], "", 0
    for i, ch in enumerate(text):
        buf += ch
        depth += ch == "{"
        depth -= ch == "}"
        if depth == 0 and ch in ".!?…" and (i + 1 == len(text) or text[i + 1] == " "):
            parts.append(buf.strip())
            buf = ""
    if buf.strip():
        parts.append(buf.strip())
    return parts


def voiced_bounds(x: np.ndarray) -> tuple[int, int]:
    if len(x) == 0:
        return 0, 0
    env = np.convolve(np.abs(x), np.ones(480) / 480, mode="same")
    thr = max(env.max() * 0.04, 1e-4)
    idx = np.where(env > thr)[0]
    if len(idx) == 0:
        return 0, len(x)
    return max(0, idx[0] - 960), min(len(x), idx[-1] + 2400)


def word_weights(sentence: str) -> list[tuple[str, float]]:
    """Split a sentence into display words, weighted by the length of what is actually spoken."""
    out = []
    tokens = re.findall(r"\{[^{}]+\}\S*|\S+", sentence)
    for tok in tokens:
        disp, spk = display(tok).replace("*", ""), spoken(tok)
        w = len(re.sub(r"[^\wäöüÄÖÜß]", "", spk)) + 1.5
        if re.search(r"[,;:–—]$", disp):
            w += 3
        if re.search(r"[.!?…]$", disp):
            w += 2
        out.append((disp, float(w)))
    return out


def chunk_words(words: list[dict], max_words=4, max_chars=24) -> list[list[dict]]:
    chunks, cur = [], []
    for w in words:
        if cur and (len(cur) >= max_words or len(" ".join(x["t"] for x in cur + [w])) > max_chars):
            chunks.append(cur)
            cur = []
        cur.append(w)
        if re.search(r"[,.!?;:…–]$", w["t"]):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def collect_icons(obj, acc: set):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in ("visual", "visuals"):
                for x in (v if isinstance(v, list) else [v]):
                    if isinstance(x, str) and not x.startswith("emoji:") and not re.search(r"[^\x00-\x7F]", x):
                        acc.add(x.removeprefix("icon:"))
                    elif isinstance(x, dict) and x.get("icon"):
                        acc.add(x["icon"])
            else:
                collect_icons(v, acc)
    elif isinstance(obj, list):
        for x in obj:
            collect_icons(x, acc)


def icon_svgs(names: set) -> dict:
    base = HERE / "node_modules" / "lucide-static" / "icons"
    out = {}
    for n in names | {"bell", "sparkles"}:
        f = base / f"{n}.svg"
        if f.exists():
            out[n] = re.sub(r"<!--.*?-->", "", f.read_text()).strip()
        else:
            print(f"  ! Icon '{n}' nicht gefunden (lucide.dev) – Ersatz: sparkles")
    return out


def build_language(script: dict, lang: str, cfg: dict, workdir: Path) -> dict:
    gaps = cfg["gaps"]
    voice = voice_for(cfg, lang)
    audio: list[np.ndarray] = []
    t = 0.0

    def add_silence(sec):
        nonlocal t
        audio.append(np.zeros(int(sec * tts.SR), dtype=np.float32))
        t += sec

    scenes_out, words_all = [], []
    add_silence(gaps["lead"])
    for i, sc in enumerate(script["scenes"]):
        sc_l = pick(sc, lang)
        start = max(0.0, t - (gaps["lead"] if i == 0 else 0.2))
        say = sc_l.get("say", "")
        sent_starts = []
        for j, sent in enumerate(sentences(say)):
            sent_starts.append(round(t - start, 3))
            x = tts.synth(spoken(sent), voice)
            a, b = voiced_bounds(x)
            x = x[a:b]
            dur = len(x) / tts.SR
            ww = word_weights(sent)
            total = sum(w for _, w in ww) or 1
            # voiced speech roughly spans [t+0.02, t+dur-0.05]
            cur, span = t + 0.02, max(0.1, dur - 0.07)
            for disp, w in ww:
                d = span * w / total
                words_all.append({"t": disp, "s": round(cur, 3), "e": round(cur + d, 3), "scene": i})
                cur += d
            audio.append(x)
            t += dur
            add_silence(gaps["sentence"])
        min_d = float(sc_l.get("minDuration", 2.0))
        if t - start < min_d:
            add_silence(min_d - (t - start))
        add_silence(gaps["scene"])
        params = {k: v for k, v in sc_l.items() if k not in ("type", "say")}
        params["sent"] = sent_starts
        scenes_out.append({"type": sc_l["type"], "p": params,
                           "start": round(start, 3)})
    add_silence(gaps["tail"])
    duration = round(t, 3)
    for k, s in enumerate(scenes_out):
        s["end"] = scenes_out[k + 1]["start"] if k + 1 < len(scenes_out) else duration

    # captions: chunks per scene, shown until the next chunk starts (max +0.7 s)
    captions = []
    for sc_i in range(len(scenes_out)):
        ws = [w for w in words_all if w["scene"] == sc_i]
        for ch in chunk_words(ws):
            captions.append({"s": ch[0]["s"], "e": ch[-1]["e"], "words": [{"t": w["t"], "s": w["s"], "e": w["e"]} for w in ch]})
    for k, c in enumerate(captions):
        nxt = captions[k + 1]["s"] if k + 1 < len(captions) else duration
        c["hold"] = round(min(nxt, c["e"] + 0.7), 3)

    raw = workdir / f"raw-{lang}.wav"
    tts.write_wav(raw, np.concatenate(audio))
    final = workdir / f"voice-{lang}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
                    "highpass=f=70,acompressor=threshold=-21dB:ratio=2.5:attack=5:release=150,"
                    "loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000", str(final)], check=True)
    style = cfg.get("music") or "none"
    if style != "none":
        bed = music.make(style, duration, workdir / f"music-{lang}.wav")
        final = music.mix(final, bed, workdir / f"mix-{lang}.wav", level_db=float(cfg.get("musicLevel", -13.0)))

    icons = set()
    collect_icons(script["scenes"], icons)
    timeline = {
        "lang": lang, "fps": cfg["fps"], "duration": duration,
        "header": {"kicker": cfg["header"][lang], "category": pick(script.get("category", ""), lang)},
        "brand": brand_text(cfg), "emojiStyle": cfg.get("emojiStyle", "tint"), "icons": icon_svgs(icons),
        "scenes": scenes_out, "captions": captions,
    }
    tl_path = workdir / f"timeline-{lang}.json"
    tl_path.write_text(json.dumps(timeline, ensure_ascii=False))
    return {"timeline": tl_path, "audio": final, "duration": duration}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--lang", choices=LANGS, action="append")
    ap.add_argument("--state", help="state.json from the app-state branch (voice choice)")
    ap.add_argument("--fps", type=int)
    ap.add_argument("--music", choices=("none",) + music.STYLES, help="override background music")
    ap.add_argument("--brand", help="override name/handle shown in the video")
    ap.add_argument("--keep", action="store_true", help="keep temp files (timeline/audio)")
    ap.add_argument("--snap", metavar="OUT.jpg", help="only build timeline and save a contact sheet (fast check, no video)")
    ap.add_argument("--test", action="store_true",
                    help="test render with the current settings: docs/media/test/ + docs/data/test.json, catalog untouched")
    args = ap.parse_args()

    script_path = Path(args.script).resolve()
    script = json.loads(script_path.read_text())
    inline_images(script, script_path.parent)
    cfg = load_config(args.state)
    if args.fps:
        cfg["fps"] = args.fps
    if args.music:
        cfg["music"] = args.music
    if args.brand is not None:
        cfg["brand"] = args.brand
    vid = script["id"]
    media = ROOT / "docs" / "media" / ("test" if args.test else vid)
    media.mkdir(parents=True, exist_ok=True)
    langs = args.lang or cfg.get("langs", list(LANGS))

    entry_langs = {}
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) if not args.keep else (ROOT / ".work" / vid)
        work.mkdir(parents=True, exist_ok=True)
        for lang in langs:
            print(f"[{vid}] {lang}: Sprachaufnahme …")
            b = build_language(script, lang, cfg, work)
            check_length(vid, lang, b["duration"], cfg, script)
            if args.snap:
                out_snap = args.snap.replace(".jpg", f"-{lang}.jpg")
                subprocess.run(["node", str(HERE / "snap.mjs"), str(b["timeline"]), out_snap], check=True)
                continue
            cover_at = float(script.get("coverAt", 1.6))
            print(f"[{vid}] {lang}: {b['duration']:.1f}s – rendere Frames …")
            out = media / f"{lang}.mp4"
            subprocess.run(["node", str(HERE / "capture.mjs"), str(b["timeline"]), str(b["audio"]), str(out),
                            str(cover_at), str(media / f"cover-{lang}.jpg")], check=True)
            post = pick(script.get("post", {}), lang) or {}
            mdir = "test" if args.test else vid
            entry_langs[lang] = {
                "video": f"media/{mdir}/{lang}.mp4", "cover": f"media/{mdir}/cover-{lang}.jpg",
                "duration": b["duration"], "sizeBytes": out.stat().st_size,
                "title": post.get("title", ""), "caption": post.get("caption", ""), "hashtags": post.get("hashtags", []),
                **({"sound": post["sound"]} if post.get("sound") else {}),
            }

    if args.snap:
        return
    if args.test:
        test = {
            "createdAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "source": vid,
            "topic": script.get("topic"),
            "settings": {"voices": {l: cfg["voices"][l] for l in entry_langs}, "speed": cfg.get("speed", 1.0),
                         "music": cfg.get("music"), "musicLevel": cfg.get("musicLevel", -13.0), "pauses": cfg.get("pauses", "short"),
                         "brand": brand_text(cfg)},
            "langs": entry_langs,
        }
        (ROOT / "docs" / "data" / "test.json").write_text(json.dumps(test, ensure_ascii=False, indent=2) + "\n")
        print("Test-Video fertig → docs/media/test/")
        return
    data_file = ROOT / "docs" / "data" / "videos.json"
    data = json.loads(data_file.read_text()) if data_file.exists() else {"videos": []}
    old = next((v for v in data["videos"] if v["id"] == vid), None)
    if old:  # keep languages that were not re-rendered this time (unless they are switched off now)
        kept = {l: x for l, x in old.get("langs", {}).items() if l in langs or args.lang}
        for l, x in old.get("langs", {}).items():
            if l not in kept and l not in entry_langs:  # language switched off -> remove its files
                for f in (x.get("video"), x.get("cover")):
                    if f and (ROOT / "docs" / f).exists():
                        (ROOT / "docs" / f).unlink()
        entry_langs = {**kept, **entry_langs}
    entry = {
        "id": vid, "date": script.get("date"), "slot": script.get("slot"),
        "version": script.get("version", 1), "revisionOf": script.get("revisionOf"),
        "createdAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "topic": script.get("topic"), "category": script.get("category"), "summary": script.get("summary"),
        "sources": script.get("sources", []), "coverMs": int(float(script.get("coverAt", 1.6)) * 1000),
        "script": str(script_path.relative_to(ROOT)) if script_path.is_relative_to(ROOT) else script_path.name,
        "langs": entry_langs,
    }
    data["videos"] = [v for v in data["videos"] if v["id"] != vid] + [entry]
    data["videos"].sort(key=lambda v: (v.get("date") or "", str(v.get("slot") or ""), v["id"]))
    data["updatedAt"] = entry["createdAt"]
    data_file.parent.mkdir(parents=True, exist_ok=True)
    data_file.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"[{vid}] fertig → docs/media/{vid}/")


if __name__ == "__main__":
    main()
