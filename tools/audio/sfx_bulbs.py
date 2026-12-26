"""Light bulbs, electricity, and the card called Blackout. Bulbs hum at A (110 Hz): home is the lamp."""
import numpy as np

from sfx_core import MAINS, Mix, N, SR, T, burst, colour, curve, db, decay, drift, fades, grains, hp, hz, lag, lp, bp, modes, norm, peak, pulse, resonate, rms, rng, room, sat, shelf, stereo, svf, tap, tail_cut, white
from sfx_cards import FX, fx, near
from sfx_matter import air, bell, crackle, filament, finger, friction, glass, leather, mains, musicbox, smack, snap, squeak, switch, wood
from voice import phrase, sing


def swell(n, r, level, f=MAINS, buzz=.5, tilt=1.05, open_=None):
    """Bulb hum with a drawn loudness; open_ moves a lowpass, so light seems to fill the glass."""
    x = mains(n, r, f, tilt, buzz)
    if open_ is not None:
        x = svf(x, open_, .7, 'low')
    return x * level


# ---------------------------------------------------------------- one bulb
@fx('bulb_on', 3, peak=-7, loud=-20, firm=0)
def bulb_on(v, r):
    """Contact, the filament jumps awake, warmth fills the glass. The ring sits on E, B or A of the hook."""
    note = (88, 83, 93)[v - 1]
    m = Mix(1.0, 2)
    m.add(switch(r, (1.0, .92, 1.08)[v - 1]), 0, -1)
    m.add(glass(r, (3050, 2700, 3400)[v - 1], .16, .4, .9, .7), .012, -8, .15)
    m.add(filament(r, .6, (1480, 1330, 1610)[v - 1], 46, .32), .014, -13, -.15)
    m.add(musicbox(hz(note), .95, 1, r, soft=.85), .016, -8, .08)
    m.add(musicbox(hz(note) * 1.004, .95, 1, r, soft=.85), .018, -14, -.3)
    m.add(musicbox(hz(note - 12), .95, 1, r, soft=.9), .016, -13, -.08)
    n = N(.85)
    e = curve([(0, 0), (.04, .3), (.16, 1), (.38, .6), (.85, 0)], n, .02)
    m.add(norm(swell(n, r, e, buzz=.12, tilt=1.25, open_=300 + 1700 * curve([(0, 0), (.14, 1), (.85, .2)], n, .03))), .01, -18)
    return near(m.out, -18)


@fx('bulb_off', 3, peak=-7, loud=-22)
def bulb_off(v, r):
    """Contact, the hum loses its footing, the glass ticks as it cools."""
    m = Mix(.8, 2)
    n = N(.26)
    f = MAINS * curve([(0, 1), (.03, 1), (.20, .52), (.26, .48)], n, .02)
    m.add(norm(swell(n, r, curve([(0, .6), (.02, 1), (.07, .8), (.24, 0)], n, .008), f, buzz=.3, tilt=1.15, open_=curve([(0, 2600), (.05, 1900), (.24, 240)], n))), 0, -11)
    m.add(switch(r, (.85, .92, .78)[v - 1], second=.011), .012, 0)
    m.add(glass(r, (2500, 2280, 2750)[v - 1], .09, .25, .7, .5), .016, -10, .1)
    for t, g, f0 in (((.19, -15, 3900), (.33, -20, 3500)), ((.17, -16, 3600), (.235, -21, 4100), (.44, -22, 3400)), ((.26, -16, 3300),))[v - 1]:
        m.add(norm(modes(N(.05), [f0, f0 * 1.52, f0 * 2.1], [.020, .012, .008], [1, .6, .3])), t, g, r.uniform(-.3, .3))
    return near(m.out, -18)


@fx('bulb_squeak', 2, peak=-9, loud=-21)
def bulb_squeak(v, r):
    """Unscrewing. eek ... eek ... ik. Then it comes loose and rattles in its socket."""
    turns = (((0, .24, 820, 1290, 1040), (.33, .21, 900, 1420, 1150), (.62, .13, 1080, 1500, 1390)),
             ((0, .17, 960, 1210, 1120), (.25, .28, 780, 1540, 980), (.62, .15, 1000, 1330, 1620)))[v - 1]
    m = Mix(1.2)
    for i, (t, d, a, b, c) in enumerate(turns):
        n = N(d)
        f = curve([(0, a), (d * .55, b), (d, c)], n, .02)
        e = pulse(n, d * .35, d * .35, d * .65, .7)
        m.add(norm(squeak(n, r, f, e, .45, .22)), t + .004, -3 - i)
        m.add(norm(friction(n, r, e, soft=0, grain=.9, fibre=.5)), t, -8)                              # brass on brass, dry
        m.add(norm(svf(white(n, r), 780, 1.2, 'band') * e * np.maximum(1 + .8 * drift(n, r, 60, 1), .05)), t, -15)
        m.add(norm(leather(n, r, 38, e, 2.2)), t, -17)
        m.add(norm(modes(N(.05), np.array([1250, 2380, 3900]) * r.uniform(.95, 1.05), [.018, .012, .007], [1, .7, .4])), t, -14)
    t = turns[-1][0] + turns[-1][1] + .03                      # loose: glass against brass
    for dt, g in ((0, -7), (.043, -11), (.074, -14), (.125, -12)):
        m.add(glass(r, 2600 * r.uniform(.94, 1.06), .045, .12, .8, .6), t + dt, g)
        m.add(filament(r, .2, 1450, 50, .12), t + dt, g - 7)
    return near(m.out)


@fx('bulb_buzz', peak=-9, loud=-21, floor=-50, firm=0)
def bulb_buzz(v, r):
    """1.2 seconds of a nervous bulb."""
    n = N(1.2)
    fl = 1 - .32 * np.clip(drift(n, r, 9, 1), 0, 2) - .18 * (np.sin(2 * np.pi * 27.5 * T(n)) > .55) * curve([(0, 0), (.5, 0), (.62, 1), (.78, 0), (1.2, 0)], n)
    e = curve([(0, 0), (.035, 1), (1.06, .92), (1.2, 0)], n, .015)
    m = Mix(1.2, 2)
    m.add(norm(mains(n, r, MAINS * (1 + .004 * drift(n, r, 2, 1)), .95, .85, .3) * lag(fl, .004) * e), 0, 0)
    m.add(norm(crackle(n, r, 26, e * np.clip(drift(n, r, 6, 1), 0, 2))), 0, -21, .2)
    k = N(.9)
    m.add(norm(modes(k, np.array([1480, 1935, 2610]), [.8, .6, .4], [1, .6, .3]) * np.sin(np.pi * np.arange(k) / k) * (1 + .5 * np.sin(2 * np.pi * 110 * T(k)))), .15, -24, -.2)
    return room(m.out, -23, 'bedroom')


@fx('bulb_kiss', 2, peak=-6, loud=-20)
def bulb_kiss(v, r):
    """A kiss. A fizz, like a drop on a hot plate. The filament says goodbye, quietly: when it rang, the whole thing was a spring."""
    m = Mix(1.2, 2)
    n = N(.36)
    e = curve([(0, 0), (.03, .7), (.09, .9), (.33, .5), (.36, .35)], n, .01)
    m.add(norm(swell(n, r, e, buzz=.2, tilt=1.2, open_=1800)), 0, -31)
    h = phrase((0, .066, ((0, 3), (.5, 5), (1, 2.4)) if v == 1 else ((0, 5), (.5, 6.6), (1, 4)), 0, 'soft', 'cut'), rd=1.5, air=-24)      # m-
    m.add(norm(sing(h, r)[0]), 0, -20, -.05)
    m.add(smack(r, (1.0, 1.1)[v - 1], .040), .046, 5, -.05)                                           # -wick
    at = .126
    n = N(.52)
    e = decay(n, (.55, .46)[v - 1]) * np.clip(T(n) / .010, 0, 1)
    fizz = colour(n, r, [(300, -34), (1200, -20), (3500, -5), (6500, 0), (10000, -4), (16000, -18)])
    m.add(stereo(norm(fizz * e * np.maximum(1 + .6 * drift(n, r, 70, 1), .05)), .15 * drift(n, r, 4, 1).clip(-1, 1)), at, -7)
    m.add(norm(crackle(n, r, 520 * e + 8, e ** .6, 2200, 9000)), at, -6, .12)
    t = at + (.30, .26)[v - 1]                                # tink, and the light sags
    m.add(glass(r, (3300, 3600)[v - 1], .10, .25, .8, .8), t, -18, .1)
    n = N(.30)
    f = MAINS * 2 ** (-curve([(0, 0), (.05, .15), (.30, 1.2)], n, .02))
    m.add(norm(swell(n, r, curve([(0, .6), (.05, 1), (.30, 0)], n, .012), f, buzz=.08, tilt=1.5, open_=curve([(0, 900), (.30, 160)], n))), t - .02, -28)
    return near(m.out, -20)


@fx('bulb_flicker', 2, peak=-8, loud=-21)
def bulb_flicker(v, r):
    """A loose contact cannot make up its mind: bzt, bzzzt. An arc strikes twice in every swing of the mains, never twice with the same force, and it lives above 2 kHz. (Hum alone was a fire alarm.)"""
    on = (((0, .06), (.10, .04), (.18, .14), (.36, .035), (.42, .07), (.53, .24)), ((0, .12), (.16, .035), (.22, .04), (.34, .10), (.47, .03), (.53, .035), (.61, .16)))[v - 1]
    m = Mix(.95, 2)
    n = N(.9)
    e = np.zeros(n)
    ph = np.cumsum(2 * MAINS * (1 + .02 * drift(n, r, 40, 1))) / SR
    p = (np.diff(np.floor(ph), prepend=0) > 0) * r.uniform(.1, 1, n)
    for t, d in on:
        e[N(t):N(t + d)] = np.linspace(1, .5, N(t + d) - N(t)) * r.uniform(.7, 1)
    spark = np.convolve(p, np.exp(-np.arange(N(.009)) / N(.0028)))[:n] * white(n, r) + .75 * grains(n, r, 2500, 1, 2.0)
    arc = hp(sum(g * svf(spark, f, 1.0, 'band') for f, g in ((1800, .5), (3300, .9), (5600, 1), (8800, .8), (12500, .4))), 1440, 3)
    m.add(norm(arc * lag(e, .0012)), 0, 0)
    h = mains(n, r, MAINS, .95, .8, .25)
    m.add(norm(h * lag(e, .004)), 0, -26)
    m.add(norm(h * np.clip(T(n) / .02, 0, 1) * np.clip((.9 - T(n)) / .06, 0, 1)), 0, -34)              # it never quite goes out
    for t, d in on:
        m.add(switch(r, r.uniform(1.15, 1.6), .04, .004), t, -12 + r.normal(0, 1.2), r.uniform(-.15, .15))
        m.add(norm(crackle(N(.02), r, 900, decay(N(.02), .02), 2500, 11000)), t + d, -15)
    return near(m.out, -20)


def beads(r, times, f=5200.0, hard=1.0):
    """A bead chain: every bead is a tiny hollow ball of brass that ticks. times: (seconds, loudness)."""
    L = max(t for t, _ in times) + .12
    n = N(L)
    y = np.zeros(n)
    for t, a in times:
        i = N(t) - 1
        k = N(.05)
        fs = np.array([f * .46, f, f * 1.57, f * 2.23]) * r.uniform(.93, 1.07)
        b = modes(k, fs, np.array([.011, .017, .011, .007]) * r.uniform(.8, 1.3), [.40, 1, .6, .35 * hard], r.uniform(0, 1.2, 4)) * np.clip(T(k) / .00025, 0, 1)
        y[i:i + k] += b[:n - i] * a
    return y / (np.abs(y).max() + 1e-9)


@fx('cord', 2, peak=-7, loud=-22)
def cord(v, r):
    """The pull cord of a lamp: the bead chain runs out through its little brass mouth, k-chk, lets go, and goes on talking to itself."""
    m = Mix(1.05, 2)
    d = (.092, .125)[v - 1]
    run, t = [], .001
    while t < d:                                               # faster and faster until the spring says stop
        u = t / d
        run.append((t, (.30 + .70 * u) * r.uniform(.7, 1.1)))
        t += (.0135 - .0062 * u) * r.uniform(.86, 1.16)
    m.add(beads(r, run, 4900), 0, -8, .04)
    n = N(d)
    e = curve([(0, .3), (d * .8, 1), (d, .3)], n)
    m.add(norm(friction(n, r, e, soft=.1, grain=.9, fibre=.7)), 0, -19)
    m.add(norm(resonate(white(n, r) * e, [930, 1720, 2650], [.012, .009, .006], [1, .8, .5])), 0, -20)          # the brass mouth hums along
    at = d + .003                                              # k ... chk
    m.add(switch(r, (.80, .74)[v - 1], second=(.017, .021)[v - 1]), at, -1)
    m.add(wood(r, .55, 1.55, .16), at, -8)
    m.add(norm(modes(N(.22), np.array([590, 962, 1610, 2480, 3790]) * (1, .95)[v - 1], [.050, .045, .036, .028, .018], [.5, .9, 1, .8, .5])), at + (.017, .021)[v - 1], -12, -.05)      # the socket is a small cup
    b0, back, t = at + .070, [], 0.0                           # the hand lets go and the chain runs home
    while t < .058:
        back.append((t + .001, (1 - t / .075) * r.uniform(.6, 1.0)))
        t += .0068 * r.uniform(.8, 1.25)
    m.add(beads(r, back, 5300), b0, -15, .08)
    m.add(norm(modes(N(.05), [1450, 2350], [.016, .010], [1, .6])), b0 + .060, -16)
    sw, t, a, g = [], .055, 1.0, (.082, .098)[v - 1]            # it swings and clicks against the lamp, tired quickly
    while t < (.52, .60)[v - 1] and a > .05:
        for q in range(int(r.integers(1, 4))):
            sw.append((t + .011 * q * r.uniform(.6, 1.3) + .001, a * r.uniform(.45, 1) * (1 - .22 * q)))
        t += g * r.uniform(.72, 1.25)
        a *= .66
    m.add(beads(r, sorted(sw), 5600, .8), b0 + .05, -16, .22)
    if v == 2:                                                 # the last bead finds the glass
        m.add(glass(r, 3650, .10, .28, .7, .7), b0 + .118, -19, .28)
        m.add(glass(r, 3650, .08, .22, .6, .5), b0 + .262, -26, .28)
    return near(m.out, -18)


# ---------------------------------------------------------------- the wall
@fx('plug', peak=-6)
def plug(v, r):
    """Two prongs scrape in, the plastic meets the plate, one small spark for luck."""
    m = Mix(.5)
    n = N(.085)
    e = curve([(0, .2), (.05, .8), (.08, 1), (.085, 0)], n, .004)
    m.add(norm(friction(n, r, e, soft=.25, grain=.9, fibre=.6)), 0, -10)
    m.add(norm(modes(N(.09), [1180, 1790, 2950, 4200], [.03, .022, .014, .009], [1, .8, .5, .3])), .004, -10)
    m.add(wood(r, .75, 1.35, .22), .086, -1)
    m.add(switch(r, .62), .086, -2)
    m.add(norm(crackle(N(.05), r, 900, decay(N(.05), .035), 2500, 9000)), .070, -12)
    n = N(.26)
    m.add(norm(swell(n, r, curve([(0, 0), (.02, 1), (.26, 0)], n, .01), buzz=.2, tilt=1.2)), .09, -20)
    return near(m.out)


@fx('power_down', peak=-5, loud=-18, floor=-54)
def power_down(v, r):
    """Clunk in the stairwell. The fridge gives up, the bulbs go out one after the other, and the room is suddenly large."""
    m = Mix(2.3, 2)
    n = N(1.25)
    k = curve([(0, 1), (.10, .97), (.45, .60), (.9, .30), (1.25, .20)], n, .05)
    e = curve([(0, .75), (.05, 1), (.14, .9), (.5, .55), (1.0, .16), (1.25, 0)], n, .02)
    m.add(stereo(norm(swell(n, r, e, MAINS * k, buzz=.4, tilt=1.05, open_=200 + 3000 * k ** 3)), .12), 0, -9)
    m.add(norm(sat(swell(n, r, e, MAINS / 2 * k * 1.004, buzz=.1, tilt=1.3, open_=900 * k + 60), 1.4)), 0, -12, -.2)
    shud = np.maximum(0, np.sin(2 * np.pi * np.cumsum(13 * k ** 1.5) / SR)) ** 3 * curve([(0, 0), (.35, 0), (.6, 1), (1.05, .4), (1.25, 0)], n)
    m.add(norm(resonate(shud * white(n, r), [92, 146, 230, 410], [.09, .07, .05, .03], [1, .9, .6, .3])), 0, -13, -.35)      # the fridge shivers
    m.add(room(wood(r, .7, .8, .5, 1.5), -3, 'hall'), .055, 0, 0)
    m.add(room(switch(r, .45, second=.02), -2, 'hall'), .05, 0, 0)
    for t, p, g in ((.16, -.7, -9), (.25, -.4, -8), (.33, .1, -9), (.42, .45, -10), (.50, .75, -11)):
        m.add(switch(r, r.uniform(.75, .95)), t, g + 3, p)
        m.add(filament(r, .3, r.uniform(1150, 1600), 40, .2), t, g - 2, p)
        m.add(glass(r, r.uniform(2400, 3300), .08, .2, .7, .6), t, g + 1, p)
    for t, g, p in ((1.30, -19, .4), (1.52, -23, -.5), (1.88, -24, .1)):
        m.add(norm(modes(N(.05), [3400 * r.uniform(.9, 1.1), 5200], [.02, .012], [1, .5])), t, g, p)
    return room(m.out, -15, 'dark', trim=-66)


@fx('power_up', peak=-5, loud=-18, floor=-54, firm=.8)
def power_up(v, r):
    """Clunk. Everything wakes up at once and pretends it was never asleep. Somewhere a microwave says beep."""
    m = Mix(1.9, 2)
    m.add(room(switch(r, .5, second=.016), -4, 'hall'), 0, 0)
    m.add(room(wood(r, .7, .85, .4, 1.4), -4, 'hall'), .004, 0)
    n = N(1.35)
    k = curve([(0, .45), (.05, .7), (.16, 1.05), (.24, 1), (1.35, 1)], n, .02)
    e = curve([(0, 0), (.03, .5), (.13, 1), (.4, .6), (1.0, .3), (1.35, 0)], n, .02)
    m.add(stereo(norm(swell(n, r, e, MAINS * k, buzz=.3, tilt=1.15, open_=250 + 2600 * curve([(0, 0), (.18, 1), (1.35, .2)], n, .04))), -.1), .02, -13)
    shake = np.maximum(0, np.sin(2 * np.pi * 14 * T(n))) ** 2 * decay(n, .5)
    m.add(norm(resonate(shake * white(n, r), [98, 160, 260, 470], [.08, .06, .05, .03], [1, .9, .6, .3])), .10, -11, -.4)
    for i, (t, nte, p) in enumerate(((.10, 81, -.7), (.17, 88, -.3), (.225, 85, .1), (.30, 93, .45), (.355, 95, .75))):      # A E C# A B: too sweet to be true
        m.add(switch(r, r.uniform(.95, 1.15), .05), t, -8, p)
        m.add(glass(r, r.uniform(2700, 3500), .13, .35, .8, .6), t, -8, p)
        m.add(musicbox(hz(nte), .8, 1, r, soft=.8), t, -9, p)
    n = N(.085)
    bp_ = sum(a * np.sin(2 * np.pi * 1980 * q * T(n)) for q, a in ((1, 1), (3, .28), (5, .10))) * fades(np.ones(n), .003, .004)
    m.add(room(lp(bp_, 5200), -6, 'hall')[:N(.5)], .98, -17, -.6)
    return room(m.out, -18, 'bedroom', trim=-62)


# ---------------------------------------------------------------- the card called Blackout
@fx('blackout_take', peak=-5, loud=-17, floor=-50, low=36, firm=1.0)
def blackout_take(v, r):
    """It was this one. The card snaps over, the light surges, the floor drops, and there is only the room left."""
    m = Mix(1.7, 2)
    m.add(snap(r, .8, 1.0, low=4), 0, -3)
    n = N(.27)
    e = curve([(0, .15), (.05, .4), (.22, 1), (.255, 1), (.27, 0)], n, .004)
    x = mains(n, r, MAINS * curve([(0, 1), (.2, 1.015), (.27, 1.03)], n), .80, .7, .3, top=7000)
    m.add(stereo(norm(sat(x * e, 1.2)), .1 * drift(n, r, 9, 1).clip(-1, 1)), .012, -8)
    m.add(norm(crackle(n, r, 260 * e, e)), .012, -14, .2)
    at = .285                                                  # cut: a relay, and everything falls
    m.add(switch(r, .5, second=.013), at - .004, -1)
    n = N(.62)
    t = T(n)
    f = 46 + 90 * np.exp(-t / .07)
    ph = 2 * np.pi * np.cumsum(f) / SR
    boom = (np.sin(ph) + .6 * np.sin(2 * ph) + .4 * np.sin(3 * ph) + .25 * np.sin(5 * ph)) * np.exp(-t / .10) * np.clip(t / .004, 0, 1)
    m.add(norm(sat(boom, 1.6)), at, -2)
    m.add(norm(lp(white(n, r), 900) * decay(n, .16)), at, -9)
    fall = 2 ** (-t / .11)                                     # the light runs out of the wires
    m.add(norm(mains(n, r, 440 * fall + 40, 1.1, .3, .1) * decay(n, .30)), at, -10)
    m.add(filament(r, .7, 1240, 30, .5), at + .03, -11, -.15)
    n = N(1.1)                                                 # cold air where the light was, falling to nothing
    cold = colour(n, r, [(200, -24), (700, -9), (1500, 0), (3200, -7), (8000, -26)])
    m.add(stereo(norm(cold * pulse(n, .16, .16, .9, 1.6)), .3 * drift(n, r, 2, 1).clip(-1, 1)), at + .02, -22)
    return room(m.out, -13, 'dark', trim=-60)


@fx('blackout_give', peak=-7, loud=-20, firm=0)
def blackout_give(v, r):
    """She took it. A card slides away, one bulb breathes in, and shoulders come down: C, E, B, all of them warm."""
    m = Mix(1.4, 2)
    n = N(.10)
    m.add(norm(friction(n, r, curve([(0, .2), (.07, 1), (.10, 0)], n, .005), soft=.45)), 0, -9)
    m.add(snap(r, .45, 1.0, low=2), .088, -3)
    n = N(.55)
    e = pulse(n, .16, .16, .39, 1.2)
    m.add(stereo(norm(air(n, r, 420 + 520 * e, e, .7, .15)), 0), .10, -17)
    n = N(1.05)
    e = curve([(0, 0), (.14, 1), (.45, .7), (1.05, 0)], n, .03)
    m.add(norm(swell(n, r, e, buzz=.1, tilt=1.25, open_=260 + 1300 * e)), .10, -17)
    for t, nte, g, p in ((.115, 60, -8, -.25), (.138, 64, -8, .1), (.170, 71, -8, -.1), (.222, 76, -9, .3)):
        m.add(musicbox(hz(nte), 1.1, 1, r, soft=.85), t, g, p)
    m.add(glass(r, 3000, .14, .4, .7, .4), .115, -14, .2)
    return near(m.out, -17)


@fx('heartbeat', peak=-6, loud=-22, floor=-46, firm=1.0)
def heartbeat(v, r):
    """Lub-dub, from the inside. The knock between 200 and 600 Hz is there for small speakers."""
    m = Mix(.62)
    for t, f0, g, d in ((0, 62, 0, .034), (.258, 76, -3.5, .026)):
        n = N(.28)
        q = T(n)
        ph = 2 * np.pi * np.cumsum(f0 * (1 + 1.3 * np.exp(-q / .014))) / SR
        b = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.exp(-q / d) * np.clip(q / .005, 0, 1)
        m.add(norm(lp(sat(b * 1.6), 900)), t, g - 5)
        m.add(norm(modes(n, np.array([212, 318, 455, 640]) * (1 + .14 * (t > 0)), [.075, .06, .045, .03], [1, .9, .7, .4]) * np.clip(q / .004, 0, 1)), t + .002, g - 1)
        m.add(norm(lp(white(n, r), 1100) * decay(n, .05) * np.clip(q / .004, 0, 1)), t, g - 10)
    return m.out


@fx('rise', peak=-8, loud=-20, floor=-60, fout=.03, firm=0)
def rise(v, r):
    """Three seconds of held breath: air creeping in, a filament starting to sing, the hum leaning up a half step. Then it stops."""
    L = 3.0
    n = N(L)
    t = T(n)
    u = t / L
    m = Mix(L + .05, 2)
    e = (.05 + .95 * u ** 1.7) * np.clip((L - .012 - t) / .025, 0, 1)
    for ch, pan in ((0, -.7), (1, .7)):
        x = colour(n, r, [(150, -16), (400, -4), (900, 0), (2000, -3), (5000, -12), (10000, -26)])
        x = svf(x, 380 * 2 ** (2.3 * u ** 1.3), 1.5, 'band') + .25 * svf(x, 1100 * 2 ** (1.6 * u), 3, 'band')
        m.add(norm(x * e * (1 + .10 * np.sin(2 * np.pi * (1.1 * t + .9 * t * u)))), 0, -8, pan)
    h = mains(n, r, MAINS * 2 ** (u ** 2 / 12), 1.0, .6, .15)
    m.add(norm(svf(h, 220 + 2600 * u ** 2, .7, 'low') * (u ** 1.3) * np.clip((L - .012 - t) / .02, 0, 1)), 0, -9)
    for f, g, p, bt in ((659.3, -11, -.35, 1.3), (987.8, -13, .35, 1.7), (1318.5, -16, 0, 2.3)):       # E, B, E: glass rims
        s = np.sin(2 * np.pi * np.cumsum(f * 2 ** (u ** 2 / 12 * .5)) / SR) + .7 * np.sin(2 * np.pi * np.cumsum(f * 1.0032 * 2 ** (u ** 2 / 12 * .5)) / SR)
        m.add(norm(s * u ** 2.2 * (1 + .25 * np.sin(2 * np.pi * bt * (1 + 1.5 * u) * t)) * np.clip((L - .012 - t) / .02, 0, 1)), 0, g, p)
    trem = .5 + .5 * np.sin(2 * np.pi * np.cumsum(3 + 9 * u ** 1.5) / SR)
    m.add(norm(crackle(n, r, 5 + 60 * u ** 3, u ** 2 * trem)), 0, -24, .2)
    return room(m.out, -17, 'dark', trim=-60)
