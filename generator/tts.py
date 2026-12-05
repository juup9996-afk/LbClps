"""Text-to-speech with swappable providers.

Every provider returns (samples: float32 numpy array, mono, 48 kHz).
Local providers (no key needed):   piper (German), kokoro (English)
Cloud providers (key via env var): azure, elevenlabs, openai
"""
from __future__ import annotations

import io
import json
import os
import subprocess
import tempfile
import unicodedata
import wave
from pathlib import Path

import numpy as np

SR = 48000
HERE = Path(__file__).resolve().parent
MODELS = HERE / ".models"

_cache: dict = {}


def _resample(x: np.ndarray, sr: int) -> np.ndarray:
    """Resample via ffmpeg (high quality soxr) to 48 kHz mono float32."""
    if sr == SR:
        return x.astype(np.float32)
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / "in.wav", Path(d) / "out.wav"
        _write_wav(src, x, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", "aresample=resampler=soxr",
                        "-ar", str(SR), "-ac", "1", str(dst)], check=True)
        return read_wav(dst)


def _write_wav(path: Path, x: np.ndarray, sr: int) -> None:
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def write_wav(path: Path, x: np.ndarray) -> None:
    _write_wav(path, x, SR)


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        data = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return _resample(data, sr) if sr != SR else data


def _wav_bytes_to_array(b: bytes) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        f.write(b)
        f.flush()
        return read_wav(Path(f.name))


# ---------------------------------------------------------------- providers

def piper(text: str, v: dict) -> np.ndarray:
    from piper_tts import PiperVoice, SynthesisConfig

    model = v.get("model", "de-kerstin-low")
    key = ("piper", model)
    if key not in _cache:
        path = MODELS / "piper" / f"{model}.onnx"
        if not path.exists():
            raise FileNotFoundError(f"Piper-Stimme fehlt: {path} – bitte generator/setup.sh ausführen")
        _cache[key] = PiperVoice.load(path, path.with_suffix(".onnx.json"))
    voice = _cache[key]
    cfg = SynthesisConfig(length_scale=v.get("length_scale", 1.1), noise_scale=v.get("noise_scale", 0.6),
                          noise_w_scale=v.get("noise_w", 0.7))
    # Newer espeak-ng emits decomposed IPA (e.g. "c" + combining cedilla instead of "ç").
    # The voice models only know the composed symbols, so "ich"/"nicht" would turn into "ik"/"nikt".
    # -> recompose (NFC) before mapping phonemes to ids.
    out = []
    for sent in voice.phonemize(text):
        if not sent:
            continue
        phon = [c for c in unicodedata.normalize("NFC", "".join(sent))]
        audio = voice.phoneme_ids_to_audio(voice.phonemes_to_ids(phon), cfg)
        if isinstance(audio, tuple):
            audio = audio[0]
        audio = np.asarray(audio, dtype=np.float32)
        peak = float(np.max(np.abs(audio))) or 1.0
        out.append(audio / peak * 0.9)
        out.append(np.zeros(int(voice.config.sample_rate * 0.15), dtype=np.float32))
    x = np.concatenate(out) if out else np.zeros(1, dtype=np.float32)
    return _resample(x, voice.config.sample_rate)


def kokoro(text: str, v: dict) -> np.ndarray:
    from kokoro_onnx import Kokoro

    if "kokoro" not in _cache:
        m, vb = MODELS / "kokoro" / "kokoro-v1.0.onnx", MODELS / "kokoro" / "voices-v1.0.bin"
        if not m.exists():
            raise FileNotFoundError(f"Kokoro-Modell fehlt: {m} – bitte generator/setup.sh ausführen")
        _cache["kokoro"] = Kokoro(str(m), str(vb))
    voice = v.get("voice", "af_heart")
    samples, sr = _cache["kokoro"].create(text, voice=voice, speed=v.get("speed", 0.92),
                                          lang=v.get("lang", "en-gb" if voice.startswith("b") else "en-us"))
    return _resample(np.asarray(samples, dtype=np.float32), sr)


def azure(text: str, v: dict) -> np.ndarray:
    import requests
    from xml.sax.saxutils import escape

    key, region = os.environ["AZURE_SPEECH_KEY"], os.environ.get("AZURE_SPEECH_REGION", "westeurope")
    voice = v.get("voice", "de-DE-SeraphinaMultilingualNeural")
    lang = "-".join(voice.split("-")[:2])
    ssml = (f'<speak version="1.0" xml:lang="{lang}"><voice name="{voice}">'
            f'<prosody rate="{v.get("rate", "-6%")}" pitch="{v.get("pitch", "-2%")}">{escape(text)}</prosody></voice></speak>')
    r = requests.post(f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1", data=ssml.encode(), timeout=60,
                      headers={"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
                               "X-Microsoft-OutputFormat": "riff-48khz-16bit-mono-pcm", "User-Agent": "fact-videos"})
    r.raise_for_status()
    return _wav_bytes_to_array(r.content)


def elevenlabs(text: str, v: dict) -> np.ndarray:
    import requests

    r = requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}?output_format=pcm_44100", timeout=120,
                      headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
                      json={"text": text, "model_id": v.get("model", "eleven_multilingual_v2"),
                            "voice_settings": {"stability": 0.65, "similarity_boost": 0.8, "style": 0.05}})
    r.raise_for_status()
    x = np.frombuffer(r.content, dtype=np.int16).astype(np.float32) / 32768
    return _resample(x, 44100)


def openai(text: str, v: dict) -> np.ndarray:
    import requests

    r = requests.post("https://api.openai.com/v1/audio/speech", timeout=120,
                      headers={"Authorization": f"Bearer {os.environ['OPENAI_API_KEY']}"},
                      json={"model": v.get("model", "gpt-4o-mini-tts"), "voice": v.get("voice", "sage"), "input": text,
                            "response_format": "wav",
                            "instructions": v.get("instructions", "Calm, warm, soft female narrator. Unhurried pace, gentle and clear.")})
    r.raise_for_status()
    return _wav_bytes_to_array(r.content)


PROVIDERS = {"piper": piper, "kokoro": kokoro, "azure": azure, "elevenlabs": elevenlabs, "openai": openai}


def synth(text: str, voice: dict) -> np.ndarray:
    return PROVIDERS[voice["provider"]](text, voice)


if __name__ == "__main__":  # quick test: python tts.py '{"provider":"piper"}' "Hallo Welt" out.wav
    import sys

    write_wav(Path(sys.argv[3]), synth(sys.argv[2], json.loads(sys.argv[1])))
