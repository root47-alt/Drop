"""The tricks on your side of the table: ten small things that Watt sells, and what they sound like when you use them."""
import numpy as np

from sfx_cards import fx, near
from sfx_core import Mix, N, SR, T, burst, colour, curve, decay, drift, grains, hz, lp, modes, norm, peak, pulse, resonate, stereo, svf, tap, white
from sfx_matter import cloth, crackle, crumple, cup, finger, friction, glass, mains, musicbox, shutter, smack, snap, spring, squeak, switch, wood


def drop(r, f=900.0, up=1.0, sec=.09):
    """One drip into sugar water: the bubble sings, and its note jumps up."""
    n = N(sec)
    t = T(n)
    ph = 2 * np.pi * np.cumsum(f * (1 + up * np.clip(t / .035, 0, 1) ** 1.6)) / SR
    return norm(np.sin(ph) * np.exp(-t / .013) * np.clip(t / .0015, 0, 1))


@fx('t_flashlight', peak=-8, loud=-21)
def t_flashlight(v, r):
    """Thumb on the slider, a tin tube, a beam."""
    m = Mix(.6, 2)
    n = N(.035)
    m.add(norm(friction(n, r, curve([(0, .3), (.03, 1), (.035, 0)], n, .003), soft=.4)), 0, -13)
    m.add(switch(r, .82, .1, .007), .030, 0)
    k = N(.2)
    m.add(norm(modes(k, [1180, 1905, 2870, 4130], [.06, .05, .035, .02], [1, .8, .5, .3]) * np.clip(T(k) / .0005, 0, 1)), .030, -10, .1)
    for i, (nte, g) in enumerate(((88, -11), (95, -12), (100, -15))):                                    # the light opens: E, B, E
        m.add(musicbox(hz(nte), .5, 1, r, soft=1), .048 + .030 * i, g, -.25 + .3 * i)
    n = N(.38)
    e = pulse(n, .07, .07, .31, 1.4)
    s = colour(n, r, [(1500, -26), (3500, -8), (6500, 0), (10500, -7), (15000, -22)])
    m.add(stereo(norm(s * e), curve([(0, -.5), (.38, .5)], n)), .035, -24)
    return near(m.out, -18)


@fx('t_photo', peak=-6, loud=-18, floor=-52)
def t_photo(v, r):
    """Say cheese. Click, the flash goes pff, then the thumb wheel, and the flash charging up again like a tiny mosquito."""
    m = Mix(1.3, 2)
    m.add(shutter(r), 0, 0)
    n = N(.22)
    pf = colour(n, r, [(120, -9), (350, 0), (1200, -3), (3500, -5), (9000, -14), (15000, -26)]) * np.clip(T(n) / .0015, 0, 1) * decay(n, .13)
    m.add(norm(pf), .034, -9, .1)
    m.add(norm(crackle(N(.12), r, 500, decay(N(.12), .08), 2500, 9000)), .036, -18, .1)
    for t0, k, rate in ((.33, 9, 58.0), (.60, 11, 63.0), (.88, 7, 66.0)):                               # krrk, krrrk, krk
        t = t0
        for i in range(k):
            q = np.sin(np.pi * (i + .5) / k) ** .5
            c = norm(burst(.02, r, [-60, -46, -30, -16, -8, -3, 0, -2], [8, 8, 7, 6, 5, 4, 3, 2], rise=.00004)) + .7 * norm(resonate(tap(.0001, N(.02)), np.array([980, 1720, 2650, 3900, 6100, 8800]) * (1 + .010 * i), [.009, .007, .005, .004, .003, .002], [.6, .9, 1, .9, .7, .5]))
            m.add(c * .6, t, -15 + 12 * np.log10(q + .01) + r.normal(0, .8), -.12)
            t += 1 / (rate * (1 + .03 * i))
        d = N(k / rate)
        m.add(norm(friction(d, r, np.full(d, .6), soft=.5)), t0, -27, -.12)
    n = N(.95)
    f = 4300 * 2 ** (.72 * (1 - np.exp(-T(n) / .42)))
    ph = 2 * np.pi * np.cumsum(f * (1 + .002 * drift(n, r, 8, 1))) / SR
    w = np.sin(ph) + .3 * np.sin(.5 * ph)
    m.add(norm(w * curve([(0, 0), (.15, .5), (.55, 1), (.95, 0)], n, .05)), .22, -31, .2)
    return near(m.out, -18)


@fx('t_sugar', peak=-8, loud=-21)
def t_sugar(v, r):
    """A spoon goes round in a glass. While the sugar melts, the note climbs: that is real, try it."""
    m = Mix(1.35, 2)
    n = N(.75)
    e = pulse(n, .25, .25, .5)
    sl = colour(n, r, [(200, -16), (500, -3), (900, 0), (1900, -8), (5000, -26)])
    m.add(stereo(norm(sl * e * np.maximum(.35 + .65 * np.sin(2 * np.pi * 3.7 * T(n)), .1)), .4 * np.sin(2 * np.pi * 3.7 * T(n))), 0, -21)
    for i, (t, g) in enumerate(((.004, -2), (.205, -3), (.385, 0))):
        f = (1865, 2010, 2093)[i]                                                                      # up to C
        n = N(.6)
        ra = np.array([1, 1.004, 2.42, 2.43, 3.55, 4.35, 5.4])
        y = resonate(tap(.00012, n, .3), f * ra, [.26, .24, .17, .16, .12, .09, .06], [.7, .5, 1, .8, 1, .9, .7])
        m.add(norm(y), t, g, (-.3, .3, -.1)[i])
        m.add(norm(burst(.02, r, [-60, -46, -32, -20, -12, -5, 0, -1], [8, 8, 7, 6, 5, 4, 3, 2], rise=.00004)), t, g - 9, (-.3, .3, -.1)[i])
    for t, f, u, g, p in ((.60, 760, 1.0, -5, .1), (.735, 1060, .8, -8, -.2), (.925, 690, 1.25, -7, .15)):
        m.add(drop(r, f, u), t, g, p)
        m.add(norm(burst(.03, r, [-40, -34, -22, -14, -8, -3, 0, -6], [10, 10, 9, 8, 6, 5, 4, 3])), t, g - 17, p)
    return near(m.out, -18)


@fx('t_letter', peak=-7, loud=-20)
def t_letter(v, r):
    """Folded twice, kissed once, sealed like a queen."""
    m = Mix(1.2, 2)
    n = N(.27)
    e = curve([(0, .3), (.05, .9), (.12, .4), (.18, 1), (.27, 0)], n, .015)
    m.add(norm(friction(n, r, e * .8, soft=.25, grain=.6)), 0, -11, -.1)
    m.add(crumple(n, r, 170 * e, e, 1.1), 0, -13, .1)
    for t in (.105, .245):
        m.add(snap(r, .4, 1.1, low=1), t, -8, .05)
    m.add(smack(r, 1.04), .335, -2, 0)
    n = N(.09)                                                                                         # warm wax gives, then the stamp stops
    m.add(norm(lp(colour(n, r, [(200, -6), (600, 0), (1800, -12), (5000, -30)]), 2400) * pulse(n, .05, .05, .04)), .575, -13)
    m.add(wood(r, .45, 1.15, .3, 1.1), .635, -2)
    m.add(finger(r), .636, -8)
    m.add(snap(r, .35, 1.1, low=1), .636, -6)
    m.add(norm(modes(N(.12), [1490, 2240, 3350], [.05, .035, .02], [1, .6, .3])), .637, -17, .1)
    n = N(.05)
    m.add(norm(friction(n, r, pulse(n, .03, .03, .02), soft=.6)), .775, -17)
    return near(m.out, -18)


@fx('t_magnifier', peak=-9, loud=-22, firm=0)
def t_magnifier(v, r):
    """fwp, tiiing. A lens comes out of its cloth and catches the light."""
    m = Mix(.9, 2)
    n = N(.10)
    m.add(norm(cloth(n, r, pulse(n, .05, .05, .05), .7)), 0, -8, -.1)
    k = N(.7)
    lens = np.array([1760, 2637, 4698, 6271])
    m.add(norm(modes(k, lens, [.55, .40, .20, .12], [1, .55, .3, .15], glide=1 + .10 * np.clip(T(k) / .16, 0, 1) - .04)), .09, -5, .1)
    m.add(norm(modes(k, lens * 1.003, [.55, .40, .20, .12], [1, .55, .3, .15])), .09, -12, -.3)
    return near(m.out, -18)


@fx('t_plugs', peak=-9, loud=-22, firm=0)
def t_plugs(v, r):
    """skwp. skwp. Pardon?"""
    m = Mix(.6, 2)
    for t, side, low in ((0, -.7, 640), (.17, .7, 760)):
        n = N(.075)
        m.add(norm(squeak(n, r, curve([(0, low), (.075, low * 1.7)], n), pulse(n, .05, .05, .025), .3, .3, ((900, 6), (1700, 5)))), t, -7, side)
        k = N(.06)
        m.add(norm(modes(k, [330, 560], [.045, .03], [1, .5], glide=1 - .35 * np.clip(T(k) / .04, 0, 1))), t + .072, -2, side)
    return near(m.out, -20)


@fx('t_gloves', peak=-7, loud=-21)
def t_gloves(v, r):
    """eeeek-FWAP. Rubber gloves, all the way up to the elbow."""
    m = Mix(.7, 2)
    n = N(.20)
    m.add(norm(squeak(n, r, curve([(0, 420), (.20, 830)], n), pulse(n, .16, .16, .04), .5, .4, ((1100, 6), (2100, 7)))), 0, -11)
    m.add(norm(burst(.12, r, [-10, -5, -1, 0, -2, -5, -10, -18], [50, 40, 28, 20, 14, 9, 6, 4], rise=.0001)), .205, 0)
    k = N(.16)
    m.add(norm(modes(k, [196, 370, 640], [.11, .06, .035], [1, .7, .4], glide=1 + .5 * decay(k, .08))), .205, -4)
    m.add(snap(r, .7, .8, 0, .06), .205, -6)
    return near(m.out, -18)


@fx('t_box', peak=-8, loud=-21, firm=.5)
def t_box(v, r):
    """A carton of bulbs is shaken and opened, and they all look up."""
    m = Mix(1.2, 2)
    for i in range(3):                                                                                    # shaken
        t = .085 * i
        m.add(wood(r, .2, 1.5 * (1 + .05 * i), .1), t, -9, -.1)
        for _ in range(3):
            m.add(glass(r, r.uniform(1800, 3000), .07, .2, .6, .3), t + r.uniform(0, .04), -15 - r.uniform(0, 4), r.uniform(-.5, .5))
    n = N(.09)
    m.add(norm(friction(n, r, pulse(n, .05, .05, .04), .3, .7, .5)), .27, -9)                                 # the lid
    m.add(snap(r, .5, 1.25, 3), .35, -6)
    for i, note in enumerate((69, 76, 81, 88)):                                                           # and light
        m.add(musicbox(float(hz(note)), .6, 1, r, soft=.5), .40 + .045 * i, -8 - i, -.4 + .27 * i)
    k = N(.45)
    m.add(norm(svf(mains(k, r), curve([(0, 300), (.12, 2400), (.45, 500)], k), .9, 'low') * pulse(k, .10, .10, .34)), .38, -11)
    return near(m.out, -18)


@fx('t_coffee', peak=-9, loud=-22, firm=0)
def t_coffee(v, r):
    """A cup, a pot, and the note that climbs while the cup is getting full."""
    m = Mix(1.3, 2)
    m.add(cup(r, 1175, ((0, 1.0),), .4, (1, 2.7, 3.4, 5.1, 6.6), (.8, .8, .5, .3, .2), [.20, .14, .10, .07, .05]), 0, -9, -.1)
    n = N(.70)
    rises = curve([(0, 520), (.70, 1250)], n, exp=True)
    pour = grains(n, r, 900, pulse(n, .10, .10, .55), 1.6)
    m.add(norm(svf(pour, rises, 7, 'band')), .10, -4, .05)
    m.add(norm(svf(pour, rises * 2.1, 5, 'band')), .10, -13, .05)
    m.add(norm(lp(white(n, r), 700) * pulse(n, .10, .10, .55)), .10, -20)
    for t, f in ((.80, 980), (.90, 1240)):                                                                # the last two drops
        k = N(.07)
        m.add(norm(modes(k, [f], [.05], [1], glide=1 + .6 * np.clip(T(k) / .045, 0, 1) ** 2)), t, -9)
    return near(m.out, -18)


@fx('t_alarm', peak=-9, loud=-22, floor=-52, firm=0)
def t_alarm(v, r):
    """drrrrrring-CLAP. A small alarm clock with two bells and a hammer that cannot decide. A hand ends it."""
    m = Mix(1.1, 2)
    t = 0.0
    while t < .52:
        for f, side in ((1980, -.35), (2210, .35)):
            m.add(norm(resonate(tap(.0002, N(.2), .2), np.array([f, f * 2.32, f * 3.9]) * r.uniform(.998, 1.002, 3), [.15, .08, .04], [1, .5, .25])), t, -9 - r.uniform(0, 2) - 5 * (t < .03), side)
            t += .021 * r.uniform(.92, 1.08)
    m.add(finger(r), .53, -3)
    m.add(wood(r, .3, 1.2, .2), .531, -4)
    m.add(norm(peak(spring(r, 520, 17, .1, .3, .4, .05), 1200, 5, 1)), .56, -22)
    return near(m.out, -18)
