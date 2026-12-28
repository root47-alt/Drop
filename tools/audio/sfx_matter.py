"""What things are made of: paper, wood, glass, brass, cloth, air and electricity. Effects are put together from these.

The band levels and ring times of paper were set by measuring what real cards do: an impact is nearly flat from 500 Hz to 8 kHz and
gone after 15 ms, its low end lasts 40 to 90 ms, and friction is a hiss that climbs 6 dB per octave up to 5 kHz.
"""
import numpy as np

from sfx_core import MAINS, N, SR, T, burst, colour, db, decay, drift, fades, grains, hp, lp, modes, norm, peak, resonate, rms, svf, tap, white


# ---------------------------------------------------------------- paper
def friction(n, r, speed, soft=0.0, grain=0.35, fibre=0.0):
    """Paper on paper. speed: curve 0..1 drives loudness and brightness. soft 0..1 takes the hiss out. Level about 1 RMS at full speed."""
    v = np.clip(np.broadcast_to(np.asarray(speed, dtype=float), n), 0, 1.5)
    top = 5200 - 2600 * soft
    x = colour(n, r, [(150, -34), (400, -25), (900, -16), (2000, -7), (top, 0), (top * 1.7, -4), (12500, -13 - 10 * soft), (18000, -32)])
    x = svf(x, (1700 + 9500 * v) * (1 - 0.45 * soft), 0.7, 'low')
    tex = 1 + grain * drift(n, r, 140, 1.0) + 0.5 * grain * drift(n, r, 35, 1.0)
    y = x * np.maximum(tex, 0.05) * v ** 1.35
    if fibre:
        g = resonate(grains(n, r, 900 * v, v), [2100, 3400, 5200], [.004, .003, .002], [1, 1, .8])
        y = y + g / (rms(g) + 1e-9) * rms(y) * fibre
    return y


def snap(r, hard=0.5, size=1.0, low=0.0, sec=0.09):
    """A card hits something. hard 0 a fingertip lets go, 1 a slap. size < 1 is a smaller, higher piece of paper."""
    k = 1.0 / size
    lv = np.array([-26 + low, -19 + low, -10 + low * .7, -3.5, -.5, -2, -3.5 + 3 * (hard - .5), -11 + 7 * (hard - .5)])
    t6 = np.array([85, 60, 36, 21, 15, 12, 10, 8]) * (0.8 + 0.4 * size)
    x = burst(sec, r, lv, t6, rise=0.0006 - 0.0004 * hard)
    n = len(x)
    f = np.sort(r.uniform(260, 3000, 13)) * k ** .6
    ring = modes(n, f, np.interp(f, [260, 900, 3000], [.05, .03, .013]) * size, r.uniform(.3, 1, 13) * np.interp(f, [260, 700, 3000], [.5, 1, .55]) * r.choice([-1, 1], 13))
    edge = np.zeros(n)
    w = N(0.0009 - 0.0005 * hard)
    edge[:2 * w] = np.sin(np.pi * np.arange(2 * w) / w) * np.hanning(2 * w)
    y = norm(x) + 0.55 * norm(ring) + (0.25 + 0.5 * hard) * edge
    return norm(fades(y, .0002, .012))


def flutter(n, r, rate, amp, soft=0.3):
    """Loose paper trembling in air: a soft hiss chopped at a moving rate."""
    ph = np.cumsum(np.broadcast_to(np.asarray(rate, dtype=float), n) * (1 + .12 * drift(n, r, 9, 1))) / SR
    chop = np.clip(np.sin(2 * np.pi * ph), 0, 1) ** 1.6
    x = colour(n, r, [(120, -14), (350, -3), (900, 0), (2400, -4), (6000, -12 - 8 * soft), (14000, -34)])
    pop = np.diff(np.floor(ph), prepend=0) > 0
    p = resonate(pop * r.uniform(.4, 1, n), [330, 620, 1150, 2100], [.022, .016, .011, .008], [1, .9, .7, .4])
    return (x * (0.15 + chop) * 0.6 + p / (np.abs(p).max() + 1e-9)) * np.broadcast_to(amp, n)


def crumple(n, r, density, amp, tone=1.0):
    """Folds giving way: many tiny buckles, big ones rare."""
    d = np.broadcast_to(np.asarray(density, dtype=float), n)
    y = np.zeros(n)
    for lo, hi, sh in ((500, 1100, .5), (1200, 2600, 1.0), (2800, 6000, .8)):
        g = grains(n, r, d * sh, power=4.0)
        for _ in range(2):
            f = r.uniform(lo, hi, 4) * tone
            y += resonate(g * (r.random(n) < .55), f, np.interp(f, [500, 6000], [.018, .004]), r.uniform(.4, 1, 4)) * sh
    return norm(y) * np.broadcast_to(amp, n)


# ---------------------------------------------------------------- wood and hands
TABLE = np.array([88., 131, 176, 239, 318, 407, 540, 702, 985])
TABLE_T = np.array([.10, .09, .08, .07, .06, .052, .042, .032, .022])


def wood(r, hard=0.3, pitch=1.0, sec=0.3, ring=1.0, bright=0.0):
    """Her little table, or anything like it. hard 0 a palm, 1 a knuckle."""
    n = N(sec)
    f = tap(0.007 * (1 - hard) + 0.0007, n, hard)
    w = np.interp(TABLE, [88, 131, 240, 407, 702, 985], [.15, .3, .7, 1, .85 + .5 * hard, .55 + .7 * hard]) * r.uniform(.75, 1.2, len(TABLE)) * db(bright * np.linspace(0, 1, len(TABLE)))
    y = resonate(f, TABLE * pitch * r.uniform(.985, 1.015, len(TABLE)), TABLE_T * ring, w)
    c = burst(sec, r, [-40, -30, -18, -8, -2, -4, -10, -20], [30, 30, 20, 12, 8, 6, 5, 4], rise=.0004)
    return norm(norm(y) + norm(c) * (.08 + .55 * hard))


def finger(r, sec=0.12):
    """The soft part of a fingertip on something: a thud with skin on it."""
    n = N(sec)
    y = resonate(tap(.0045, n), [170, 265, 420, 640], [.045, .035, .025, .016], [.7, 1, .7, .4])
    return norm(norm(y) + .12 * norm(lp(colour(n, r, [(200, -6), (900, 0), (3000, -14), (9000, -40)]), 2600) * decay(n, .03)))


# ---------------------------------------------------------------- glass
def glass(r, f=2900.0, t60=0.12, sec=0.4, bright=1.0, hard=0.6):
    """A thin glass bulb or pane touched by something small. Inharmonic, short, with doublets that beat."""
    n = N(sec)
    ra = np.array([1, 1.62, 2.31, 2.93, 3.7, 4.55]) * r.uniform(.985, 1.015, 6)
    am = np.array([1, .8, .75, .6, .5, .35]) * bright ** np.arange(6)
    f1 = np.concatenate([f * ra, f * ra * (1 + r.uniform(.002, .006, 6))])
    t6 = np.tile(t60 / (1 + .42 * np.arange(6)), 2)
    y = resonate(tap(.00050 - .00040 * hard, n, hard), f1, t6, np.concatenate([am, am * .7]))
    c = burst(min(sec, .03), r, [-60, -50, -34, -22, -12, -5, 0, -2], [9, 9, 8, 7, 5, 4, 3, 2], rise=.00004)
    y = norm(y)
    y[:len(c)] += norm(c) * (.10 + .25 * hard)
    return norm(y)


def filament(r, sec=0.6, f=1500.0, shake=42.0, t60=0.35):
    """The coil inside: it jingles and trembles on its two wires."""
    n = N(sec)
    fs = f * np.array([1, 1.31, 1.78, 2.44, 3.12]) * r.uniform(.97, 1.03, 5)
    y = modes(n, fs, t60 * np.array([1, .9, .7, .5, .35]), [1, .8, .6, .35, .2], r.uniform(0, 6.28, 5))
    trem = 1 - .55 * (.5 + .5 * np.cos(2 * np.pi * np.cumsum(shake * (1 - .25 * T(n) / sec)) / SR))
    return norm(fades(y * trem, .0008, .02))


BELL = 3075.0                                                  # a G that has seen better days


def bell(r, f=BELL, t60=0.5, hits=((0, 1),), sec=0.8, sour=1.0):
    """The bell on her bow: a pea in a tiny cup of brass. Not quite in tune with itself.
    Half of it lies in the air above 7 kHz: with all the weight on the lowest note (it was so) it hisses at 3 kHz, where ears are thinnest. A lower bell is no way out, that one is a telephone."""
    n = N(sec)
    ra = np.array([1, 1.52, 2.58, 2.70, 3.6, 4.6])
    x = np.zeros(n)
    for t, a in hits:
        i = N(t) - 1
        k = tap(.00012, None, .3)
        x[i:i + len(k)] += k * a
    y = np.zeros(n)
    for s, g in ((1.0, 1.0), (1 + .0065 * sour, .8)):          # the cup is not round: every note is two notes
        y += resonate(x, f * ra * s * (1 + sour * r.uniform(-.006, .006, 6)), t60 * np.array([.9, .7, .7, .65, .4, .3]), np.array([.42, .10, .8, .67, .38, .26]) * g)
    c = resonate(x, [5200, 9400, 12600], [.007, .005, .004], [.5, .5, .4])
    return norm(y + .6 * c)


def cup(r, f, hits, sec, ratio, amps, t60):
    """A small brass cup, struck: one low note that stays and a handful of notes far above it that do not. (Eight partials side by side, struck in an even beat, make a telephone.)"""
    n = N(sec)
    y = np.zeros((n, 2))
    beat = .0011 * np.array([1, .6, -.8, .5, -.4])
    for t, g in hits:
        i = N(t)
        w = np.array(amps) * r.uniform(.55, 1, 5) * g
        w[0] = amps[0] * g
        ex = tap(.00010 + .00008 * (1 - g), n - i, .3)
        for c in (0, 1):
            y[i:, c] += resonate(ex, np.array(ratio) * f * (1 + beat * (1 if c else -1)), t60, w)
    return norm(y)


# ---------------------------------------------------------------- electricity
def mains(n, r, f=MAINS, tilt=1.05, buzz=0.5, breathe=0.15, top=5200, ring=(1040, 2150, 3500)):
    """What a warm bulb hums: a mains tone and its harmonics, rattling a little where the filament rings. f may be a curve."""
    fr = np.broadcast_to(np.asarray(f, dtype=float), n)
    ph = 2 * np.pi * np.cumsum(fr * (1 + .0006 * drift(n, r, 6, 1))) / SR
    y = np.zeros(n)
    fm = float(np.median(fr))
    k = 1
    while k * fm < top:
        q = k * fm
        a = k ** -tilt
        a *= 1 + 3.0 * buzz * sum(np.exp(-((q - c) / (170 + .05 * c)) ** 2) * k ** .35 for c in ring)
        if k == 1:
            a *= .55
        g = a * (1 + breathe * drift(n, r, 5, 1)) * np.clip((SR * .45 - k * fr) / 2000, 0, 1)
        y += g * np.sin(k * ph + (k * k * 1.3) % 6.28)
        k += 1
    return y / rms(y)


def switch(r, pitch=1.0, sec=0.09, second=0.009):
    """A small plastic switch: click, and the spring behind it."""
    n = N(sec)
    y = np.zeros(n)
    for t, a in ((0, 1.0), (second, .55)):
        b = burst(sec, r, [-34, -24, -13, -6, -3, -1, 0, -4], [30, 26, 20, 14, 9, 6, 4.5, 3], rise=.00006)
        m = resonate(tap(.00010, n), np.array([720, 1240, 1980, 3150, 4600, 6700, 9300]) * pitch * r.uniform(.96, 1.04, 7), [.024, .017, .011, .007, .005, .0035, .0025], [.75, 1, .85, .6, .5, .4, .3])
        i = int(t * SR)
        y[i:] += (norm(b) * .6 + norm(m))[:n - i] * a
    return norm(y)


def crackle(n, r, density, amp, lo=1500, hi=9000):
    """Sparks, fizz, bad contacts."""
    g = grains(n, r, density, power=3.0)
    y = np.zeros(n)
    for _ in range(3):
        f = np.exp(r.uniform(np.log(lo), np.log(hi), 5))
        y += resonate(g * (r.random(n) < .5), f, r.uniform(.0012, .005, 5), r.uniform(.4, 1, 5))
    y += .4 * hp(g, 2500)
    return norm(y) * np.broadcast_to(amp, n)


# ---------------------------------------------------------------- air, cloth, wings
def air(n, r, freq, amp, q=0.9, low=0.35, dust=0.0):
    """Moving air. freq and amp are curves. low: how much soft pressure comes with it."""
    x = white(n, r)
    y = svf(x, freq, q, 'band')
    y = svf(y, np.broadcast_to(np.asarray(freq, dtype=float), n) * 2.6, .7, 'low')
    b = lp(white(n, r), 140, 2)
    y = y / rms(y) + b / rms(b) * low
    if dust:
        y = y + dust * svf(white(n, r), np.minimum(np.broadcast_to(np.asarray(freq, dtype=float), n) * 6, 9000), .8, 'band') * 2.2
    return y * np.broadcast_to(amp, n)


def leather(n, r, rate, amp, tone=1.0):
    """Soft leather complaining: slow, uneven stick and slip through a dull body."""
    ph = np.cumsum(np.broadcast_to(np.asarray(rate, dtype=float), n) * (1 + .35 * drift(n, r, 30, 1).clip(-1.8, 1.8))) / SR
    p = (np.diff(np.floor(ph), prepend=0) > 0) * r.uniform(.3, 1, n)
    p = np.convolve(p, np.hanning(N(.0011)))[:n]
    f = np.array([260, 430, 690, 1080, 1720]) * tone * r.uniform(.95, 1.05, 5)
    y = resonate(p, f, [.03, .024, .017, .012, .008], [1, .9, .7, .45, .2])
    y = y + .25 * norm(p * white(n, r))
    return norm(y) * np.broadcast_to(amp, n)


def wet_rush(m, r, hold, rate, q, size=1.0, dry=.35):
    """Many tiny clicks, faster and faster, through five narrow bands from 1.4 to 8 kHz. Lips letting go of glass, and also a shutter."""
    t = T(m)
    u = np.clip(t / hold, 0, 1)
    ph = np.cumsum(rate[0] + (rate[1] - rate[0]) * u * (1 + .15 * drift(m, r, 90, 1))) / SR
    p = (np.diff(np.floor(ph), prepend=0) > 0) * r.uniform(.35, 1, m)
    ex = p * 8 + white(m, r) * dry * (.4 + .6 * np.convolve(p, np.hanning(N(.002)), 'same'))
    y = sum(5 * g * svf(ex, f * size * (1 + .18 * u), q, 'band') for f, g in ((1450, .8), (2500, 1), (3700, 1), (5400, .9), (8200, .75))) + .5 * hp(ex, 1500)
    e = np.clip(t / .004, 0, 1) * (.45 + .55 * u ** .7) * np.clip((hold + .012 - t) / .012, 0, 1) ** 1.5
    return norm(y * e)


def smack(r, size=1.0, hold=.045):
    """A kiss on something smooth: a small tick when the lips arrive, then they let go in a wet little rush. (The old one, with a pop, sounded like a cork.)"""
    n = N(.018 + hold + .03)
    y = np.zeros(n)
    k = norm(burst(.02, r, [-50, -40, -28, -14, -5, -1, 0, -3], [7, 7, 6, 5, 3.5, 2.5, 2, 1.6], rise=.00006))
    y[:len(k)] += k * .15
    m = N(hold + .012)
    y[N(.018):N(.018) + m] += wet_rush(m, r, hold, (500, 1400), 9, 1.12 * size)
    return norm(y)


def shutter(r, size=1.0):
    """A cheap camera: the button gives, the curtain runs, the little plastic box is hollow."""
    n = N(.16)
    y = np.zeros(n)
    k = norm(burst(.02, r, [-50, -40, -28, -14, -5, -1, 0, -3], [7, 7, 6, 5, 3.5, 2.5, 2, 1.6], rise=.00006))
    y[:len(k)] += k * .5
    m = N(.048)
    y[N(.018):N(.018) + m] += wet_rush(m, r, .036, (400, 1100), 5, size)
    y += .30 * norm(resonate(tap(.0004, n) + .8 * np.roll(tap(.0004, n), N(.052)), np.array([420, 760, 1180, 1930]) * size, [.035, .028, .02, .012], [.7, 1, .8, .5]))
    return norm(y)


def cloth(n, r, amp, soft=0.6):
    """Sleeves, blankets, laundry."""
    x = colour(n, r, [(120, -12), (300, -4), (700, 0), (1600, -4), (3500, -9 - 6 * soft), (7000, -18 - 10 * soft), (14000, -40)])
    return x * np.maximum(1 + .5 * drift(n, r, 45, 1), .1) * np.broadcast_to(amp, n)


def spring(r, f=1100.0, wob=34.0, depth=0.10, t60=0.22, sec=0.4, up=0.12):
    """A tiny doorstop spring: the pitch wobbles, faster at first, and settles."""
    n = N(sec)
    t = T(n)
    w = np.cumsum(wob * (1 - .35 * np.clip(t / sec, 0, 1))) / SR * 2 * np.pi
    fr = f * (1 + up * (1 - np.exp(-t / .03))) * (1 + depth * np.exp(-t / (t60 * .8)) * np.sin(w))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = sum(a * np.sin(k * ph) * 10 ** (-3 * t / (t60 * d)) for k, a, d in ((1, 1, 1), (2.76, .35, .55), (5.4, .16, .3)))
    y = y * (1 - .35 * (.5 + .5 * np.cos(w)) * np.exp(-t / t60))
    return norm(fades(y, .0012, .02))


def squeak(n, r, freq, amp, rough=0.35, dry=0.25, body=((1850, 7), (3100, 9), (4700, 5))):
    """Dry thread, new shoes, a cork: stick and slip fast enough to sing. freq and amp are curves."""
    fr = np.broadcast_to(np.asarray(freq, dtype=float), n) * (1 + .010 * drift(n, r, 60, 1) + .012 * drift(n, r, 12, 1))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.zeros(n)
    for k in range(1, 15):
        g = np.clip((SR * .42 - k * fr) / 2500, 0, 1) / k * np.sinc(k * .17)
        y += g * np.sin(k * ph)
    y = y * np.maximum(1 + rough * drift(n, r, 90, 1), .05)
    for c, g in body:
        y = peak(y, c, g, 4)
    h = svf(white(n, r), fr * 2.1, 2.0, 'band')
    y = y / rms(y) + dry * h / rms(h)
    return y * np.broadcast_to(amp, n)


# ---------------------------------------------------------------- small instruments (all in the key of the hook)
def musicbox(f, sec=1.4, vel=1.0, r=None, bend=None, soft=0.0):
    """One tooth of a music box comb: pin release, then steel with a second mode far above."""
    n = N(sec)
    t60 = float(np.clip(1.25 * (520 / f) ** .55, .25, 1.8))
    y = modes(n, [f, f * 2.0, f * 6.27, f * 5.41, f * 3.01], [t60, t60 * .5, .09, .12, t60 * .3], [1, .16, .20 * (1 - soft), .10 * (1 - soft), .05], glide=None if bend is None else cents(bend(T(n))))
    if r is not None:
        k = burst(.05, r, [-40, -34, -24, -14, -8, -5, -9, -18], [20, 20, 16, 11, 8, 5, 4, 3])
        y[:len(k)] += k / np.abs(k).max() * .10 * (1 - .6 * soft)
    return fades(y, .0006, .03) * vel


def cents(c):
    return 2 ** (np.asarray(c, dtype=float) / 1200)


def harpsichord(f, sec=0.9, vel=1.0, r=None, bright=0.6, damp=None):
    """A plucked wire (string loop) with a quill in front and a wooden box behind."""
    n = N(sec)
    p = SR / f
    m = int(p)
    ex = np.zeros(n)
    k = np.arange(m)
    pos = .13
    shape = np.where(k < pos * m, k / (pos * m), (m - k) / ((1 - pos) * m)) * 2 - 1
    ex[:m] = shape * np.hanning(m) ** .15
    if r is not None:
        ex[:m] += .25 * r.standard_normal(m) * bright
    loss = 10 ** (-3 / (f * (1.5 if damp is None else damp)))
    y = _string(ex, p, loss, .5 + .46 * bright)
    y = y - np.concatenate([np.zeros(N(.0016)), y])[:n] * .35
    y = peak(peak(hp(y, 90), 480, 3, 1.2), 2600, 4, .9)
    if r is not None:
        q = burst(.03, r, [-40, -34, -22, -12, -6, -3, -6, -14], [16, 14, 12, 9, 7, 5, 4, 3])
        y[:len(q)] += q / np.abs(q).max() * np.abs(y).max() * .22
    return norm(fades(y, .0004, .03)) * vel


from numba import njit                                           # noqa: E402


@njit(cache=True)
def _string(ex, period, loss, bright):
    n = len(ex)
    m = int(period - .5 * (1 - bright) * 2)
    fr = period - m - (1 - bright)
    if fr < 0:
        m -= 1
        fr += 1
    if fr >= 1:
        m += 1
        fr -= 1
    c = (1 - fr) / (1 + fr)
    y = np.zeros(n)
    a1 = x1 = o1 = 0.0
    for i in range(n):
        d = y[i - m] if i >= m else 0.0
        lpv = bright * d + (1 - bright) * x1        # loss filter
        x1 = d
        ap = c * lpv + a1 - c * o1                  # tuning
        a1 = lpv
        o1 = ap
        y[i] = ex[i] + loss * ap
    return y


def pluck(f, sec=0.7, vel=1.0, r=None, wood_=0.5):
    """Upright bass or a fat low string, finger on the side."""
    n = N(sec)
    t = T(n)
    k = np.arange(1, 13)
    a = np.sin(np.pi * k * .22) / k ** 1.5
    y = modes(n, f * k * np.sqrt(1 + .0004 * k * k), .9 / (1 + .35 * k) * (90 / f) ** .3, a, glide=1 + .012 * np.exp(-t / .03))
    if r is not None:
        y = norm(y) + wood_ * .35 * resonate(tap(.004, n), [120, 210, 330, 610], [.08, .06, .04, .02], [1, .7, .5, .4]) / .02 * .01
    return norm(fades(y, .0015, .04)) * vel
