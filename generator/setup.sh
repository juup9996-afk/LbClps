#!/usr/bin/env bash
# Installs everything the video generator needs (idempotent). Run from the repo root:  bash generator/setup.sh
set -euo pipefail
cd "$(dirname "$0")"
pip install -q piper-tts kokoro-onnx soundfile numpy requests cryptography 2>&1 | grep -v "WARNING: Running pip as" || true
[ -d node_modules/lucide-static ] || npm install --silent
mkdir -p .models/piper .models/kokoro
for v in de-kerstin-low de-ramona-low de-eva_k-x-low; do
  if [ ! -f ".models/piper/$v.onnx" ]; then
    echo "Lade Piper-Stimme $v …"
    curl -fsSL "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-$v.tar.gz" | tar xz -C .models/piper "$v.onnx" "$v.onnx.json"
  fi
done
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  if [ ! -f ".models/kokoro/$f" ]; then
    echo "Lade Kokoro $f …"
    curl -fsSL -o ".models/kokoro/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
  fi
done
echo "Generator bereit."
