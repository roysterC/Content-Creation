"""Soundtrack for "Nail DMs": music, sound design and the voiceover on the shared
timeline in nails-dms/src/cues.json.

  0 .. switch   tense: soft A-minor bed, clock ticks on the 120 BPM grid (louder than
                the bed), one DM ping per message arriving (frame-synced)
  switch        tap + whoosh as the thread opens; upbeat house starts on the beat;
                a pop for each client message, a swish for each Kikai reply
  drop          "Booked": ding + shimmer, full groove with bass and claps
  card          the diary card slides up; a chime as the design photo attaches
  end           warm chord; button press on "Comment free"
"""

import json

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt
from pathlib import Path as _P
HERE = _P(__file__).resolve().parent  # this project folder


SR = 48000
ROOT = f'{HERE}'
C = json.load(open(f'{ROOT}/src/cues.json'))
FPS = C['fps']
DUR = C['total'] / FPS
N = int((DUR + 1.0) * SR)
rng = np.random.default_rng(7)
K = C['cue']
V = C['vo']

fr = lambda f: f / FPS
t_ = lambda sec: np.arange(int(sec * SR)) / SR
note = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def bus():
    return np.zeros((N, 2))


def place(b, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i + len(sig) <= 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    j = min(N, i + len(sig))
    s = sig[: j - i] * gain
    if s.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        b[i:j, 0] += s * l * 1.414
        b[i:j, 1] += s * r * 1.414
    else:
        b[i:j] += s


def filt(sig, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output='sos'), sig, axis=0)


def env_ar(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def load(path, gain=1.0):
    a, sr = sf.read(path)
    if a.ndim > 1:
        a = a.mean(1)
    if sr != SR:
        a = resample_poly(a, SR, sr)
    return a * gain


def reverb(stereo, seconds=2.2, mix=0.25, damp=5000):
    t = t_(seconds)
    out = stereo.copy()
    for ch in range(2):
        ir = filt(rng.standard_normal(len(t)), 'low', damp) * np.exp(-t * 6.9 / seconds)
        ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
        ir /= np.sqrt(np.sum(ir ** 2))
        out[:, ch] += fftconvolve(stereo[:, ch], ir)[: len(stereo)] * mix
    return out


# ── instruments ──────────────────────────────────────────────
def piano(freq, length=1.2, vel=1.0):
    t = t_(length)
    out = np.zeros_like(t)
    for h in range(1, 9):
        fh = freq * h * np.sqrt(1 + 0.0004 * h * h)
        if fh > 12000:
            break
        amp = (1 / h ** 1.1) * (0.6 + 0.4 * vel)
        dec = 2.2 / (1 + 0.35 * h) * (220 / max(freq, 110)) ** 0.25
        out += amp * np.sin(2 * np.pi * fh * t + rng.random()) * np.exp(-t / dec)
    out = out * np.minimum(1, t / 0.003)
    rel = int(0.08 * SR)
    out[-rel:] *= np.linspace(1, 0, rel)
    return out * 0.5


def pad(freqs, length, cutoff=1400, attack=1.2, release=0.8):
    t = t_(length)
    out = np.zeros_like(t)
    for f in freqs:
        for d in (-0.006, 0, 0.007):
            ph = 2 * np.pi * f * (1 + d) * t + rng.random() * 6
            out += np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    out = filt(out / (len(freqs) * 3), 'low', cutoff)
    e = np.minimum(1, t / attack) * np.minimum(1, (length - t) / release)
    return out * np.clip(e, 0, 1)


def bell(f0, length=2.5, bright=1.0):
    t = t_(length)
    out = np.zeros_like(t)
    for ratio, amp, dec in ((1, 1, 1.6), (2.0, 0.5, 1.1), (2.76, 0.35 * bright, 0.7), (5.4, 0.2 * bright, 0.4), (8.93, 0.1 * bright, 0.25)):
        out += amp * np.sin(2 * np.pi * f0 * ratio * t) * np.exp(-t / dec)
    return out * np.minimum(1, t / 0.002) * 0.35


def shimmer(length, f_lo=2000, f_hi=6000, density=40):
    out = np.zeros(int(length * SR))
    for _ in range(int(density * length)):
        at = rng.uniform(0, length - 0.3)
        tt = t_(0.3)
        g = np.sin(2 * np.pi * rng.uniform(f_lo, f_hi) * tt) * np.exp(-tt * 18) * rng.uniform(0.2, 0.6)
        i = int(at * SR)
        out[i : i + len(g)] += g
    return out * np.sin(np.pi * np.arange(len(out)) / len(out)) * 0.25


def kick(punch=1.0):
    t = t_(0.42)
    f = 46 + 110 * np.exp(-t * 28)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    click = filt(noise(0.42), 'band', [1500, 6000]) * np.exp(-t * 400) * 0.25 * punch
    return np.tanh((body + click) * 1.6) * 0.8


def hat(open_=False):
    n = 0.16 if open_ else 0.045
    return filt(noise(n), 'high', 7500) * env_ar(int(n * SR), 0.001, 0.05 if open_ else 0.012) * 0.5


def clap():
    out = np.zeros(int(0.3 * SR))
    for k, d in enumerate((0, 0.011, 0.022)):
        b = filt(noise(0.3), 'band', [900, 2600]) * env_ar(int(0.3 * SR), 0.0005, 0.008 if k < 2 else 0.07)
        i = int(d * SR)
        out[i:] += b[: len(out) - i]
    return out * 0.7


def bass(freq, length):
    t = t_(length)
    saw = 2 * ((freq * t) % 1) - 1
    s = filt(saw, 'low', 420) + 0.6 * np.sin(2 * np.pi * freq * t)
    return s * np.minimum(1, t / 0.006) * np.minimum(1, (length - t) / 0.03) * 0.55


def thunk(f0):
    """Dull 'missed' notification: a falling sine bump with a soft click."""
    t = t_(0.35)
    f = f0 * (1 - 0.35 * np.minimum(1, t / 0.12))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
    c = filt(noise(0.35), 'band', [800, 3000]) * np.exp(-t * 300) * 0.3
    return (s + c) * 0.7


def whoosh(length=0.45, lo=400, hi=4000):
    n = noise(length)
    t = t_(length)
    out = np.zeros_like(n)
    seg = int(0.01 * SR)
    for i in range(0, len(n) - seg, seg):
        fc = lo + (hi - lo) * np.sin(np.pi * i / len(n))
        out[i : i + seg] = filt(n[max(0, i - 400) : i + seg], 'band', [fc * 0.7, fc * 1.3])[-seg:]
    return out * np.sin(np.pi * t / length) ** 2 * 0.6


def tick():
    t = t_(0.05)
    return (np.sin(2 * np.pi * 1900 * t) * 0.6 + filt(noise(0.05), 'high', 3000) * 0.4) * np.exp(-t * 160)




def ping(f0=1320):
    """A DM notification: two quick soft tones."""
    out = np.zeros(int(0.32 * SR))
    for k, (f, d) in enumerate(((f0, 0.0), (f0 * 4 / 3, 0.075))):
        t = t_(0.24)
        tone = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
        i = int(d * SR)
        out[i : i + len(tone)] += tone
    return out * 0.5


def pop(f0=520):
    t = t_(0.18)
    f = f0 * (1.5 - 0.5 * np.minimum(1, t / 0.03))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24) * 0.6


def swish(length=0.28):
    t = t_(length)
    return filt(noise(length), 'band', [1500, 7000]) * np.sin(np.pi * t / length) ** 2 * 0.35


def click():
    t = t_(0.05)
    return filt(noise(0.05), 'band', [2000, 6000]) * np.exp(-t * 200) * 0.6


SW, DROP = fr(K['switch']), fr(K['drop'])
END = fr(K['end'])
G0 = fr(K['grid0'])
BEAT, BAR = 0.5, 2.0
music = bus()
sfx = bus()

# ── 1. tense half ────────────────────────────────────────────
place(music, pad([note(m) for m in (45, 52, 57, 60)], SW + 0.3, cutoff=800, attack=0.6, release=0.2), 0, 0.3)
for i in range(-40, 80):
    at = G0 + i * BEAT
    if 0 <= at < SW - 0.01:
        place(sfx, tick(), at, 0.22 if i % 2 == 0 else 0.14, pan=0.2)
for k, t in enumerate(K['pile']):
    if t >= 0:
        place(sfx, ping(1320 + (k % 3) * 60), fr(t), 0.55, pan=float(np.clip(rng.normal(0, 0.35), -0.7, 0.7)))

# ── 2. the switch: the thread opens, house starts ────────────
place(sfx, click(), SW - 4 / FPS, 0.6)
place(sfx, swish(0.4), SW - 2 / FPS, 0.5)
place(sfx, bell(note(86), 1.6), SW, 0.25)
for at, who, _ in K['thread']:
    if at <= K['switch'] or at == K['drop']:
        continue
    if who == 'in':
        place(sfx, pop(560), fr(at), 0.5, pan=-0.3)
    else:
        place(sfx, swish(), fr(at) - 0.05, 0.55, pan=0.3)

PROG = [(62, [62, 66, 69, 73]), (59, [59, 62, 66, 69]), (55, [55, 59, 62, 66]), (57, [57, 61, 64, 69])]  # Dmaj7 Bm7 Gmaj7 A
STABS = [0.5, 1.5, 2.75, 3.5]
for b in range(int((DUR + 0.5 - G0) / BAR) + 1):
    t0 = G0 + b * BAR
    pre = t0 < DROP - 1e-6
    lastpre = pre and t0 + BAR > DROP - 1e-6
    late = t0 >= END - 1e-6
    root, ch = PROG[b % 4]
    for beat in range(4):
        at = t0 + beat * BEAT
        if at < SW - 1e-6 or at >= DUR:
            continue
        gap = lastpre and beat >= 2
        if not gap:
            place(music, kick(), at, 0.5 if pre else 0.75)
            place(music, hat(open_=not pre), at + BEAT / 2, 0.2 if pre else 0.28, pan=0.25)
        if not pre and beat in (1, 3) and not late:
            place(music, clap(), at, 0.34, pan=-0.05)
        if not pre:
            place(music, bass(note(root - 24), BEAT / 2 - 0.02), at + BEAT / 2, 0.5 if not late else 0.32)
    for s_ in STABS:
        at = t0 + s_ * BEAT
        if at < SW - 1e-6 or (late and b % 2):
            continue
        for m in ch:
            stab = piano(note(m), 0.5, 0.8)
            place(music, filt(stab, 'low', 1600) if pre else stab, at, 0.15 if pre else 0.19, pan=-0.2)
    if t0 + BAR > SW:
        place(music, pad([note(m) for m in ch], BAR + 0.3, cutoff=900 if pre else 1800, attack=0.3, release=0.3), max(t0, SW), 0.15)

# ── 3. "Booked", the diary card, the end ─────────────────────
place(sfx, bell(note(88), 2.0, 1.2), DROP, 0.32)
place(sfx, bell(note(93), 1.8, 1.0), DROP + 0.09, 0.22)
place(sfx, shimmer(1.6, 2500, 8000, 60), DROP, 0.45)
place(sfx, swish(0.45), fr(K['card']) - 0.1, 0.5)
place(sfx, bell(note(91), 1.2, 0.8), fr(K['card'] + 14), 0.22, pan=0.2)
tail = DUR - END + 0.5
for m, g in ((50, 0.4), (57, 0.32), (62, 0.3), (66, 0.26), (69, 0.22)):
    place(music, piano(note(m), min(tail, 4.0), 0.8), END, g * 0.5, pan=-0.2)
place(sfx, pop(700), fr(V['v5']), 0.45)
music = reverb(music, 1.6, 0.16)

# ── voiceover + ducking ──────────────────────────────────────
vo = bus()
vo_env = np.zeros(N)
for cid, at in V.items():
    a = load(f'{ROOT}/public/vo/{cid}.wav')
    place(vo, a, fr(at), 1.0)
    i = int(fr(at) * SR)
    vo_env[i : i + len(a)] = 1
vo = reverb(vo, 0.5, 0.04, damp=4500)
k = int(0.15 * SR)
smooth = np.clip(np.convolve(vo_env, np.ones(k) / k, mode='same'), 0, 1)
music *= (1 - 0.72 * smooth)[:, None]
sfx *= (1 - 0.5 * smooth)[:, None]

MG, SG, VG = 0.0, 0.5, 1.3  # no background music: voice + sound effects only (owner's call, Nov 2026)
mix = music * MG + sfx * SG + vo * VG
mix = mix[: int(DUR * SR)]
fade = int(0.5 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = np.tanh(mix * 1.05) / np.tanh(1.05)
mix /= np.max(np.abs(mix)) / 0.9
(HERE / 'out').mkdir(exist_ok=True)
sf.write(f'{ROOT}/out/nail-dms-audio.wav', mix, SR, subtype='PCM_24')
stems = {'music': music * MG, 'sfx': sfx * SG, 'vo': vo * VG}
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
bed = (stems['music'] + stems['sfx']).mean(1)
v = stems['vo'].mean(1)
for cid, at in V.items():
    i = int(fr(at) * SR)
    j = i + min(int(3 * SR), int(C['voLen'][cid] / FPS * SR))
    print(f'{cid}: voice over bed {db(v[i:j]) - db(bed[i:j]):5.1f} dB')
print('wrote soundtrack', round(DUR, 2), 's')
