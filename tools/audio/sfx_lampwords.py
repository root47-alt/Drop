"""Some lamps on the string are things that make a noise of their own: the cuckoo calls, the toast pops up, the telephone rings.

`lamp_says` is a list, not a set of variations: src/table/lampwords.ts knows which lamp says what. The word lies on top of the note that the lamp plays anyway (`lamp`), so it is short, dry and not loud.
Whatever has a pitch uses G, E, C, A or D: these belong to all three pieces of the table.
"""
import numpy as np

from sfx_cards import FX, fx
from sfx_core import SR, Mix, N, T, burst, curve, decay, drift, hp, hz, lp, modes, norm, peak, pulse, resonate, room, svf, white
from sfx_matter import air, cloth, crackle, finger, spring, switch, wood
from sfx_phone import cup

COMB = (1, 2.01, 3.03, 4.1, 5.2)                                 # how far the notes of a small gong lie apart


def sweep(f):
    """A tone whose pitch is a curve, as a phase."""
    return 2 * np.pi * np.cumsum(f) / SR


# ---------------------------------------------------------------- things that call, ring and hoot
def cuckoo(r):
    """tk, cu-ckoo! A little door, and two wooden pipes with a bellows each: G and E."""
    m = Mix(.62)
    m.add(wood(r, .7, 2.1, .08), 0, -9)
    for at, note, sec in ((.055, 79, .13), (.245, 76, .22)):
        n = N(sec + .05)
        blown = curve([(0, 0), (.012, 1), (sec, .85), (sec + .05, 0)], n, .006)
        ph = sweep(hz(note) * (1 - .012 * np.exp(-T(n) / .012)))
        pipe = np.sin(ph) + .16 * np.sin(3 * ph) + .05 * np.sin(5 * ph)
        m.add(norm(pipe * blown), at, -3)
        m.add(norm(air(n, r, np.full(n, hz(note) * 3.0), blown * (.35 + decay(n, .05)), 1.6, .05)), at, -17)
    return m.out


def toast(r):
    """ka-TCHUNK, boing. The lever lets go, a tin box jumps, and a spring is proud of itself."""
    m = Mix(.42)
    m.add(switch(r, .55, .06, .012), 0, -8)
    m.add(norm(resonate(burst(.02, r, [-14, -6, 0, 0, -3, -8, -13, -20], [14, 13, 12, 10, 8, 6, 5, 4], rise=.0002), [290, 545, 880, 1430, 2260], [.10, .08, .06, .045, .03], [.8, 1, .8, .5, .3])), .035, -1)
    m.add(spring(r, 330, 27, .12, .17, .32, .16), .045, -9)
    m.add(norm(cloth(N(.08), r, pulse(N(.08), .02, .02, .05), .7)), .12, -18)
    return m.out


def doorbell(r):
    """ding-dong. Two tubes in a wooden box: E and C."""
    m = Mix(.86)
    for at, note, g in ((0, 76, 0), (.21, 72, -1)):
        m.add(wood(r, .5, 1.3, .06), at, -15 + g)
        m.add(cup(r, float(hz(note)), ((0, 1.0),), .62, (1, 2.76, 5.40, 8.93, 13.3), (1, .38, .16, .06, .03), [.55, .26, .12, .06, .04]), at, -2 + g)
    return m.out


def telephone(r):
    """drrring! One clapper runs between two small gongs that are not quite of one mind."""
    m = Mix(.80)
    ring = .36
    for side, note in ((0, 86), (1, 88)):
        hits = tuple((t, r.uniform(.75, 1)) for t in np.arange(.022 * side, ring, .044))
        m.add(cup(r, float(hz(note)), hits, .78, COMB, (.8, .5, .35, .2, .1), [.42, .22, .12, .08, .05]), 0, -4 - 1.5 * side)
    m.add(wood(r, .4, 1.6, .08), 0, -14)
    return m.out


def siren(r):
    """whooOOoop. A toy fire engine: a disc with holes, and somebody who turns the crank once."""
    n = N(.60)
    f = curve([(0, 220), (.24, 587), (.34, 587), (.60, 247)], n, .05, exp=True)
    ph = sweep(f)
    holes = sum(np.sin(k * ph) / k for k in range(1, 9))
    body = svf(holes, np.clip(f * 2.6, 400, 1800), 1.3, 'low') * curve([(0, 0), (.05, .6), (.24, 1), (.36, 1), (.60, 0)], n, .02)
    m = Mix(.64)
    m.add(norm(body), 0, -3)
    m.add(norm(air(n, r, f * 4, curve([(0, 0), (.2, 1), (.6, 0)], n, .02), 1.4, .1)), 0, -18)
    return m.out


def egg_timer(r):
    """krrrk .. ting! The last teeth of the wheel, and the bell under it."""
    m = Mix(.76)
    at = 0.0
    for i in range(9):
        m.add(norm(modes(N(.02), np.array([1850, 2900, 4300]) * r.uniform(.96, 1.04), [.012, .009, .006], [1, .7, .4])), at, -13 + .4 * i)
        at += .017 + .0012 * i
    m.add(cup(r, float(hz(96)), ((0, 1.0),), .52, COMB, (1, .3, .2, .1, .05), [.42, .20, .10, .06, .04]), at + .012, -4)
    return m.out


def ships_bell(r):
    """ding-ding. Heavy brass over cold water, struck twice."""
    m = Mix(.95)
    for at, g in ((0, 0), (.19, -1.5)):
        m.add(cup(r, float(hz(81)), ((0, 1.0),), .74, (1, 1.19, 1.5, 2.0, 2.67), (.55, .5, .3, .8, .35), [.62, .5, .36, .32, .2]), at, -2 + g)
        m.add(norm(burst(.03, r, [-30, -18, -8, -3, 0, -3, -8, -15], [14, 12, 10, 8, 6, 5, 4, 3])), at, -13)
    return m.out


# ---------------------------------------------------------------- things that rattle
def dice(r):
    """krrkl-tok, tok-tk. Two dice roll over the table and make up their minds."""
    m = Mix(.46)
    for at, g in ((0, -7), (.028, -9), (.055, -6), (.082, -8), (.150, 0), (.205, -3), (.262, -7), (.292, -12)):
        pitch = r.uniform(.92, 1.10)
        m.add(norm(modes(N(.05), np.array([1240, 1980, 3150, 4700]) * pitch, [.024, .018, .012, .008], [1, .7, .5, .3])), at, g)
        m.add(wood(r, .8, 1.5 * pitch, .06), at + .001, g - 6)
    return m.out


def piggy_bank(r):
    """shlk, tink-tnk. A coin slips through the slot and finds the others."""
    m = Mix(.44)
    n = N(.05)
    m.add(norm(hp(white(n, r), 3000) * pulse(n, .035, .035, .012)), 0, -14)
    for at, g in ((.055, 0), (.098, -5), (.128, -9), (.150, -13)):
        k = N(.20)
        m.add(norm(modes(k, np.array([2750, 4480, 6120, 7600]) * r.uniform(.96, 1.05), [.10, .07, .045, .03], [1, .7, .5, .3])), at, g - 4)
        m.add(norm(modes(k, np.array([520, 910, 1480]) * r.uniform(.97, 1.03), [.055, .04, .03], [1, .8, .4])), at, g - 5)      # the pig is hollow
    return m.out


# ---------------------------------------------------------------- things with too much electricity in them
def flying_saucer(r):
    """wooOOoo-ip. A theremin that has seen all the films, and off it goes with her card."""
    n = N(.78)
    note = curve([(0, 74), (.20, 81), (.44, 79), (.60, 81), (.78, 98)], n, .04) + .45 * np.sin(2 * np.pi * 7.2 * T(n)) * curve([(0, 0), (.15, 1), (.6, 1), (.7, 0)], n, .02)
    ph = sweep(440 * 2 ** ((note - 69) / 12))
    loud = curve([(0, 0), (.08, .8), (.55, 1), (.72, .5), (.78, 0)], n, .015)
    m = Mix(.8)
    m.add(norm((np.sin(ph) + .22 * np.sin(2 * ph) + .08 * np.sin(3 * ph)) * loud), 0, -3)
    return m.out


def sparkler(r):
    """fzzzzsssh. A small star on a wire. It cannot do anything quietly."""
    n = N(.56)
    loud = curve([(0, 0), (.03, 1), (.30, .8), (.56, 0)], n, .01)
    m = Mix(.58)
    m.add(norm(hp(white(n, r), 3800) * loud * (1 + .5 * drift(n, r, 45, 1))), 0, -11)
    m.add(norm(crackle(n, r, 520, loud, 2200, 9000)), 0, -2)
    return hp(m.out, 1100)


def emergency_light(r):
    """meep-meep. The box on the wall has waited years for this."""
    m = Mix(.36)
    for at in (0, .165):
        n = N(.115)
        ph = sweep(np.full(n, float(hz(81))))
        horn = np.sign(np.sin(ph)) + .6 * np.sign(np.sin(1.006 * ph))
        m.add(norm(peak(lp(horn, 3200), 1500, 5, 1.0) * curve([(0, 0), (.004, 1), (.105, .9), (.115, 0)], n, .002)), at, -4)
    return m.out


def old_radio(r):
    """kzzwiIIp. Somebody turns the knob past a station."""
    n = N(.34)
    noise = svf(white(n, r), curve([(0, 900), (.12, 2600), (.34, 1300)], n, .02, exp=True), 1.0, 'band') * curve([(0, 0), (.015, 1), (.14, .45), (.24, .9), (.34, 0)], n, .008)
    whistle = np.sin(sweep(curve([(0, 2350), (.13, 587), (.19, 440), (.34, 1900)], n, .02, exp=True))) * pulse(n, .16, .13, .15)
    m = Mix(.36)
    m.add(norm(noise + .6 * norm(crackle(n, r, 120, np.ones(n), 1500, 5000))), 0, -7)
    m.add(norm(whistle), 0, -6)
    return m.out


def microphone(r):
    """tp-tp, eeee. Is this thing on? It is."""
    m = Mix(.58)
    for at in (0, .105):
        m.add(norm(lp(burst(.06, r, [-3, 0, -1, -4, -9, -14, -20, -28], [40, 36, 28, 18, 12, 8, 5, 4], rise=.0015), 1600)), at, -3)
        m.add(finger(r, .06), at, -8)
    n = N(.34)
    howl = sweep(np.full(n, float(hz(86))) * (1 + .004 * np.sin(2 * np.pi * 5.5 * T(n))))
    m.add(norm((np.sin(howl) + .10 * np.sin(2 * howl)) * curve([(0, 0), (.20, 1), (.25, .9), (.34, 0)], n, .02)), .20, -9)
    return m.out


def cat(r):
    """prrrt? What a cat says when it jumps on the table."""
    n = N(.30)
    f = curve([(0, 330), (.12, 392), (.30, 659)], n, .03, exp=True)
    ph = sweep(f)
    throat = sum(np.sin(k * ph) * k ** -.9 for k in range(1, 12))
    trill = 1 - .75 * (.5 + .5 * np.sin(2 * np.pi * 26 * T(n))) * curve([(0, 1), (.19, 1), (.25, 0), (.30, 0)], n, .01)
    nose = peak(peak(lp(throat, 2600), 950, 7, 1.2), 1900, 5, 1.4)
    m = Mix(.32)
    m.add(norm(nose * trill * curve([(0, 0), (.02, .8), (.22, 1), (.30, 0)], n, .008)), 0, -3)
    return m.out


WORDS = (cuckoo, toast, doorbell, telephone, siren, egg_timer, ships_bell, dice, piggy_bank, flying_saucer, sparkler, emergency_light, old_radio, microphone, cat)


@fx('lamp_says', len(WORDS), peak=-9, loud=-21, firm=0, fout=.02)
def lamp_says(v, r):
    return room(WORDS[v - 1](r), -21, 'bedroom', ch=1)
