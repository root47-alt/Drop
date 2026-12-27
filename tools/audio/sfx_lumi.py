"""Lumi's body: wings of soft leather, antennae on springs, a bell that is not quite in tune, dust that shimmers."""
import numpy as np

from sfx_core import Mix, N, SR, T, burst, colour, curve, db, decay, drift, fades, grains, hp, hz, lag, lp, modes, norm, peak, pulse, resonate, rms, rng, room, sat, shelf, stereo, svf, tap, white
from sfx_cards import FX, fx, near
from sfx_matter import BELL, air, bell, cloth, crumple, finger, flutter, friction, glass, leather, musicbox, snap, spring, wood


def beat(r, d, freq=300.0, weight=1.0, tone=1.0, soft=0.0):
    """One beat of two wings, stereo: air is pushed, the skin bellies out and gives a dull clap, a few folds creak."""
    m = Mix(d + .12, 2)
    n = N(d)
    e = pulse(n, d * .38, d * .38, d * .62, 1.25)
    for pan in (-.55, .55):
        m.add(norm(air(n, r, freq * (.55 + 1.1 * e) * r.uniform(.94, 1.06), e, .75, .45, dust=.30)), r.uniform(0, .006), -5, pan)
    at = d * .36
    k = N(.16)
    skin = modes(k, np.array([96, 158, 243, 371, 560]) * tone, [.085, .07, .05, .035, .02], [.7, 1, .8, .5, .25], glide=1 + .25 * np.exp(-T(k) / .012)) * np.clip(T(k) / .005, 0, 1)
    m.add(norm(skin), at, -3 + 20 * np.log10(weight), 0)
    for q, g in ((0, -8), (r.uniform(.007, .013), -13)):       # the skin claps: fp, and the other wing, fp
        m.add(norm(lp(burst(.09, r, [-16, -7, -1, 0, -4, -9, -14, -22], [55, 46, 36, 25, 16, 11, 8, 5], rise=.0016), 9000 - 5500 * soft)), at + q, g + 20 * np.log10(weight), .1 - 15 * q)
    m.add(leather(N(d * .8), r, 62, pulse(N(d * .8), d * .3, d * .3, d * .5), tone), d * .1, -17, -.2)
    return m.out


@fx('wing_flap', 3, peak=-7, loud=-20)
def wing_flap(v, r):
    """Fwup. Soft leather and air."""
    m = Mix(.6, 2)
    if v == 1:
        m.add(beat(r, .24, 330, 1.0, 1.0), 0, 0)
    elif v == 2:
        m.add(beat(r, .20, 400, .8, 1.12), 0, -2)
        m.add(beat(r, .22, 310, 1.0, .96), .165, 0)
    else:
        m.add(beat(r, .17, 460, .7, 1.2), 0, -4)
        m.add(beat(r, .16, 420, .8, 1.12), .115, -2)
        m.add(beat(r, .22, 330, 1.0, 1.0), .235, 0)
    return near(m.out, -18)


@fx('wing_open', peak=-6, loud=-19)
def wing_open(v, r):
    """Like a big old umbrella that is also a lady: creases let go one by one, then the whole thing fills with air."""
    m = Mix(1.1, 2)
    n = N(.44)
    e = curve([(0, .15), (.12, .5), (.30, .8), (.42, 1), (.44, .6)], n, .03)
    m.add(leather(n, r, 34 + 62 * e, e, .95), 0, -11, -.25)
    m.add(leather(n, r, 28 + 50 * e, e, 1.15), .02, -13, .3)
    for i, t in enumerate((.02, .11, .185, .25, .305, .35, .385)):
        q = .55 + .06 * i
        m.add(norm(lp(burst(.08, r, [-14, -6, -1, 0, -3, -7, -13, -22], [48, 42, 34, 24, 16, 11, 8, 5], rise=.0011), 8000)), t, -9 + 1.0 * i, (-1) ** i * q)
    n = N(.62)
    e = pulse(n, .30, .30, .32, 1.1)
    for pan in (-.7, .7):
        m.add(norm(air(n, r, 210 + 520 * e * r.uniform(.95, 1.05), e, .7, .5, dust=.25)), .14, -7, pan)
    m.add(beat(r, .30, 300, 1.25, .86, .4), .33, -1)
    n = N(.42)
    m.add(norm(flutter(n, r, curve([(0, 34), (.42, 17)], n), decay(n, .45), .8)), .47, -21, .3)      # the tips shiver
    return near(m.out, -16)


@fx('wing_fold', peak=-8, loud=-21)
def wing_fold(v, r):
    """Folded away with dignity: air out, leather in, a small pat."""
    m = Mix(.85, 2)
    n = N(.40)
    e = pulse(n, .10, .10, .30)
    for pan in (-.6, .6):
        m.add(norm(air(n, r, 560 * 2 ** (-1.5 * T(n) / .4), e, .7, .4, dust=.25)), 0, -8, pan)
    for i, t in enumerate((.05, .115, .195, .285)):
        m.add(norm(lp(burst(.08, r, [-14, -6, -1, 0, -4, -9, -15, -24], [48, 42, 34, 24, 16, 11, 8, 5], rise=.0014), 7000)), t, -7 - 1.5 * i, (.5 - .28 * i) * (-1) ** i)
    n = N(.30)
    m.add(leather(n, r, curve([(0, 80), (.3, 30)], n), pulse(n, .06, .06, .24), 1.05), .06, -13, .15)
    m.add(beat(r, .16, 260, .8, .9, .7), .33, -4)
    m.add(norm(cloth(N(.16), r, pulse(N(.16), .05, .05, .11))), .42, -20)
    return near(m.out, -18)


@fx('ant_twitch', 3, peak=-12, loud=-27, firm=0)
def ant_twitch(v, r):
    """A very small spring with an opinion."""
    f, w, t6 = ((1040, 36, .20), (1270, 41, .16), (930, 31, .23))[v - 1]
    m = Mix(.4)
    m.add(spring(r, f, w, .085, t6, .36, .10), .001, -2)
    m.add(norm(modes(N(.03), [2600, 4100], [.008, .005], [1, .5])), 0, -15)
    if v == 2:
        m.add(spring(r, f * 1.19, w * 1.1, .07, t6 * .8, .26, .08), .085, -7)
    return room(m.out, -21, 'bedroom')


@fx('bell', 3, peak=-11, loud=-27, firm=0)
def bell_(v, r):
    """The bell on her bow. Small, and a little flat, like the rest of her alibi."""
    hits = (((0, .8), (.055, .45), (.13, 1.0), (.205, .4), (.31, .2)),
            ((0, 1.0), (.048, .35), (.175, .5), (.24, .15)),
            ((0, .5), (.07, .9), (.12, .4), (.19, .75), (.275, .5), (.36, .22)))[v - 1]
    f = BELL * (1.0, .988, 1.011)[v - 1]
    hits = [(t * r.uniform(.94, 1.06), a) for t, a in hits]
    m = Mix(.95, 2)
    m.add(bell(r, f, .42, hits, .9), 0, 0, -.06)
    m.add(norm(crumple(N(.35), r, 60, decay(N(.35), .4), 1.6)), 0, -27, .1)                          # the pea rolls
    return near(m.out, -17)


@fx('flop', peak=-5, loud=-19)
def flop(v, r):
    """Face on the table. Hair, sleeves, a forehead, the cards jump, the bell has the last word."""
    m = Mix(1.0, 2)
    n = N(.12)
    m.add(norm(cloth(n, r, pulse(n, .10, .10, .02), .5)), 0, -13)
    at = .095
    m.add(wood(r, .22, .92, .45, 1.5), at, 0)
    m.add(wood(r, .5, 1.25, .3), at + .001, -6)
    m.add(finger(r), at + .002, -5)
    m.add(norm(lp(burst(.12, r, [-8, -3, 0, -4, -10, -18, -30, -40], [80, 60, 45, 30, 18, 12, 8, 5], rise=.0025), 1800)), at, -4)
    for i, (t, g, p) in enumerate(((.058, -12, .5), (.078, -14, -.45), (.112, -15, .25), (.150, -18, -.2))):      # cards land again
        m.add(snap(r, .4, .9, low=1, sec=.06), at + t, g, p)
    n = N(.30)
    m.add(norm(cloth(n, r, pulse(n, .05, .05, .25), .8)), at + .03, -21, -.2)
    m.add(wood(r, .6, 1.9, .1), at + .066, -20, .4)                                                # something on the table hops
    m.add(wood(r, .6, 1.95, .1), at + .118, -25, .4)
    m.add(bell(r, BELL, .4, ((0, .7), (.07, .4), (.16, .18)), .5), at + .20, -20, -.15)
    return near(m.out, -17)


@fx('pat', 3, peak=-9, loud=-21, floor=-54)
def pat(v, r):
    """A light hand on your head. You hear it from the inside: a small dull thump, then hair."""
    m = Mix(.42, 2)
    k = N(.22)
    skull = modes(k, np.array([92, 151, 236]) * (1, 1.06, .95)[v - 1], [.075, .055, .04], [1, .7, .35], glide=1 + .18 * np.exp(-T(k) / .010)) * np.clip(T(k) / .006, 0, 1)
    m.add(norm(skull), .012, -1)
    m.add(norm(lp(burst(.10, r, [-6, -1, 0, -5, -12, -20, -30, -38], [60, 48, 36, 24, 14, 9, 6, 4], rise=.0035), 1500)), .010, -5)
    for i, t in enumerate((0, .011, .024)):                    # four fingers do not land at once
        m.add(norm(lp(burst(.05, r, [-20, -10, -3, 0, -4, -11, -20, -30], [30, 26, 20, 14, 9, 6, 4, 3], rise=.002), 3200)), .008 + t, -15 - 2 * i, (-.25, .1, .3)[i])
    n = N(.26)
    m.add(norm(cloth(n, r, pulse(n, .05, .045, .19), .75)), .030, -17, .15)
    return near(m.out, -22)


@fx('flake', 4, peak=-15, loud=-29, firm=0, floor=-52)
def flake(v, r):
    """tik. One flake of light lands in your purse. Every further one is played a little higher (src/table/sounds.ts)."""
    m = Mix(.25)
    k = N(.16)
    f = float(hz(86)) * (1 + .004 * (v - 2.5))                                 # D6
    ring = norm(modes(k, np.array([1, 2.41, 3.87, 5.6]) * f, [.10, .05, .025, .012], [1, (.42, .62, .28, .5)[v - 1], .2, .1]))
    m.add(ring, 0, 0)
    bounces = (None, .034, None, .052)[v - 1]                                  # some of them hop once
    if bounces: m.add(ring, bounces, -7)
    m.add(glass(r, f * r.uniform(1.9, 2.1), .06, .12, .7, .5), 0, -10)
    m.add(finger(r, .05), .002, -9)                                            # the purse is made of cloth
    return room(m.out, -21, 'bedroom', trim=-50)


@fx('dust', 3, peak=-13, loud=-26, firm=0, floor=-52)
def dust(v, r):
    """Wing dust: grains of light on glass, falling (1), tossed up (2), a pinch (3). Some lie low and warm, some above 5 kHz, and only few of them between."""
    r = rng('dust' + ('', '9', '8')[v - 1], v)                                 # the throws that landed best
    L = (1.05, .95, .60)[v - 1]
    m = Mix(L + .3, 2)
    k = 34
    scale = np.array([88, 93, 95, 98, 100, 112, 115, 117])                     # E A B D E, two octaves above the cards, and E G A one more octave up
    for i in range(k):
        u = np.clip(r.beta(1.2, 2.2), 0, 1)
        if v == 2:
            u = 1 - np.clip(r.beta(1.3, 1.6), 0, 1) ** .8
        t = .004 + u * (L - .1)
        w = 1 - u if v != 2 else u                                              # falling dust falls in pitch too
        note = scale[int(np.clip(w * 7 + r.normal(0, 1.3), 0, 7))]
        f = hz(note) * 2 ** (r.normal(0, 35) / 1200)
        d = r.uniform(.03, .14)
        q = N(d * 1.4)
        g = modes(q, [f, f * 1.52, f * 2.32], [d, d * .6, d * .4], [1, .45, .2]) * np.clip(T(q) / .0006, 0, 1) * (1 if f > 3000 else .8)
        m.add(fades(g, .0003, .006), t, -14 - 9 * u * (v != 2) - r.exponential(4), r.uniform(-.85, .85))
    n = N(L)
    e = {1: pulse(n, .06, .06, L - .07, 1.6), 2: pulse(n, L * .5, L * .5, L * .5, 1.3), 3: pulse(n, .04, .04, L - .05, 1.8)}[v]
    for pan in (-.6, .6):
        s = colour(n, r, [(900, -30), (2500, -20), (4500, -9), (6500, 0), (9500, -2), (14000, -12)])
        m.add(norm(s * e * np.maximum(1 + .5 * drift(n, r, 60, 1), .05)), 0, -23, pan)
    if v == 3:
        m.add(finger(r, .06), .002, -20)
    return near(m.out, -16)


@fx('award', peak=-9, loud=-22, firm=0, floor=-54, fout=.08)
def award(v, r):
    """An achievement. The bell on her bow taps twice, she breathes some dust at it, and two glass notes stop one step before home."""
    m = Mix(1.75, 2)
    m.add(bell(r, BELL, .55, ((0, .6), (.118, 1.0), (.176, .28)), 1.0, .8), 0, 1, -.05)
    for t, nte, g, p in ((.002, 76, -14, -.18), (.120, 83, -12, .18)):                                  # E, B
        for c, h in ((0, 0), (4, -6)):
            m.add(musicbox(hz(nte) * 2 ** (c / 1200), 1.25, 1, r, soft=.85), t, g + h, p)
        m.add(musicbox(hz(nte - 12), 1.1, 1, r, soft=.95), t, g - 7, p * .3)
    at, d = .20, .62                                           # fff
    n = N(d)
    e = pulse(n, .13, .13, d - .13, 1.5)
    x = colour(n, r, [(180, -20), (450, -7), (1000, -1), (2200, 0), (4200, -5), (8000, -13), (13000, -26)])
    for pan in (-.5, .5):
        y = svf(x if pan < 0 else np.roll(x, 611), 900 + 2600 * e, .8, 'band') + .22 * x
        m.add(norm(y * e * np.maximum(1 + .22 * drift(n, r, 40, 1), .1)), at, -20, pan)
    scale = np.array([88, 91, 95, 98, 100, 103, 107, 110])                                             # and what flies up catches the light
    for i in range(34):
        u = float(np.clip(r.beta(1.4, 2.3), 0, 1))
        k = int(np.clip(1.2 + 6.2 * u + r.normal(0, 1.2), 0, 7))
        f = hz(scale[k]) * 2 ** (r.normal(0, 18) / 1200)
        dd = r.uniform(.05, .18)
        q = N(dd * 1.4)
        g = modes(q, [f, f * 2.32], [dd, dd * .5], [1, .22]) * np.clip(T(q) / .0006, 0, 1)
        m.add(fades(g, .0003, .006), at + .03 + u * .95, -21 - 6 * u - r.exponential(3.5), (.15 + .75 * u) * r.choice([-1, 1]))
    return near(m.out, -15)
