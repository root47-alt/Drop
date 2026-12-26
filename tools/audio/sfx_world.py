"""The room and the night outside, and the small things in it."""
import numpy as np

from sfx_core import MAINS, Mix, N, SR, T, bp, burst, colour, curve, db, decay, drift, fades, grains, hp, hz, lag, lp, modes, norm, peak, pulse, resonate, rms, room, sat, shelf, stereo, svf, tap, white
from sfx_cards import FX, fx, near, stroke
from sfx_matter import air, bell, cloth, crackle, crumple, filament, finger, flutter, friction, glass, leather, mains, musicbox, snap, spring, squeak, switch, wood


def pane(r, hard=.8, size=1.0, sec=.35):
    """A window in a wooden frame, touched. Four millimetres of glass speak best near three kilohertz, the putty eats the rest."""
    n = N(sec)
    f = np.array([236, 341, 512, 760, 1130, 1660, 2380, 3020, 3560, 4700, 6300, 8300]) / size * r.uniform(.98, 1.02, 12)
    t6 = np.array([.10, .095, .085, .075, .065, .060, .058, .056, .045, .030, .020, .013])
    a = np.array([.22, .30, .42, .5, .6, .75, .95, 1, .85, .65, .5, .35]) * np.linspace(1.5 - hard * .7, .3 + hard * .8, 12)
    y = resonate(tap(.0011 - .0009 * hard, n, hard), np.concatenate([f, f * 1.007]), np.tile(t6, 2), np.concatenate([a, a * .7]) * r.uniform(.7, 1, 24))
    c = burst(sec, r, [-46, -40, -28, -17, -9, -3, 0, -3], [14, 14, 12, 9, 7, 5, 3.5, 2.5], rise=.00005)
    return norm(norm(y) + norm(c) * .75 * hard)


@fx('tap', 3, peak=-7)
def tap_(v, r):
    """One fingernail on the glass. Sixth floor. The scripts repeat it when she means it."""
    size, hard, g2, dt = ((1.0, .84, -15, .017), (.96, .92, -19, .021), (1.05, .74, -12, .013))[v - 1]
    m = Mix(.45, 2)
    m.add(pane(r, hard, size), 0, 0)
    m.add(norm(modes(N(.03), np.array([1650, 2750, 4900]) / size, [.007, .005, .003], [1, .8, .5])), 0, -9)              # the nail itself
    m.add(finger(r, .08), dt, g2 - 5)                                                                     # and the fingertip behind it
    return room(m.out, -15, 'bedroom')


@fx('knock', 2, peak=-6)
def knock(v, r):
    """One polite knock on a wooden door. Three of them make a visitor."""
    p, h = ((1.0, .85), (1.045, .95))[v - 1]
    m = Mix(.6, 2)
    n = N(.35)
    door_ = modes(n, np.array([112, 187, 262, 355, 468, 610, 835, 1150]) * p * r.uniform(.985, 1.015, 8), [.13, .12, .11, .09, .07, .05, .035, .025], [.32, .6, .9, 1, .95, .8, .6, .4]) * np.clip(T(n) / .0012, 0, 1)
    m.add(norm(door_), 0, -1)
    m.add(wood(r, h, 1.55 * p, .2), 0, -3)
    m.add(finger(r), .001, -11)
    m.add(norm(burst(.12, r, [-34, -26, -14, -5, 0, 0, -6, -15], [26, 24, 20, 15, 11, 7, 5, 3])), 0, -10)
    m.add(wood(r, .7, 1.9 * p, .1), .031, -24)                                                        # the latch heard it too
    return room(m.out, -13, 'hall' if v == 1 else 'bedroom', trim=-55)


def hinge(r, d, pitch, grip=.0, tone=1.0):
    """A dry hinge. It sticks and slips a few hundred times a second, so it sings, badly, with twenty harmonics.
    pitch: curve in Hz over 0..1. grip: how much of the beginning is still single clicks (slow stick, big slip)."""
    n = N(d)
    u = T(n) / d
    f = np.broadcast_to(np.asarray(pitch(u), dtype=float), n) * (1 + .016 * drift(n, r, 22, 1) + .02 * drift(n, r, 6, 1))
    slow = np.clip((grip - u) / max(grip, 1e-3) * 3, 0, 1) if grip else np.zeros(n)                      # while it grips, only every tenth slip happens
    ph = np.cumsum(f * (1 - .90 * slow)) / SR
    i = np.nonzero(np.diff(np.floor(ph)) > 0)[0]
    x = np.zeros(n)
    amp = r.uniform(.72, 1, len(i)) * (1 + .22 * (np.arange(len(i)) % 2))                                # every second one a little harder: that is the rust
    x[i] = amp * (1 + 2.2 * slow[i])
    y = resonate(x, np.array([640, 1180, 1850, 2700, 3650, 5200, 7600]) * tone * r.uniform(.96, 1.04, 7), [.0055, .0048, .0040, .0032, .0024, .0017, .0012], [.7, 1, 1, .95, .8, .5, .3])
    h = svf(white(n, r), 3000 * tone, .7, 'band') * np.clip(np.convolve(x, np.hanning(N(.0016)))[:n], 0, 1)
    y = norm(y) + .22 * norm(h)
    e = np.sin(np.pi * np.clip(u, 0, 1) ** .8) ** .45 * (1 + .22 * drift(n, r, 9, 1)).clip(.3, 1.6)
    return norm(y * e)


@fx('door', peak=-7)
def door(v, r):
    """Handle, latch, and a hinge with a question."""
    m = Mix(1.5, 2)
    m.add(norm(modes(N(.12), [640, 1180, 1870, 2900, 4400], [.05, .04, .025, .015, .009], [.7, 1, .8, .6, .4])), 0, -10, .2)
    n = N(.12)
    m.add(norm(friction(n, r, pulse(n, .05, .05, .07), soft=.6)), .01, -22, .2)
    m.add(switch(r, .62, .12, .021), .13, -5, .2)
    m.add(wood(r, .7, 1.25, .25), .135, -12, .2)
    m.add(stereo(hinge(r, .78, lambda u: 395 - 95 * np.sin(np.pi * np.clip(u / .62, 0, 1)) + 330 * np.clip((u - .58) / .42, 0, 1) ** 1.5, .22), curve([(0, .2), (.78, -.35)], N(.78))), .22, 0)
    n = N(.7)
    m.add(norm(air(n, r, 260 + 120 * pulse(n, .3, .3, .4), pulse(n, .3, .3, .4), .7, .6)), .26, -21, -.2)
    m.add(wood(r, .3, .85, .3), 1.03, -13, -.35)
    return room(m.out, -13, 'hall', trim=-55)


def gust(n, r, e, base=300.0, whistle=0.0, lo=.35):
    """Night air, stereo. e: strength curve."""
    out = []
    for ch in (0, 1):
        x = colour(n, r, [(60, -8), (160, 0), (420, -2), (1100, -9), (3000, -20), (8000, -36)])
        f = base * (.8 + 1.9 * e) * (1 + .10 * drift(n, r, 3, 1))
        y = svf(x, f, .8, 'low') * 1.0 + .9 * svf(white(n, r), f * 2.2, 1.6, 'band')
        if whistle:
            y = y + whistle * svf(white(n, r), f * (3.05 + .05 * ch), 22, 'band') * e
        out.append(y * e ** 1.3 * (1 + .12 * drift(n, r, 9, 1)))
    y = np.stack(out, axis=1)
    return hp(y, 70) / np.abs(y).max()


@fx('window_open', peak=-7, loud=-19)
def window_open(v, r):
    """Latch, a swollen frame gives, and the night comes in with all its luggage."""
    m = Mix(2.0, 2)
    m.add(switch(r, .62, .12, .026), 0, -4, -.1)
    m.add(norm(modes(N(.12), [880, 1420, 2350, 3600], [.045, .035, .02, .012], [1, .8, .5, .3])), .028, -9, -.1)
    n = N(.10)
    m.add(norm(friction(n, r, curve([(0, .3), (.08, 1), (.10, 0)], n, .004), soft=.6, grain=.9)), .13, -12)
    m.add(wood(r, .55, .82, .35, 1.2), .215, -1)
    m.add(pane(r, .4, 1.15), .217, -6)
    for t, g in ((.05, -15), (.085, -18), (.13, -21)):
        m.add(pane(r, .6, .95, .15), .217 + t, g, r.uniform(-.3, .3))                                  # putty rattle
    m.add(stereo(hinge(r, .34, lambda u: 520 + 210 * u, .25, 1.15), .1), .26, -17)
    n = N(1.65)
    e = curve([(0, 0), (.22, .55), (.55, 1), (.95, .55), (1.2, .7), (1.65, 0)], n, .10)
    m.add(gust(n, r, e, 330, .05), .24, -10)
    n = N(.8)
    m.add(norm(cloth(n, r, pulse(n, .30, .30, .5) * (.4 + .6 * np.sin(2 * np.pi * 5.2 * T(n)) ** 2))), .5, -19, .5)      # the curtain
    return room(m.out, -19, 'bedroom', trim=-52)


@fx('window_close', peak=-6)
def window_close(v, r):
    """The wind is cut off mid-word."""
    m = Mix(1.1, 2)
    n = N(.36)
    e = curve([(0, .55), (.12, .8), (.33, 1), (.352, .0), (.36, 0)], n, .006)
    m.add(gust(n, r, e, 420, .06), 0, -13)
    m.add(stereo(hinge(r, .22, lambda u: 690 - 190 * u, 0, 1.15), .1), .06, -18)
    at = .335
    m.add(wood(r, .5, .80, .45, 1.35), at, 0)
    m.add(pane(r, .5, 1.12), at + .001, -3)
    m.add(norm(lp(burst(.15, r, [-6, -2, 0, -4, -9, -16, -26, -40], [90, 70, 50, 32, 20, 12, 8, 5], rise=.0012), 2600)), at, -7)
    for t, g in ((.044, -13), (.079, -17), (.126, -22)):
        m.add(pane(r, .7, .95, .15), at + t, g, r.uniform(-.3, .3))
    m.add(switch(r, .60, .12, .018), .60, -5, -.1)
    m.add(norm(modes(N(.1), [860, 1390, 2300], [.04, .03, .018], [1, .8, .5])), .618, -11, -.1)
    return room(m.out, -16, 'bedroom')


@fx('thud', peak=-5)
def thud(v, r):
    """Something of a certain weight meets something that does not move: a moth and a window, you and a chair, a broom and a ceiling."""
    m = Mix(.8, 2)
    m.add(wood(r, .25, .74, .5, 1.5), 0, 0)
    m.add(wood(r, .5, 1.12, .35, 1.2), .001, -2)
    m.add(norm(lp(burst(.2, r, [-6, -2, 0, -2, -7, -14, -24, -38], [100, 80, 58, 38, 24, 15, 8, 5], rise=.0020), 3000)), 0, -2)
    m.add(finger(r), .002, -6)
    m.add(norm(cloth(N(.20), r, pulse(N(.20), .025, .025, .175), .6)), .008, -17, -.1)
    for t, g, p in ((.062, -19, .5), (.095, -23, .45), (.150, -26, .5)):                               # something on a shelf notices
        m.add(norm(modes(N(.08), np.array([1130, 1960, 2870]) * r.uniform(.99, 1.01), [.035, .022, .014], [1, .6, .35])), t, g, p)
    return room(m.out, -14, 'bedroom')


@fx('crash', peak=-4, loud=-15, floor=-50)
def crash(v, r):
    """One shelf's worth: thump, a tin box, spoons, two glasses that survive, and a lid that takes its time."""
    m = Mix(2.4, 2)
    m.add(wood(r, .3, .75, .5, 1.5), 0, 0)
    m.add(norm(lp(burst(.2, r, [-4, 0, -1, -4, -9, -16, -26, -40], [100, 80, 55, 36, 22, 14, 8, 5], rise=.0015), 3000)), 0, -4)
    tin = np.array([412, 655, 987, 1390, 1875, 2460, 3320, 4400])
    for t, g, p in ((.045, -2, -.3), (.12, -6, .2), (.205, -5, -.1), (.30, -10, .35), (.37, -13, -.3)):
        n = N(.4)
        x = tap(.0006, n, .6)
        m.add(norm(resonate(x, tin * r.uniform(.96, 1.04, 8), [.16, .14, .12, .10, .08, .06, .04, .03], r.uniform(.5, 1, 8))), t, g - 3, p)
        m.add(norm(burst(.1, r, [-40, -28, -14, -6, -1, 0, -3, -10], [40, 34, 28, 22, 16, 12, 8, 6])), t, g - 8, p)
    for i in range(11):                                        # spoons
        t = .10 + .55 * r.beta(1.2, 2.2)
        f = r.uniform(1650, 3900)
        m.add(norm(modes(N(.3), [f, f * 2.76, f * 1.31], [r.uniform(.08, .24), .06, .1], [1, .45, .5])), t, -12 - 9 * t - r.uniform(0, 4), r.uniform(-.8, .8))
    for t, f, p in ((.19, 2150, .6), (.31, 2630, .7), (.52, 2390, .6)):
        m.add(glass(r, f, .30, .6, .9, .8), t, -10 - 8 * t, p)
    t, step = .62, .150                                        # the lid: wowowowow-wow-owowow
    i = 0
    while step > .0125 and t < 2.1:
        k = N(.07)
        m.add(norm(modes(k, np.array([905, 1490, 2240, 3130]) * (1 + .018 * (-1) ** i), [.055, .045, .03, .02], [1, .8, .5, .3])), t, -13 - 3 * (t - .62), -.55 + .14 * np.sin(i))
        t += step
        step *= .905
        i += 1
    m.add(norm(modes(N(.12), [880, 1450], [.05, .03], [1, .6])), t + .01, -15, -.5)
    return room(m.out, -14, 'bedroom', trim=-54)


@fx('fridge', peak=-7, loud=-20, floor=-50)
def fridge(v, r):
    """The fridge clears its throat, shudders, and the bottles have opinions."""
    m = Mix(2.3, 2)
    m.add(wood(r, .35, .72, .4, 1.4), 0, -2, .35)
    m.add(switch(r, .55, .1, .014), .0, -6, .35)
    n = N(2.0)
    t = T(n)
    k = curve([(0, .35), (.18, 1.0), (.5, 1), (2.0, 1)], n, .05)
    e = curve([(0, 0), (.05, .7), (.22, 1), (.6, .55), (1.3, .38), (2.0, 0)], n, .03)
    h = sum(a * np.sin(2 * np.pi * np.cumsum(55 * q * k * (1 + .001 * drift(n, r, 3, 1))) / SR + q) for q, a in ((1, .25), (2, .8), (3, .45), (4, .7), (6, .5), (8, .42), (10, .3), (14, .22), (18, .12)))
    m.add(norm(h * e), .02, -9, .3)
    shud = (np.maximum(0, np.sin(2 * np.pi * np.cumsum(11.5 + 3 * np.exp(-t / .3)) / SR)) ** 4) * curve([(0, 1), (.35, 1), (.75, .25), (1.1, 0), (2.0, 0)], n)
    m.add(norm(resonate(shud * white(n, r), [104, 171, 262, 395, 640, 1080], [.08, .07, .05, .035, .022, .014], [.6, .9, 1, .9, .7, .4])), .02, -5, .4)
    ph = np.cumsum(11.5 + 3 * np.exp(-t / .3)) / SR
    hits = np.nonzero(np.diff(np.floor(ph)) > 0)[0]
    for j, i in enumerate(hits[:9]):                           # bottles touching in the door
        f = (1720, 2080, 1530)[j % 3]
        m.add(glass(r, f * r.uniform(.99, 1.01), .10, .25, .7, .5), .02 + i / SR + r.uniform(0, .012), -9 - 1.5 * j, .45 + .15 * (j % 2))
    c = colour(n, r, [(150, -6), (400, 0), (1200, -8), (4000, -24)])
    m.add(norm(c * e), .02, -25, .3)
    return room(m.out, -16, 'bedroom', trim=-52)


@fx('thunder', 3, peak=-6, loud=-17, floor=-46, fout=.25, low=28)
def thunder(v, r):
    """Far away and in no hurry. The low mids carry it on small speakers."""
    L = (3.6, 3.1, 4.0)[v - 1]
    shape = ([(0, 0), (.10, .5), (.35, 1), (.75, .45), (1.15, .8), (1.7, .35), (2.3, .42), (3.6, 0)],
             [(0, 0), (.04, .9), (.12, .5), (.4, 1), (.9, .5), (1.4, .55), (2.2, .2), (3.1, 0)],
             [(0, 0), (.5, .28), (1.1, .5), (1.5, 1), (1.9, .6), (2.5, .7), (3.2, .25), (4.0, 0)])[v - 1]
    n = N(L)
    e = curve(shape, n, .05)
    out = []
    mono = np.random.default_rng(r.integers(1 << 31))
    roll = db(4.2 * drift(n, mono, 4.5, 1).clip(-2.2, 2.2) + 2.4 * drift(n, mono, 13, 1).clip(-2.2, 2.2))
    for ch in (0, 1):
        x = colour(n, r, [(28, -8), (55, 0), (120, -2), (260, -8), (520, -15), (1100, -25), (2500, -42)])
        y = svf(x, 160 + 1500 * e ** 2, .6, 'low')
        z = colour(n, r, [(150, -8), (320, 0), (700, -4), (1500, -14), (4000, -34)])
        y = norm(y) + (.30 if v != 2 else .36) * norm(svf(z, 420 + 1700 * e ** 2.5, .7, 'low') * e)
        out.append(y * e * roll)
    y = np.stack(out, axis=1)
    if v == 2:                                                 # a dry crack first, two valleys away
        c = burst(.5, r, [-12, -6, -2, 0, -4, -11, -22, -38], [260, 230, 190, 150, 100, 60, 30, 10], rise=.004)
        y[:len(c)] += norm(c)[:, None] * .5 * np.abs(y).max()
    y = sat(y / np.abs(y).max() * 1.5, 1.0)
    return y / np.abs(y).max()


@fx('match', peak=-7, loud=-20)
def match(v, r):
    """The head rubs along the box, faster and brighter, a small sun, then a quiet flame that breathes. (Loud from the first moment, it was only radio noise.)"""
    m = Mix(1.7, 2)
    sec = .24
    n = N(sec)
    u = T(n) / sec
    e = db(-22 + 22 * u ** .8) * np.clip((1 - u) / .08, 0, 1) * np.clip(T(n) / .004, 0, 1)
    g = grains(n, r, curve([(0, 900), (sec, 1800)], n, .01), e)
    rub = svf(colour(n, r, [(300, -10), (900, 0), (2500, -1), (6000, -2), (12000, -5), (16000, -12)]), curve([(0, 1400), (sec, 3200)], n, .02), .6, 'band')
    box = resonate(g, [310, 540, 880], [.02, .015, .01], [1, .8, .5])
    m.add(norm(norm(rub * e * (1 + .1 * drift(n, r, 95, 1))) + .1 * norm(resonate(g, [1350, 2300, 3900, 6400, 9800], [.005, .004, .003, .002, .0015], [.8, 1, 1, .9, .7])) + .4 * norm(box)), 0, -3, -.12)
    at, sec = sec - .012, 1.15
    n = N(sec)
    t = T(n)
    e = np.clip(t / .010, 0, 1) * (np.exp(-t / .030) + db(-22) * np.clip((t - .03) / .10, 0, 1) * (1 + .6 * np.exp(-t / .25))) * np.clip((sec - t) / .40, 0, 1) ** 1.2
    fl = np.maximum(1 + .21 * drift(n, r, 9, 1) + .15 * drift(n, r, 40, 1), .10)
    for pan in (-.25, .25):
        x = colour(n, r, [(150, -14), (500, -5), (1200, -2), (3000, 0), (7000, 0), (12000, -1), (16000, -9)])
        m.add(norm(x * e * np.where(t < .06, 1, fl)), at, 0, pan)
    m.add(norm(svf(white(n, r), 500 + 900 * np.exp(-t / .10), .8, 'band') * np.clip(t / .03, 0, 1) * np.exp(-t / .10)), at, -8)      # whoof
    m.add(norm(crackle(n, r, 8, np.clip((t - .1) / .05, 0, 1) * np.clip((sec - t) / .3, 0, 1), 2500, 9000)), at, -32, .1)
    m.add(norm(lp(white(n, r), 200) * e * fl), at, -20)
    return near(m.out, -22)


@fx('blow', peak=-9, loud=-21)
def blow(v, r):
    """Pff. The flame leans, tears off, and the wick sighs."""
    m = Mix(1.2, 2)
    n = N(.34)
    e = curve([(0, 0), (.045, .8), (.12, 1), (.22, .7), (.34, 0)], n, .015)
    for pan in (-.25, .25):
        x = colour(n, r, [(90, -10), (220, 0), (600, -3), (1500, -5), (3500, -10), (8000, -22)])
        m.add(norm(svf(x, 500 + 3200 * e, .7, 'low') * e ** 1.2 * np.maximum(1 + .25 * drift(n, r, 30, 1), .1)), 0, -5, pan)
    k = N(.20)                                                 # flame flapping: a low burr that falls apart
    ph = np.cumsum(curve([(0, 42), (.2, 22)], k)) / SR
    m.add(norm(lp(white(k, r), 700) * np.clip(np.sin(2 * np.pi * ph), 0, 1) ** 2 * pulse(k, .06, .06, .14)), .05, -8)
    n = N(.6)
    fz = colour(n, r, [(800, -26), (2500, -8), (5000, 0), (9000, -8), (14000, -24)])
    m.add(norm(fz * decay(n, .55) * np.clip(T(n) / .02, 0, 1) * np.maximum(1 + .5 * drift(n, r, 50, 1), .05)), .27, -20, .1)
    m.add(norm(crackle(n, r, 60 * decay(n, .5), decay(n, .6), 2500, 7000)), .27, -21, .1)
    return near(m.out, -20)


@fx('toast', peak=-5)
def toast(v, r):
    """Ka-CHUNK: a catch lets go, a carriage flies up inside a tin box, two slices hop, and the spring is proud of itself."""
    m = Mix(1.1, 2)
    tin = np.array([331, 517, 842, 1290, 1960, 2880, 4150, 6000, 8400])
    m.add(switch(r, .8, .08, .010), 0, -7)                                                             # catch
    n = N(.050)
    m.add(norm(friction(n, r, curve([(0, .4), (.045, 1.2), (.05, 0)], n, .003), soft=0, grain=.9)), .004, -13)
    for t, g in ((.052, 0), (.071, -9)):                                                               # carriage hits the stop, and once more
        x = resonate(tap(.00016, N(.3), .3), tin * r.uniform(.985, 1.015, 9), [.10, .09, .07, .055, .04, .028, .02, .013, .008], [.35, .6, .9, 1, 1, 1, .95, .85, .7])
        c = burst(.3, r, [-34, -22, -13, -8, -5, -2, 0, 0], [60, 50, 40, 32, 26, 21, 16, 11], rise=.00005)
        m.add(norm(.8 * norm(x) + norm(c)), t, g)
    m.add(wood(r, .6, 1.1, .25), .053, -10)
    n = N(.42)
    t = T(n)
    f = 262 * (1 + .20 * np.exp(-t / .045)) * (1 + .06 * np.exp(-t / .16) * np.sin(2 * np.pi * np.cumsum(25 - 9 * t) / SR))
    ph = 2 * np.pi * np.cumsum(f) / SR
    sp = sum(a * np.sin(k * ph) * np.exp(-t / (.085 / k ** .25)) for k, a in ((1, .7), (2.76, .8), (5.4, .7), (8.9, .5), (13.3, .35), (18.6, .2)))
    m.add(norm(sp * np.clip((.42 - t) / .2, 0, 1)), .054, -13, .1)
    for t0, g, p in ((.262, -7, -.25), (.291, -8, .25), (.372, -16, -.2)):                             # crust on wire
        m.add(norm(burst(.07, r, [-30, -15, -5, -1, 0, -2, -5, -10], [40, 32, 24, 17, 12, 9, 6, 4], rise=.0004)), t0, g, p)
        m.add(norm(resonate(tap(.0002, N(.1)), [642, 1105, 1720, 2850, 4600], [.045, .035, .025, .015, .009], [.7, 1, .8, .6, .4])), t0, g - 4, p)
    m.add(crumple(N(.10), r, 260, decay(N(.10), .08), 1.3), .264, -15)
    return near(m.out, -18)


@fx('wind', peak=-9, loud=-21, floor=-46, fout=.3, fin=.02)
def wind(v, r):
    """Three seconds of night past the sixth floor, with a hint of a whistle in the frame."""
    n = N(3.2)
    e = curve([(0, .12), (.6, .55), (1.05, 1), (1.5, .55), (1.95, .8), (2.5, .35), (3.2, 0)], n, .22)
    m = Mix(3.2, 2)
    m.add(gust(n, r, e, 300, .16), 0, 0)
    return m.out


@fx('scratch', 3, peak=-9)
def scratch(v, r):
    """She writes in the dust with a fingernail: small round letters, no capitals. The table is hollow, so every stroke has a little wood in it."""
    word = ((.075, .055, .095, .060, .110), (.060, .100, .070, .085), (.090, .060, .060, .075, .055, .120))[v - 1]
    m = Mix(1.0, 2)
    t = .0
    for i, d in enumerate(word):
        n = N(d)
        e = pulse(n, d * r.uniform(.3, .55), d * .45, d * .5, .7)
        loop = 1 + .35 * np.sin(2 * np.pi * r.uniform(9, 14) * T(n) + r.uniform(0, 6))
        x = svf(friction(n, r, e * loop, soft=.55, grain=.6, fibre=.35), 1700 + 1500 * e * loop, .8, 'low')
        g = resonate(grains(n, r, 420 * e, e), np.array([415, 690, 1130, 1820]) * r.uniform(.95, 1.05), [.016, .012, .008, .005], [.8, 1, .8, .5])
        y = norm(x) + .9 * norm(g)
        m.add(norm(y), t, -3 + r.normal(0, 1.2) + (1.5 if i == len(word) - 1 else 0), -.18 + .36 * i / len(word))
        m.add(wood(r, .75, 1.75 * r.uniform(.95, 1.06), .1), t, -15 + r.normal(0, 1.5), -.18 + .36 * i / len(word))
        t += d + r.uniform(.022, .050)
    m.add(wood(r, .7, 1.9, .1), t + .03, -10, .2)                                                      # full stop
    return near(m.out, -19)
