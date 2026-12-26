"""Building blocks for all effects and for the voice. Everything is synthesis: no samples go in, only numbers.

Units: seconds, hertz, decibels. Signals are float64 numpy arrays, mono (n,) or stereo (n, 2), 44.1 kHz.
Every random choice comes from a generator seeded with the name of the effect, so a render is repeatable.
"""
import json
import os
import subprocess
import zlib
from pathlib import Path

import numpy as np
import soundfile as sf
from numba import njit
from scipy import signal

SR = 44100
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'audio'
TMP = Path(os.environ.get('SFX_TMP', '/tmp/claude-0/s/526822425406/scratchpad/audio/sfxdesigner/wav'))
# Light bulbs buzz at A in this world (see music_hook.py): home is the lamp.
MAINS = 110.0


# ---------------------------------------------------------------- small helpers
def rng(name, v=1):
    return np.random.default_rng(zlib.crc32(f'{name}/{v}'.encode()))


def N(sec):
    return max(1, int(round(sec * SR)))


def T(n):
    return np.arange(n) / SR


def db(x):
    return 10.0 ** (np.asarray(x, dtype=float) / 20.0)


def hz(midi):
    return 440.0 * 2 ** ((np.asarray(midi, dtype=float) - 69) / 12)


def cents(c):
    return 2 ** (np.asarray(c, dtype=float) / 1200)


def curve(points, n, smooth=0.0, exp=False):
    """Breakpoint curve [(sec, value), ...]. exp interpolates in the log domain. smooth: seconds of rounding."""
    t = np.array([p[0] for p in points], dtype=float)
    v = np.array([p[1] for p in points], dtype=float)
    x = T(n)
    y = np.exp(np.interp(x, t, np.log(np.maximum(v, 1e-9)))) if exp else np.interp(x, t, v)
    return lag(y, smooth) if smooth > 0 else y


def lag(y, sec):
    """Zero-phase rounding with a Hann window."""
    w = np.hanning(max(3, N(sec) | 1))
    w /= w.sum()
    k = len(w) // 2
    return np.convolve(np.pad(y, k, mode='edge'), w, mode='valid')


def pulse(n, at, up, down, power=1.0):
    """Swell with a raised-cosine rise and fall: peak 1 at `at` seconds."""
    t = T(n)
    a = np.clip(1 - (at - t) / up, 0, 1)
    b = np.clip(1 - (t - at) / down, 0, 1)
    e = np.where(t < at, 0.5 - 0.5 * np.cos(np.pi * a), 0.5 - 0.5 * np.cos(np.pi * b))
    return e ** power


def decay(n, t60, at=0.0):
    t = T(n) - at
    return np.where(t < 0, 0.0, 10.0 ** (-3 * np.maximum(t, 0) / t60))


def fades(x, fin=0.002, fout=0.01):
    x = x.copy()
    a, b = min(N(fin), len(x) // 2), min(N(fout), len(x) // 2)
    wa, wb = 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a), 0.5 + 0.5 * np.cos(np.pi * (np.arange(b) + 1) / b)
    if x.ndim == 2:
        wa, wb = wa[:, None], wb[:, None]
    x[:a] *= wa
    x[-b:] *= wb
    return x


def stereo(x, pan=0.0):
    """Equal power pan, -1 to 1. pan may be a curve."""
    if x.ndim == 2:
        return x
    p = (np.asarray(pan, dtype=float) + 1) * np.pi / 4
    return np.stack([x * np.cos(p), x * np.sin(p)], axis=1) * np.sqrt(2)


class Mix:
    """A growing canvas. add(signal, at seconds, gain dB, pan)."""

    def __init__(self, sec, ch=1):
        self.x = np.zeros((N(sec), ch))

    def add(self, s, at=0.0, g=0.0, pan=0.0):
        ch = self.x.shape[1]
        if s.ndim == 1:
            s = stereo(s, pan) if ch == 2 else s[:, None]
        elif ch == 1:
            s = s.mean(axis=1, keepdims=True)
        i = int(round(at * SR))
        if i < 0:
            s, i = s[-i:], 0
        need = i + len(s)
        if need > len(self.x):
            self.x = np.concatenate([self.x, np.zeros((need - len(self.x), ch))])
        self.x[i:i + len(s)] += s * float(db(g))
        return self

    @property
    def out(self):
        return self.x[:, 0] if self.x.shape[1] == 1 else self.x


def norm(x, peak=1.0):
    return x * (peak / (np.abs(x).max() + 1e-12))


def rms(x):
    return float(np.sqrt(np.mean(x ** 2) + 1e-20))


# ---------------------------------------------------------------- noise
def white(n, r):
    return r.standard_normal(n)


def colour(n, r, points):
    """Gaussian noise with a drawn spectrum: [(Hz, dB), ...], straight lines over octaves. RMS 1."""
    m = 2 ** int(np.ceil(np.log2(n + 64)))
    f = np.fft.rfftfreq(m, 1 / SR)
    p = np.array(points, dtype=float)
    g = np.interp(np.log2(np.maximum(f, 1)), np.log2(p[:, 0]), p[:, 1])
    g[f < 12] = -120
    s = np.fft.irfft(np.fft.rfft(r.standard_normal(m)) * db(g), m)[:n]
    return s / rms(s)


def drift(n, r, rate, depth=1.0):
    """Slow random movement, Gaussian, RMS = depth, with most energy below `rate` Hz."""
    k = max(4, int(n / SR * rate * 4) + 4)
    pts = r.standard_normal(k + 6)
    x = np.linspace(0, len(pts) - 1, n)
    from scipy.interpolate import CubicSpline
    y = CubicSpline(np.arange(len(pts)), pts)(x)
    y = y - y.mean()
    return y * (depth / (y.std() + 1e-9))


# ---------------------------------------------------------------- filters
def sos(x, kind, f, order=2):
    return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output='sos'), x, axis=0)


def hp(x, f, order=2):
    return sos(x, 'high', f, order)


def lp(x, f, order=2):
    return sos(x, 'low', f, order)


def bp(x, a, b, order=2):
    return sos(x, 'band', [a, b], order)


def peak(x, f, gain, q=1.0):
    """Bell equaliser."""
    a = 10 ** (gain / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]
    c = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    return signal.lfilter(np.array(b) / c[0], np.array(c) / c[0], x, axis=0)


def shelf(x, f, gain, high=True):
    a = 10 ** (gain / 40)
    w = 2 * np.pi * f / SR
    co, s = np.cos(w), np.sin(w) / 2 * np.sqrt(2)
    k = 2 * np.sqrt(a) * s
    if high:
        b = [a * ((a + 1) + (a - 1) * co + k), -2 * a * ((a - 1) + (a + 1) * co), a * ((a + 1) + (a - 1) * co - k)]
        c = [(a + 1) - (a - 1) * co + k, 2 * ((a - 1) - (a + 1) * co), (a + 1) - (a - 1) * co - k]
    else:
        b = [a * ((a + 1) - (a - 1) * co + k), 2 * a * ((a - 1) - (a + 1) * co), a * ((a + 1) - (a - 1) * co - k)]
        c = [(a + 1) + (a - 1) * co + k, -2 * ((a - 1) + (a + 1) * co), (a + 1) + (a - 1) * co - k]
    return signal.lfilter(np.array(b) / c[0], np.array(c) / c[0], x, axis=0)


@njit(cache=True)
def _svf(x, fc, q, mode):
    n = len(x)
    y = np.empty(n)
    a = b = 0.0
    for i in range(n):
        g = np.tan(np.pi * min(max(fc[i], 10.0), 20000.0) / 44100.0)
        k = 1.0 / q[i]
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[i] - b
        v1 = a1 * a + a2 * v3
        v2 = b + a2 * a + a3 * v3
        a = 2 * v1 - a
        b = 2 * v2 - b
        if mode == 0:
            y[i] = v2
        elif mode == 1:
            y[i] = k * v1
        else:
            y[i] = x[i] - k * v1 - v2
    return y


def svf(x, fc, q=0.707, mode='low'):
    """State variable filter whose frequency and Q may move. Band mode has unity gain at the centre."""
    n = len(x)
    return _svf(np.ascontiguousarray(x, dtype=np.float64), np.broadcast_to(np.asarray(fc, dtype=np.float64), n).copy(), np.broadcast_to(np.asarray(q, dtype=np.float64), n).copy(), {'low': 0, 'band': 1, 'high': 2}[mode])


@njit(cache=True)
def _res(x, w, r, g):
    n = len(x)
    y = np.zeros(n)
    for k in range(len(w)):
        c = 2 * r[k] * np.cos(w[k])
        d = r[k] * r[k]
        a = g[k] * np.sin(w[k])
        y1 = y2 = 0.0
        for i in range(n):
            v = a * x[i] + c * y1 - d * y2
            y2 = y1
            y1 = v
            y[i] += v
    return y


def resonate(x, freqs, t60, amps):
    """Drive a set of ringing modes with any signal. A unit impulse gives sum(amp * sin * decay)."""
    f = np.atleast_1d(np.asarray(freqs, dtype=float))
    t6 = np.broadcast_to(np.asarray(t60, dtype=float), f.shape)
    a = np.broadcast_to(np.asarray(amps, dtype=float), f.shape)
    ok = (f > 15) & (f < SR * 0.47)
    return _res(np.ascontiguousarray(x, dtype=np.float64), 2 * np.pi * f[ok] / SR, 10 ** (-3 / (np.maximum(t6[ok], 1e-3) * SR)), a[ok].astype(np.float64))


def modes(n, freqs, t60, amps, phase=None, glide=None):
    """Sum of decaying sines. glide: curve that multiplies every frequency."""
    t = T(n)
    y = np.zeros(n)
    f = np.atleast_1d(np.asarray(freqs, dtype=float))
    t6 = np.broadcast_to(np.asarray(t60, dtype=float), f.shape)
    a = np.broadcast_to(np.asarray(amps, dtype=float), f.shape)
    p = np.zeros(len(f)) if phase is None else np.broadcast_to(np.asarray(phase, dtype=float), f.shape)
    run = t if glide is None else np.cumsum(glide) / SR
    for i in range(len(f)):
        if f[i] < SR * 0.47:
            y += a[i] * np.sin(2 * np.pi * f[i] * run + p[i]) * 10 ** (-3 * t / t6[i])
    return y


# ---------------------------------------------------------------- contact
def tap(width, n=None, hard=0.0):
    """Force of a short contact: a half sine of `width` seconds, sharper with hard. Area about 1 per sample unit."""
    w = max(2, N(width))
    p = np.sin(np.pi * (np.arange(w) + 0.5) / w) ** (1 + 2 * hard)
    p = p / p.sum()
    if n is None:
        return p
    y = np.zeros(n)
    y[:len(p)] = p[:n]
    return y


BANDS = (90, 180, 355, 710, 1400, 2800, 5600, 11000)


def burst(sec, r, level, t60, rise=0.0003):
    """Broadband impact drawn band by band (90, 180, 355, 710, 1.4k, 2.8k, 5.6k, 11k): level dB and ring time in ms."""
    n = N(sec)
    y = np.zeros(n)
    for fc, l, d in zip(BANDS, level, t60):
        if l < -70:
            continue
        s = white(n + 2000, r)
        s = signal.sosfilt(signal.butter(2, [fc / 1.42, min(fc * 1.42, 20500)], 'band', fs=SR, output='sos'), s)[2000:]
        a = min(rise * max(1.0, 700 / fc) + 0.00002, 0.02)
        e = decay(n, d / 1000) * np.clip(T(n) / a, 0, 1)
        y += s / rms(s) * e * db(l)
    return y


def grains(n, r, density, amp=None, power=2.2):
    """Sparse fibre clicks. density (per second) and amp may be curves. Heavy-tailed sizes, random signs."""
    d = np.broadcast_to(np.asarray(density, dtype=float), n) / SR
    hit = r.random(n) < d
    y = np.zeros(n)
    k = int(hit.sum())
    y[hit] = r.random(k) ** power * r.choice([-1.0, 1.0], k)
    return y if amp is None else y * amp


# ---------------------------------------------------------------- the room she visits
_IR = {}


def _room_ir(kind):
    """Small messy bedroom from image sources plus a short diffuse tail. Curtains, laundry, a bed: dark and dry."""
    if kind in _IR:
        return _IR[kind]
    r = rng('room ' + kind)
    size, tail, dark, first = {
        'bedroom': ((3.6, 3.1, 2.5), 0.24, 5200, 1.0),
        'dark': ((3.6, 3.1, 2.5), 0.34, 4200, 0.9),
        'hall': ((2.2, 7.5, 2.7), 0.75, 4800, 0.7),
        'shop': ((4.5, 5.0, 3.0), 0.42, 6500, 0.9),
        'street': ((9.0, 30.0, 16.0), 1.6, 2600, 0.35),
    }[kind]
    n = N(tail * 1.4 + 0.03)
    ir = np.zeros((n, 2))
    src = np.array([size[0] * 0.52, size[1] * 0.36, 1.0])
    for ear in (0, 1):
        mic = np.array([size[0] * 0.5 + (-0.12 if ear == 0 else 0.12), size[1] * 0.62, 1.15])
        direct = np.linalg.norm(src - mic)
        for i in range(-2, 3):
            for j in range(-2, 3):
                for k in range(-2, 3):
                    order = abs(i) + abs(j) + abs(k)
                    if order == 0 or order > 3:
                        continue
                    p = np.array([(-1) ** i * src[0] + (i if i % 2 == 0 else i + 0) * size[0] + (size[0] if i % 2 else 0),
                                  (-1) ** j * src[1] + j * size[1] + (size[1] if j % 2 else 0),
                                  (-1) ** k * src[2] + k * size[2] + (size[2] if k % 2 else 0)])
                    d = np.linalg.norm(p - mic)
                    at = (d - direct) / 343 * SR + r.normal(0, 4)
                    q = int(max(at, 8))
                    if q >= n - 40:
                        continue
                    g = first * 0.62 ** order * direct / d * r.choice([-1, 1])
                    w = np.exp(-np.arange(24) / (1.5 + 1.8 * order))
                    ir[q:q + 24, ear] += g * w / w.sum()
        t = T(n)
        tailn = colour(n, r, [(60, -14), (150, 0), (900, -3), (dark, -9), (12000, -28)])
        ir[:, ear] += tailn * 10 ** (-3 * t / tail) * np.clip((t - 0.006) / 0.02, 0, 1) * 0.035
    ir = hp(ir, 110)
    ir /= np.sqrt((ir ** 2).sum(axis=0).mean())
    _IR[kind] = ir
    return ir


def room(x, wet=-18.0, kind='bedroom', ch=2, trim=-62):
    """Put a dry sound into the room. wet = energy of the room against the dry sound in dB."""
    ir = _room_ir(kind)
    s = stereo(x) if x.ndim == 1 else x
    if ch == 1:
        w = signal.fftconvolve(s.mean(axis=1), ir.mean(axis=1) * 1.2)[:, None]
        dry = s.mean(axis=1, keepdims=True)
    else:
        w = np.stack([signal.fftconvolve(s[:, c], ir[:, c]) for c in (0, 1)], axis=1)
        dry = s
    y = w * db(wet)
    y[:len(dry)] += dry
    y = tail_cut(y, trim)
    return y[:, 0] if ch == 1 else y


def tail_cut(y, floor=-62):
    """Drop what is quieter than `floor` dB under the peak at the end."""
    a = np.abs(y) if y.ndim == 1 else np.abs(y).max(axis=1)
    k = np.nonzero(a > a.max() * db(floor))[0]
    return y[:min(len(y), k[-1] + 200)] if len(k) else y


def sat(x, drive=1.0):
    """Soft saturation, unity gain for small signals."""
    return np.tanh(x * drive) / drive


def wow(x, cents_curve):
    """Re-read a sound with a moving speed (tape)."""
    n = len(x)
    sp = cents(np.broadcast_to(cents_curve, n))
    pos = np.cumsum(sp) - sp[0]
    pos = pos[pos < n - 2]
    i = np.arange(n)
    return np.interp(pos, i, x) if x.ndim == 1 else np.stack([np.interp(pos, i, x[:, c]) for c in range(2)], axis=1)


# ---------------------------------------------------------------- finishing
def k_weight(x):
    y = signal.lfilter([1.5308412300498355, -2.6509799951536985, 1.1690790799210682], [1.0, -1.6636551132560204, 0.7125954280732254], x, axis=0)
    return signal.lfilter([1.0, -2.0, 1.0], [1.0, -1.9891696736297957, 0.9891990357870394], y, axis=0)


def lufs(x, win=0.4):
    """Loudest window in LUFS. A mono file counts as played by both speakers."""
    s = x[:, None] if x.ndim == 1 else x
    y = (k_weight(np.pad(s, ((0, N(0.05)), (0, 0)))) ** 2).sum(axis=1) * (2 if s.shape[1] == 1 else 1)
    n = min(len(y), N(win))
    c = np.concatenate([[0], np.cumsum(y)])
    return -0.691 + 10 * np.log10(max((c[n:] - c[:-n]).max() / N(win), 1e-12))


def true_peak(x):
    return float(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max())


def master(x, peak_db=-6.0, loud_db=None, fin=0.0008, fout=0.012, floor=-60, low=28, firm=0.0):
    """Remove DC and rumble, cut silence, set the level. Whichever of peak and loudness is stricter wins.
    firm: rounds off the very tips (1.3 takes about 3 dB off a hard click), so small sounds have body at the same peak."""
    if firm:
        x = np.tanh(x / np.abs(x).max() * firm)
    x = hp(np.concatenate([np.zeros((64,) + x.shape[1:]), x]), low)
    a = np.abs(x) if x.ndim == 1 else np.abs(x).max(axis=1)
    k = np.nonzero(a > a.max() * db(-46))[0]
    x = x[max(0, k[0] - N(0.0015)):]
    x = tail_cut(x, floor)
    x = fades(x, fin, min(fout, len(x) / SR * 0.3))
    g = db(peak_db) / true_peak(x)
    if loud_db is not None:
        g = min(g, float(db(loud_db - lufs(x))))
    return x * g


SHORTEST = 0.2         # seconds. ffmpeg (and every browser built on it) wants to see seven mp3 frames before it is sure that a file is an mp3; silence costs nothing


def save(x, rel, kbps=112):
    """Write public/audio/<rel>.mp3 (and a wav next to the scratch files for measuring)."""
    x = np.pad(x, ((0, max(0, N(SHORTEST) - len(x))),) + ((0, 0),) * (x.ndim - 1))
    w = TMP / (rel + '.wav')
    w.parent.mkdir(parents=True, exist_ok=True)
    sf.write(w, x, SR, subtype='FLOAT')
    o = OUT / (rel + '.mp3')
    o.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-compression_level', '0', '-joint_stereo', '1', str(o)], check=True)
    return o


def hook():
    return json.loads((Path(__file__).with_name('hook.json')).read_text())
