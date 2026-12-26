#!/usr/bin/env python3
"""AMBIENCES. Eight places that breathe. Everything here is synthesis: noise with a drawn spectrum, and small events placed on a ring, so no loop has an end.

    python music_amb.py                 all of them
    python music_amb.py dark evening    only these

room      the fridge, a cheap clock, far city, the bulbs                    rain      night 3, on the glass and in the gutter
dark      no electricity: somebody breathing, wood, wind in the frame        candle    a flame that trembles, thunder that is going away
dawn      first birds, the first bus somewhere                              day       noon, window open, sparrows, a bicycle
evening   half past six: a tram, plates in another flat, a television through the wall      night      outside, on her side of the glass (the very first screen)
Loops have odd lengths on purpose: together with the music they never line up twice in the same way.
"""
from music_kitchen import *
from music_band import *

LOUD = {'room': -33.0, 'rain': -28.0, 'dark': -36.0, 'candle': -33.0, 'dawn': -30.0, 'day': -28.5, 'evening': -31.0, 'night': -33.0}
SECS = {'room': 37, 'rain': 31, 'dark': 38, 'candle': 40, 'dawn': 39, 'day': 35, 'evening': 40, 'night': 34}


def pn(n, r, pts):
    """Periodic noise with a drawn spectrum [(Hz, dB)...], RMS 1. It has no seam because it never was a line."""
    f = np.fft.rfftfreq(n, 1 / SR); p = np.array(pts, float); g = 10 ** (np.interp(np.log2(np.maximum(f, 1)), np.log2(p[:, 0]), p[:, 1], left=-90, right=-90) / 20); s = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * g, n); return s / np.sqrt((s ** 2).mean())


def wide(n, r, pts, same=.35):
    """Two ears: a common part and a part of their own."""
    a, b, c = (pn(n, r, pts) for _ in range(3)); return np.stack([same * a + (1 - same) * b, same * a + (1 - same) * c], 1) / np.sqrt(same ** 2 + (1 - same) ** 2)


def lfo(n, r, fastest=.4, slowest=0.0):
    """A slow random curve, periodic, about -1 to 1."""
    T = n / SR; k = np.arange(max(1, int(np.ceil(slowest * T))), max(2, int(fastest * T)) + 1); t = np.arange(n) / n * 2 * np.pi; y = sum(np.sin(i * t + r.uniform(0, 6.28)) * r.uniform(.5, 1) / np.sqrt(i) for i in k); return y / (np.abs(y).max() + 1e-9)


class Ring:
    """A canvas that is bent into a circle."""
    def __init__(self, n): self.x = np.zeros((n, 2)); self.n = n
    def put(self, y, t, g=1.0, pan=0.0):
        if y.ndim == 1: p = np.clip(np.asarray(pan, float), -1, 1); y = np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1) * 1.4142
        i = N(t) % self.n; k = 0
        while k < len(y): m = min(len(y) - k, self.n - i); self.x[i:i + m] += y[k:k + m] * g; k += m; i = 0
        return self


def shaped(L, r, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, hi], 'band', fs=SR, output='sos'), r.standard_normal(L + 2000))[2000:]
def hump(L, at=.5, p=1.0): x = np.linspace(0, 1, L); return np.sin(np.pi * np.where(x < at, x / at * .5, .5 + (x - at) / (1 - at) * .5)) ** p
def ringing(d, fs, t60, amps, r): t = np.arange(N(d)) / SR; return sum(a * np.sin(2 * np.pi * f * t + r.uniform(0, 1)) * 10 ** (-3 * t / q) for f, q, a in zip(fs, t60, amps)) * np.minimum(1, t / .0006)


def passing(r, d, near=.5, low=90, high=900, side=1):
    """A car somewhere: the low part is there for a long time, the high part only when it is close."""
    L = N(d); a = shaped(L, r, 45, low * 2.2, 1); b = shaped(L, r, low * 2, high, 1); c = shaped(L, r, high, high * 3.4, 1); at = r.uniform(.42, .58); y = a / a.std() * hump(L, at, 1.6) + .55 * b / b.std() * hump(L, at, 3.2) + near * .22 * c / c.std() * hump(L, at, 7); x = np.linspace(-.8, .8, L) * side; return np.stack([y * np.cos((x + 1) * np.pi / 4), y * np.sin((x + 1) * np.pi / 4)], 1)


def creak(r, d, a, b, modes, rough=.35):
    """Wood that gives way in small steps."""
    L = N(d); x = np.linspace(0, 1, L); rate = a + (b - a) * x ** 1.3; ph = np.cumsum(rate * (1 + rough * np.interp(x, np.linspace(0, 1, 24), r.normal(0, .5, 24)))) / SR; hit = np.flatnonzero(np.diff(np.floor(ph)) > 0); y = np.zeros(L + N(.25)); y[hit] = r.uniform(.3, 1, len(hit)) * hump(L, .6, .7)[hit]; t = np.arange(N(.22)) / SR; h = sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, q, g in modes); return fftconvolve(y, h)[:len(y)]


def breath(r, d, out=False):
    L = N(d); y = shaped(L, r, 260 if out else 420, 2100 if out else 4600, 1); y = eq(y[:, None], *(((620, 7, 1.6), (1500, 3, 2.0)) if out else ((1250, 6, 1.8), (2700, 4, 2.0))))[:, 0]; return y / y.std() * hump(L, .30 if out else .62, 1.25) * (1 + .10 * np.interp(np.arange(L), np.linspace(0, L, 40), r.normal(0, 1, 40)))


# ------------------------------------------------------------------ birds
def notes_(r, seq):
    """seq: (start, length, Hz from, Hz to, bend, level). A bird is a sine with opinions."""
    T = max(a + b for a, b, *_ in seq) + .05; y = np.zeros(N(T))
    for t0, d, f0, f1, bend, g in seq:
        L = N(d); x = np.linspace(0, 1, L); f = f0 * (f1 / f0) ** x * 2 ** (bend * np.sin(np.pi * x)); ph = 2 * np.pi * np.cumsum(f) / SR; i = N(t0); y[i:i + L] += (np.sin(ph) + .07 * np.sin(2 * ph)) * np.sin(np.pi * x) ** .7 * g
    return y


def syrinx(r, seq, trill, rough, rate, jump, h2, h3, attack):
    """seq as in notes_, but alive: every note falls from `jump` octaves above in its first 10 ms, wobbles by `trill` octaves and trembles by `rough`, `rate` times a second and never evenly.
    (As clean sines the great tit was a smoke alarm, and the blackbird a theremin.)"""
    y = np.zeros(N(max(a + b for a, b, *_ in seq) + .05))
    for t0, d, f0, f1, bend, g in seq:
        L = N(d); x = np.linspace(0, 1, L); t = np.arange(L) / SR; k = max(3, int(d * 40)); p = 2 * np.pi * np.cumsum(rate * r.uniform(.85, 1.15) * (1 + .25 * np.interp(t, np.linspace(0, d, k), r.normal(0, 1, k)))) / SR
        ph = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** x * 2 ** (bend * np.sin(np.pi * x) + jump * np.exp(-t / .010) + trill * np.sin(p))) / SR; i = N(t0)
        y[i:i + L] += (np.sin(ph) + h2 * np.sin(2 * ph + .4) + h3 * np.sin(3 * ph + 1)) * np.minimum(1, x / attack) ** .7 * np.minimum(1, (1 - x) / .35) ** 1.1 * (1 - rough * (.5 + .5 * np.sin(p + 1.3))) * g
    return y


def blackbird(r):
    """Low, flute-like, then he forgets the end and mumbles something high. He hops from one level note to the next (long slides are a car alarm)."""
    t = 0; s = []; q = []; f = r.uniform(1900, 2400)
    for _ in range(int(r.integers(5, 9))): d = r.uniform(.05, .11); g = f * 2. ** r.uniform(-.12, .12); s.append((t, d, f, np.clip(g, 1500, 3100), r.uniform(-.08, .08), r.uniform(.6, 1))); f = float(np.clip(g * 2. ** (float(r.choice([-1, 1])) * r.uniform(.12, .5)), 1550, 3000)); t += d + r.uniform(.01, .035)
    for _ in range(int(r.integers(7, 14))): d = r.uniform(.016, .045); f = r.uniform(3800, 7000); q.append((t, d, f, f * r.uniform(.65, 1.4), r.uniform(-.2, .2), r.uniform(.15, .42))); t += d + r.uniform(.004, .022)
    a = syrinx(r, s, .02, .25, 28, .12, .10, .03, .12); b = syrinx(r, q, .05, .3, 120, .2, .08, 0, .15); b[:len(a)] += a[:len(b)]; return b


def tit(r, k=4):
    """Two notes, over and over, like a small pump that needs oil."""
    a, b = r.uniform(4500, 5000), r.uniform(3300, 3700); s = []; t = 0
    for _ in range(k): s += [(t, .085, a * r.uniform(.985, 1.015), a * .90, .06, r.uniform(.6, .75)), (t + .125, .12, b * r.uniform(1.005, 1.035), b * .93, .05, 1)]; t += .29 * r.uniform(.95, 1.03)
    return syrinx(r, s, .05, .5, 95, .35, .10, .04, .08)


def robin(r):
    """Silver paper: short runs that never come twice, and now and then one note that he likes."""
    t = 0; s = []
    for _ in range(int(r.integers(3, 6))):
        f = r.uniform(3000, 6200); k = int(r.integers(2, 7)); q = 2 ** r.uniform(-.16, .12); d = r.uniform(.028, .075)
        for _ in range(k): e = d * r.uniform(.7, 1.4); s.append((t, e, f * r.uniform(.94, 1.06), f * 2 ** r.uniform(-.35, .35), r.uniform(-.2, .2), r.uniform(.35, 1))); t += e * r.uniform(1.05, 1.5); f = float(np.clip(f * q, 2600, 7000))
        if r.random() < .6: g = r.uniform(2700, 4200); e = r.uniform(.10, .20); s.append((t, e, g, g * 2 ** r.uniform(-.3, .1), r.uniform(-.12, .12), .8)); t += e
        t += r.uniform(.04, .20)
    return syrinx(r, s, .025, .3, 75, .18, .08, .02, .10)


def sparrow(r, k=3):
    s = []; t = 0
    for _ in range(k): f = r.uniform(3000, 3900); d = r.uniform(.06, .11); s += [(t, d, f * 1.25, f * .95, .22, 1), (t + d * .4, d * .6, f * 1.9, f * 1.5, .1, .25)]; t += r.uniform(.17, .42)
    return notes_(r, s)


# ------------------------------------------------------------------ the places
def room_(n, r):
    T = n / SR; t = np.arange(n) / SR; tone = wide(n, r, [(20, -30), (45, -10), (90, 0), (220, -5), (600, -15), (1500, -23), (4000, -34), (9000, -48), (16000, -70)]) * .0040
    per = lambda f: round(f * T) / T                                              # every steady tone closes after one loop
    hum_ = sum(a * np.sin(2 * np.pi * per(f) * t + r.uniform(0, 6)) for f, a in ((55, .8), (55.35, .35), (110, 1), (110.4, .45), (165, .30), (220, .42), (220.6, .2), (330, .22), (440, .13), (551, .09), (660, .06), (880, .035))); purr = pn(n, r, [(180, -30), (300, -4), (520, 0), (900, -9), (1800, -26), (5000, -60)]) * (1 + .30 * np.sin(2 * np.pi * per(27.5) * t)); fr = (hum_ * .0060 + purr * .0016) * (1 + .12 * lfo(n, r, .3)); fr = pan(np.repeat(fr[:, None], 2, 1), -.45)
    k = Ring(n)                                                                   # a clock for four euros: one step each second, tick and tock are not the same plastic
    for i in range(int(T)): a = ringing(.05, [(2350, 1830)[i % 2] * r.uniform(.99, 1.01), 4300, 890], [.018, .008, .03], [.8, .35, .7], r) + shaped(N(.05), r, 1500, 7000) * np.exp(-np.arange(N(.05)) / SR / .0016) * .8; k.put(a, i + r.normal(0, .004) + .3, .0135 * r.uniform(.8, 1.1), .5)
    c = Ring(n); c.x += wide(n, r, [(30, -12), (80, 0), (250, -6), (700, -20), (2000, -44), (8000, -80)]) * (.0030 * (1 + .35 * lfo(n, r, .15)))[:, None]
    for i, (at, d, s) in enumerate(((3, 9, 1), (15.5, 11, -1), (27, 8, 1))): c.put(passing(r, d, .0, 80, 420, s), at, .0036 * r.uniform(.7, 1.1))
    e = Ring(n); e.put(ringing(.12, [410, 730, 1290], [.05, .03, .015], [1, .5, .3], r), 11.4, .012, -.2); e.put(ringing(.12, [350, 610, 1180], [.06, .03, .015], [1, .5, .3], r), 30.2, .008, .6); e.put(creak(r, .22, 30, 18, [(290, .03, 1), (520, .02, .6), (980, .01, .4)]), 23.1, .006, .3)
    b = buzz([Note(0, T, midi('A2'), .5, -.3), Note(0, T, midi('E3'), .35, .35)], n, 3, flick=.0); b = b * db(-47 - lufs(b)); return tone + fr + space(k.x, .55, 'bedroom') + c.x + space(e.x, .7, 'bedroom') + b


def rain_(n, r):
    far = wide(n, r, [(60, -22), (200, -12), (600, -6), (1500, -1), (3500, 0), (7000, -5), (12000, -14), (18000, -34)], .15) * (.0125 * (1 + .16 * lfo(n, r, .35)))[:, None]; roof = wide(n, r, [(40, -14), (90, -3), (220, 0), (480, -5), (900, -16), (2500, -40)], .3) * (.0085 * (1 + .3 * lfo(n, r, .25)))[:, None]
    d = Ring(n); T = n / SR                                                       # drops on the glass: many small ones, a few fat ones
    for _ in range(int(T * 44)):
        g = min(5.0, r.pareto(1.9) + .25); f = r.uniform(1500, 5200) / (1 + .25 * g); L = N(.030); x = np.arange(L) / SR; y = np.sin(2 * np.pi * f * x) * np.exp(-x / (.0032 + .0012 * g)) + .45 * np.sin(2 * np.pi * f * 1.73 * x + 1) * np.exp(-x / .002) + .5 * r.standard_normal(L) * np.exp(-x / .0008); d.put(y, r.uniform(0, T), .0038 * g ** .8, float(np.clip(r.normal(0, .45), -1, 1)))
    for _ in range(26): L = N(.10); x = np.arange(L) / SR; f = r.uniform(260, 420); d.put(np.sin(2 * np.pi * f * x) * np.exp(-x / .013) + shaped(L, r, 500, 2600) * np.exp(-x / .006) * .7, r.uniform(0, T), r.uniform(.006, .015), r.uniform(-.7, .7))       # and on the sill
    g = Ring(n); t = .4                                                            # the gutter: plip, plop
    while t < T - .3: f = r.choice([620, 740, 870, 1040]) * r.uniform(.97, 1.03); L = N(.075); x = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 7.5 * x)) / SR; g.put(np.sin(ph) * np.exp(-x / .016) * np.minimum(1, x / .001), t, r.uniform(.006, .017), .62); t += r.choice([.55, .8, 1.15, 1.6]) * r.uniform(.85, 1.15)
    run = pn(n, r, [(250, -30), (420, -4), (640, 0), (900, -4), (1500, -14), (4000, -40)]) * .0032 * (1 + .55 * lfo(n, r, 7, 2)) * (1 + .3 * lfo(n, r, .3)); return far + roof + space(d.x, .35, 'bedroom', lo=400) + space(g.x, .8, 'bedroom') + pan(np.repeat(run[:, None], 2, 1), .55)


def dark_(n, r):
    T = n / SR; tone = wide(n, r, [(20, -24), (40, -6), (75, 0), (160, -7), (420, -18), (1200, -27), (3500, -33), (8000, -40), (15000, -58)]) * .0036; b = Ring(n); k = 7
    for i in range(k):                                                            # she is close, and calm, and not quite regular
        t = i * T / k + r.normal(0, .12); d = r.uniform(1.35, 1.65); e = r.uniform(1.9, 2.4); b.put(breath(r, d), t + .2, .0040 * r.uniform(.8, 1.05), .12); b.put(breath(r, e, True), t + .2 + d + r.uniform(.15, .3), .0052 * r.uniform(.85, 1.1), .12)
    w = Ring(n); m = [(230, .045, 1), (395, .035, .7), (640, .02, .5), (1120, .012, .35), (1900, .006, .2)]
    for t, d, a, z, g, p in ((6.6, .55, 16, 34, .0095, -.6), (19.3, .34, 40, 22, .0065, .55), (20.0, .20, 26, 20, .0045, .55), (31.5, .75, 12, 26, .0085, -.25)): w.put(creak(r, d, a, z, [(f * r.uniform(.92, 1.08), q, h) for f, q, h in m]), t, g, p)
    w.put(ringing(.16, [170, 310, 560], [.10, .05, .03], [1, .6, .3], r), 13.2, .015, .4); w.put(ringing(.12, [205, 370, 700], [.08, .05, .02], [1, .5, .3], r), 27.0, .009, -.7)
    x = np.arange(n) / n * 2 * np.pi; gust = np.clip(.45 + .55 * lfo(n, r, .22), 0, 1) ** 2; f = 520 * 2 ** (.35 * lfo(n, r, .3)); cum = np.cumsum(f); cum *= round(cum[-1] / SR) * SR / cum[-1]; ph = 2 * np.pi * cum / SR; nz = pn(n, r, [(2, 0), (9, -3), (30, -30)]); nz2 = pn(n, r, [(2, 0), (9, -3), (30, -30)]); wh = (np.cos(ph) * nz + np.sin(ph) * nz2) * gust * .0011; air = pn(n, r, [(100, -20), (260, -3), (480, 0), (900, -8), (2200, -24), (6000, -60)]) * gust * .0034       # wind that has found the gap in the window frame
    c = Ring(n); c.put(passing(r, 10, .0, 70, 300, 1), 9, .0026); c.put(passing(r, 12, .0, 70, 260, -1), 24, .0024); f = Ring(n); L = N(1.0); q = shaped(L, r, 900, 5200, 1); f.put(q / q.std() * hump(L, .3, 1.6) * np.clip(.35 + np.interp(np.arange(L), np.linspace(0, L, 34), r.uniform(-.4, 1, 34)), 0, 1), 16.6, .0036, .2)       # a wing is moved a little
    return tone + space(b.x, .16, 'bedroom') + space(w.x, .8, 'bedroom') + pan(np.repeat((wh + air)[:, None], 2, 1), -.5) + c.x + space(f.x, .3, 'bedroom')


def thunder(r, d, bite=.3):
    """Far away and leaving: the first roll still has an edge, the rest is furniture being moved upstairs."""
    L = N(d); x = np.linspace(0, d, L); e = np.zeros(L)
    for i in range(int(d * 2.2)): t = r.uniform(0, d * .72) ** 1.05; e += r.uniform(.3, 1) * np.exp(-t / (d * .42)) * np.where(x > t, np.minimum(1, (x - t) / r.uniform(.08, .5)) * np.exp(-(x - t) / r.uniform(.35, 1.1)), 0)
    e = np.convolve(e, np.hanning(4001) / np.hanning(4001).sum(), 'same'); e *= np.minimum(1, (d - x) / 1.2) * np.sin(np.pi / 2 * np.minimum(1, x / 1.3)) ** 2; y = np.stack([shaped(L, r, 34, 150, 1) + bite * np.exp(-x / 1.6) * shaped(L, r, 150, 420, 1) for _ in range(2)], 1); m = y.mean(1, keepdims=True); y = m + (y - m) * .6; return y / y.std() * (e / e.max())[:, None]


def candle_(n, r):
    T = n / SR; tone = wide(n, r, [(20, -24), (45, -4), (90, 0), (200, -9), (600, -22), (2000, -30), (6000, -38), (15000, -60)]) * .0026; tremble = np.clip(.25 + .8 * np.clip(lfo(n, r, .5), -.2, 1), .05, 1) * (.62 + .38 * lfo(n, r, 11, 5)); fl = pn(n, r, [(60, -24), (130, -4), (240, 0), (460, -5), (900, -15), (2500, -30), (8000, -50)]) * tremble * .0080; hiss = pn(n, r, [(1500, -20), (3500, -3), (6500, 0), (10000, -8), (16000, -40)]) * (.0010 + .0011 * np.clip(lfo(n, r, .6), 0, 1))
    s = Ring(n)                                                                   # wax and wick
    for a, k in ((4.8, 5), (12.6, 2), (17.4, 9), (26.9, 3), (33.0, 7), (38.1, 2)):
        t = a
        for _ in range(k): L = N(.02); x = np.arange(L) / SR; y = shaped(L, r, 1200, 7500, 1) * np.exp(-x / r.uniform(.0008, .003)); s.put(y / np.abs(y).max(), t, .010 * min(3, r.pareto(2.2) + .3), .15 + r.normal(0, .05)); t += r.exponential(.09) + .012
    h = Ring(n); h.put(thunder(r, 9.0, .35), 7.5, .0115); h.put(thunder(r, 10.5, .12), 27.0, .0080); ww = wide(n, r, [(70, -20), (180, -3), (380, 0), (800, -9), (2000, -26), (6000, -60)], .2) * (.0020 * np.clip(.4 + .6 * lfo(n, r, .2), 0, 1))[:, None]
    d = Ring(n)
    for t in (2.1, 15.2, 22.7, 36.0): L = N(.07); x = np.arange(L) / SR; d.put(np.sin(2 * np.pi * np.cumsum(540 * (1 + 5 * x)) / SR) * np.exp(-x / .014) * np.minimum(1, x / .001), t + r.uniform(-.3, .3), r.uniform(.002, .005), -.7)      # something drips outside, it has rained
    return tone + pan(np.repeat((fl + hiss)[:, None], 2, 1), .15) + space(s.x, .35, 'bedroom', lo=500) + h.x + ww + space(d.x, 1.2, 'hall', lo=300)


def far(x, wet=1.0, hi=6500, lo=700): return around(space(x, wet, 'night', lo=lo, hi=hi, dry=.55), lambda z: lp(z, hi, 1))


def dawn_(n, r):
    air = wide(n, r, [(25, -20), (60, -3), (130, 0), (320, -5), (800, -13), (2200, -24), (6000, -32), (14000, -50)], .25) * (.0048 * (1 + .25 * lfo(n, r, .2)))[:, None]; c = Ring(n)
    for t, d, s, g in ((2, 12, 1, .0052), (13, 9, -1, .0040), (24, 13, 1, .0062), (33, 8, -1, .0036)): c.put(passing(r, d, .0, 85, 520, s), t, g)
    b = Ring(n); q = Ring(n)
    for t, p in ((1.0, -.5), (6.4, -.5), (11.2, -.48), (17.9, -.5), (23.5, -.5), (29.7, -.52), (35.4, -.5)): b.put(blackbird(r), t + r.uniform(-.4, .4), .020 * r.uniform(.75, 1.1), p)                      # one who always sits on the same aerial
    for t in (4.1, 9.3, 15.4, 21.0, 27.6, 32.9): q.put(blackbird(r), t + r.uniform(-.3, .3), .0065 * r.uniform(.7, 1.1), .75)                                                                                  # and one three streets away who answers
    for t, k in ((8.6, 4), (20.2, 5), (31.6, 3)): q.put(tit(r, k), t, .0050, .35)
    for t in (13.6, 26.0, 37.6): q.put(robin(r), t, .0052, .05)
    e = Ring(n)
    for t, k in ((12.2, 2), (13.1, 4), (14.6, 1), (30.6, 3), (31.9, 2)): e.put(sparrow(r, k), t, .0050, .3)          # and somebody under the roof is awake as well (a dove would be nicer, but made of sines she is a steam whistle)
    return air + c.x + far(b.x, .8) + far(q.x, 1.4, 5200) + far(e.x, .6, 6500)


def day_(n, r):
    air = wide(n, r, [(25, -18), (60, -2), (140, 0), (380, -4), (900, -9), (2000, -16), (5000, -24), (12000, -36), (18000, -60)], .2) * (.0062 * (1 + .18 * lfo(n, r, .3)))[:, None]; c = Ring(n)
    for t, d, s, g, k in ((1, 8, 1, .0095, .6), (7.5, 6, -1, .0070, .4), (12.5, 9, 1, .0110, .9), (20, 7, -1, .0085, .6), (26, 9, -1, .0065, .3), (31, 7, 1, .0090, .7)): c.put(passing(r, d, k, 110, 950, s), t, g)
    leaf = wide(n, r, [(900, -30), (2200, -6), (4200, 0), (7500, -4), (12000, -16), (18000, -50)], .1) * (.0034 * np.clip(.30 + .8 * lfo(n, r, .35), 0, 1) ** 1.5 * (.75 + .25 * lfo(n, r, 9, 4)))[:, None]; b = Ring(n); q = Ring(n); t = .3
    while t < n / SR - .8: b.put(sparrow(r, int(r.integers(1, 5))), t, .0095 * r.uniform(.4, 1.1), r.choice([-.55, -.4, .6, .7])); t += r.exponential(.9) + .25                                         # an argument in a hedge
    q.put(tit(r, 3), 9.7, .0032, .7); q.put(blackbird(r), 23.6, .0040, -.8); y = np.zeros(N(1.4)); L = N(1.2)                                                                                               # one bicycle with a bell, two flats down
    for i in range(8): j = N(.045 * i); z = ringing(1.2, [2380, 2452, 4710, 6890], [.55, .50, .28, .14], [1, .8, .45, .2], r)[:L]; m = min(L, len(y) - j); y[j:j + m] += z[:m] * r.uniform(.6, 1)
    q.put(y, 12.2, .0070, -.3); q.put(y, 12.9, .0055, -.25); f = Ring(n); L = N(1.6); w = shaped(L, r, 500, 3800, 1); f.put(w / w.std() * hump(L, .4, 1.8) * np.clip(.4 + np.interp(np.arange(L), np.linspace(0, L, 40), r.uniform(-.4, .9, 40)), 0, 1), 5.6, .0030, .1); f.put(w[::-1] / w.std() * hump(L, .5, 1.8), 28.3, .0022, .0); f.put(ringing(.1, [900, 1650, 2900], [.05, .03, .02], [1, .6, .3], r), 6.7, .006, .2)       # the curtain, and one of its rings
    return air + c.x + leaf + far(b.x, .45, 8500) + far(q.x, 1.0, 6000) + space(f.x, .25, 'bedroom')


def talk(r, d, f0, lively=1.0):
    """Somebody on television, words already lost: only pitch, rhythm and importance are left."""
    y = np.zeros(N(d + .4)); t = 0; k = 0; base = f0 * 2 ** (r.uniform(.05, .22))
    while t < d:
        s = float(np.clip(r.gamma(7, .026), .09, .34)); L = N(s); x = np.arange(L) / SR; g = base * 2 ** (-.35 * t / d + .16 * lively * r.normal() + (.28 if t > d - .5 and lively > 1 else 0)); f = g * 2 ** (r.uniform(-.12, .10) * x / s); ph = 2 * np.pi * np.cumsum(f) / SR; F1 = r.uniform(260, 720); F2 = r.uniform(900, 1900); z = sum(np.sin(h * ph + h) * (np.exp(-((h * g - F1) / 150) ** 2) + .4 * np.exp(-((h * g - F2) / 260) ** 2) + .18) / h ** .6 for h in range(1, 13)); i = N(t); y[i:i + L] += z * np.sin(np.pi * np.clip(x / s, 0, 1)) ** .55 * r.uniform(.55, 1); t += s * r.uniform(.86, 1.02) + (r.uniform(.10, .26) if r.uniform() < .16 else 0)
    return y


def evening_(n, r):
    T = n / SR; air = wide(n, r, [(25, -18), (60, -2), (130, 0), (320, -5), (800, -13), (2200, -25), (6000, -36), (14000, -55)], .25) * (.0040 * (1 + .2 * lfo(n, r, .25)))[:, None]; c = Ring(n); c.put(passing(r, 9, .2, 95, 600, -1), 19, .0050); c.put(passing(r, 8, .1, 95, 560, 1), 33.5, .0044)
    v = Ring(n); t = .2; who = 0                                                  # the television: a man who knows everything, a woman who knows better, and people who are paid to clap
    for d, f, l, g in ((2.6, 118, 1.0, 1), (1.7, 208, 1.3, .8), (3.3, 114, 1.1, 1), (1.0, 214, 1.6, .85), (0, 0, 0, 0), (2.4, 121, 1.2, 1), (2.9, 203, 1.1, .8), (1.3, 116, 1.6, 1), (2.2, 210, 1.3, .8), (0, 0, 0, 0), (3.0, 117, 1.0, 1), (1.6, 206, 1.4, .8), (2.4, 119, 1.2, 1)):
        if d == 0: L = N(2.8); h = shaped(L, r, 260, 1500, 1); v.put(h / h.std() * hump(L, .25, 1.2) * (1 + .3 * np.interp(np.arange(L), np.linspace(0, L, 60), r.normal(0, 1, 60))), t, .22); t += 2.5; continue
        v.put(talk(r, d, f, l), t, .30 * g); t += d + r.uniform(.25, .7)
    tv = around(v.x, lambda z: lp(eq(hp(z, 85, 2), (165, 5, 1.8), (300, 3, 2.2)), 330, 2)) * .042; tv = pan(space(tv, .5, 'bedroom', lo=90, hi=900), -.6)
    p = Ring(n)                                                                   # washing up, one floor lower, window open
    for a, k in ((3.2, 3), (4.9, 1), (10.6, 4), (16.4, 2), (23.8, 5), (29.5, 1), (30.4, 2), (37.2, 3)):
        t = a
        for _ in range(k): f = r.uniform(1350, 2900); u = r.uniform(.5, 1); p.put(ringing(.5, [f, f * 1.72, f * 2.44, f * 3.31], [.30 * u, .20 * u, .11 * u, .06], [1, .7, .45, .25], r) + shaped(N(.5), r, 800, 5000) * np.exp(-np.arange(N(.5)) / SR / .003) * .8, t, .0105 * r.uniform(.35, 1), .5 + r.normal(0, .06)); t += r.choice([.13, .22, .41, .7]) * r.uniform(.8, 1.2)
    pl = around(space(p.x, 1.1, 'hall', lo=400, dry=.6), lambda z: lp(z, 4200, 1)); L = N(4.6); w = shaped(L, r, 380, 1700, 1); p2 = Ring(n); p2.put(w / w.std() * hump(L, .35, .8), 12.0, .0017, .5)
    m = Ring(n); L = N(11.5); x = np.linspace(0, 1, L); f = np.interp(x, [0, .22, .55, .72, 1], [120, 268, 296, 210, 92]); ph = 2 * np.pi * np.cumsum(f) / SR; e = hump(L, .46, 1.7); y = (np.sin(ph) + .5 * np.sin(2.01 * ph) + .28 * np.sin(5.03 * ph) + .10 * np.sin(8.1 * ph)) * (1 + .12 * np.sin(2 * np.pi * 9 * x * 11.5)) * .30; ru = shaped(L, r, 45, 230, 1); y = (y + ru / ru.std() * .9) * e; q = shaped(L, r, 2050, 2450, 2); y += q / q.std() * np.exp(-((x - .70) / .07) ** 2) * .10       # a tram: it sings when it goes, and squeals a little in the curve
    for i in range(9):
        for o in (0, .17): j = N(2.4 + i * .82 + o); z = ringing(.2, [88, 143, 260], [.12, .08, .04], [1, .6, .25], r); y[j:j + len(z)] += z * e[j] * 1.1
    s = np.linspace(-.9, .7, L); m.put(np.stack([y * np.cos((s + 1) * np.pi / 4), y * np.sin((s + 1) * np.pi / 4)], 1), 24.0, .0105); g = Ring(n)
    for o in (0, .30): g.put(ringing(1.6, [1046, 2110, 2890, 4180], [1.1, .7, .4, .2], [1, .5, .35, .15], r), 26.4 + o, .0060, -.55)
    tram = around(space(m.x, .5, 'night', lo=120, hi=3000), lambda z: lp(z, 2600, 1)) + far(g.x, 1.6, 3600, 500); return air + c.x + tv + pl + space(p2.x, .4, 'hall', lo=300) + tram


def night_(n, r):
    """Sixth floor, on her side of the glass: wind on the ledge, a city that has almost stopped, one cricket in somebody's flower pot, wings against the pane. And inside a lamp is on."""
    T = n / SR; x = np.arange(n) / SR; air = wide(n, r, [(25, -26), (55, -8), (120, -2), (300, -1), (800, -8), (2200, -18), (6000, -27), (14000, -46)], .15) * (.0030 * (1 + .25 * lfo(n, r, .2)))[:, None]; c = Ring(n)
    for t, d, s, g in ((2, 12, 1, .0022), (17, 10, -1, .0018), (25.5, 9, 1, .0014)): c.put(passing(r, d, .0, 75, 400, s), t, g)
    gust = np.clip(.42 + .6 * lfo(n, r, .2), 0, 1) ** 1.8; w = wide(n, r, [(90, -16), (220, -2), (420, 0), (900, -7), (2200, -20), (6000, -34)], .15) * (.0062 * gust)[:, None]
    f = 610 * 2 ** (.3 * lfo(n, r, .3)); cum = np.cumsum(f); cum *= round(cum[-1] / SR) * SR / cum[-1]; ph = 2 * np.pi * cum / SR; wh = (np.cos(ph) * pn(n, r, [(2, 0), (9, -3), (30, -30)]) + np.sin(ph) * pn(n, r, [(2, 0), (9, -3), (30, -30)])) * gust ** 1.5 * .0009
    k = Ring(n); t = .7; left = 9                                                  # the cricket counts to nine or so, then listens whether anybody is coming
    while t < T - .5:
        for i, g in enumerate((.5, .8, 1, .7, .6)[:int(r.integers(4, 6))]): L = N(.011); u = np.arange(L) / SR; ph = 2 * np.pi * 4400 * (1 - .9 * u) * u; k.put((np.sin(ph) + .1 * np.sin(2 * ph)) * np.sin(np.pi * u / .011) ** .8 * g, t + .018 * i, .0130, .6)      # quick teeth and hardly an echo: slower and with echo it is a smoke alarm
        left -= 1; t += .50 * r.uniform(.97, 1.03)
        if left <= 0: t += r.uniform(1.6, 4.5); left = int(r.integers(5, 13))
    m = Ring(n)                                                                    # she sits down, thinks about it, moves up
    for t, d, g in ((6.8, .50, .8), (7.55, .28, .6), (19.4, .85, 1), (28.6, .34, .7)):
        L = N(d); u = np.arange(L) / SR; y = shaped(L, r, 650, 4200, 1); m.put(y / y.std() * hump(L, .4, 1.0) * np.clip(np.sin(2 * np.pi * (27 + 5 * u) * u), 0, 1) ** 1.5, t, .0062 * g, -.2)
        for o in (.06, d * .7): m.put(ringing(.12, [520, 1180, 2390, 3620], [.05, .045, .03, .018], [.8, 1, .6, .35], r), t + o * r.uniform(.8, 1.2), .0060 * g * r.uniform(.5, 1), -.2)
    b = buzz([Note(0, T, midi('A2'), .5, -.3), Note(0, T, midi('E3'), .35, .35)], n, 3, flick=.0); b = around(b, lambda z: lp(z, 360, 2)); b = b * db(-58 - lufs(b))
    return air + c.x + w + pan(np.repeat(wh[:, None], 2, 1), .5) + space(k.x, .15, 'night', lo=900) + space(m.x, .25, 'night', lo=300) + b


PLACES = {'room': room_, 'rain': rain_, 'dark': dark_, 'candle': candle_, 'dawn': dawn_, 'day': day_, 'evening': evening_, 'night': night_}


def render(name_, write=True):
    n = N(SECS[name_]); y = PLACES[name_](n, rng('amb', name_)); y = around(y, lambda z: hp(z, 28, 2)); y = y - y.mean(0); y = y * db(LOUD[name_] - lufs(y)); y = limit(y, -8.0); y = y + (rng('dither', name_).random((n, 2)) - .5) * 2 ** -16
    print(f'{name_:8s} {n / SR:.3f} s  {lufs(y):.1f} LUFS  tp {truepeak(y):.1f}  side/mid {10 * np.log10(((y[:, 0] - y[:, 1]) ** 2).mean() / ((y[:, 0] + y[:, 1]) ** 2).mean()):.1f}  {bands(y)}', flush=True)
    if write: sidecar('amb', name_, dict(len=encode(y, OUT / 'amb' / f'{name_}.mp3', 4) / SR, pre=PRE, stems={'all': f'amb/{name_}.mp3'}))
    return y


if __name__ == '__main__':
    for a in sys.argv[1:] or PLACES: np.save(TMP / f'amb_{a}.npy', render(a).astype(np.float32))
