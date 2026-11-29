"""Soundtrack for "Infill at 11pm": voice + sound design, no music (Kikai rule: MG = 0).

  0        phone buzz on the bedside table (frame 0 already buzzing)
  page     a soft swipe as the phone screen comes up
  taps     a tap per selection; soft key clicks while the name and mobile are typed
  booked   "Booked" chime
  inbox    a quiet whoosh to the empty inbox
  own      a soft swish as the page pulls back
  morning  a gentle rising pad swell (sunlight), a mug set down
  end      warm chord; a pop on "Comment FREE"
  night2   a lamp click, room tone

Voice comes from public/vo/*.wav (Axell, made by vo.py in the cloud). If those are missing
it falls back to out/standin/*.wav, the Windows stand-in used for drafts.
Writes out/infill-audio.wav (48 kHz) and prints the voice-over-bed margin per line.
"""
import json
import os

import numpy as np
import soundfile as sf
from pathlib import Path as _P
from scipy.signal import butter, resample_poly, sosfilt

HERE = _P(__file__).resolve().parent
SR = 48000
MG = 0  # no music on Kikai reels
C = json.load(open(f'{HERE}/src/cues.json'))
FPS = C['fps']
K, V = C['cue'], C['vo']
N = int((C['total'] / FPS + 1.0) * SR)
rng = np.random.default_rng(11)
fr = lambda f: f / FPS
t_ = lambda sec: np.arange(int(sec * SR)) / SR


def bus():
    return np.zeros(N)


def place(b, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= N or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(N, i + len(sig))
    b[i:j] += sig[: j - i] * gain


def filt(sig, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output='sos'), sig)


def env(n, a, d):
    e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    e[:na] = np.linspace(0, 1, na) if na else 1
    e[-nd:] *= np.linspace(1, 0, nd) if nd else 1
    return e


# ── sound design, all synthesised ──
def buzz(dur=0.45):
    t = t_(dur)
    s = np.sign(np.sin(2 * np.pi * 170 * t)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t)))
    return filt(s, 'lowpass', 900) * env(len(t), 0.01, 0.08) * 0.14


def tap():
    t = t_(0.06)
    return filt(rng.normal(0, 1, len(t)), 'bandpass', [1500, 5000]) * np.exp(-t * 90) * 0.5


def key():
    t = t_(0.03)
    return filt(rng.normal(0, 1, len(t)), 'bandpass', [2500, 7000]) * np.exp(-t * 160) * 0.22


def tone(f, dur, decay=4.0):
    t = t_(dur)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * decay) * env(len(t), 0.005, 0.05)


def chime():
    return 0.32 * (tone(1318.5, 0.9) + 0.8 * np.pad(tone(1975.5, 0.82), (int(0.08 * SR), 0))[: int(0.9 * SR)])


def whoosh(dur=0.35, lo=300, hi=3000):
    t = t_(dur)
    s = filt(rng.normal(0, 1, len(t)), 'bandpass', [lo, hi])
    return s * np.sin(np.pi * t / dur) ** 2 * 0.18


def swell(dur=1.6):
    t = t_(dur)
    s = sum(np.sin(2 * np.pi * f * t) for f in (261.6, 329.6, 392.0, 523.3)) / 4
    return s * np.sin(np.pi * t / dur) ** 1.5 * 0.12


def chord(dur=1.4):
    t = t_(dur)
    s = sum(np.sin(2 * np.pi * f * t) for f in (220.0, 277.2, 329.6, 440.0)) / 4
    return s * env(len(t), 0.02, 0.9) * 0.16


def pop():
    t = t_(0.08)
    return np.sin(2 * np.pi * (900 - 5000 * t) * t) * np.exp(-t * 60) * 0.35


def click():
    t = t_(0.05)
    return filt(rng.normal(0, 1, len(t)), 'bandpass', [800, 3000]) * np.exp(-t * 120) * 0.4


sfx = bus()
place(sfx, buzz(), fr(K['buzz']))
place(sfx, whoosh(0.3, 600, 4000), fr(K['page'] - 6))
for k in ('tapService', 'tapTime'):
    place(sfx, tap(), fr(K[k]))
for k, text in (('typeName', 'Sophie'), ('typeMobile', '07700 900123')):
    for i in range(len(text)):
        place(sfx, key(), fr(K[k] + i / 1.6), 0.9 + 0.2 * rng.random())
place(sfx, tap(), fr(K['booked'] - 4))
place(sfx, chime(), fr(K['booked']))
place(sfx, whoosh(), fr(K['inbox'] - 6))
place(sfx, whoosh(0.4, 200, 1500), fr(K['own'] - 4))
place(sfx, swell(), fr(K['morning'] - 8))
place(sfx, click(), fr(K['morning'] + 20), 0.6)
place(sfx, chord(), fr(K['end']))
place(sfx, pop(), fr(V['v7']))
place(sfx, whoosh(0.3, 200, 1200), fr(K['night2'] - 6))
place(sfx, click(), fr(C['total'] - 14))
# faint room tone at night so the dark scenes are never digital silence
room = filt(rng.normal(0, 1, N), 'lowpass', 400) * 0.004
night = np.zeros(N)
night[: int(fr(K['page']) * SR)] = 1
night[int(fr(K['night2']) * SR):] = 1
sfx += room * filt(night, 'lowpass', 3)

# ── voice ──
vo = bus()
src = f'{HERE}/public/vo' if os.path.exists(f'{HERE}/public/vo/v1.wav') else f'{HERE}/out/standin'
for k, at in V.items():
    a, sr = sf.read(f'{src}/{k}.wav')
    if a.ndim > 1:
        a = a.mean(1)
    if sr != SR:
        a = resample_poly(a, SR, sr)
    a = a / (np.max(np.abs(a)) + 1e-9) * 0.8
    place(vo, a, fr(at))

# duck SFX ~50% under the voice
mask = filt((np.abs(vo) > 0.02).astype(float), 'lowpass', 6)
sfx *= 1 - 0.5 * np.clip(mask * 3, 0, 1)

mixd = vo + sfx * 1.0 + 0 * MG
mixd /= max(1.0, np.max(np.abs(mixd)) / 0.9)
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/infill-audio.wav', np.stack([mixd, mixd], 1), SR)

db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
for k, at in V.items():
    i, j = int(fr(at) * SR), int((fr(at) + 3) * SR)
    print(f'{k}: voice over bed {db(vo[i:j]) - db(sfx[i:j]):5.1f} dB')
print('voice source:', 'Axell (public/vo)' if 'public' in src else 'STAND-IN (out/standin)')
print('wrote out/infill-audio.wav', round(len(mixd) / SR, 2), 's')
