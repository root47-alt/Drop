"""Lumi's voice: a closed-mouth hum, built from the inside.

1. Glottis. Liljencrants-Fant flow pulses, one cycle at a time, each with its own length (jitter), strength (shimmer) and
   softness (Rd: 0.6 pressed, 1.2 speaking, 2.6 almost breath). Air noise rides on the open part of every cycle.
2. Tract. Throat, soft palate, nose, nostrils, sinuses, and the closed mouth as a side room, as a chain of tubes with real losses.
   The dip near 1000 Hz and the weak peaks above it come out of the geometry, nobody draws them. The tongue moves inside.
3. Gesture. Every mood is a little melody drawn in semitones around A3 (her speaking voice), with scoops, sag and late vibrato.

  python voice.py            render everything
  python voice.py happy sly  render some moods
"""
import sys
from dataclasses import dataclass, field, replace

import numpy as np
from numba import njit
from scipy import signal
from scipy.interpolate import PchipInterpolator

from sfx_core import SR, MAINS, N, T, colour, curve, db, drift, fades, hook, hp, hz, lag, lp, lufs, master, peak, rms, rng, room, save, shelf, stereo, svf, tail_cut, true_peak, white

REF = 220.0          # A3: everything in semitones is counted from here
OS = 4               # oversampling of the glottis

# ---------------------------------------------------------------- glottis
RD = np.arange(0.4, 3.61, 0.05)


def _lf_tables():
    """Shape numbers of the LF pulse for a cycle of length 1 and first harmonic of strength 1."""
    rows = []
    for rd in RD:
        ra, rk = (-1 + 4.8 * rd) / 100, (22.4 + 11.8 * rd) / 100
        rg = 1 / (4 * ((0.11 * rd / (0.5 + 1.2 * rk)) - ra) / rk)
        tp = 1 / (2 * rg)
        te = min(tp * (1 + rk), 0.97)
        ta = min(max(ra, 0.003), (1 - te) * 0.9)
        eps = 1 / ta
        for _ in range(200):
            eps = (1 - np.exp(-eps * (1 - te))) / ta
        wg = np.pi / tp
        t1 = np.linspace(0, te, 3000)
        t2 = np.linspace(te, 1, 3000)
        ret = np.trapezoid(-(np.exp(-eps * (t2 - te)) - np.exp(-eps * (1 - te))) / (eps * ta), t2)

        def area(al):
            e0 = -1 / (np.exp(al * te) * np.sin(wg * te))
            return np.trapezoid(e0 * np.exp(al * t1) * np.sin(wg * t1), t1) + ret
        lo, hi = -40.0, 120.0
        fl = area(lo)
        for _ in range(80):
            mid = (lo + hi) / 2
            fm = area(mid)
            if (fm > 0) == (fl > 0):
                lo, fl = mid, fm
            else:
                hi = mid
        al = (lo + hi) / 2
        e0 = -1 / (np.exp(al * te) * np.sin(wg * te))
        t = np.linspace(0, 1, 8192, endpoint=False)
        e = np.where(t < te, e0 * np.exp(al * t) * np.sin(wg * t), -(np.exp(-eps * (t - te)) - np.exp(-eps * (1 - te))) / (eps * ta))
        h1 = 2 * np.abs(np.fft.rfft(e)[1]) / 8192
        rows.append((te, wg, al, e0, eps, ta, h1, np.cumsum(e).max() / 8192))
    return np.array(rows)


_LF = None


def lf():
    global _LF
    if _LF is None:
        _LF = _lf_tables()
    return _LF


@njit(cache=True)
def _glottis(f0, amp, rd, jit, shim, fry, tab, rd0, rdstep, r1, r2, r3, sr):
    """Flow derivative and open-flow curve (0..1), cycle by cycle."""
    n = len(f0)
    e = np.zeros(n)
    flow = np.zeros(n)
    t0 = 0.0
    k = 0
    while t0 < n - 2 and k < len(r1):
        i = int(t0)
        if f0[i] <= 0:
            t0 += sr * 0.002
            continue
        per = sr / f0[i] * (1 + jit[i] * r1[k])
        a = amp[i] * (1 + shim[i] * r2[k])
        q = rd[i] + 0.012 * r3[k] * (1 + 6 * fry[i])
        if fry[i] > 0:           # creak: long, uneven cycles, every second one weak
            per *= 1 + fry[i] * (0.18 * r1[k] + (0.16 if k % 2 else -0.10))
            a *= 1 - fry[i] * (0.45 if k % 2 else 0.0)
        x = min(max((q - rd0) / rdstep, 0.0), len(tab) - 1.001)
        j = int(x)
        w = x - j
        te = tab[j, 0] * (1 - w) + tab[j + 1, 0] * w
        wg = tab[j, 1] * (1 - w) + tab[j + 1, 1] * w
        al = tab[j, 2] * (1 - w) + tab[j + 1, 2] * w
        ep = tab[j, 4] * (1 - w) + tab[j + 1, 4] * w
        ta = tab[j, 5] * (1 - w) + tab[j + 1, 5] * w
        h1 = tab[j, 6] * (1 - w) + tab[j + 1, 6] * w
        up = tab[j, 7] * (1 - w) + tab[j + 1, 7] * w
        e0 = -1.0 / (np.exp(al * te) * np.sin(wg * te))
        g = a / h1
        s = 0.0
        closed = 1.0          # share of the cycle that swings; the rest rests (long closed phase in creak)
        if fry[i] > 0:
            closed = 1.0 - 0.45 * fry[i]
        m = int(np.ceil(t0))
        while m < t0 + per and m < n:
            u = (m - t0) / per / closed
            if u < te:
                v = e0 * np.exp(al * u) * np.sin(wg * u)
            elif u < 1.0:
                v = -(np.exp(-ep * (u - te)) - np.exp(-ep * (1 - te))) / (ep * ta)
            else:
                v = 0.0
            s += v / per / closed
            e[m] += g * v
            flow[m] = max(s / up, 0.0)
            m += 1
        t0 += per
        k += 1
    return e, flow


# ---------------------------------------------------------------- tract
RHO, C, MU = 1.14e-3, 3.53e4, 1.86e-4      # air at body temperature, in centimetres and grams
NF = 2048
FR = np.linspace(0, SR / 2, NF + 1)
OM = 2 * np.pi * np.maximum(FR, 8.0)
DX = 0.5                                    # cm per slice


def _slice(area, girth, soft, rough=2.0):
    """Chain matrix of one slice: pressure and flow at the inner end from the outer end. rough: wet, hairy walls lose more."""
    s = 2 * np.sqrt(np.pi * area) * girth
    series = 1j * OM * RHO / area + rough * s / area ** 2 * np.sqrt(OM * RHO * MU / 2)
    shunt = 1j * OM * area / (RHO * C * C) + rough * s * 0.4 / (RHO * C * C) * np.sqrt(0.055e-3 * OM / (2 * 0.24 * RHO)) + soft * s / (1400 + 1j * (OM * 1.7 - 1.2e5 / OM))
    gam = np.sqrt(series * shunt)
    z0 = np.sqrt(series / shunt)
    ch, sh = np.cosh(gam * DX), np.sinh(gam * DX)
    return ch, z0 * sh, sh / z0, ch


def _sinus(vol, neck, length, q):
    """A sinus is a bottle: volume in cm3, neck area cm2, neck length cm."""
    l = RHO * (length + 0.8 * np.sqrt(neck)) / neck
    c = vol / (RHO * C * C)
    w0 = 1 / np.sqrt(l * c)
    return w0 * l / q + 1j * OM * l + 1 / (1j * OM * c)


NOSE = np.array([2.24, 1.67, 1.35, 1.59, 2.6, 3.96, 4.83, 5.24, 5.24, 5.06, 4.7, 4.3, 3.91, 3.69, 3.73, 3.95, 3.8, 3.25, 2.59, 2.06])   # both sides, nostril to palate
GIRTH = np.array([1.5, 1.6, 1.9, 2.4, 2.8, 3.1, 3.2, 3.2, 3.2, 3.1, 3.0, 2.8, 2.4, 1.8, 1.4, 1.2, 1.1, 1.1, 1.1, 1.1])
THROAT = np.array([1.93, 1.75, 1.51, 1.19, 0.85, 0.62, 0.49, 0.43, 0.4, 0.38, 0.37, 0.19, 0.13, 0.14])                              # palate to glottis
MOUTH_LOW = np.array([0.16, 0.12, 0.15, 0.28, 0.57, 0.99, 1.43, 1.8, 2.03, 2.16, 2.11, 2.0, 1.86, 1.54, 0.99])                # palate to closed lips: a held yawn
MOUTH_HIGH = np.array([1.0, 0.7, 0.45, 0.35, 0.3, 0.3, 0.35, 0.45, 0.7, 1.0, 1.3, 1.4, 1.3, 1.0, 0.7])                      # tongue against the roof
ROUGH = 1.45
SIDE = ((11.0, 9.5, 0.056, 0.6, 3.5), (10.0, 11.3, 0.067, 0.6, 3.0), (9.0, 3.6, 0.0275, 0.9, 3.5), (13.0, 3.1, 0.0334, 0.4, 4.0))  # slice, volume, neck, length, Q


def tract(tongue=0.15, throat=1.0, nostril=0.7, palate=1.0, scale=0.925, cheeks=1.0, skin=1.04):
    """Transfer from flow at the glottis to flow at the nostrils, and from hiss in the nose to the nostrils. Complex, on FR."""
    global DX
    keep, DX = DX, 0.5 * scale
    try:
        a = NOSE.copy()
        a[:4] *= nostril
        a[-2:] *= palate
        r = np.sqrt(a[0] / 2 / np.pi)
        zr = RHO * C / a[0] * ((OM / C * r) ** 2 / 2 + 1j * 8 * OM / C * r / (3 * np.pi))
        p, u = zr, np.ones_like(OM, dtype=complex)
        hiss = None
        side = {int(s[0]): s for s in SIDE}
        front = None
        for i in range(len(a)):
            ch, b, c, d = _slice(a[i], GIRTH[i], 0.12, ROUGH)
            p, u = ch * p + b * u, c * p + d * u
            if i in side:
                u = u + p / _sinus(*side[i][1:])
            if i == 3:
                front = (p.copy(), u.copy())       # looking out from the nasal valve
        # closed mouth, seen from the palate
        m = np.exp(np.log(MOUTH_LOW) * (1 - tongue) + np.log(MOUTH_HIGH) * tongue)
        pm, um = np.ones_like(OM, dtype=complex), 2.5 * cheeks / (900 + 1j * (OM * 2.0 - 0.9e5 / OM)) + 0j
        for x in m[::-1]:
            ch, b, c, d = _slice(x, 1.15, 0.9 * cheeks)
            pm, um = ch * pm + b * um, c * pm + d * um
        # the closed lips and cheeks sing along a little: this fills the holes the side room makes
        lips = p / pm * 26.0 * skin / (900 + 1j * (OM * 2.0 - 0.9e5 / OM))
        u = u + p * um / pm
        for x in THROAT * np.concatenate([np.full(10, throat), np.ones(4)]):
            ch, b, c, d = _slice(x, 1.1, 0.8)
            p, u = ch * p + b * u, c * p + d * u
        u = u + p / (RHO * C / 0.09 + 1j * OM * RHO * 0.4 / 0.09)      # the open glottis leaks a little
        h = (1 + lips) / u
        # hiss made at the nasal valve: pressure source in series between the front and everything behind it
        pb, ub = np.ones_like(OM, dtype=complex), RHO * C / 0.09 * 0 + 1 / (RHO * C / 0.6 + 1j * OM * RHO * 1.0 / 0.6)
        for x in (THROAT * throat)[::-1]:
            ch, b, c, d = _slice(x, 1.1, 0.8)
            pb, ub = ch * pb + b * ub, c * pb + d * ub
        ub = ub + pb * um / pm
        for i in range(len(a) - 1, 3, -1):
            ch, b, c, d = _slice(a[i], GIRTH[i], 0.12, ROUGH)
            pb, ub = ch * pb + b * ub, c * pb + d * ub
            if i in side:
                ub = ub + pb / _sinus(*side[i][1:])
        zf, zb = front[0] / front[1], pb / ub
        hiss = 1 / front[1] / (zf + zb) * RHO * C
        return h, hiss
    finally:
        DX = keep


_TR = {}


def _filters(key):
    """Transfer curves for a rounded posture, kept for the next time."""
    if key not in _TR:
        to, th, no, pa, sc = (k / 100 for k in key)
        h, s = tract(to, th, no, pa, sc)
        roof = 1 / (1 + (FR / 11500) ** 6)                       # nothing much leaves a nose above 11 kHz
        _TR[key] = (h * roof, s * roof * 1j * OM / (OM + 2 * np.pi * 900))
    return _TR[key]


def _through(parts, post):
    """Send signals through the moving tract. parts: [(signal, 0 voice path | 1 nose hiss path)], post: posture per hop."""
    hop, win, size = 176, 352, 2 * NF
    n = len(parts[0][0])
    out = np.zeros(n + size)
    w = np.hanning(win + 1)[:win]
    for k in range(len(post)):
        i = k * hop - hop
        f = _filters(tuple(post[k]))
        acc = 0
        for x, path in parts:
            seg = np.zeros(win)
            a, b = max(i, 0), min(i + win, n)
            if a >= b:
                continue
            seg[a - i:b - i] = x[a:b]
            acc = acc + np.fft.rfft(seg * w, size) * f[path]
        if np.isscalar(acc):
            continue
        y = np.fft.irfft(acc, size)
        j = max(i, 0)
        out[j:i + size] += y[j - i:size - 0][:len(out[j:i + size])]
    return out[:n]


# ---------------------------------------------------------------- sudden air
def gasp(sec, r, throat=(560, 680, 520)):
    """Air torn inwards. The throat is wide open and stiff for a moment, so it rings: thin lines in the hiss near 600, 1700, 3000 and 4100 Hz.
    (With soft, wide formants it is only noise. That was measured on real gasps.)"""
    k = N(sec + .10)
    t = T(k)
    e = np.clip(t / .028, 0, 1) ** .8 * 10 ** (-2.2 * np.clip((t - (sec - .05)) / .15, 0, 1)) * np.clip((sec + .10 - t) / .02, 0, 1)
    f = curve([(0, throat[0]), (sec * .45, throat[1]), (sec, throat[2]), (sec + .10, throat[2] * .95)], k, min(.02, sec / 4)) * (1 + .02 * drift(k, r, 14, 1))
    y = .33 * colour(k, r, [(150, -30), (400, -8), (900, -2), (2500, 0), (5000, 0), (9000, -5), (14000, -16)])
    for at, q, g in ((f, 22, 1.0), (1720 + 1.1 * (f - 600), 14, .55), (2950 + .6 * (f - 600), 16, .38), (4100 + 0 * f, 12, .5), (5600 + 0 * f, 8, .45)):
        b = svf(white(k, r), at, q, 'band')
        y += g * b / rms(b)
    return y * e * (1 + .08 * drift(k, r, 30, 1)) / rms(y) * .36


# ---------------------------------------------------------------- one hum
@dataclass
class Hum:
    """Curves are [(seconds, value), ...]. Time 0 is the first voiced moment; breath may come before it."""
    st: list                                                  # pitch in semitones above A3
    amp: list                                                 # loudness in dB
    rd: list = field(default_factory=lambda: [(0, 1.15)])     # 0.7 firm, 1.1 warm, 2.4 breathy
    asp: list = field(default_factory=lambda: [(0, -42)])     # air in the voice, dB against the voice
    fry: list = field(default_factory=lambda: [(0, 0)])       # creak 0..1
    tongue: list = field(default_factory=lambda: [(0, .15)])
    palate: list = field(default_factory=lambda: [(0, 1.0)])
    nostril: list = field(default_factory=lambda: [(0, .7)])
    throat: list = field(default_factory=lambda: [(0, 1.0)])
    vib: tuple = (9, 0, 5.5)                                  # starts at, depth in cents, rate
    breath: list = field(default_factory=list)                # (start, length, dB, 'in' | 'out')
    stops: list = field(default_factory=list)                 # (time, length, click dB): the throat closes for a moment
    jit: float = 0.0008
    shim: float = 0.007
    round: float = 0.035                                      # how lazily the pitch moves
    drift: float = 15.0                                       # slow wander in cents
    end: float = 0.0                                          # total voiced length, last amp point if 0


def pitch_curve(h, n, r, lead):
    t = T(n) - lead
    p = np.array(h.st, dtype=float)
    c = PchipInterpolator(p[:, 0], p[:, 1])(np.clip(t, p[0, 0], p[-1, 0])) if len(p) > 1 else np.full(n, p[0, 1])
    c = lag(c, h.round)
    c = c + drift(n, r, 3.0, h.drift / 100) + drift(n, r, 11.0, 0.018)
    at, depth, rate = h.vib
    if depth:
        k = np.clip((t - at) / 0.28, 0, 1)
        k = k * k * (3 - 2 * k)
        ph = 2 * np.pi * np.cumsum(rate * (1 + drift(n, r, 1.5, 0.05))) / SR + r.uniform(0, 6.28)
        c = c + k * depth / 100 * np.sin(ph) * (1 + drift(n, r, 2, 0.15))
        h._vib = k * depth * np.sin(ph + 0.6)
    else:
        h._vib = np.zeros(n)
    return c


def _pts(p, n, lead, smooth=0.02):
    return curve([(a + lead, b) for a, b in p], n, smooth)


# Her throat, added to every curve. Without it the band from 700 to 1400 Hz stands 5 dB higher than in recordings of real women humming at this pitch, and the voice honks.
WIDE, NARROW, AIR, SOFT, LOOSE = .7, -.2, 4.0, .12, 1.3        # throat wider, nostrils narrower, more air (dB), softer glottis (Rd), more wander in the pitch


def _more(p, d, lo=-1e9, hi=1e9):
    return [(t, min(hi, max(lo, v + d))) for t, v in p]


def sing(h, r, bright=0.0):
    """Dry mono voice. Returns (signal, seconds of lead-in before time 0)."""
    h = replace(h, throat=_more(h.throat, WIDE), nostril=_more(h.nostril, NARROW, .3, 1), asp=_more(h.asp, AIR, hi=-8), rd=_more(h.rd, SOFT), drift=h.drift * LOOSE)
    lead = max([0.03] + [-b[0] + 0.02 for b in h.breath])
    last = h.end or h.amp[-1][0]
    n = N(lead + max([last] + [b[0] + b[1] for b in h.breath]) + 0.16)
    st = pitch_curve(h, n, r, lead)
    f0 = REF * 2 ** (st / 12)
    fry = np.clip(_pts(h.fry, n, lead, 0.03), 0, 1)
    f0 = f0 * (1 - fry) + fry * np.minimum(f0, 78 + 9 * drift(n, r, 6, 1.0))
    a = _pts(h.amp, n, lead, 0.016)
    a = a + drift(n, r, 2.6, 0.7) + drift(n, r, 14, 0.10) + h._vib * 0.018
    t = T(n) - lead
    g = db(a)
    g = np.where((t < h.amp[0][0]) | (t > last), 0.0, g)
    for at, ln, _ in h.stops:
        shut = np.clip(np.minimum((t - at) / 0.010 + 1, (at + ln - t) / 0.014 + 1), 0, 1)
        g = g * (1 - (0.5 - 0.5 * np.cos(np.pi * shut)))
    g = lag(g, 0.008)
    rd = _pts(h.rd, n, lead, 0.03) + 0.05 * drift(n, r, 3, 1.0)
    # glottis at four times the rate, then down again
    m = n * OS
    up = lambda x: np.interp(np.arange(m) / OS, np.arange(n), x)
    cyc = int(n / SR * 900) + 50
    on = (g > 1e-4)
    f0v = np.where(on, f0, 0)
    e, fl = _glottis(up(f0v), up(g), np.clip(up(rd), 0.5, 3.5), up(h.jit * (1 + 1.5 * fry)), up(h.shim * (1 + 2 * fry)), up(fry), lf(), RD[0], RD[1] - RD[0], np.clip(r.standard_normal(cyc), -2.5, 2.5), np.clip(r.standard_normal(cyc), -2.5, 2.5), r.standard_normal(cyc), float(SR * OS))
    e = signal.resample_poly(e, 1, OS)[:n]
    fl = np.clip(signal.resample_poly(fl, 1, OS)[:n], 0, 1.2)
    # air rides on the open glottis
    air = colour(n, r, [(100, -26), (300, -12), (900, -2), (2500, 0), (5000, -3), (9000, -10), (14000, -22)])
    asp = db(_pts(h.asp, n, lead, 0.02)) * g * (0.25 + 0.95 * fl) * air * 1.6
    # little throat clicks at glottal stops
    for at, ln, cl in h.stops:
        if cl > -60:
            i = N(at + ln + lead)
            k = N(0.004)
            e[i:i + k] += -np.hanning(2 * k)[k:][:len(e[i:i + k])] * db(cl) * 0.6
    # breath through the nose
    puff, burst = np.zeros(n), np.zeros(n)
    for at, ln, lv, way in h.breath:
        i = N(at + lead) if at + lead > 0 else 0
        k = min(N(ln), n - i)
        u = np.arange(k) / k
        if way == 'in':
            env = np.where(u < .78, np.sin(np.pi / 2 * np.minimum(u / .78, 1)) ** 1.7, np.cos(np.pi / 2 * np.clip((u - .78) / .22, 0, 1)) ** 1.2)
            c = colour(k, r, [(100, -14), (260, -3), (520, 0), (900, -3), (1500, -2), (2600, -6), (4200, -11), (7000, -20), (12000, -34)])
            c = c * .75 + svf(c, 700 + 1100 * env, 1.6, 'band') * 1.1
        elif way == 'gasp':
            x = db(lv) * gasp(ln, r)
            burst[i:i + len(x)] += x[:n - i]
            continue
        else:
            env = np.minimum(u / 0.10, 1) * (1 - u) ** 1.7
            c = colour(k, r, [(100, -8), (300, 0), (900, -2), (1800, -4), (4000, -11), (7000, -19), (12000, -28)])
        puff[i:i + k] += c * env * db(lv) * (1 + 0.12 * drift(k, r, 25, 1.0))
    hop = 176
    nf = n // hop + 2
    at = np.minimum(np.arange(nf) * hop, n - 1)
    step = lambda p, q: np.round(_pts(p, n, lead, 0.04)[at] * 200 / q) * q / 2
    hi = np.clip(1 - 0.0035 * (np.convolve(st, np.ones(441) / 441, 'same')[at] - 2), 0.93, 1.05) * 92.5      # the larynx climbs with the pitch
    post = np.stack([step(h.tongue, 4), step(h.throat, 5), step(h.nostril, 4), step(h.palate, 5), np.round(hi * 4) / 4], axis=1)
    y = _through([(e + asp, 0), (puff, 1)], post) + burst
    y = hp(y, 90)
    y = peak(y, 1010, -4.0, 1.1)                              # less honk
    y = shelf(lp(y, 9500, 1), 4300, -5.0)                     # skin and distance
    y = shelf(peak(y, 520, 4.5, .8), 6000, -4.0)              # the second overtone is what a phone can play of her
    if bright:
        y = shelf(y, 1400, bright)
    return y, lead


# test gestures that copy the outline of two real hums, only used for measuring
TEST = {
    'question': Hum(st=[(0, -.4), (.1, -.6), (.25, -1.3), (.34, -1), (.42, 3.5), (.5, 10), (.58, 12)], amp=[(0, -30), (.04, -4), (.12, 0), (.42, 0), (.5, -4), (.58, -22), (.62, -45)], rd=[(0, 1.5), (.1, 1.05), (.45, 1.2), (.6, 2.2)]),
    'pensive': Hum(st=[(0, 7.6), (.1, 7), (.3, 2.5), (.5, -2), (.65, -4), (.78, -4)], amp=[(0, -26), (.04, -5), (.15, -2), (.35, 0), (.6, -2), (.74, -12), (.8, -40)], rd=[(0, 1.4), (.1, 1.0), (.6, 1.1), (.8, 2.2)], breath=[(.74, .5, -24, 'out')]),
}


# ---------------------------------------------------------------- drawing gestures
ONSET = {'soft': (.060, 2.1, -30), 'h': (.034, 1.9, -26), 'v': (.045, 2.4, -13), 'firm': (.020, 1.2, -40), 'stop': (.009, .95, -42)}     # rise time, Rd, air
ENDING = {'fade': (.120, 2.3), 'open': (.065, 1.9), 'cut': (.018, 1.2), 'puff': (.040, 1.8), 'hang': (.200, 2.1)}


def phrase(*syls, rd=1.1, air=-42, swell=(.45, 3.0, 2.2), **kw):
    """Hum from syllables: (start, length, [(share of the syllable, semitone), ...], dB, onset, ending).
    swell: where the loudest moment sits, dB lost by the end, dB still missing at the start."""
    st, amp, rdc, asp, br, stops = [], [], [], [], list(kw.pop('breath', [])), []
    for i, (t, d, pts, lv, on, off) in enumerate(syls):
        up, r0, a0 = ONSET[on]
        dn, r1 = ENDING[off]
        up, dn = min(up, d * .4), min(dn, d * .55)
        for u, v in pts:
            x = t + u * d
            if st and x <= st[-1][0]:
                x = st[-1][0] + .004
            st.append((x, v))
        if amp and t - amp[-1][0] < .004:                      # sung on without a gap: only a small dent
            amp[-2:] = [(t - .02, lv - 3.5)]
            rdc[-1:] = []
            amp += [(t + .03, lv - .5)]
        else:
            amp += [(t, lv - 16 if on == 'v' else -56), (t + up * .45, lv - 9), (t + up, lv - swell[2])]
        rdc += [(t, r0), (t + max(up * 1.6, .05), rd)]
        asp += [(t, a0), (t + max(up * 1.6, .05), air)]
        top = min(max(t + d * swell[0], t + up + .008), t + d - dn - .004)
        on_ = i + 1 < len(syls) and syls[i + 1][4] == 'v'       # the next one starts with a voiced h: the voice opens but does not stop
        amp += [(max(top, t + up + .006), lv), (max(t + d - dn, t + up + .012), lv - swell[1]), (t + d - dn * .35, lv - (10 if on_ else 13)), (t + d, lv - 17 if on_ else -56)]
        rdc += [(t + d - dn, rd + .05), (t + d, 2.4 if on_ else r1)]
        asp += [(t + d - dn, air), (t + d, -13 if on_ else max(air, -30))]
        if on in 'hv':
            br.append((t - .062, .095, lv - (25 if on == 'h' else 28), 'out'))
        if on == 'stop':
            stops.append((t - .012, .012, lv - 22))
        if off == 'puff':
            br.append((t + d - .045, .17, lv - 17, 'out'))
    mono = lambda p: [q for i, q in enumerate(p) if i == 0 or q[0] > p[i - 1][0] + 1e-6]
    srt = lambda p: mono(sorted(p, key=lambda q: q[0]))
    return Hum(st=srt(st), amp=srt(amp), rd=srt(rdc), asp=srt(asp), breath=br, stops=stops, **kw)


def murmur(*beats, rd=1.08, air=-40, end='fade', mouth=(.05, .75, .25, .6, .1, .8, .3), **kw):
    """Talking with the mouth shut. The voice goes on through the whole sentence, every syllable is a small hill, and the tongue forms words nobody hears.
    beats: (length, semitone at the accent, dB, dip in dB before it)."""
    st, amp, tongue, rdc = [], [], [], [(0, 2.0), (.05, rd)]
    t = 0.0
    for i, (d, s, lv, dip) in enumerate(beats):
        if i == 0:
            amp += [(0, -56), (min(.022, d * .25), lv - 10), (d * .42, lv)]
            st += [(0, s - 1.0), (d * .40, s + .25)]
        else:
            amp += [(t - .008, lv - dip), (t + d * .38, lv)]
            st += [(t + d * .36, s + .25)]
        amp += [(t + d * .66, lv - 1.2)]
        st += [(t + d * .82, s - .55)]
        tongue += [(t + d * .10, mouth[i % len(mouth)]), (t + d * .70, mouth[i % len(mouth)] * .8 + .1)]
        t += d
    dn, r1 = ENDING[end]
    last = beats[-1][2]
    amp += [(t - dn * .30, last - 7), (t + .02, -56)]
    rdc += [(max(t - dn, .06), rd + .05), (t, r1)]
    mono = lambda p: [q for i, q in enumerate(sorted(p)) if i == 0 or q[0] > sorted(p)[i - 1][0] + 1e-4]
    return Hum(st=mono(st), amp=mono(amp), rd=mono(rdc), asp=[(0, -30), (.05, air), (max(t - dn, .06), air), (t, -30)], tongue=mono(tongue), round=.024, drift=12, **kw)


def moods():
    """Every mood is recognisable from its melody alone. Four takes each, never the same length."""
    P = phrase
    return {
        # up, and pleased about it
        'happy': [
            P((0, .13, [(0, .5), (1, 2)], -4, 'soft', 'open'), (.165, .40, [(0, 4), (.25, 8), (.6, 7.4), (1, 5.4)], 0, 'v', 'fade'), rd=1.0),
            P((0, .64, [(0, .5), (.14, 2.2), (.42, 9.4), (.62, 8.6), (1, 4.8)], 0, 'soft', 'fade'), rd=1.0, vib=(.34, 26, 6.1)),
            P((0, .13, [(0, 0), (.6, 1.3), (1, 1)], -3, 'firm', 'open'), (.165, .13, [(0, 3), (.6, 4.9), (1, 4.6)], -2, 'v', 'open'), (.33, .38, [(0, 5.4), (.3, 8), (.7, 7.4), (1, 5)], 0, 'v', 'fade'), rd=1.02),
            P((0, .92, [(0, 1.4), (.1, 3), (.34, 3.2), (.5, 7.2), (.82, 7), (1, 8.6)], 0, 'soft', 'fade'), rd=1.08, vib=(.52, 30, 5.7), tongue=[(0, .3), (.4, .05), (.9, .2)]),
        ],
        # a question rises
        'curious': [
            P((0, .40, [(0, -.6), (.28, -1.8), (.45, -1), (.72, 7.4), (.9, 10.6), (1, 11)], 0, 'h', 'open'), rd=1.05, swell=(.62, 5, 3)),
            P((0, .62, [(0, .4), (.32, -1), (.52, -1.4), (.76, 6.6), (.92, 10), (1, 10.4)], 0, 'soft', 'open'), rd=1.08, swell=(.7, 4.5, 2), tongue=[(0, .1), (.35, .1), (.6, .5)]),
            P((0, .13, [(0, 1.4), (1, 0)], -5, 'soft', 'open'), (.19, .42, [(0, -1.4), (.28, -2), (.62, 4.6), (.86, 9), (1, 9.6)], 0, 'v', 'open'), rd=1.05, swell=(.6, 4.5, 2.5)),
            P((0, .90, [(0, 2.4), (.28, -1.4), (.5, -2.2), (.72, 3), (.9, 8.6), (1, 9)], 0, 'soft', 'open'), rd=1.12, swell=(.7, 4, 3), breath=[(-.30, .26, -25, 'in')], tongue=[(0, 0), (.4, .7), (.9, .1)]),
        ],
        # slides down and ends in a creak
        'sly': [
            P((0, .82, [(0, 3.4), (.12, 5.2), (.45, 1.6), (.75, -4), (1, -7)], 0, 'soft', 'open'), rd=.92, fry=[(0, 0), (.58, 0), (.70, .9), (.82, 1)], tongue=[(0, .05), (.8, .6)]),
            P((0, .98, [(0, 1), (.2, 1.4), (.36, 6.4), (.6, 2.2), (.85, -4.4), (1, -7)], 0, 'soft', 'open'), rd=.95, fry=[(0, 0), (.74, 0), (.86, .9), (1, 1)], tongue=[(0, .5), (.4, .0), (.98, .7)]),
            P((0, .13, [(0, 2.4), (.4, 3.4), (1, 1.4)], -4, 'h', 'open'), (.19, .13, [(0, 1), (.4, 2.2), (1, 0)], -3, 'h', 'open'), (.38, .44, [(0, 1.6), (.2, 1.8), (.7, -4), (1, -7)], 0, 'h', 'open'), rd=.95, fry=[(0, 0), (.62, 0), (.72, .8), (.82, 1)]),
            P((0, 1.06, [(0, -1.6), (.22, 3.6), (.42, .2), (.55, 1.6), (.82, -4), (1, -7)], 0, 'soft', 'open'), rd=.9, fry=[(0, 0), (.80, 0), (.92, .9), (1.06, 1)], tongue=[(0, .6), (.25, 0), (.6, .5), (1, .8)]),
        ],
        # a chain of short pulses through the nose
        'giggle': [
            P(*[(t, d, [(0, p - 1), (.35, p + .8), (1, p - 2)], g, o, 'open') for t, d, p, g, o in ((0, .095, 7.0, -2, 'h'), (.150, .095, 6.3, 0, 'v'), (.300, .09, 4.8, -2, 'v'), (.455, .12, 2.6, -5, 'v'))], rd=1.35, air=-32),
            P(*[(t, d, [(0, p - 1.5), (.4, p + .6), (1, p - 2)], g, o, 'open') for t, d, p, g, o in ((0, .10, 3.2, -4, 'h'), (.165, .11, 7.6, 0, 'v'), (.335, .14, 4.8, -3, 'v'))], rd=1.3, air=-32),
            P(*[(t, d, [(0, p - .8), (.35, p + .7), (1, p - 1.8)], g, o, 'open') for t, d, p, g, o in ((0, .075, 7.6, -4, 'h'), (.125, .075, 8.0, -1, 'v'), (.250, .075, 6.8, 0, 'v'), (.378, .075, 5.2, -3, 'h'), (.515, .10, 3.0, -7, 'h'))], rd=1.4, air=-31, breath=[(.63, .24, -23, 'in')]),
            P((.13, .08, [(0, 5), (.4, 6.6), (1, 4)], -3, 'h', 'open'), (.260, .08, [(0, 4.6), (.4, 6), (1, 3.4)], -2, 'v', 'open'), (.405, .08, [(0, 3), (.4, 4.4), (1, 2)], -5, 'v', 'open'), (.60, .21, [(0, 2), (.4, 5), (1, 9.5)], -1, 'h', 'open'), rd=1.3, air=-32, breath=[(0, .11, -12, 'out')]),
        ],
        # low, slow, and very pleased with herself: the light is out, and her lips get a picture of their own (not in the brief)
        'laugh': [
            P((0, .12, [(0, .6), (.4, 2.2), (1, .4)], -4, 'h', 'open'), (.175, .12, [(0, 2.4), (.4, 4.2), (1, 1.8)], -2, 'v', 'open'), (.35, .12, [(0, 4), (.4, 6), (1, 3.4)], -1, 'v', 'open'), (.53, .36, [(0, 6), (.18, 8.8), (.5, 5.4), (1, -2.6)], 0, 'v', 'open'), rd=.98, air=-38, fry=[(0, 0), (.76, 0), (.86, .8), (.90, 1)]),
            P((0, .10, [(0, 3), (.4, 4.6), (1, 2.6)], -4, 'h', 'open'), (.145, .10, [(0, 2.4), (.4, 3.8), (1, 2)], -3, 'v', 'open'), (.29, .10, [(0, 1.8), (.4, 3), (1, 1)], -3, 'v', 'open'), (.45, .40, [(0, 1), (.30, 6.6), (.55, 7.2), (1, 2.4)], 0, 'v', 'fade'), rd=1.0, air=-38, vib=(.62, 34, 7.2)),
            P((0, .16, [(0, 7), (.3, 8), (1, 5)], -1, 'h', 'open'), (.215, .15, [(0, 4.6), (.3, 5.6), (1, 2.8)], -1, 'v', 'open'), (.42, .14, [(0, 2.2), (.3, 3.2), (1, .6)], -2, 'v', 'open'), (.615, .24, [(0, 0), (.3, .8), (1, -3.6)], -2, 'v', 'open'), rd=.96, air=-37, fry=[(0, 0), (.70, 0), (.78, .7), (.86, 1)]),
        ],
        # mostly air
        'gasp': [
            P((.215, .13, [(0, 4), (.5, 8.6), (1, 9.4)], -11, 'soft', 'cut'), rd=1.7, air=-20, breath=[(0, .19, 0, 'gasp')]),
            P((0, .060, [(0, 3), (1, 7.6)], -6, 'stop', 'open'), (.31, .10, [(0, 7), (1, 9)], -14, 'soft', 'cut'), rd=1.7, air=-22, breath=[(.075, .22, 0, 'gasp')]),
            P((.36, .11, [(0, 6), (.5, 9.6), (1, 10)], -12, 'soft', 'cut'), rd=1.7, air=-20, breath=[(0, .085, -6, 'gasp'), (.135, .20, 0, 'gasp')]),
            P((.29, .17, [(0, 6.4), (.35, 7), (1, 2.6)], -8, 'h', 'open'), rd=1.7, air=-24, breath=[(0, .25, 0, 'gasp'), (.46, .24, -20, 'out')]),
        ],
        # short, falls, ends in a huff
        'sulk': [
            P((0, .25, [(0, 2.6), (.2, 3), (1, -5)], 0, 'stop', 'puff'), rd=.96),
            P((0, .33, [(0, 1.6), (.35, 1.2), (1, -4.8)], 0, 'stop', 'cut'), rd=.88, tongue=[(0, .5), (.3, .9)]),
            P((0, .11, [(0, 2), (1, .4)], -4, 'stop', 'open'), (.15, .25, [(0, 3.6), (.25, 3.2), (1, -4)], 0, 'stop', 'puff'), rd=.92),
            P((0, .44, [(0, 1.0), (.3, .6), (.7, -2.2), (1, -4.6)], 0, 'stop', 'puff'), rd=1.0, tongue=[(0, .8), (.4, .4)]),
        ],
        # small minor falls, breathy, a little unsteady
        'sad': [
            P((0, .98, [(0, 3.4), (.1, 5), (.35, 4.4), (.55, 1), (.85, -.4), (1, -1.6)], 0, 'soft', 'hang'), rd=1.6, air=-29, vib=(.30, 24, 6.4), drift=20, breath=[(.86, .42, -25, 'out')]),
            P((0, 1.08, [(0, 1.6), (.16, 2.8), (.38, 2.2), (.47, 5.4), (.56, 3), (.8, -.6), (1, -2.2)], 0, 'soft', 'hang'), rd=1.65, air=-28, vib=(.62, 22, 6.0), drift=20),
            P((0, .36, [(0, 5.8), (.25, 7), (1, 6.4)], -2, 'soft', 'open'), (.36, .56, [(0, 5), (.25, 3), (.7, 2.8), (1, 1.4)], -3, 'soft', 'hang'), rd=1.7, air=-28, vib=(.55, 20, 6.0), drift=16),
            P((0, .74, [(0, -.4), (.2, .2), (.7, -2.6), (1, -4)], -1, 'soft', 'hang'), rd=1.85, air=-25, drift=22, breath=[(-.36, .30, -23, 'in'), (.60, .50, -20, 'out')]),
        ],
        # slow, wide, low
        'sleepy': [
            P((0, 1.08, [(0, -3), (.25, 2.4), (.45, 4.6), (.75, -1.8), (1, -6)], 0, 'soft', 'hang'), rd=1.75, air=-28, throat=[(0, 1), (.4, 1.7), (1, 1)], tongue=[(0, .3), (.4, 0), (1, .3)], breath=[(.92, .42, -22, 'out')]),
            P((0, .78, [(0, -3), (.3, -3.2), (.7, -4.6), (1, -7)], 0, 'soft', 'fade'), rd=1.7, air=-28, fry=[(0, 0), (.45, 0), (.62, .7), (.78, .9)], breath=[(-.44, .38, -22, 'in')]),
            P((0, .34, [(0, -1.4), (.4, .4), (1, -1.6)], -3, 'soft', 'open'), (.46, .56, [(0, -2.6), (.3, -1.6), (1, -5.4)], -2, 'soft', 'hang'), rd=1.8, air=-27, throat=[(0, 1.3)]),
            P((.40, .62, [(0, -4), (.35, -2.4), (.7, -3), (1, -5)], -2, 'soft', 'hang'), rd=1.9, air=-25, breath=[(-.05, .42, -17, 'in'), (.92, .40, -21, 'out')]),
        ],
        # mm-hm: low, high, and the voice opens in between without stopping
        'yes': [
            P((0, .17, [(0, 0), (.4, -.6), (1, -1.4)], -3, 'soft', 'open'), (.225, .28, [(0, 1.6), (.3, 4.4), (.7, 4.8), (1, 4)], 0, 'v', 'open'), rd=1.05),
            P((0, .12, [(0, 1.4), (1, .4)], -3, 'firm', 'open'), (.165, .21, [(0, 3), (.4, 6.2), (1, 5.4)], 0, 'v', 'open'), rd=1.0),
            P((0, .23, [(0, -1.4), (.4, -2.4), (1, -2.8)], -3, 'soft', 'open'), (.295, .36, [(0, -.4), (.35, 3.4), (.7, 4.4), (1, 6)], 0, 'v', 'open'), rd=1.12, tongue=[(0, .3), (.5, .05)]),
            P((0, .13, [(0, 1.6), (1, 2)], -4, 'firm', 'open'), (.18, .27, [(0, 5), (.25, 7.2), (1, 1.6)], 0, 'v', 'open'), rd=.98),
        ],
        # mm-mm: high, low, the throat shuts between
        'no': [
            P((0, .15, [(0, 4.6), (.5, 5), (1, 3.8)], -1, 'firm', 'cut'), (.205, .28, [(0, .8), (.4, 0), (1, -2.4)], 0, 'stop', 'fade'), rd=1.02),
            P((0, .19, [(0, 2.2), (.5, 2.8), (1, 1.4)], -1, 'soft', 'cut'), (.255, .34, [(0, -1.4), (.4, -2), (1, -4)], 0, 'stop', 'fade'), rd=1.0, tongue=[(0, .4), (.5, .1)]),
            P((0, .13, [(0, 3), (1, 2.6)], -2, 'firm', 'cut'), (.185, .13, [(0, 0), (1, -.6)], -2, 'stop', 'cut'), (.37, .32, [(0, 2.4), (.3, 3), (1, -.6)], 0, 'stop', 'fade'), rd=1.02),
            P((0, .11, [(0, 6), (1, 5)], -1, 'firm', 'cut'), (.165, .24, [(0, 2), (.3, 1.4), (1, -3)], 0, 'stop', 'puff'), rd=.96),
        ],
        # thinking: level, long, undecided
        'hmm': [
            P((0, .90, [(0, .4), (.12, -.8), (.4, -1.2), (.6, -.6), (.85, -1.4), (1, -2.4)], 0, 'h', 'fade'), rd=1.12, tongue=[(0, 0), (.45, .5), (.9, .2)]),
            P((0, 1.05, [(0, -1), (.3, -1.8), (.55, -2.2), (.75, .8), (.9, 1.4), (1, 1)], 0, 'h', 'fade'), rd=1.15, tongue=[(0, .2), (.5, .8), (1, .1)]),
            P((0, .72, [(0, -2), (.15, -3.2), (.5, -3), (.8, -.6), (1, -.2)], 0, 'h', 'fade'), rd=1.1, tongue=[(0, .6), (.7, .1)]),
            P((0, .46, [(0, 1), (.2, 2.2), (.8, 1.8), (1, 1.4)], -1, 'h', 'open'), (.46, .60, [(0, .4), (.2, -2), (.7, -2.2), (1, -3.4)], -1, 'soft', 'fade'), rd=1.12, tongue=[(0, 0), (.4, .1), (.6, .7), (1, .5)]),
        ],
        # nothing special: she is just telling you something (not in the brief: for lines with a calm face)
        'talk': [
            murmur((.12, 1.0, -3, 0), (.10, .4, -4, 9), (.19, 5.0, 0, 9), (.21, -.8, -2, 10)),
            murmur((.10, 2.0, -3, 0), (.09, 2.8, -3, 8), (.16, 6.4, 0, 9), (.10, 3.2, -3, 9), (.10, 1.8, -3, 8), (.22, -1.2, -2, 10)),
            murmur((.10, -1.0, -3, 0), (.08, -.4, -3, 8), (.10, -1.2, -2, 8), (.10, -.6, -2, 9), (.20, -3.2, -3, 9), rd=1.2, end='open'),
            murmur((.17, 4.2, -1, 0), (.10, 2.0, -3, 9), (.13, 3.0, -2, 8), (.24, 7.6, 0, 10), (.19, 2.4, -3, 10), rd=1.0),
            murmur((.12, 1.8, -3, 0), (.15, 4.4, -1, 8), (.09, 1.4, -4, 9), (.12, 2.6, -2, 8), (.16, 5.0, 0, 9), (.21, -.2, -2, 10)),
            murmur((.14, 3.2, -1, 0), (.12, 1.6, -3, 9), (.34, .6, -2, 9), rd=1.3, end='hang'),
            murmur((.09, 1.2, -3, 0), (.09, 2.4, -3, 8), (.12, .4, -2, 9), (.25, 5.8, 0, 11), end='open'),
            murmur((.21, 2.6, 0, 0), (.19, 1.0, -1, 11), (.28, -1.6, -2, 11), rd=1.05),
        ],
        # mhk! Her chest jumps, the throat shuts on it, and she hopes nobody heard (the game asks for this one when a dead bulb comes back)
        'hiccup': [
            P((0, .085, [(0, 1), (.45, 9), (1, 14.5)], 0, 'stop', 'cut'), (.33, .19, [(0, 4), (.3, 5.4), (1, 2.6)], -8, 'h', 'open'), rd=.95, round=.012, breath=[(-.035, .060, -18, 'gasp')]),
            P((0, .070, [(0, 3), (.5, 11), (1, 16)], 0, 'stop', 'cut'), rd=.92, round=.010, breath=[(-.030, .055, -16, 'gasp'), (.20, .20, -24, 'out')]),
            P((0, .075, [(0, 2), (.5, 9.6), (1, 14)], -1, 'stop', 'cut'), (.30, .060, [(0, 3), (.5, 9), (1, 12)], -5, 'stop', 'cut'), rd=.95, round=.011, breath=[(-.032, .055, -18, 'gasp'), (.270, .050, -22, 'gasp')]),
        ],
        # yoo-hoo: the two notes every mother calls with, high and a minor third lower (for lines that end in ~)
        'coo': [
            P((0, .21, [(0, 8.6), (.3, 10.1), (1, 9.9)], -1, 'h', 'open'), (.21, .46, [(0, 9), (.16, 7), (.8, 7), (1, 6.4)], 0, 'v', 'fade'), rd=1.02, vib=(.36, 26, 5.8)),
            P((0, .13, [(0, 5.8), (.5, 7.1), (1, 7)], -4, 'soft', 'open'), (.13, .20, [(0, 8), (.25, 10.1), (1, 9.9)], 0, 'v', 'open'), (.33, .44, [(0, 9), (.16, 7), (.8, 7), (1, 6.2)], -1, 'v', 'fade'), rd=1.02, vib=(.48, 24, 6.0)),
            P((0, .74, [(0, 6.4), (.12, 7.4), (.30, 10.1), (.48, 10), (.62, 7.1), (.85, 7), (1, 6.4)], 0, 'soft', 'fade'), rd=1.06, vib=(.46, 28, 5.7), tongue=[(0, .3), (.3, .05), (.7, .3)]),
            P((0, .17, [(0, 9), (.35, 10.1), (1, 9.8)], -1, 'h', 'open'), (.17, .19, [(0, 8.6), (.25, 7), (1, 7)], -2, 'v', 'open'), (.36, .40, [(0, 7.6), (.3, 10), (.75, 10.1), (1, 11.6)], 0, 'v', 'open'), rd=1.0),
        ],
        # a rising turn with the nose in the air
        'proud': [
            P((0, .80, [(0, 1.6), (.08, 3), (.2, 5), (.3, 3.1), (.4, 2), (.55, 7.6), (.85, 7.1), (1, 7.4)], 0, 'firm', 'fade'), rd=.95, vib=(.42, 34, 5.9), round=.024, nostril=[(0, .7), (.4, .9)]),
            P((0, .17, [(0, -1.6), (.5, -.4), (1, .8)], -4, 'firm', 'open'), (.17, .80, [(0, 1), (.12, 3), (.24, 2.6), (.45, 6.2), (.8, 5.6), (1, 6.6)], 0, 'soft', 'fade'), rd=.98, vib=(.58, 30, 5.8), round=.032, nostril=[(0, .7), (.5, .95)]),
            P((0, .66, [(0, 2), (.1, 3), (.24, 5.4), (.36, 3.6), (.6, 8.2), (.85, 7.8), (1, 6.4)], 0, 'firm', 'fade'), rd=.96, vib=(.40, 26, 6.2), round=.030, nostril=[(0, .8), (.4, .95)]),
            P((0, 1.02, [(0, 1), (.08, 2.8), (.32, 3), (.42, 5), (.5, 3), (.56, 2), (.68, 7.4), (.9, 7), (1, 7.2)], 0, 'soft', 'fade'), rd=1.0, vib=(.70, 40, 5.6), round=.026, tongue=[(0, .4), (.6, .05)]),
        ],
    }


def melody(notes, r, style='room', slide=.085, late=.03):
    """Hum any tune. notes: [(start s, length s, midi, options)], options: h (breathy start), join (sung on from the last
    note), late (seconds), vib (cents), lift (semitones at the very end), dB, straight (no wander). Returns (signal, lead-in)."""
    dark = style == 'dark'
    st, amp, rd, asp, br = [], [], [], [], []
    vib = []
    base = 2.0 if dark else 1.2
    air = -17 if dark else -36
    for i, (t, d, m, o) in enumerate(notes):
        s0 = m - 57
        t = t + o.get('late', 0)
        d = d - o.get('late', 0)
        lv = o.get('dB', 0)
        nxt = notes[i + 1] if i + 1 < len(notes) else None
        joined = o.get('join', False)
        end = t + d - (0 if nxt and nxt[3].get('join') else min(.05, d * .16))
        if joined:
            st += [(t + slide * .45, s0 + o.get('over', 0) + (.18 if s0 > st[-1][1] else -.18)), (t + slide * 1.5, s0)]
            amp += [(t - .012, lv - 3.2), (t + .05, lv - .6)]
        else:
            st += [(t - .01, s0 - o.get('scoop', 1.3)), (t + .075 + o.get('late', 0), s0 + .12), (t + .15, s0)]
            amp += [(t - .012, -56), (t + .016, lv - 11), (t + (.055 if dark else .038), lv - 2)]
            rd += [(t, base + .7), (t + .07, base)]
            asp += [(t, air + 8), (t + .08, air)]
            if o.get('h', True):
                br.append((t - .085, .12, lv - (17 if dark else 25), 'out'))
        st = [q for k, q in enumerate(st) if k == 0 or q[0] > st[k - 1][0] + .003]
        stay = end - slide * .5 if nxt and nxt[3].get('join') else end
        if stay > st[-1][0] + .02:
            st += [(stay - (.09 if o.get('lift') else 0), s0 - (.0 if o.get('straight') else .06)), (stay, s0 + o.get('lift', 0))]
        amp += [(t + min(d * .4, .35), lv + .6), (end - (.03 if nxt and nxt[3].get('join') else .09), lv - (1.5 if d < .5 else 2.5))]
        if not (nxt and nxt[3].get('join')):
            amp += [(end - .02, lv - 14), (end + .012, -56)]
            rd += [(end - .1, base + .1), (end, base + 1.0)]
            asp += [(end - .1, air), (end, air + 7)]
        if o.get('vib'):
            vib.append((t, end, o['vib']))
    fix = lambda p: [q for k, q in enumerate(sorted(p)) if k == 0 or q[0] > sorted(p)[k - 1][0] + .002]
    h = Hum(st=fix(st), amp=fix(amp), rd=fix(rd), asp=fix(asp), breath=br, round=.030, drift=9 if not dark else 14, tongue=[(0, .12), (notes[-1][0], .3)], jit=.0008 if not dark else .0012, end=notes[-1][0] + notes[-1][1] + .02)
    h.vibs = vib
    return h


def hook_notes(beat, swing=.63, plain=True):
    """The eight notes as she feels them: lazy long notes, a C# with a straight face, a question at the end."""
    n = hook()['notes']
    pos = lambda e: (int(e) + (swing if e % 1 else 0)) * beat
    o = [dict(h=True, scoop=1.6, dB=-1), dict(join=True, dB=-3.5), dict(join=True, late=.028, vib=22, dB=0),
         dict(h=True, scoop=1.4, dB=-1), dict(join=True, dB=-3.5), dict(join=True, late=.024, vib=0, straight=True, dB=.6),
         dict(h=False, scoop=.8, dB=-.6), dict(join=True, late=.03, vib=14, lift=.9, dB=-2)]
    if not plain:                                             # second take: a wink into the C#, more swagger, a longer hang
        o[0].update(scoop=2.6)
        o[3].update(scoop=3.2, dB=.4)
        o[5].update(late=.045, dB=1.2, vib=10)
        o[6].update(h=True, scoop=2.0)
        o[7].update(lift=1.3, vib=20)
    return [(pos(q['beat_straight']), pos(q['beat_straight'] + q['beats_straight']) - pos(q['beat_straight']), q['midi'], k) for q, k in zip(n, o)]


def songs():
    """sing: the hook in the tempo of the duel. sing_dark: slower, close to the ear, more breath than voice."""
    t = hook()['tempo']
    out = []
    for i in (1, 2):
        out.append((f'sing_{i}', melody(hook_notes(60 / t, plain=i == 1), rng('sing', i)), 'room'))
    for i, bpm in ((1, 84), (2, 78)):
        h = melody(hook_notes(60 / bpm, swing=.60, plain=i == 1), rng('sing dark', i), 'dark', slide=.12)
        h.breath.append((-.62, .50, -13, 'in'))
        h.breath.append((h.end - .04, .60, -19, 'out'))
        if i == 2:                                            # she takes a second breath before the lie
            h.breath.append((hook_notes(60 / bpm, .60)[3][0] - .30, .22, -18, 'in'))
        out.append((f'sing_dark_{i}', h, 'dark'))
    return out


def notes():
    """Eight short soft notes from the scale of the duel, for the fan of cards."""
    for i, m in enumerate(hook()['scale']['midi'], 1):
        s0 = m - 57
        hi = max(0, s0 - 7) / 7
        yield f'note_{i}', Hum(st=[(0, s0 - 2.0), (.050, s0 - .1), (.10, s0 + .10), (.20, s0 - .1), (.33, s0 - 1.3)], amp=[(0, -36), (.012, -13), (.036, -4), (.078, 0), (.15, -3), (.25, -12), (.33, -40)],
                               rd=[(0, 2.2), (.055, 1.25 + .35 * hi), (.2, 1.5 + .3 * hi), (.33, 2.5)], asp=[(0, -15), (.05, -34), (.2, -32), (.33, -18)], breath=[(-.020, .060, -24, 'out')], drift=9, tongue=[(0, .1 + .05 * i)])


def takes():
    """name -> (Hum, seed, room). Everything there is to render."""
    out = {}
    for mood, hs in moods().items():
        for i, h in enumerate(hs, 1):
            out[f'{mood}_{i}'] = (h, rng('hum ' + mood, i), 'room')
    for name, h, kind in songs():
        out[name] = (h, rng(name), kind)
    for name, h in notes():
        out[name] = (h, rng(name), 'note')
    return out


# dB on top of the common level. A gasp is all air, and air is loud on a phone. High notes are too. (The moods stay within 3 dB of each other: tools/audio/check.py level)
TRIM = {'gasp': -1.1, 'sad': .3, 'sleepy': .3, 'note_1': 1.5, 'note_2': 1.2, 'note_3': 1.0, 'note_4': .5, 'note_6': -.8, 'note_7': -1.8, 'note_8': -3.0}


def _head(x, at=-38):
    """A hum that swells in from nothing starts where you begin to hear it."""
    a = np.abs(x).max(axis=1)
    return x[max(0, int(np.argmax(a > a.max() * db(at))) - N(.004)):]


# A soft voice has few overtones, and a phone plays nothing else: dB above 700 Hz instead of more level
LIFT = {'sad': 2.5, 'sleepy': 3.0}


def finish(y, kind='room', mood=''):
    """A little of her room around the voice, then the level. dark: right at your ear."""
    if mood in LIFT:
        y = shelf(y, 700, LIFT[mood])
    if mood == 'gasp':
        y = peak(y, 4300, -3.0, .8)                            # the edge that would hurt at this level
    if kind == 'dark':
        x = room(shelf(y, 260, 2.5, high=False), -25, 'dark')
        return master(_head(x), -7, -20, fin=.008, fout=.08, floor=-58, low=80)
    y = shelf(y, 330, 2.2, high=False)                         # chest
    if kind == 'note':
        return master(_head(room(y, -25, 'bedroom')), -9, -21, fin=.002, fout=.03, floor=-52, low=80)
    return master(_head(room(y, -23.5, 'bedroom')), -7, -16.5, fin=.003, fout=.03, floor=-56, low=80)


def render(names=None):
    done = []
    for k, (h, r, kind) in takes().items():
        mood = k.rsplit('_', 1)[0]
        if names and k not in names and mood not in names:
            continue
        y, _ = sing(h, r)
        done.append(save(finish(y, kind, mood) * db(TRIM.get(k, TRIM.get(mood, 0))), f'hum/{k}'))
    return done


if __name__ == '__main__':
    for f in render(sys.argv[1:]):
        print(f)
