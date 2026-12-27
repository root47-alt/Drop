"""The card table: a card is drawn, a pair is made, she points, she is caught.

These are the sounds of the game that are heard most often, ten thousand times and more. So they are short, dry and a little dull at the very top,
there are many variations of each, and whatever comes several times in a row climbs (`take` in src/engine/audio.ts picks the variation).
"""
import numpy as np

from sfx_cards import FX, fx, near
from sfx_core import Mix, N, T, burst, curve, db, decay, drift, fades, hp, hz, lp, modes, norm, peak, pulse, room, shelf, svf, white
from sfx_matter import air, crackle, finger, flutter, friction, glass, snap, spring, switch, wood


def around(centre, spread, v, count):
    """A value for variation `v` of `count`: they are spread evenly, but not in order."""
    place = (v * 2) % count if count % 2 else (v * 3) % (count + 1)
    return centre * (1 + spread * (2 * place / count - 1))


# ---------------------------------------------------------------- drawing a card: pull, turn, land
@fx('pull', 6, peak=-7)
def pull(v, r):
    """fff-T. The card slides out from between her fingers, faster and faster, and they snap shut behind it."""
    d = around(.066, .16, v, 6)
    m = Mix(.2)
    n = N(d)
    speed = curve([(0, .12), (d * .45, .45), (d * .92, 1.25), (d, .1)], n, .004)
    m.add(norm(friction(n, r, speed, soft=.34, grain=.35, fibre=.25)), 0, -5)
    gone = d * .94
    m.add(snap(r, .58, around(.9, .08, v, 6), low=3, sec=.07), gone, -1)
    m.add(finger(r, .09), gone + .001, -5)
    m.add(norm(modes(N(.07), np.array([208, 311, 466]) * around(1, .05, v, 6), [.05, .035, .02], [1, .7, .35])), gone, -7)
    m.add(snap(r, .2, .74, low=-3, sec=.04), gone + .021 + .004 * r.random(), -15)          # her other cards close up
    return near(m.out, -22)


@fx('turn', 6, peak=-9)
def turn(v, r):
    """fl-p. It turns round in the air: stiff paper bends and springs back."""
    d = around(.092, .12, v, 6)
    m = Mix(.2)
    n = N(d)
    up = curve([(0, 620), (d * .45, 1500), (d, 760)], n, .01)
    m.add(norm(air(n, r, up, pulse(n, d * .45, d * .45, d * .5), 1.0, .5, dust=.35)), 0, -7)
    m.add(norm(friction(n, r, pulse(n, d * .3, d * .3, d * .5), soft=.55, grain=.5)), 0, -13)
    bent = d * .52
    k = N(.085)
    bend = 1 + .55 * np.clip(T(k) / .03, 0, 1)
    m.add(norm(modes(k, np.array([236, 402, 655]) * around(1, .07, v, 6), [.05, .036, .022], [1, .75, .4], glide=bend)), bent - .012, -4)
    m.add(snap(r, .32, .72, low=-4, sec=.05), bent, -7)
    return near(m.out, -22)


@fx('land', 6, peak=-6)
def land(v, r):
    """tok. Flat on the table, face up. The wood under it is what one waits for."""
    p = around(1, .035, v, 6)
    m = Mix(.32)
    m.add(snap(r, .55, 1.0, low=2, sec=.08), 0, -1)
    m.add(wood(r, .46, 1.12 * p, .24, 1.1, 2), .0006, -2)
    m.add(norm(modes(N(.15), np.array([165, 247, 330, 494]) * p, [.10, .075, .055, .04], [1, .9, .7, .5])), .001, -9)
    n = N(.04)
    m.add(norm(friction(n, r, curve([(0, .8), (.04, 0)], n), soft=.6)), .006, -19)
    return near(m.out, -21)


# ---------------------------------------------------------------- a pair
@fx('pair', 6, peak=-5, firm=1.1)
def pair(v, r):
    """p-pk CLICK. Two cards kiss, and somewhere a plug goes into its socket. The click is what the volts wait for."""
    gap, plug_at = around(.034, .15, v, 6), around(.092, .06, v, 6)
    p = around(1, .03, v, 6)
    m = Mix(.5, 2)
    m.add(snap(r, .42, .84, low=0, sec=.06), 0, -6, -.16)
    m.add(snap(r, .6, .95, low=2, sec=.07), gap, -4, .14)
    m.add(finger(r, .1), gap, -9)
    n = N(.05)
    prongs = curve([(0, .1), (.036, .8), (.048, 1), (.05, 0)], n, .003)
    m.add(norm(friction(n, r, prongs, soft=.3, grain=.9, fibre=.6)), plug_at - .048, -15)
    m.add(switch(r, .70 * p, .1, .007), plug_at, 0)
    m.add(wood(r, .6, 1.5 * p, .16), plug_at + .001, -5)
    m.add(norm(modes(N(.2), np.array([165, 220, 440, 880]) * p, [.10, .10, .07, .05], [.8, 1, .6, .35])), plug_at + .001, -9)
    m.add(norm(crackle(N(.05), r, 700, decay(N(.05), .035), 2500, 7500)), plug_at - .004, -17, .1)
    return near(m.out, -20)


@fx('shuffle', 5, peak=-10, loud=-23)
def shuffle(v, r):
    """frrrrt-tup. She shuffles seven cards, so quickly that nobody can follow. It comes before every single card, so it stays in the back."""
    d = around(.20, .14, v, 5)
    m = Mix(.5, 2)
    n = N(d)
    rate = curve([(0, 26), (d * .6, 47), (d, 38)], n)
    loud = curve([(0, .3), (d * .5, 1), (d, .55)], n, .02)
    m.add(norm(flutter(n, r, rate, loud, .35)), 0, -5, -.2)
    m.add(norm(friction(n, r, loud * .7, soft=.5, grain=.6)), 0, -12, .2)
    ticks = np.cumsum(1 / np.linspace(30, 52, int(d * 40)))
    for i, t in enumerate(ticks[ticks < d]):
        m.add(snap(r, .22, r.uniform(.66, .8), low=-6, sec=.03), t, -10 - r.uniform(0, 4), .5 * (-1) ** i)
    m.add(snap(r, .35, .95, low=2, sec=.07), d + .035, -5)                                    # squared on the table
    m.add(wood(r, .2, 1.25, .16), d + .036, -9)
    return near(m.out, -20)


@fx('deal', 3, peak=-9, loud=-22)
def deal(v, r):
    """Seven cards fly into her hands, one after the other, and she opens the fan."""
    m = Mix(.8, 2)
    t = .0
    for i in range(7):
        n = N(.034)
        m.add(norm(friction(n, r, pulse(n, .014, .014, .018), soft=.45)), t, -15, -.5 + .16 * i)
        m.add(snap(r, .34, .78 + .03 * i, low=1, sec=.05), t + .016, -6 + .4 * i, -.5 + .16 * i)
        t += around(.044, .08, v, 3) * (1 - .055 * i)
    n = N(.15)
    m.add(norm(flutter(n, r, curve([(0, 30), (.15, 62)], n), pulse(n, .10, .10, .05), .4)), t + .02, -11, .2)
    m.add(snap(r, .28, 1.0, low=2, sec=.07), t + .15, -8)
    return near(m.out, -20)


# ---------------------------------------------------------------- she points at a card
@fx('tag', 6, peak=-13)
def tag(v, r):
    """tp. A little rubber stamp, small and dry."""
    p = around(1, .07, v, 6)
    m = Mix(.09)
    m.add(norm(modes(N(.06), np.array([392, 659, 1108]) * p, [.030, .022, .014], [1, .9, .5])), .001, -5)
    m.add(norm(burst(.04, r, [-34, -24, -12, -4, 0, -2, -9, -22], [18, 20, 17, 13, 9, 7, 5, 4], rise=.0005)), 0, -1)
    m.add(snap(r, .2, .7, low=-5, sec=.03), .009, -13)                                      # the paper sticks to it for a moment
    return room(m.out, -24, 'bedroom')


@fx('tag_lie', 4, peak=-12)
def tag_lie(v, r):
    """TP-tss-tss! No truth is left in that pile, so this one is a lie. The same little stamp, but it hits harder, and somebody scratches a cross into the wet ink."""
    p = around(.80, .05, v, 4)
    m = Mix(.24)
    m.add(norm(modes(N(.08), np.array([392, 659, 1108]) * p, [.042, .030, .018], [1, .9, .5])), .001, -3)
    m.add(norm(burst(.04, r, [-30, -18, -8, -2, 0, -3, -9, -20], [18, 20, 17, 13, 9, 7, 5, 4], rise=.0004)), 0, -1)
    m.add(wood(r, .5, 1.1, .12), .001, -9)
    for i, (at, d) in enumerate(((.062, .034), (.112, .042))):
        k = N(d)
        e = pulse(k, d * .4, d * .4, d * .6, .8)
        m.add(norm(lp(peak(friction(k, r, e, soft=.4, grain=.7, fibre=.6), 1500 * p * (1 + .12 * i), 9, 1.6), 4200)), at, -10 + 1.5 * i)
    return room(m.out, -23, 'bedroom')


@fx('eyes', 4, peak=-15)
def eyes(v, r):
    """plik. Her eyes point: one flick of long lashes, and a glint."""
    p = around(1, .06, v, 4)
    m = Mix(.15)
    n = N(.02)
    m.add(norm(friction(n, r, pulse(n, .007, .007, .012), soft=.6)), 0, -12)
    k = N(.11)
    m.add(norm(modes(k, np.array([1244, 1865, 2489]) * p, [.07, .05, .03], [1, .45, .2], glide=1 + .10 * decay(k, .03))), .012, -2)
    m.add(norm(burst(.02, r, [-60, -50, -30, -14, -4, 0, -6, -16], [8, 8, 7, 6, 5, 4, 3, 2])), .012, -13)
    return room(m.out, -21, 'bedroom')


@fx('ants', 4, peak=-15, firm=0)
def ants(v, r):
    """twip. An antenna points: a tiny spring that ends higher than it began."""
    f = around(690, .08, v, 4)
    m = Mix(.2)
    m.add(norm(spring(r, f, around(41, .1, v, 4), .16, .10, .16, .0) * 1), 0, -2)
    k = N(.09)
    m.add(norm(modes(k, [f * 1.5], [.05], [1], glide=1 + .35 * np.clip(T(k) / .05, 0, 1))), .018, -6)
    m.add(finger(r, .05), 0, -14)
    return room(m.out, -21, 'bedroom')


@fx('wings', 4, peak=-14)
def wings(v, r):
    """frrp. A wing points: two quick beats of something soft and dusty."""
    d = around(.095, .1, v, 4)
    m = Mix(.2)
    n = N(d)
    rate = curve([(0, around(23, .12, v, 4)), (d, 31)], n)
    e = pulse(n, d * .35, d * .35, d * .6)
    beat = np.clip(np.sin(2 * np.pi * np.cumsum(rate) / 44100), 0, 1) ** 1.3
    m.add(norm(air(n, r, 420 + 520 * beat, e * (.15 + beat), .8, .6, dust=.25)), 0, -2)
    m.add(norm(flutter(n, r, rate, e, .7)), 0, -8)
    return room(m.out, -21, 'bedroom')


# ---------------------------------------------------------------- a lie is caught
@fx('whip', 4, peak=-7)
def whip(v, r):
    """ffsT! Chalk is drawn across a slate in one go, and the end of the stroke cracks."""
    d = around(.082, .12, v, 4)
    m = Mix(.3)
    n = N(d)
    speed = curve([(0, .2), (d * .7, .85), (d, 1.3)], n, .004)
    squeal = svf(friction(n, r, speed, soft=.1, grain=.9, fibre=.9), curve([(0, 1500), (d, 3900)], n), 2.2, 'band')
    m.add(norm(squeal), 0, -5)
    m.add(norm(air(n, r, curve([(0, 700), (d, 2600)], n), speed, 1.1, .1)), 0, -10)
    crack = d - .003
    m.add(snap(r, .8, .8, low=1, sec=.06), crack, -1)
    m.add(wood(r, .85, 1.7, .14), crack, -5)
    k = N(.12)
    m.add(norm(friction(k, r, curve([(0, .55), (.12, 0)], k), soft=.35)), crack + .004, -20)          # dust falls off the slate
    return near(m.out, -20)


# The open mouth of a woman saying "a": (Hz, how wide, strength)
OPEN_A = ((910, 95, 1.0), (1430, 120, .75), (2850, 190, .42), (4050, 260, .30), (5100, 380, .16))


def ha_(r, high, sec):
    """One "ha!" with an open mouth: breath first, then a voice that falls. `high` semitones above A3."""
    n = N(sec + .12)
    t = T(n)
    voiced = .052
    pitch = 220 * 2 ** (curve([(0, high - 1), (voiced + .03, high + 1.2), (sec, high - 3.5)], n, .02) / 12) * (1 + .004 * drift(n, r, 9, 1))
    loud = curve([(0, 0), (voiced - .012, 0), (voiced + .016, 1), (sec * .6, .8), (sec, 0)], n, .006)
    flow = np.zeros(n)                                                                            # the vocal folds: pulses with a soft edge
    for k in range(1, 40):
        f = pitch * k
        flow += np.where(f < 9000, 1, 0) * np.sin(2 * np.pi * np.cumsum(f) / 44100) / k ** 1.25
    breath = white(n, r) * curve([(0, 0), (.02, 1), (voiced, .55), (voiced + .03, .10), (sec, .12), (sec + .05, 0)], n, .008)
    source = flow / np.abs(flow).max() * loud + .22 * breath
    y = np.zeros(n)
    for f, width, a in OPEN_A:
        y += a * svf(source, np.full(n, f * 1.03), f / width, 'band')
    return norm(shelf(hp(y, 180), 5200, -5) * np.clip((sec + .11 - t) / .03, 0, 1))


# The steps of the scale D E G A C, above A3: always in tune with the lamps.
HA_STEPS = (5, 7, 10, 12, 15, 17, 19, 22)
# Who catches even more lies in a row does not say "ha" any more, he laughs.
LAUGHS = ((17, 22), (15, 17, 22))


@fx('ha', len(HA_STEPS) + len(LAUGHS), peak=-9, loud=-20, firm=0)
def ha(v, r):
    """ "Ha!" Got you. Every further lie in a row is a step higher, then it is "ha-HA!", and in the end "ha-ha-HA!"."""
    if v <= len(HA_STEPS):
        return room(ha_(r, HA_STEPS[v - 1], .17 - .008 * v), -19, 'bedroom')
    m = Mix(.6)
    steps = LAUGHS[v - 1 - len(HA_STEPS)]
    for i, step in enumerate(steps):
        isLast = i == len(steps) - 1
        m.add(ha_(r, step, .115 if isLast else .085), .115 * i, 0 if isLast else -4)
    return room(m.out, -19, 'bedroom')


@fx('got_away', 6, peak=-13, loud=-27, firm=0)
def got_away(v, r):
    """tok-tok-tk-pff. She got away with a lie. The row tumbles down again, as many steps as it had climbed, and a thumb wipes it off the slate."""
    m = Mix(.8)
    t, wait = 0, .066
    for i, step in enumerate(reversed(HA_STEPS[:v])):
        f = 220 * 2 ** (step / 12)
        m.add(norm(modes(N(.10), np.array([1, 3.93, 9.4]) * f, [.075, .022, .009], [1, .38, .12])), t, -1 - .5 * i)      # a wooden bar
        m.add(snap(r, .2, .62, low=-6, sec=.03), t, -11)
        t, wait = t + wait, wait * .87
    n = N(.11)
    m.add(norm(friction(n, r, curve([(0, .15), (.03, .8), (.11, .05)], n, .006), soft=.75, grain=.6)), t - .02, -8)
    return room(m.out, -21, 'bedroom')


# ---------------------------------------------------------------- you hold the Blackout, and you may say one word
@fx('bubbles', 2, peak=-16, loud=-29, firm=0)
def bubbles(v, r):
    """bwp-bwip. Two speech bubbles blow up, one after the other. One of them is the right one."""
    m = Mix(.35, 2)
    for i, (t, f) in enumerate(((0, 262), (.08, 349))):                                         # a fourth, open like a question
        k = N(.11)
        blown_up = 1 + .5 * np.clip(T(k) / .05, 0, 1)
        m.add(norm(modes(k, np.array([1, 2.02, 3.1]) * f * (1, 1.12)[v - 1], [.075, .035, .02], [1, .3, .1], glide=blown_up)), t, -2, (-.4, .4)[i])
        n = N(.06)
        m.add(norm(air(n, r, curve([(0, 500), (.06, 1500)], n), pulse(n, .03, .03, .03), .9, .4)), t, -13, (-.4, .4)[i])
    return near(m.out, -21)


@fx('say', 2, peak=-7, loud=-21, firm=.8)
def say(v, r):
    """ "Mine!" TUP: a flat hand on the card. "Yours!" fwip-tk: one finger sends it across the table."""
    m = Mix(.35, 2)
    if v == 1:
        m.add(wood(r, .22, .92, .26), 0, -1)
        m.add(snap(r, .55, 1.15, low=4, sec=.08), .001, -4)
        m.add(finger(r), 0, -5)
        return near(m.out, -21)
    n = N(.085)
    m.add(norm(friction(n, r, curve([(0, .35), (.06, 1.2), (.085, .1)], n, .004), soft=.35, grain=.4)), 0, -7, -.2)
    m.add(snap(r, .5, .82, low=1, sec=.06), .078, -2, .15)
    m.add(wood(r, .4, 1.4, .14), .079, -6, .15)
    return near(m.out, -21)
