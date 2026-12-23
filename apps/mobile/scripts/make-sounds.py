"""The app's five small sounds, made here (no outside files, no licence to track).

Run: python3 apps/mobile/scripts/make-sounds.py
Soft wooden notes (a sine with a quiet octave above, a fast soft start and a
short fall), low in volume. Notes come from one chord (C, E, G) so they never clash.
"""
import wave, pathlib
import numpy as np

RATE = 22050
OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "sounds"


def note(hz, ms, level, fall, drop=0.0):
    t = np.arange(int(RATE * ms / 1000)) / RATE
    f = hz * (1 - drop * np.minimum(1, t / (ms / 1000)))
    phase = 2 * np.pi * np.cumsum(f) / RATE
    body = np.sin(phase) + 0.18 * np.sin(2 * phase) * np.exp(-t / (fall * 0.4)) + 0.05 * np.sin(4 * phase) * np.exp(-t / 0.012)
    start = np.minimum(1, t / 0.004)
    end = np.minimum(1, (t[-1] - t) / 0.012)
    return level * body * np.exp(-t / fall) * start * end


def mix(*parts):
    n = max(int(RATE * at / 1000) + len(x) for at, x in parts)
    out = np.zeros(n)
    for at, x in parts:
        i = int(RATE * at / 1000)
        out[i : i + len(x)] += x
    return out


SOUNDS = {
    "select": note(1046.5, 60, 0.12, 0.014),
    "tap": note(523.25, 80, 0.20, 0.020),
    "success": mix((0, note(659.25, 220, 0.20, 0.070)), (85, note(1046.5, 340, 0.20, 0.100))),
    "wrong": note(220.0, 220, 0.26, 0.060, drop=0.12),
    "warn": mix((0, note(392.0, 150, 0.20, 0.045)), (130, note(392.0, 180, 0.18, 0.050))),
}

OUT.mkdir(parents=True, exist_ok=True)
for name, x in SOUNDS.items():
    assert np.abs(x).max() < 0.5, name
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((x * 32767).astype("<i2").tobytes())
