#!/usr/bin/env python3
"""Short preview clips for the website's "Test-Video" tab – one per voice, without music and name
(the website mixes music, volume, tempo and name live on top).

    python3 generator/make_previews.py            # all voices
    python3 generator/make_previews.py af_bella   # only some

Result: docs/media/preview/<lang>-<voice>.mp4, cover.jpg and docs/data/preview.json
"""
from __future__ import annotations

import datetime as dt
import json
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import make_video  # noqa: E402

# same voices as the website (docs/app.js -> VOICES)
VOICES = {
    "en": {k: {"provider": "kokoro", "voice": k, "speed": 0.92 if k.startswith("bf_") else 0.9}
           for k in ("af_heart", "af_bella", "af_nicole", "bf_emma", "af_aoede", "af_kore",
                     "af_sarah", "af_alloy", "af_nova", "af_sky", "bf_isabella")},
    "de": {"de-kerstin-low": {"provider": "piper", "model": "de-kerstin-low", "length_scale": 1.12},
           "de-ramona-low": {"provider": "piper", "model": "de-ramona-low", "length_scale": 1.1},
           "de-eva_k-x-low": {"provider": "piper", "model": "de-eva_k-x-low", "length_scale": 1.1}},
}

SCRIPT = {
    "id": "preview", "category": {"de": "Tiere", "en": "Animals"},
    "scenes": [
        {"type": "hook", "visual": "emoji:🐙",
         "title": {"de": "Ein Oktopus hat *drei Herzen*", "en": "An octopus has *three hearts*"},
         "say": {"de": "Wusstest du, dass ein Oktopus drei Herzen hat?",
                 "en": "Did you know that an octopus has three hearts?"}},
        {"type": "icons", "visual": "heart", "count": 3, "highlightAt": 0.05,
         "steps": [{"highlight": [0, 1], "label": {"de": "*Zwei* für die Kiemen", "en": "*Two* for the gills"}},
                   {"highlight": [2], "sentence": 1, "label": {"de": "*Eins* für den Körper", "en": "*One* for the body"}}],
         "say": {"de": "Zwei kleine Herzen pumpen Blut durch die Kiemen. Das dritte versorgt den ganzen Körper.",
                 "en": "Two small hearts pump blood through its gills. The third one supplies the whole body."}},
    ],
}


def main():
    only = set(sys.argv[1:])
    out_dir = ROOT / "docs" / "media" / "preview"
    out_dir.mkdir(parents=True, exist_ok=True)
    data_file = ROOT / "docs" / "data" / "preview.json"
    data = json.loads(data_file.read_text()) if data_file.exists() else {}
    data.setdefault("clips", {})
    cfg = make_video.load_config(None)
    cfg.update(music="none", brand="", speed=1.0)
    with tempfile.TemporaryDirectory() as tmp:
        for lang, voices in VOICES.items():
            for key, voice in voices.items():
                if only and key not in only:
                    continue
                work = Path(tmp) / f"{lang}-{key}"
                work.mkdir()
                c = {**cfg, "voices": {**cfg["voices"], lang: voice}}
                print(f"[preview] {lang} {key} …")
                b = make_video.build_language(SCRIPT, lang, c, work)
                out = out_dir / f"{lang}-{key}.mp4"
                subprocess.run(["node", str(HERE / "capture.mjs"), str(b["timeline"]), str(b["audio"]), str(out),
                                "1.6", str(out_dir / f"cover-{lang}.jpg")], check=True)
                data["clips"].setdefault(lang, {})[key] = {
                    "video": f"media/preview/{lang}-{key}.mp4", "cover": f"media/preview/cover-{lang}.jpg",
                    "duration": b["duration"]}
    data["updatedAt"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    data_file.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print("fertig → docs/media/preview/")


if __name__ == "__main__":
    main()
