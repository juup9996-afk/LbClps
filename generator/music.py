#!/usr/bin/env python3
"""Royalty-free background beds, synthesized from scratch (no samples, no licences needed).

    python3 generator/music.py calm 30 out.wav          # write a 30 s bed
    python3 generator/music.py calm 30 out.wav --mix voice.wav mixed.wav

Styles: calm (soft pad), keys (gentle plucked arpeggio), pulse (slow lo-fi beat). "none" = no music.
The bed is kept quiet and ducks under the voice (sidechain), so the narration always stays in front.
"""
from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tts  # noqa: E402

SR = tts.SR
STYLES = ("calm", "keys", "pulse")

# Fmaj7 – Am7 – Cmaj7 – G6 (soft, open voicings; MIDI note numbers)
PROG = [[53, 60, 64, 69], [57, 60, 64, 67], [48, 55, 59, 64], [55, 59, 62, 64]]
BASS = [41, 45, 36, 43]


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def env_adsr(n: int, a: float, r: float) -> np.ndarray:
    e = np.ones(n, dtype=np.float32)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na:
        e[:na] = np.linspace(0, 1, na) ** 2
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def pad(duration: float, chord_len=6.0) -> np.ndarray:
    n = int(duration * SR)
    out = np.zeros(n + int(4 * SR), dtype=np.float32)
    t_all = np.arange(int((chord_len + 3) * SR)) / SR
    k = 0
    while k * chord_len < duration:
        start = int(k * chord_len * SR)
        notes = PROG[k % len(PROG)]
        seg = np.zeros_like(t_all, dtype=np.float32)
        for m in notes:
            f = hz(m)
            for det in (-0.12, 0.0, 0.13):  # slightly detuned voices = soft chorus
                ff = f * 2 ** (det / 12)
                seg += np.sin(2 * np.pi * ff * t_all) + 0.18 * np.sin(4 * np.pi * ff * t_all)
        seg *= env_adsr(len(seg), 2.2, 3.0) * (1 + 0.08 * np.sin(2 * np.pi * 0.2 * t_all))
        end = min(len(out), start + len(seg))
        out[start:end] += seg[: end - start]
        k += 1
    return out[:n] / 12


def keys(duration: float, chord_len=4.0) -> np.ndarray:
    n = int(duration * SR)
    out = np.zeros(n + int(4 * SR), dtype=np.float32)
    step = chord_len / 8
    tn = np.arange(int(2.5 * SR)) / SR
    k = 0
    while k * chord_len < duration:
        notes = PROG[k % len(PROG)]
        pattern = [0, 1, 2, 3, 2, 1, 2, 3]
        for i, idx in enumerate(pattern):
            m = notes[idx] + 12
            f = hz(m)
            # kalimba/e-piano like tone: fundamental + decaying overtones
            tone = (np.sin(2 * np.pi * f * tn) + 0.35 * np.exp(-tn * 6) * np.sin(2 * np.pi * 2 * f * tn)
                    + 0.12 * np.exp(-tn * 9) * np.sin(2 * np.pi * 3 * f * tn))
            tone *= np.exp(-tn * 2.6) * np.minimum(1, tn / 0.004)
            vel = 0.75 if i % 2 else 1.0
            s = int((k * chord_len + i * step) * SR)
            e = min(len(out), s + len(tone))
            out[s:e] += vel * tone[: e - s]
        # soft bass under each chord
        tb = np.arange(int(chord_len * SR)) / SR
        b = np.sin(2 * np.pi * hz(BASS[k % len(BASS)]) * tb) * env_adsr(len(tb), 0.05, 1.2) * 0.35
        s = int(k * chord_len * SR)
        e = min(len(out), s + len(b))
        out[s:e] += b[: e - s]
        k += 1
    return out[:n] / 4


def pulse(duration: float, bpm=78) -> np.ndarray:
    n = int(duration * SR)
    out = pad(duration, chord_len=4 * 60 / bpm * 2) * 0.55
    beat = 60 / bpm
    rng = np.random.default_rng(7)
    tk = np.arange(int(0.45 * SR)) / SR
    kick = np.sin(2 * np.pi * (45 * tk + 75 / 18 * (1 - np.exp(-tk * 18)))) * np.exp(-tk * 9)
    tsh = np.arange(int(0.12 * SR)) / SR
    shaker = rng.standard_normal(len(tsh)).astype(np.float32) * np.exp(-tsh * 45)
    shaker = np.diff(shaker, prepend=0)  # crude high-pass
    i = 0
    while i * beat < duration:
        s = int(i * beat * SR)
        if i % 4 in (0, 2) or (i % 8 == 7):
            e = min(n, s + len(kick))
            out[s:e] += 0.55 * kick[: e - s]
        so = int((i + 0.5) * beat * SR)
        e = min(n, so + len(shaker))
        if so < n:
            out[so:e] += 0.12 * shaker[: e - so]
        i += 1
    return out


def make(style: str, duration: float, out: Path) -> Path:
    if style not in STYLES:
        raise ValueError(f"Unbekannter Musik-Stil: {style} ({', '.join(STYLES)})")
    x = {"calm": pad, "keys": keys, "pulse": pulse}[style](duration + 1.0)
    with tempfile.TemporaryDirectory() as d:
        raw = Path(d) / "raw.wav"
        tts.write_wav(raw, x / (np.max(np.abs(x)) or 1) * 0.8)
        fx = {
            "calm": "lowpass=f=1500,aecho=0.8:0.7:120|260:0.35|0.22",
            "keys": "lowpass=f=4200,aecho=0.8:0.75:90|210|400:0.3|0.2|0.12",
            "pulse": "lowpass=f=2400,aecho=0.8:0.6:150:0.2",
        }[style]
        fade = f"afade=t=in:d=1.2,afade=t=out:st={max(0.0, duration - 2.0):.2f}:d=2"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
                        f"{fx},{fade},atrim=0:{duration:.3f},loudnorm=I=-20:TP=-3,aresample=48000", "-ac", "1", str(out)],
                       check=True)
    return out


def mix(voice: Path, bed: Path, out: Path, level_db=-13.0) -> Path:
    """Voice on top, bed quietly underneath and ducked whenever someone speaks."""
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(voice), "-i", str(bed), "-filter_complex",
        f"[0:a]asplit=2[v][sc];[1:a]volume={level_db}dB[m];"
        "[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=450:makeup=1[duck];"
        "[v][duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:latency=1,aresample=48000",
        str(out)], check=True)
    return out


if __name__ == "__main__":
    style, dur, dst = sys.argv[1], float(sys.argv[2]), Path(sys.argv[3])
    if "--mix" in sys.argv:
        i = sys.argv.index("--mix")
        bed = make(style, dur, dst)
        mix(Path(sys.argv[i + 1]), bed, Path(sys.argv[i + 2]))
    else:
        make(style, dur, dst)
