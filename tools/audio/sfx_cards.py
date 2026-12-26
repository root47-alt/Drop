"""Interface, cards, and everything made of paper."""
import numpy as np

from sfx_core import Mix, N, T, burst, colour, curve, db, decay, drift, fades, grains, hp, hz, lp, modes, norm, peak, pulse, resonate, rms, room, sat, shelf, stereo, svf, tap, white
from sfx_matter import air, crumple, finger, flutter, friction, glass, leather, musicbox, snap, spring, wood

FX = {}


def fx(name, count=1, peak=-6.0, loud=None, **kw):
    """Register an effect. peak: highest sample in dB. loud: never louder than this (LUFS, loudest 0.4 s)."""
    def deco(f):
        FX[name] = dict(f=f, count=count, peak=peak, loud=loud, **kw)
        return f
    return deco


def near(x, wet=-19):
    """Hand distance, in her room."""
    return room(x, wet, 'bedroom')


# ---------------------------------------------------------------- interface: felt, paper, no melody
@fx('ui_move', 3, peak=-17)
def ui_move(v, r):
    """A fingertip passes over the edge of a card."""
    p = (1.0, 1.12, .91)[v - 1]
    m = Mix(.09)
    n = N(.05)
    m.add(norm(friction(n, r, pulse(n, .006, .006, .03), soft=.9, grain=.2)), 0, -13)
    b = burst(.05, r, [-40, -26, -13, -5, 0, -5, -12, -24], [20, 24, 20, 15, 11, 8, 6, 5], rise=.0007)
    m.add(norm(b), .0025, -5)
    m.add(norm(modes(N(.07), np.array([620, 1130, 1710]) * p, [.032, .022, .014], [1, .7, .3])), .0025, -4)
    return m.out


@fx('ui_ok', 2, peak=-14)
def ui_ok(v, r):
    """A small stamp: soft wood under, paper on top."""
    p = (1.0, 1.06)[v - 1]
    m = Mix(.2)
    m.add(norm(modes(N(.16), np.array([329.6, 587, 990, 1560]) * p, [.08, .065, .045, .022], [.8, 1, .6, .35])), .004, -3)
    m.add(wood(r, .35, 1.5 * p, .12), .003, -6)
    m.add(norm(burst(.05, r, [-40, -30, -18, -9, -3, 0, -5, -14], [20, 20, 16, 12, 9, 7, 6, 5], rise=.0005)), .003, -10)
    n = N(.05)
    m.add(norm(friction(n, r, pulse(n, .008, .008, .035), soft=.7)), .012, -20)
    return m.out


@fx('ui_back', peak=-15)
def ui_back(v, r):
    """The same stamp, lifted."""
    m = Mix(.2)
    n = N(.05)
    m.add(norm(friction(n, r, pulse(n, .022, .022, .02), soft=.7)), 0, -14)
    m.add(norm(burst(.04, r, [-40, -30, -18, -8, -2, 0, -7, -16], [20, 20, 16, 12, 9, 7, 6, 5], rise=.0005)), .018, -8)
    m.add(norm(modes(N(.16), np.array([293.7, 494, 830, 1290]), [.08, .06, .04, .022], [.8, 1, .6, .35])), .046, -2)
    m.add(wood(r, .15, 1.15, .14), .045, -6)
    return m.out


@fx('ui_deny', peak=-14)
def ui_deny(v, r):
    """A finger on a cardboard box, twice: mp-mp."""
    m = Mix(.32)
    for t, p, g in ((0, 1.0, 0), (.105, .89, -1.5)):
        m.add(norm(modes(N(.15), np.array([233, 392, 587, 905]) * p, [.07, .06, .04, .022], [.7, 1, .7, .3], glide=1 + .05 * decay(N(.15), .05))), t + .002, g - 1)
        m.add(finger(r), t, g - 5)
        m.add(norm(burst(.05, r, [-34, -20, -7, 0, -2, -10, -22, -36], [24, 24, 18, 14, 10, 7, 5, 4], rise=.0009)), t + .001, g - 11)
    return m.out


@fx('ui_open', peak=-17)
def ui_open(v, r):
    """A folded note is opened."""
    m = Mix(.3)
    n = N(.17)
    sp = curve([(0, .1), (.035, .75), (.075, .35), (.12, .8), (.17, 0)], n, .012)
    m.add(norm(friction(n, r, sp, soft=.55, grain=.6, fibre=.5)), 0, -7)
    m.add(crumple(n, r, curve([(0, 200), (.05, 90), (.12, 260), (.17, 20)], n), sp, .9), 0, -9)
    m.add(snap(r, .25, 1.2, low=3), .118, -5)
    m.add(norm(modes(N(.12), [392, 587, 930], [.07, .05, .03], [1, .6, .3])), .119, -10)
    return m.out


@fx('ui_type', 4, peak=-18)
def ui_type(v, r):
    """One soft tick of a pencil point. Heard a hundred thousand times, so there is almost nothing there."""
    p = (1.0, 1.09, .93, 1.17)[v - 1]
    m = Mix(.035)
    m.add(norm(burst(.03, r, [-50, -34, -16, -6, 0, -4, -13, -28], [12, 14, 13, 10, 7, 5, 4, 3], rise=.0006)), .001, -4)
    m.add(norm(modes(N(.03), np.array([540, 990, 1560]) * p, [.016, .012, .008], [1, .7, .35])), .001, -3)
    return m.out


# ---------------------------------------------------------------- cards
@fx('card_deal', 4, peak=-7)
def card_deal(v, r):
    """Thumb lets go, a breath of air, the card lands flat and skids."""
    fly, skid, hard = ((.072, .070, .55), (.060, .055, .45), (.084, .085, .60), (.066, .062, .40))[v - 1]
    m = Mix(.3)
    n = N(.05)
    m.add(norm(friction(n, r, curve([(0, .15), (.026, 1), (.034, .5), (.05, 0)], n, .004), soft=.35)), 0, -13)
    m.add(snap(r, .3, .8), .027, -12)
    n = N(fly)
    m.add(air(n, r, curve([(0, 900), (fly, 480)], n), pulse(n, fly * .5, fly * .5, fly * .5), .8, .1) * .1, .032, -9)
    at = .030 + fly
    m.add(snap(r, hard, 1.0, low=2), at, -1.5)
    m.add(wood(r, .28, 1.12, .2), at + .0008, -6)
    n = N(skid)
    m.add(norm(friction(n, r, curve([(0, .9), (skid, 0)], n), soft=.45)), at + .004, -15)
    return near(m.out)


@fx('card_hover', 4, peak=-15)
def card_hover(v, r):
    """The tip of a finger wakes a card up."""
    p = (1.0, .9, 1.12, 1.03)[v - 1]
    m = Mix(.1)
    n = N(.055)
    m.add(norm(friction(n, r, pulse(n, .022, .022, .03, 1.2), soft=.65, grain=.3)), 0, -9)
    m.add(snap(r, .15, .62 / p, low=-4, sec=.05), .017 + .004 * r.random(), -5)
    m.add(finger(r, .05), .015, -13)
    return room(m.out, -22, 'bedroom')


@fx('card_lift', 2, peak=-9)
def card_lift(v, r):
    """Drawn half out of the fan, against its neighbours."""
    d = (.15, .185)[v - 1]
    m = Mix(.3)
    n = N(d)
    sp = curve([(0, .12), (d * .35, .45), (d * .82, .95), (d, 0)], n, .008)
    m.add(norm(friction(n, r, sp, soft=.4, grain=.4, fibre=.25)), 0, -6)
    m.add(snap(r, .3, .9, low=1), d * .84, -5)
    m.add(snap(r, .2, .7), d * .84 + (.024, .031)[v - 1], -15)
    return near(m.out)


@fx('card_take', 3, peak=-6)
def card_take(v, r):
    """Pulled out of her fingers: a slide that gets away, a snap, and the fan closes behind it."""
    d = (.125, .150, .108)[v - 1]
    m = Mix(.4)
    n = N(d)
    sp = curve([(0, .15), (d * .3, .35), (d * .9, 1.15), (d, .1)], n, .005)
    m.add(norm(friction(n, r, sp, soft=.3, grain=.4, fibre=.3)), 0, -8)
    at = d * .93
    m.add(snap(r, .62, .95, low=3), at, -1)
    m.add(finger(r), at, -8)
    for i, g in enumerate((-11, -15, -19)[:2 + (v == 2)]):    # the others spring back
        m.add(snap(r, .25, .8 + .08 * i, low=-2, sec=.05), at + .026 + .024 * i + .004 * r.random(), g)
    n = N(.09)
    m.add(norm(friction(n, r, pulse(n, .01, .01, .08), soft=.5)), at, -20)
    return near(m.out)


@fx('card_place', 3, peak=-6)
def card_place(v, r):
    """Laid down with two fingers and pushed straight."""
    m = Mix(.35)
    h = (.42, .34, .5)[v - 1]
    n = N(.03)
    m.add(norm(friction(n, r, pulse(n, .02, .02, .01), soft=.5)), 0, -17)
    at = .018
    m.add(snap(r, h, 1.1, low=2), at, -1)
    m.add(wood(r, .3, (1.08, 1.0, 1.16)[v - 1], .24), at + .0008, -4)
    m.add(finger(r), at + .004, -9)
    t2 = at + (.068, .082, .058)[v - 1]
    n = N(.045)
    m.add(norm(friction(n, r, pulse(n, .012, .012, .032), soft=.55)), t2, -17)
    m.add(snap(r, .15, .8, low=2, sec=.05), t2 + .02, -17)
    return near(m.out)


@fx('card_pair', 3, peak=-5, firm=1.0)
def card_pair(v, r):
    """Clack, clack: two cards find each other on the table, and something glows for a moment (E and B, one step from home)."""
    gap = (.066, .074, .058)[v - 1]
    m = Mix(.8, 2)
    n = N(.025)
    m.add(norm(friction(n, r, pulse(n, .016, .016, .009), soft=.4)), 0, -17)
    m.add(snap(r, .55, .92, low=1), .014, -4, -.12)
    m.add(wood(r, .35, 1.3, .2), .015, -8)
    at = .014 + gap
    m.add(snap(r, .72, 1.0, low=3), at, 0, .08)
    m.add(wood(r, .45, 1.06, .3), at + .0006, -3)
    m.add(finger(r), at + .002, -9)
    lo, hi, d = ((76, 83, .055), (71, 76, .062), (76, 83, .045))[v - 1]
    m.add(musicbox(hz(lo), .5, 1, r, soft=.8) * decay(N(.5), .55), at + .006, -21, -.15)
    m.add(musicbox(hz(hi), .6, 1, r, soft=.8) * decay(N(.6), .6), at + .006 + d, -19.5, .15)
    return near(m.out, -18)


@fx('card_shuffle', 2, peak=-7)
def card_shuffle(v, r):
    m = Mix(1.2, 2)
    if v == 1:                                                 # riffle, bridge, two knocks to square the pack
        t, i = .01, 0
        while t < .50:
            u = t / .5
            g = -13 + 6 * np.sin(np.pi * u) + r.normal(0, 1.4)
            m.add(snap(r, .25 + .25 * u, r.uniform(.72, 1.0), low=2, sec=.045), t, g, (-1) ** i * .22)
            t += (.024 - .012 * np.sin(np.pi * min(1, u * 1.1)) + .004 * u) * r.uniform(.35, 1.65)              # two hands, never even
            i += 1
        n = N(.52)
        m.add(norm(friction(n, r, curve([(0, .2), (.25, .6), (.5, .2), (.52, 0)], n), soft=.6)), 0, -21)
        n = N(.25)
        m.add(norm(hp(flutter(n, r, curve([(0, 60), (.25, 135)], n), pulse(n, .08, .08, .17), .5), 800, 2)), .55, -15)
        ends = ((.86, -4, .45), (.99, -2, .5))
    else:                                                      # overhand: little packets falling, soft old corners
        for t, g in ((.0, -9), (.135, -6), (.255, -7), (.385, -4), (.50, -6), (.63, -5)):
            n = N(.075)
            m.add(norm(friction(n, r, curve([(0, .3), (.045, 1), (.075, 0)], n, .006), soft=.45)), t, g - 9, -.1)
            m.add(snap(r, .4, 1.25, low=5), t + .05, g, .1)
            m.add(snap(r, .25, 1.0, low=2, sec=.05), t + .063, g - 6, .15)
        ends = ((.80, -3, .4), (.93, -4, .45))
    for t, g, h in ends:
        m.add(snap(r, h, 1.2, low=3), t, g)
        m.add(wood(r, .35, 1.1, .25), t, g - 3)
    return near(m.out, -19)


@fx('card_flip', 3, peak=-7)
def card_flip(v, r):
    """The nail gets under the edge, half a turn in the air, face up."""
    fly = (.070, .085, .060)[v - 1]
    m = Mix(.32)
    n = N(.035)
    m.add(norm(friction(n, r, curve([(0, .2), (.024, .9), (.035, 0)], n, .004), soft=.35)), 0, -13)
    m.add(snap(r, .35, .7, sec=.05), .024, -10)
    n = N(fly)
    m.add(norm(air(n, r, curve([(0, 700), (fly * .5, 1500), (fly, 800)], n), pulse(n, fly * .45, fly * .45, fly * .55), 1.1, .15)), .028, -14)
    at = .03 + fly
    m.add(snap(r, (.6, .52, .66)[v - 1], .95, low=2), at, -1)
    m.add(wood(r, .28, 1.15, .18), at + .0007, -7)
    n = N(.04)
    m.add(norm(friction(n, r, curve([(0, .7), (.04, 0)], n), soft=.5)), at + .004, -18)
    return near(m.out)


# ---------------------------------------------------------------- reading her
@fx('press', 3, peak=-7)
def press(v, r):
    """An icon is stamped on a card: rubber, ink, and the ink lets go."""
    p = (1.0, .93, 1.08)[v - 1]
    m = Mix(.35)
    m.add(wood(r, .4, 1.25 * p, .2), .001, -3)
    m.add(finger(r), .001, -8)
    m.add(snap(r, .4, 1.1, low=2), .0015, -3)
    n = N(.06)                                                 # rubber gives
    m.add(norm(svf(white(n, r), curve([(0, 1400), (.06, 350)], n), 1.4, 'band') * decay(n, .05)), .003, -10)
    t = (.098, .112, .088)[v - 1]                              # and comes off again: tk
    m.add(norm(modes(N(.05), np.array([760, 1320, 2250]) * p, [.018, .012, .008], [.8, 1, .5], glide=1 + .25 * (1 - np.exp(-T(N(.05)) / .006)))), t, -13)
    m.add(norm(burst(.04, r, [-40, -34, -20, -8, 0, -1, -5, -14], [12, 14, 12, 10, 8, 6, 5, 4])), t, -15)
    n = N(.05)
    m.add(norm(friction(n, r, pulse(n, .012, .012, .038), soft=.6)), t, -23)
    return near(m.out)


@fx('stamp', 2, peak=-5, loud=-18, firm=1.1)
def stamp(v, r):
    """A rubber stamp comes down on the result sheet and means it. Desk, wooden handle, rubber; then the ink lets go: tchk."""
    m = Mix(.62, 2)
    p = (1.0, .94)[v - 1]
    if v == 2:                                                 # the front edge first, then the heel: ta-thunk
        m.add(snap(r, .45, 1.0, low=1), 0, -9, .05)
        m.add(wood(r, .5, 1.25, .2), .0005, -10)
    at = .002 + .026 * (v == 2)
    n = N(.16)
    q = T(n)
    ph = 2 * np.pi * np.cumsum(104 * p * (1 + .9 * np.exp(-q / .011))) / 44100
    m.add(norm((np.sin(ph) + .55 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.exp(-q / .026) * np.clip(q / .0025, 0, 1)), at, -11)      # the fist behind it
    m.add(wood(r, .55, 1.0 * p, .34, 1.25, 3), at, -3)                                                        # the desk
    m.add(norm(modes(N(.2), np.array([298, 512, 843, 1270, 1930]) * p * r.uniform(.98, 1.02, 5), [.075, .06, .042, .026, .015], [.6, 1, .95, .7, .45])), at + .0012, -1.5, -.06)     # hollow handle
    m.add(snap(r, .72, 1.3, low=2), at + .0008, 0)                                                    # paper, slapped flat
    n = N(.075)                                                # rubber gives way
    m.add(norm(svf(white(n, r), curve([(0, 1700), (.075, 420)], n), 1.2, 'band') * decay(n, .06) * np.clip(T(n) / .003, 0, 1)), at + .003, -9)
    for t, g in (((.052, -21), (.071, -25)), ((.060, -20),))[v - 1]:                                      # pencils jump in the cup
        m.add(norm(modes(N(.06), np.array([1320, 2210, 3480]) * r.uniform(.94, 1.06), [.022, .015, .009], [1, .7, .4])), at + t, g, .45)
    t = at + (.128, .142)[v - 1]                               # the ink holds on for a moment, then lets go
    n = N(.034)
    peel = crumple(n, r, curve([(0, 700), (.026, 2600), (.034, 400)], n), curve([(0, .15), (.024, 1), (.034, 0)], n), 1.25)
    m.add(norm(peel), t - .026, -14)
    k = N(.05)
    m.add(norm(modes(k, np.array([690, 1240, 2080, 3300]) * p, [.020, .014, .010, .006], [.9, 1, .6, .3], glide=.74 + .42 * (1 - np.exp(-T(k) / .006)))), t, -11, -.05)
    m.add(norm(burst(.045, r, [-40, -30, -17, -7, -1, 0, -3, -11], [16, 17, 14, 11, 9, 7, 5, 4], rise=.0004)), t, -12)
    n = N(.10)
    m.add(norm(friction(n, r, pulse(n, .014, .014, .085), soft=.55, fibre=.3)), t + .004, -21, .1)
    m.add(norm(flutter(n, r, 58, decay(n, .08), .6)), t + .006, -20, .1)                                  # and the sheet falls back
    return near(m.out, -17)


@fx('mask', 2, peak=-9)
def mask(v, r):
    """The string lets go, a paper face swings down through the air and lands on its nose."""
    m = Mix(1.0, 2)
    m.add(norm(modes(N(.2), np.array([523, 1046, 1580]) * (1, .94)[v - 1], [.09, .05, .03], [1, .5, .25], glide=1 + .03 * decay(N(.2), .05))), .0, -15, .1)
    m.add(snap(r, .5, .5, low=-8, sec=.04), 0, -11, .1)
    swings = ((.05, .20, -.35), (.23, .19, .35), (.40, .16, -.2)) if v == 1 else ((.04, .24, .35), (.27, .20, -.35))
    for i, (t, d, pan) in enumerate(swings):                   # a leaf-fall: slow at the ends, fast in the middle
        n = N(d)
        e = pulse(n, d * .5, d * .5, d * .5, 1.3)
        m.add(norm(air(n, r, 380 + 620 * e, e, 1.0, .25, dust=.35)), t, -13 + i, pan)
        m.add(norm(flutter(n, r, 26 + 34 * e, e, .6)), t, -16 + i, pan * .7)
    at = swings[-1][0] + swings[-1][1] - .01
    m.add(snap(r, .3, 1.45, low=7), at, -2)
    m.add(finger(r), at + .001, -6)
    m.add(snap(r, .2, 1.2, low=3, sec=.06), at + .046, -10, .1)
    n = N(.11)
    m.add(norm(friction(n, r, pulse(n, .02, .02, .09), soft=.7, fibre=.3)), at + .04, -17)
    return near(m.out, -17)


@fx('reveal', peak=-6, firm=0)
def reveal(v, r):
    """A row of cards turns over like a wave, and the truth is a quiet open fifth."""
    m = Mix(1.2, 2)
    n = N(.36)
    m.add(norm(friction(n, r, pulse(n, .2, .2, .16), soft=.4)), 0, -17)
    for i in range(9):
        u = i / 8
        t = .012 + .29 * u ** .9 + r.normal(0, .003)
        m.add(snap(r, .4 + .2 * u, 1.05 - .22 * u, low=3 - 3 * u, sec=.06), t, -9 + 4 * u, -.6 + 1.2 * u)
    m.add(snap(r, .65, 1.1, low=6), .335, -3, .3)
    m.add(wood(r, .3, 1.05, .25), .336, -5, .2)
    for k, (nte, t, g, pan) in enumerate(((64, .345, -14, -.3), (71, .375, -13, .3), (76, .42, -15, -.1), (83, .48, -19, .2))):
        m.add(musicbox(hz(nte), .9, 1, r, soft=.7), t, g, pan)
    return near(m.out, -16)


@fx('real', peak=-7, loud=-19, firm=0)
def real(v, r):
    """Stamp, then the plain call of the hook: E, C. Straight, in tune, nothing to hide."""
    m = Mix(1.0, 2)
    m.add(press(1, r) * .5, 0, 0)
    m.add(musicbox(hz(76), .8, 1, r, soft=.35), .02, -9, -.12)
    m.add(musicbox(hz(64), .8, 1, r, soft=.7), .02, -15, .0)
    m.add(musicbox(hz(72), 1.0, 1, r, soft=.35), .155, -8, .12)
    m.add(musicbox(hz(60), 1.0, 1, r, soft=.7), .155, -14, .0)
    return near(m.out, -18)


@fx('acting', peak=-7, loud=-19, firm=0)
def acting(v, r):
    """The same call with the sweet wrong note, and the smile slips: E, C sharp, and down it bends."""
    m = Mix(1.0, 2)
    m.add(press(2, r) * .5, 0, 0)
    n = N(.09)
    m.add(norm(flutter(n, r, 64, pulse(n, .02, .02, .07), .5)), .0, -17)
    wob = lambda t: 22 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / .15, 0, 1)
    slip = lambda t: 34 * np.sin(2 * np.pi * 6.5 * t) * np.exp(-t / .5) - 150 * np.clip((t - .16) / .42, 0, 1) ** 1.6
    m.add(musicbox(hz(76), .8, 1, r, wob, .35), .02, -9, .12)
    m.add(musicbox(hz(73), 1.0, 1, r, slip, .35), .155, -8, -.12)
    m.add(musicbox(hz(61) * 1.007, 1.0, 1, r, slip, .7), .155, -13, 0)
    return near(m.out, -18)


# ---------------------------------------------------------------- pages, pencils, lipstick
@fx('page', 3, peak=-8)
def page(v, r):
    """A notebook page: the corner is picked up, the sheet sails over, a flat hand puts it to bed."""
    d = (.42, .50, .36)[v - 1]
    m = Mix(d + .2, 2)
    n = N(d)
    sp = curve([(0, .1), (d * .12, .5), (d * .22, .25), (d * .5, .95), (d * .72, .6), (d, 0)], n, .02)
    pan = curve([(0, .4), (d * .3, .35), (d * .75, -.35), (d, -.4)], n, .05)
    m.add(stereo(norm(friction(n, r, sp, soft=.5, grain=.5, fibre=.3)), pan), 0, -10)
    m.add(stereo(norm(air(n, r, 350 + 900 * sp, sp ** 1.5, .8, .3, dust=.3)), pan), 0, -11)
    m.add(stereo(norm(flutter(n, r, 30 + 60 * sp, sp, .5)), pan), 0, -11)
    m.add(stereo(crumple(n, r, 160 * sp + 10, sp, .85), pan), 0, -13)
    m.add(snap(r, .35, 1.6, low=5), d * .13, -12, .4)
    m.add(snap(r, .3, 1.7, low=6), d * .86, -5, -.35)
    m.add(finger(r), d * .86 + .003, -9, -.35)
    return near(m.out, -18)


@fx('poster', peak=-6, loud=-19)
def poster(v, r):
    """A stiff sheet rolls itself open down the wall, a flat hand strokes it, and a drawing pin says yes. Then the other one."""
    m = Mix(1.75, 2)
    d = .40
    n = N(d)
    sp = curve([(0, .12), (.05, .45), (.13, .38), (.24, .75), (.36, 1.1), (d, .5)], n, .02)
    pan = curve([(0, .35), (d, -.05)], n, .05)
    m.add(stereo(norm(friction(n, r, sp, soft=.45, grain=.6, fibre=.35)), pan), 0, -11)
    m.add(stereo(norm(flutter(n, r, curve([(0, 74), (d, 26)], n), sp, .5)), pan), 0, -10)                 # turns of the roll slapping by, slower as they grow
    m.add(stereo(crumple(n, r, 260 * sp + 20, sp, .72), pan), 0, -10)
    m.add(stereo(norm(air(n, r, 240 + 420 * sp, sp ** 1.4, .8, .5, dust=.25)), pan), 0, -13)
    sheet = lambda t60, f0: norm(modes(N(.34), np.array([f0, f0 * 1.58, f0 * 2.21, f0 * 3.04, f0 * 4.1, f0 * 5.7]) * r.uniform(.97, 1.03, 6), t60 * np.array([1, .9, .7, .5, .35, .22]), [.7, 1, .9, .7, .5, .35], glide=1 + .16 * np.exp(-T(N(.34)) / .03)) * np.clip(T(N(.34)) / .002, 0, 1))
    at = .385                                                  # the lower edge meets the wall: fwopp
    m.add(snap(r, .5, 1.9, low=9, sec=.14), at, -2, -.05)
    m.add(sheet(.11, 128), at, -5, 0)
    m.add(norm(lp(burst(.13, r, [-9, -4, 0, -3, -7, -12, -18, -26], [75, 60, 42, 26, 16, 11, 8, 5], rise=.0014), 5200)), at, -5)
    for t, g, s in ((.105, -11, 1.6), (.172, -17, 1.4)):       # swings back, twice
        m.add(snap(r, .22, s, low=6, sec=.09), at + t, g, .12)
        m.add(sheet(.06, 146), at + t, g - 3, .12)
    t0, d = .67, .24                                           # the palm
    n = N(d)
    e = pulse(n, .09, .09, .15, .9)
    x = colour(n, r, [(140, -16), (330, -4), (800, 0), (1700, -3), (3600, -8), (8000, -18), (14000, -36)])
    m.add(stereo(norm(svf(x, 900 + 3600 * e, .7, 'low') * e * np.maximum(1 + .22 * drift(n, r, 70, 1), .1)), curve([(0, -.3), (d, .35)], n)), t0, -11)
    m.add(stereo(crumple(n, r, 170 * e, e, .8), .15), t0, -17)
    for t, g, p, pan_ in ((1.02, 0, 1.0, -.3), (1.235, -2.5, 1.09, .3)):                                    # tk. tk. thumb, steel point, plaster
        m.add(norm(modes(N(.05), np.array([2350, 3720, 5600]) * p, [.012, .008, .005], [1, .7, .4])), t, g - 13, pan_)
        m.add(snap(r, .55, .62, low=0, sec=.05), t, g - 7, pan_)
        m.add(norm(modes(N(.16), np.array([163, 271, 402, 655, 1010]) * p, [.07, .058, .042, .026, .014], [.6, 1, .85, .5, .3]) * np.clip(T(N(.16)) / .0012, 0, 1)), t + .0006, g - 5, pan_ * .7)
        m.add(finger(r), t + .001, g - 9, pan_)
        m.add(norm(flutter(N(.09), r, 48, decay(N(.09), .07), .6)), t + .004, g - 21, pan_)
    n = N(.16)
    m.add(norm(crumple(n, r, curve([(0, 90), (.16, 10)], n), 1, .9)), 1.31, -25, .3)                        # one corner has not given up
    return near(m.out, -16)


def stroke(r, d, speed, wide=1.0, soft=.35):
    """One pencil line."""
    n = N(d)
    e = pulse(n, d * .42, d * .42, d * .58, .8) * speed
    x = friction(n, r, e, soft=soft, grain=.55, fibre=.55)
    x = peak(peak(x, 780, 9, 2.0), 1650, 5, 2.5)               # the hollow wood of the pencil
    x = svf(x, 2600 + 3800 * e, .8, 'low')
    return norm(x) * speed


@fx('pencil', 3, peak=-10)
def pencil(v, r):
    """Someone is being drawn, or crossed out."""
    m = Mix(.7)
    if v == 1:
        marks = ((0, .085, .8), (.095, .075, .7), (.18, .09, .9), (.285, .06, .6), (.36, .15, 1.0))
    elif v == 2:
        marks = ((0, .11, 1.0), (.115, .10, .9), (.22, .10, 1.0), (.325, .09, .85), (.42, .12, .75))
    else:
        marks = ((0, .30, .8), (.37, .035, .9), (.45, .035, .9))
    for i, (t, d, s) in enumerate(marks):
        m.add(stroke(r, d, s, soft=.3 + .15 * r.random()), t, -3)
        m.add(wood(r, .55, 1.7, .08), t + .001, -19 + 7 * (d < .05))
        m.add(snap(r, .2, .5, low=-8, sec=.03), t, -17 + 8 * (d < .05))
    return room(m.out, -21, 'bedroom')


@fx('lipstick', peak=-9)
def lipstick(v, r):
    """The cap comes off with a pop, three small turns, ready."""
    m = Mix(.8)
    n = N(.05)
    m.add(norm(friction(n, r, curve([(0, .3), (.04, .9), (.05, 0)], n, .004), soft=.6)), 0, -16)
    k = N(.09)
    m.add(norm(modes(k, [540, 1310, 2120], [.045, .02, .012], [1, .5, .3], glide=.72 + .45 * (1 - np.exp(-T(k) / .007)))), .045, -4)
    m.add(norm(burst(.05, r, [-40, -26, -12, -4, 0, -2, -5, -12], [16, 18, 15, 12, 9, 7, 5, 4])), .045, -7)
    for i, t in enumerate((.235, .315, .405)):                 # a dry little ratchet
        for j in range(3):
            m.add(norm(modes(N(.03), np.array([1750, 2840, 4300]) * (1 + .05 * i) * r.uniform(.97, 1.03), [.010, .007, .005], [1, .8, .4])), t + j * (.017 - .002 * i), -13 - 2 * (j == 1))
        n = N(.06)
        m.add(norm(friction(n, r, pulse(n, .02, .02, .04), soft=.8)), t, -22)
    m.add(finger(r), .49, -12)
    m.add(norm(modes(N(.04), [980, 1720], [.014, .009], [1, .6])), .49, -15)
    return near(m.out)


@fx('draw', peak=-10, loud=-24)
def draw(v, r):
    """0.8 seconds of lipstick: wax on skin, creamy, with one tiny squeak where it turns the corner."""
    n = N(.8)
    sp = curve([(0, 0), (.05, .55), (.22, .9), (.40, .32), (.47, .5), (.66, .95), (.76, .5), (.8, 0)], n, .03)
    x = colour(n, r, [(120, -18), (300, -5), (650, 0), (1300, -5), (2600, -13), (5000, -22), (9000, -36)])
    x = svf(x, 700 + 1500 * sp, .8, 'low') * sp ** 1.2 * np.maximum(1 + .28 * drift(n, r, 55, 1), .1)
    drag = leather(n, r, 70 + 95 * sp, sp, 1.25)
    ph = np.cumsum(480 + 330 * sp) / 44100
    sq = np.sin(2 * np.pi * ph) + .4 * np.sin(4 * np.pi * ph)
    sq = sq * pulse(n, .43, .05, .07, 1.5) * (1 + .5 * drift(n, r, 80, 1))
    m = Mix(.95)
    m.add(norm(x), 0, -4)
    m.add(norm(drag), 0, -15)
    m.add(norm(sq), 0, -21)
    m.add(norm(modes(N(.05), [420, 860, 1500], [.022, .012, .008], [1, .6, .3], glide=.8 + .3 * (1 - np.exp(-T(N(.05)) / .006)))), .795, -15)
    return room(m.out, -24, 'bedroom')
