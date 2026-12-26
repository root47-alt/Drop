"""The phone, the lamp shop, and the six tricks from the drawer."""
import numpy as np

from sfx_core import Mix, N, SR, T, bp, burst, colour, curve, db, decay, drift, fades, grains, hp, hz, lp, modes, norm, peak, pulse, resonate, rms, room, sat, shelf, stereo, svf, tap, white
from sfx_cards import FX, fx, near
from sfx_matter import air, bell, cloth, crackle, crumple, filament, finger, flutter, friction, glass, leather, musicbox, shutter, smack, snap, spring, switch, wood


def speaker(x):
    """Through the small loudspeaker of a phone that lies on a blanket."""
    y = lp(hp(x, 430, 2), 7200, 2)
    y = peak(peak(y, 1150, 3, 1.2), 2900, 2.5, 1.5)
    return sat(y / (np.abs(y).max() + 1e-9) * 1.4, 1.0)


def drop(r, f=900.0, up=1.0, sec=.09):
    """One drip into sugar water: the bubble sings, and its note jumps up."""
    n = N(sec)
    t = T(n)
    ph = 2 * np.pi * np.cumsum(f * (1 + up * np.clip(t / .035, 0, 1) ** 1.6)) / SR
    return norm(np.sin(ph) * np.exp(-t / .013) * np.clip(t / .0015, 0, 1))


# ---------------------------------------------------------------- phone
@fx('phone_buzz', peak=-8, loud=-21)
def phone_buzz(v, r):
    """Two pulses on a wooden table. The motor sits on E, so it does not argue with the music."""
    m = Mix(.8, 2)
    for t0, d in ((0, .215), (.325, .215)):
        n = N(d + .10)
        sp = curve([(0, .35), (.045, .97), (d, 1.0), (d + .10, .30)], n, .012)
        e = curve([(0, 0), (.028, .8), (.06, 1), (d, .95), (d + .06, .25), (d + .10, 0)], n, .008)
        ph = np.cumsum(164.8 * sp) / SR
        hum = np.sin(2 * np.pi * ph) + .5 * np.sin(4 * np.pi * ph + 1) + .25 * np.sin(6 * np.pi * ph)
        hit = (np.diff(np.floor(ph), prepend=0) > 0) * (1 + .45 * drift(n, r, 40, 1)).clip(.05)            # the table answers every turn, a little unevenly
        k = np.convolve(hit, np.hanning(N(.0009)))[:n]
        rat = resonate(k, np.array([410, 735, 1240, 1980, 3150, 4600]), [.012, .011, .008, .006, .004, .003], [.7, 1, 1, .75, .45, .25])
        m.add(norm(hum * e), t0, -13, 0)
        m.add(norm(rat * e), t0, 0, .06)
        m.add(norm(friction(n, r, e * .7, soft=.6)), t0, -26, .1)
    m.add(wood(r, .3, 1.5, .12), .54, -21)
    return near(m.out, -20)


@fx('phone_send', peak=-11, loud=-25)
def phone_send(v, r):
    """Fwip. A paper plane the size of a thumbnail."""
    m = Mix(.35, 2)
    n = N(.17)
    e = pulse(n, .085, .085, .085, 1.2)
    f = 800 * 2 ** (2.3 * T(n) / .17)
    x = svf(white(n, r), f, 1.5, 'band') + .4 * svf(white(n, r), f * 2.4, 2, 'band')
    m.add(stereo(norm(x * e), curve([(0, -.35), (.17, .45)], n)), 0, -5)
    ph = 2 * np.pi * np.cumsum(560 * 2 ** (1.0 * (T(n) / .17) ** 1.4)) / SR
    m.add(stereo(norm(np.sin(ph) * e ** 1.5), curve([(0, -.2), (.17, .3)], n)), .004, -10)
    m.add(musicbox(hz(88), .16, 1, r, soft=1), .150, -15, .35)
    return near(m.out, -21)


@fx('phone_get', peak=-10, loud=-23, firm=0)
def phone_get(v, r):
    """The first two notes of the hook, high up, on a comb with one loose tooth. So you know who it is."""
    m = Mix(1.0)
    for t, nte, g in ((0, 88, -1), (.128, 81, 0)):
        for c, h in ((0, 0), (4.5, -7)):
            m.add(musicbox(hz(nte) * 2 ** (c / 1200), .8, 1, r, soft=.7), t, g + h)
        m.add(norm(modes(N(.05), [hz(nte) * 2.76], [.03], [1])), t, g - 16)
    x = speaker(m.out)
    n = len(x)
    x = x * (1 + .10 * np.sin(2 * np.pi * 9 * T(n)) * np.clip(T(n) / .15 - 1, 0, 1))
    out = Mix(1.0, 2)
    out.add(norm(x), 0, 0, .05)
    k = N(.09)
    out.add(norm(lp(np.sin(2 * np.pi * np.cumsum(164.8 * curve([(0, .5), (.03, 1), (.09, .4)], k)) / SR) * pulse(k, .035, .035, .05), 500)), .002, -17)
    return near(out.out, -18)[:N(.92)]


@fx('phone_post', peak=-8, loud=-22)
def phone_post(v, r):
    """Click, and it is on the internet. Pop."""
    m = Mix(.6, 2)
    a = switch(r, 1.25, .05, .021)
    m.add(speaker(a), 0, -3)
    n = N(.04)
    m.add(norm(friction(n, r, pulse(n, .012, .012, .028), soft=.2)), .004, -15)
    k = N(.10)
    t = T(k)
    ph = 2 * np.pi * np.cumsum(430 * 2 ** (1.35 * (1 - np.exp(-t / .016)))) / SR
    pop = (np.sin(ph) + .25 * np.sin(2 * ph)) * np.exp(-t / .020) * np.clip(t / .0014, 0, 1)
    m.add(norm(pop), .165, 0, .1)
    m.add(norm(burst(.03, r, [-40, -34, -20, -10, -4, 0, -7, -16], [14, 14, 12, 9, 7, 5, 4, 3])), .164, -15, .1)
    for i, (nte, g) in enumerate(((95, -17), (100, -20))):
        m.add(musicbox(hz(nte), .25, 1, r, soft=.8), .19 + .045 * i, g, .3 - .5 * i)
    return near(m.out, -20)


# ---------------------------------------------------------------- the lamp shop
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


@fx('shop', peak=-7, loud=-20, floor=-52)
def shop(v, r):
    """A door, and a brass bell on a spring that has been waiting all day. It swings as it likes."""
    m = Mix(2.1, 2)
    m.add(switch(r, .55, .1, .018), 0, -13, -.2)
    m.add(wood(r, .3, .8, .3, 1.3), .012, -12, -.2)
    m.add(cup(r, 1740, ((.06, 1.0), (.215, .55), (.365, .8), (.60, .45), (.98, .22)), 2.0, (1, 3.17, 3.36, 5.39, 6.46), (.35, .75, 1, .4, .35), [1.44, .72, .68, .36, .25]), 0, -1)
    s = spring(r, 190, 11, .10, .8, 1.0, .02)                                                          # the coil it hangs from
    m.add(norm(peak(s, 900, 5, 1)), .06, -26, .1)
    return room(m.out, -14, 'shop', trim=-54)


@fx('pay', peak=-8, loud=-21)
def pay(v, r):
    """A pinch of dust on a brass scale, and a till that is older than you agrees: a crank with teeth, a drawer, one long bell on E, and the coins inside get a fright."""
    m = Mix(2.2, 2)
    n = N(.20)
    e = pulse(n, .05, .05, .15)
    g = grains(n, r, 620 * e, e, 2.5)                                                                  # grains landing on brass
    m.add(norm(resonate(g, np.append(np.array([2130, 3410, 4980, 6900]) * r.uniform(.99, 1.01, 4), 9600), [.05, .035, .022, .012, .006], [.8, .8, .8, .7, .5])), 0, -13, -.25)
    at, t = .303, .138
    tin = np.array([380, 640, 1010, 1490, 2270, 3150, 4420, 6300])
    k = N(.05)
    for i in range(11):                                                                                # teeth
        x = resonate(tap(.0002, k, .3), tin * r.uniform(.95, 1.05, 8), [.03, .03, .028, .024, .018, .013, .009, .006], r.uniform(.3, 1, 8))
        c = burst(.05, r, [-22, -14, -9, -5, -2, 0, -1, -4], [16, 15, 13, 11, 9, 7, 5, 4], rise=.00006)
        m.add(norm(.5 * norm(x) + norm(c)), t, -11 - r.uniform(0, 6), .1)
        t += .0136 * r.uniform(.6, 1.4)
    k = N(.17)
    m.add(norm(colour(k, r, [(300, -8), (900, -2), (2500, 0), (6000, -2), (12000, -10)]) * pulse(k, .12, .12, .04) * np.clip(1 + .6 * drift(k, r, 60, 1), .1, 2)), at - .16, -11, .1)
    m.add(norm(burst(.3, r, [-7, -1, 0, -1, -3, -4, -5, -9], [90, 80, 60, 45, 34, 26, 18, 12], rise=.0001)), at, -3, .1)      # the drawer
    m.add(wood(r, .5, .9, .3), at, -5, .1)
    m.add(cup(r, 1318.5, ((0, 1.0), (.075, .35)), 1.6, (1, 3.93, 4.25, 5.6, 7.6), (.45, 1, .6, .4, .25), [1.17, .68, .54, .36, .22]), at + .006, -6, .2)
    k = N(.30)
    q = decay(k, .22)
    m.add(norm(resonate(grains(k, r, 130 * q + 6, q, 1.4), [2890, 4210, 5330, 7100, 9300], [.05, .045, .035, .02, .012], [.6, 1, 1, .8, .6])), at + .03, -17, -.1)
    m.add(norm(burst(.12, r, [-14, -6, 0, -1, -4, -6, -9, -15], [50, 44, 34, 24, 17, 12, 8, 6], rise=.0002)), at + .235, -13, .15)       # and it stops
    return room(m.out, -17, 'shop', trim=-56)


# ---------------------------------------------------------------- tricks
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


@fx('t_takeback', peak=-8, loud=-20)
def t_takeback(v, r):
    """That did not happen. A card runs backwards, the tape runs with it."""
    m = Mix(.9, 2)
    a = Mix(.32)
    n = N(.20)
    a.add(snap(r, .7, 1.0, low=2), 0, 0)
    a.add(norm(friction(n, r, curve([(0, 1.1), (.16, .3), (.20, 0)], n, .004), soft=.2)), .006, -6)
    b = a.out[:N(.24)][::-1]
    m.add(fades(b, .01, .001), 0, -1, -.1)
    at = .085                                                                                          # tape: chopped, faster and higher, cut dead
    n = N(.30)
    t = T(n)
    f = 420 * 2 ** (2.2 * (t / .30) ** 1.3)
    ph = 2 * np.pi * np.cumsum(f) / SR
    chop = .5 + .5 * np.sin(2 * np.pi * np.cumsum(21 + 34 * t / .30) / SR)
    w = (np.sin(ph) + .5 * np.sin(2.01 * ph) + .3 * np.sin(3.02 * ph)) * chop ** 1.5 * curve([(0, 0), (.05, .7), (.27, 1), (.292, 1), (.30, 0)], n, .003)
    h = svf(white(n, r), f * 2.5, 2.5, 'band') * chop
    m.add(stereo(norm(norm(w) + .4 * norm(h)), curve([(0, .4), (.30, -.4)], n)), at, -7)
    m.add(snap(r, .55, 1.0, low=1), at + .305, -3, -.1)
    m.add(wood(r, .4, 1.2, .2), at + .306, -7, -.1)
    return near(m.out, -18)


@fx('t_sweater', peak=-9, loud=-21)
def t_sweater(v, r):
    """Wool goes over antennae. There is static, and there is an opinion about it."""
    m = Mix(1.1, 2)
    for t, d, g, p in ((0, .24, -4, -.35), (.20, .26, -2, .35), (.43, .22, -5, 0)):
        n = N(d)
        e = pulse(n, d * .45, d * .45, d * .55, 1.1)
        m.add(norm(cloth(n, r, e, .25)), t, g, p)
        m.add(norm(lp(white(n, r), 260) * e), t, g - 9, p)
    n = N(.50)
    e = curve([(0, .1), (.25, .5), (.42, 1), (.50, .1)], n, .02)
    m.add(norm(crackle(n, r, 40 + 260 * e, e, 2400, 9000)), .12, -7, .2)
    m.add(norm(crackle(N(.4), r, 90, pulse(N(.4), .2, .2, .2), 3000, 9500)), .16, -12, -.4)
    n = N(.05)                                                                                         # zap
    m.add(norm(crackle(n, r, 1500, decay(n, .03), 1600, 8000)), .640, -3, .1)
    m.add(norm(modes(N(.06), [2400, 3650], [.012, .008], [1, .6])), .640, -10, .1)
    for i, f in enumerate((1010, 1215)):                                                               # and up they stand: boing, boing
        m.add(spring(r, f, 38, .10, .20, .30, .14), .665 + .07 * i, -10 - 2 * i, -.25 + .5 * i)
    return near(m.out, -19)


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
