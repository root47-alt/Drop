"""Before and after a run: a new lamp, a deed, the end, and the button that everybody presses.
The notes belong to the ladder of the lamps (src/table/ladder.ts): A C D E G. Nothing here steps from B down to A, that belongs to MOONRISE.
"""
import numpy as np

from sfx_cards import FX, fx, near
from sfx_core import MAINS, Mix, N, T, burst, curve, decay, drift, fades, hz, lp, modes, norm, peak, pulse, room, svf
from sfx_counter import needles
from sfx_lamps import crackle, lever, octaves, turntable
from sfx_matter import air, filament, finger, friction, glass, mains, musicbox, snap, spring, squeak, switch, wood
from sfx_table import around

LADDER = (57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81)


def lit(r, height, sec=.7, soft=0.0):
    """A lamp of the string as an instrument (the same stack of octaves as `lamp`)."""
    n = N(sec)
    y = sum(a * np.sin(2 * np.pi * f * T(n)) * 10 ** (-3 * T(n) / (sec * .95 * (440 / f) ** .25)) for f, a in octaves(height))
    m = Mix(sec)
    m.add(norm(fades(y, .004 + .03 * soft, .04)), 0, 0)
    m.add(glass(r, 2300 + 14 * height, .10, .25, .7, .4), 0, -13 - 8 * soft)
    return m.out


# ---------------------------------------------------------------- the end of a run
@fx('lamp_dies', 8, peak=-9, loud=-23, firm=0)
def lamp_dies(v, r):
    """tk-wooou. Your string goes dark, one lamp after the other, and every one is a step lower."""
    height = (76, 74, 72, 69, 67, 64, 62, 57)[v - 1]
    m = Mix(.8, 2)
    side = -.6 + 1.2 * (v - 1) / 7
    m.add(switch(r, .8, .07, .006), 0, -5, side)
    n = N(.42)
    falls = curve([(0, 1), (.10, .97), (.42, .60)], n, .02)
    fade = decay(n, .5) * np.clip((.42 - T(n)) / .08, 0, 1)
    y = sum(a * np.sin(2 * np.pi * np.cumsum(f * falls) / 44100) for f, a in octaves(height))
    m.add(norm(svf(y, 300 + 3000 * decay(n, .3), .8, 'low') * fade), .004, -4, side)
    m.add(norm(svf(mains(n, r, MAINS * falls, 1.0, .5), 300 + 2200 * decay(n, .25), .9, 'low') * fade), .004, -13, side)
    m.add(glass(r, 2500, .05, .2, .6, .3), .30, -23, side)                                                    # it cools down
    return near(m.out, -17)


@fx('run_lost', peak=-5, loud=-18, fout=.1, firm=.5)
def run_lost(v, r):
    """The big switch in the stairwell, and darkness sits down on a sofa. Then somebody blinks: plik, plik."""
    m = Mix(2.1, 2)
    m.add(switch(r, .6), 0, -3)
    m.add(lit(r, 45, .9, .8), .002, -5)
    m.add(norm(modes(N(.5), [55, 82.4, 110], [.4, .3, .2], [1, .7, .5], glide=1 + .25 * decay(N(.5), .12))), .008, -2)
    k = N(.7)
    m.add(norm(air(k, r, curve([(0, 480), (.7, 150)], k, exp=True), pulse(k, .06, .06, .62, 1.5), .7, 1.0)), .02, -9)      # the sofa
    m.add(norm(peak(spring(r, 233, 9, .18, .5, .6, -.2), 600, 5, 1)), .10, -19)
    for t, side in ((1.12, -.18), (1.26, .18)):                                                                # her eyes
        b = N(.16)
        m.add(norm(modes(b, np.array([1244, 1865]), [.10, .05], [1, .35], glide=1 + .10 * np.clip(T(b) / .03, 0, 1))), t, -10, side)
    return room(m.out, -15, 'dark')


@fx('run_won', peak=-5, loud=-18, fout=.3, floor=-50, firm=0)
def run_won(v, r):
    """Everybody is still lit. The string says good night to itself, from the lowest lamp to the highest, somebody turns it down, and only the moon stays on."""
    m = Mix(4.0, 2)
    climb = (57, 60, 64, 67, 69, 74, 76, 81)
    for i, height in enumerate(climb):
        t = .115 * i * (1 + .035 * i)                                                                       # slower and slower
        m.add(lit(r, height, 2.4 - .1 * i, .35), t, -7 - .35 * i, -.7 + .2 * i)
        m.add(musicbox(float(hz(height + 12)), 1.5, 1, r, soft=.6), t + .01, -15, .7 - .2 * i)
    n = N(2.6)
    warm = pulse(n, .9, .9, 1.6, 1.3)
    m.add(norm(svf(mains(n, r, curve([(0, 110), (1.7, 110), (2.4, 82.4)], n), 1.05, .15, .1), 260 + 700 * warm, .8, 'low') * warm), 0, -14)
    m.add(switch(r, .75, .1, .02), 2.05, -14, -.2)                                                            # the dimmer
    for i in range(7):                                                                                      # dust in the moonlight
        m.add(musicbox(float(hz((93, 88, 96, 91, 100, 88, 93)[i])), .9, 1, r, soft=1), 1.35 + .17 * i + r.uniform(0, .05), -24 - i, r.uniform(-.8, .8))
    return room(m.out, -13, 'hall')


@fx('print_line', 4, peak=-13, loud=-26, floor=-50, firm=0)
def print_line(v, r):
    """zrrrrt-tk. One line of the electricity bill, and the paper moves up."""
    m = Mix(.2)
    long = around(.060, .12, v, 4)
    m.add(needles(r, long, around(.86, .05, v, 4)), 0, -3)
    m.add(norm(friction(N(.03), r, pulse(N(.03), .012, .012, .018), .3, .8)), long + .004, -14)
    m.add(switch(r, 1.05, .03, .006), long + .012, -7)
    return room(m.out, -20, 'bedroom', trim=-50)


# ---------------------------------------------------------------- something new
@fx('comes_down', 4, peak=-13, loud=-26, floor=-50, firm=0)
def comes_down(v, r):
    """ffrrrt-tk. A lamp comes down on its cord, still dark, and stops with a little jerk."""
    m = Mix(.5, 2)
    long = around(.23, .10, v, 4)
    n = N(long)
    runs = pulse(n, long * .3, long * .3, long * .5)
    m.add(norm(svf(friction(n, r, runs, .55, .8, .7), curve([(0, 2300), (long, 1250)], n) * around(1, .07, v, 4), 1.1, 'band')), 0, -8, r.uniform(-.25, .25))
    m.add(switch(r, around(.92, .05, v, 4), .05, .008), long, -7)                                                # the end of the cord
    m.add(glass(r, around(1950, .10, v, 4), .16, .3, .8, .5), long + .012, -15, .1)
    m.add(norm(peak(spring(r, 180, 7, .14, .5, .5, -.1), 500, 5, 1)), long + .03, -24)                           # and it sways
    return room(m.out, -19, 'bedroom', trim=-50)


@fx('new_lamp', 10, peak=-6, loud=-19, fout=.15, firm=0)
def new_lamp(v, r):
    """tk-aaah! A lamp you have never seen lights up: a click, a chord out of glass that opens from below, glitter. The next new one is a step higher.
    The upper five are built of octaves like the lamps, so that they can go round if there are even more of them."""
    root = LADDER[v - 1]
    m = Mix(2.0, 2)
    m.add(switch(r, .9), 0, -7)
    n = N(.05)
    m.add(norm(mains(n, r, buzz=1.0) * pulse(n, .008, .008, .04)), 0, -13)
    k = N(1.2)
    e = pulse(k, .10, .10, 1.05, 1.4)
    m.add(norm(svf(mains(k, r, MAINS, 1.0, .3, .1), 300 + 2600 * e, .9, 'low') * e), .03, -14)
    for i, step in enumerate((0, 7, 12, 19, 24)):
        m.add(lit(r, root + step, 1.2, .2), .03 + .045 * i, -7 - .5 * i, -.5 + .25 * i)
    for i in range(8):
        glitter = root % 12 + 84 + (0, 7, 12, 19, 12, 7, 12, 19)[i]
        m.add(musicbox(float(hz(glitter)), .5, 1, r, soft=.9), .24 + .050 * i, -20 - .8 * i, r.uniform(-.8, .8))
    return room(m.out, -17, 'bedroom')


@fx('deed', peak=-8, loud=-20, fout=.08, firm=0)
def deed(v, r):
    """krsh-krsh, ding-DING. A tick is drawn on a list, and two small bells confirm it."""
    m = Mix(1.2, 2)
    for t, d, a, b in ((0, .05, 1500, 1100), (.07, .085, 1300, 3000)):
        n = N(d)
        m.add(norm(svf(friction(n, r, pulse(n, d * .6, d * .6, d * .4), .1, .9, .9), curve([(0, a), (d, b)], n), 1.6, 'band')), t, -8, -.1)
    for t, height, g in ((.20, 76, -5), (.29, 81, -3)):
        m.add(lit(r, height, .8, .1), t, g, .1)
        m.add(musicbox(float(hz(height + 12)), .7, 1, r, soft=.4), t, g - 7, .3)
    return near(m.out, -17)


@fx('again', peak=-4.5, loud=-17, firm=.8, fout=.05)
def again(v, r):
    """CLACK-wiiiIIIP! The switch, the turntable is up to speed again, and five lamps cannot wait."""
    m = Mix(1.4, 2)
    m.add(lever(r, 1.12, -2), 0, -1)
    n = N(.62)
    e = curve([(0, .3), (.45, 1), (.62, 0)], n, .02)
    m.add(turntable(n, r, [(0, 0), (.06, .10), (.46, 1.0), (.62, 1.03)]) * e, .02, -8, .1)
    for i, height in enumerate((69, 72, 74, 76, 81)):
        m.add(lit(r, height, .6), .27 + .062 * i, -9 + 1.1 * i, -.5 + .25 * i)
    m.add(norm(crackle(N(.25), r, 420, decay(N(.25), .2), 2600, 8000)), .52, -16, .2)
    return near(m.out, -17)
