"""The lamps on the string, the switch, and what the light does in her head.

`lamp` is a scale, not a set of variations: nine recordings from A3 upwards, four semitones apart. src/table/ladder.ts decides which one is played, and how fast.
Everything electric hums at A, like all lamps of this game (MAINS).
"""
import numpy as np

from sfx_cards import FX, fx, near
from sfx_core import MAINS, SR, Mix, N, T, burst, colour, curve, db, decay, drift, fades, hp, hz, lag, lp, modes, norm, peak, pulse, resonate, room, shelf, stereo, svf, white
from sfx_matter import air, cloth, crackle, crumple, filament, finger, flutter, glass, mains, musicbox, snap, spring, squeak, switch, wood
from sfx_table import around

A3, APART, ENDLESS = 57, 4, 81                 # the same numbers stand in src/table/ladder.ts


# ---------------------------------------------------------------- one lamp flares
def octaves(height):
    """[(Hz, strength)]: a note as a stack of octaves under a window. Low lamps are mostly their own note. The window climbs with them, but stops at C6:
    from ENDLESS on a lamp sounds the same as the one an octave higher, so the scale can go on for ever and never hurts (Shepard's staircase)."""
    centre = np.interp(height, [A3, ENDLESS], [60, 84])
    width = np.interp(height, [A3, ENDLESS], [7, 10])
    tones = [height + 12 * k for k in range(-4, 5)]
    return [(float(hz(m)), float(np.exp(-.5 * ((m - centre) / width) ** 2))) for m in tones if 45 <= m <= 110]


# How a lit glass sounds above its own note: (how many times higher, strength, seconds until it is gone). The two first ones beat against each other.
PARTIALS = ((1, .62, 9.0), (1.0017, .44, 9.0), (2.002, .20, .11), (2.756, .13, .05), (3.98, .08, .07), (5.42, .06, .03))


@fx('lamp', 9, peak=-7, loud=-20, firm=0, fout=.05)
def lamp(v, r):
    """tink! A contact, a glass that is suddenly full of light, and its note. It swells a little after the hit, the way a filament does."""
    height = A3 + APART * (v - 1)
    m = Mix(.62)
    n = N(.60)
    t = T(n)
    tremble = 1 + .10 * np.sin(2 * np.pi * 27 * t) * np.exp(-t / .12)
    for f, strength in octaves(height):
        t60 = .75 * (440 / f) ** .3
        swell = 1 + .5 * np.exp(-((t - .035) / .03) ** 2)
        body = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / gone) for k, a, gone in PARTIALS if f * k < 12000)
        m.add(body * strength * swell * tremble * 10 ** (-3 * t / t60) * np.clip(t / .0025, 0, 1), 0, -8)
    m.add(glass(r, 2350 + 95 * v, .10, .3, .8, .55), 0, -15)
    m.add(filament(r, .3, 1250 + 70 * v, 46, .16), .003, -20)
    m.add(switch(r, 1.1, .06, .006), 0, -16)
    k = N(.11)
    m.add(norm(lp(mains(k, r, buzz=.7), 2600) * decay(k, .10)), .002, -23)
    return room(m.out, -22, 'bedroom', ch=1)


@fx('lamp_spark', 5, peak=-14, firm=0)
def lamp_spark(v, r):
    """The more lamps have flared, the more this one is on top of them: a pinch of sparks."""
    m = Mix(.3, 2)
    n = N(.22)
    m.add(norm(crackle(n, r, 420, decay(n, .16), 2600, 8000)), 0, -4, around(.01, 30, v, 5))
    for i in range(4):
        f = 2640 * r.uniform(.96, 1.5)
        m.add(norm(modes(N(.12), [f, f * 1.51], [.09, .05], [1, .4])), .012 + .026 * i + r.uniform(0, .012), -8 - 2 * i, r.uniform(-.7, .7))
    return near(m.out, -20)


# ---------------------------------------------------------------- the switch
def lever(r, pitch, weight):
    """Brass blades slam into brass jaws on a slate board."""
    m = Mix(.5)
    m.add(switch(r, .42 * pitch, .16, .013), 0, 0)
    brass = np.array([311, 523, 830, 1290, 2010, 3120]) * pitch * r.uniform(.98, 1.02, 6)
    m.add(norm(resonate(burst(.012, r, [-20, -10, -3, 0, -1, -4, -9, -16], [9, 9, 8, 7, 6, 5, 4, 3], rise=.0001), brass, [.16, .13, .10, .075, .05, .03], [.7, 1, 1, .8, .5, .3])), 0, -1)
    m.add(wood(r, .7, .82 * pitch, .4, 1.4, 3), .0008, -3 + weight)
    m.add(norm(modes(N(.3), np.array([65, 98, 131]) * pitch, [.20, .16, .11], [1, .8, .5], glide=1 + .35 * decay(N(.3), .09))), .001, -4 + weight)
    return m.out


@fx('clack', 3, peak=-4.6, loud=-15.5, firm=1.0)
def clack(v, r):
    """swp CLACK dngngng ... tk. The big switch goes down, a spring behind it complains, and the lever jumps up again."""
    p = around(1, .03, v, 3)
    m = Mix(.9, 2)
    n = N(.034)
    m.add(norm(air(n, r, curve([(0, 500), (.034, 1700)], n), pulse(n, .026, .026, .008), 1.0, .3)), 0, -13)
    down = .026
    m.add(lever(r, p, 0), down, 0)
    k = N(.07)
    m.add(norm(crackle(k, r, 1300, decay(k, .05), 1800, 8500)), down + .002, -11, .15)                              # an arc between the blades
    m.add(norm(mains(N(.16), r, buzz=.9, top=4200) * decay(N(.16), .13)), down, -13)
    m.add(norm(peak(spring(r, 233 * p, 19, .13, .42, .55, .10), 700, 6, 1.2)), down + .018, -13, .12)
    m.add(lever(r, 1.32 * p, -9), down + .262, -15, .05)
    return near(m.out, -17)


# ---------------------------------------------------------------- the light runs into her head
def tube(n, r, low, high, sec):
    """A transformer that is asked for more and more: its hum climbs, opens, and trembles faster."""
    x = T(n) / sec
    climb = low * (high / low) ** np.clip(x, 0, 1) ** 1.35
    open_ = curve([(0, 260), (sec * .5, 900), (sec, 4200)], n, .03, exp=True)
    hum = svf(mains(n, r, climb, 1.0, .45, .10, top=6000), open_, 1.1, 'low')
    octave = svf(mains(n, r, climb * 1.5, 1.15, .2, .1, top=6000), open_, .8, 'low')
    tremble = 1 - .38 * (.5 + .5 * np.cos(2 * np.pi * np.cumsum(9 + 26 * np.clip(x, 0, 1) ** 1.6) / SR))
    return (norm(hum) + .5 * norm(octave)) * tremble


def bubbles(n, r, sec, first, last):
    """Light bumping through the glass tube: little round knocks, closer and closer together, higher and higher."""
    y, t = np.zeros(n), .02
    while t < sec - .02:
        x = t / sec
        f = first * (last / first) ** x * r.uniform(.98, 1.02)
        k = N(.07)
        knock = modes(k, [f, f * 2.02], [.055, .025], [1, .25], glide=1 + .22 * np.clip(T(k) / .03, 0, 1)) * (.35 + .65 * x)
        i = N(t)
        y[i:i + k] += knock[:n - i]
        t += .085 - .055 * x ** .8
    return y


@fx('into_head', 4, peak=-6, loud=-18, firm=.7, fout=.03)
def into_head(v, r):
    """wuuuUUIIP-blink. A drop of light, a cup, a jug, a bucket. The end is where it arrives, a little soft, as if it fell into a pillow."""
    sec, high = ((.74, 165.0), (.88, 220.0), (1.03, 330.0), (1.18, 440.0))[v - 1]
    m = Mix(sec + .5, 2)
    n = N(sec + .06)
    loud = curve([(0, .10), (sec * .3, .30), (sec * .9, 1), (sec, .8), (sec + .06, 0)], n, .015)
    x = tube(n, r, 82.4, high, sec) * loud
    m.add(stereo(x, curve([(0, .5), (sec, 0)], n)), 0, -9)
    m.add(norm(bubbles(n, r, sec, 330, 330 * high / 110)) * loud, 0, -8, .1)
    m.add(norm(air(n, r, curve([(0, 500), (sec, 3400)], n, exp=True), loud ** 1.5, 1.6, .1)), 0, -17)
    pop = N(.24)                                                                                                 # it arrives
    m.add(norm(modes(pop, np.array([high * 2, high * 3, high * 4]), [.16, .10, .07], [1, .5, .3], glide=1 - .25 * np.clip(T(pop) / .12, 0, 1))), sec, -6)
    m.add(norm(cloth(N(.12), r, pulse(N(.12), .01, .01, .10), .9)), sec, -11)
    for i in range(1 + 2 * v):                                                                                    # and glitters for a moment
        m.add(musicbox(float(hz(88 + (0, 3, 7, 10, 12, 15, 19, 22, 24)[i])), .4, 1, r, soft=1), sec + .03 + .03 * i, -21 - .6 * i, r.uniform(-.6, .6))
    return near(m.out, -18)


@fx('over', 3, peak=-7, loud=-19, firm=0, fout=.12)
def over(v, r):
    """More than she can take: twice, five times, ten times. A shimmer, then sparks, then the whole tube sings."""
    sec = (.8, 1.15, 1.6)[v - 1]
    m = Mix(sec + .3, 2)
    n = N(sec)
    e = curve([(0, 0), (sec * .25, 1), (sec, 0)], n, .03)
    notes = (76, 81, 83, 88, 93)[:2 + v]                                                                         # E A B E A: it belongs to all three pieces
    for i, note in enumerate(notes):
        f = float(hz(note))
        shake = np.maximum(1 + .5 * np.sin(2 * np.pi * (7.5 + 1.3 * i) * T(n) + i) + .25 * drift(n, r, 9, 1), .05)
        rubbed = svf(svf(white(n, r), f, 45, 'band'), f, 45, 'band')                                            # a wet finger on the rim of a glass
        for side in (-1, 1):
            tone = np.sin(2 * np.pi * f * (1 + side * .0022) * T(n))
            m.add((.6 * tone + .55 * rubbed / (np.abs(rubbed).max() + 1e-9)) * e * shake, 0, -17 - 1.5 * i, side * (.3 + .12 * i))
    m.add(norm(crackle(n, r, (60, 240, 520)[v - 1] * e + 4, e ** .7, 2000, 8000)), .02, (-17, -11, -8)[v - 1], .2)
    zap = N(.10)
    for i in range((0, 3, 6)[v - 1]):
        at = .08 + r.uniform(0, sec * .55)
        m.add(norm(svf(white(zap, r), curve([(0, 5200), (.10, 900)], zap), 3, 'band') * decay(zap, .07) * np.maximum(np.sign(np.sin(2 * np.pi * 110 * T(zap))), .2)), at, -13, r.uniform(-.8, .8))
    if v == 3:
        k = N(.8)
        m.add(norm(lp(white(k, r), 95, 4) * decay(k, .7)), .0, -9)
    return near(m.out, -16)


@fx('jackpot', 1, peak=-4.5, loud=-16.5, firm=0, fout=.12)
def jackpot(v, r):
    """All six. Every lamp of the string shouts at once, and a handful of light goes up like coins."""
    m = Mix(1.3, 2)
    m.add(lever(r, 1.25, -4), 0, -6)
    for i, note in enumerate((57, 64, 69, 76, 81, 88)):                                                         # A and E, up and up
        m.add(musicbox(float(hz(note)), 1.1, 1, r, soft=.35), .028 * i, -8 - .4 * i, -.6 + .24 * i)
        m.add(glass(r, 2300 + 210 * i, .14, .3, .85, .6), .028 * i, -13, -.6 + .24 * i)
    n = N(.7)
    e = curve([(0, 0), (.10, 1), (.7, 0)], n, .02)
    m.add(norm(svf(mains(n, r, 110.0, 1.0, .4, .1), 300 + 3200 * e, .9, 'low') * e), 0, -10)
    for i in range(14):
        m.add(norm(modes(N(.14), np.array([1, 2.41, 3.9]) * r.uniform(2300, 4300), [.10, .06, .03], [1, .5, .3])), .16 + .032 * i + r.uniform(0, .015), -17 - .5 * i, r.uniform(-.8, .8))
    return near(m.out, -17)


# ---------------------------------------------------------------- the charge is lost, or kept
def turntable(n, r, points):
    """How fast the works turn, 0 to 1, and what they sound like at that speed: a hum, a rattle, a ratchet."""
    speed = curve(points, n, .02)
    hum = svf(mains(n, r, 220 * speed + 14, 1.0, .5, .1), 200 + 4200 * speed ** 1.4, .9, 'low')
    whine = np.sin(2 * np.pi * np.cumsum(880 * speed) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(1318.5 * speed) / SR)
    teeth = np.diff(np.floor(np.cumsum(46 * speed) / SR), prepend=0) > 0
    ratchet = resonate(teeth * r.uniform(.6, 1, n), np.array([520, 910, 1640, 2700]), [.022, .016, .010, .006], [1, .9, .6, .4])
    loud = lag(np.clip(speed * 2.5, 0, 1), .01)
    return norm(hum * loud) + .32 * whine * loud ** 2 * (.4 + .6 * speed) + .55 * norm(ratchet)


@fx('run_down', 2, peak=-6, loud=-18, firm=.8)
def run_down(v, r):
    """wiiiooouu .. tk .. tk ... pff. Somebody has pulled the plug of the turntable."""
    end = (.70, .74)[v - 1]
    m = Mix(1.15, 2)
    n = N(end)
    m.add(turntable(n, r, [(0, 1.0), (.04, .98), (end * .75, .22), (end, 0)]), 0, -7, -.1)
    m.add(switch(r, .7), 0, -9)
    for i, t in enumerate((end + .02, end + .10)):                                                              # the last two teeth
        m.add(norm(modes(N(.05), np.array([470, 860, 1500]) * (1 - .1 * i), [.025, .016, .01], [1, .8, .5])), t, -13 - 3 * i, .1)
    k = N(.20)
    m.add(norm(air(k, r, curve([(0, 700), (.20, 260)], k), pulse(k, .02, .02, .17), .8, .7, dust=.2)), end + .13, -9)   # and it sits down
    m.add(norm(peak(spring(r, 392, 13, .22, .2, .3, -.25), 900, 5, 1)), end + .12, -17, .2)
    return near(m.out, -18)


@fx('saved', 1, peak=-6, loud=-18, firm=.8)
def saved(v, r):
    """wiiioo-CHK-ooiip. It runs down, a fuse catches it, and it gets up again."""
    m = Mix(1.0, 2)
    n = N(.72)
    m.add(turntable(n, r, [(0, 1.0), (.26, .34), (.33, .34), (.58, 1.06), (.72, 1.0)]) * curve([(0, 1), (.56, 1), (.72, 0)], n, .02), 0, -7)
    m.add(switch(r, .9), .30, 0)
    m.add(wood(r, .6, 1.3, .2), .301, -7)
    for i, note in enumerate((69, 76)):
        m.add(musicbox(float(hz(note)), .5, 1, r, soft=.6), .52 + .07 * i, -13, .2 * i)
    return near(m.out, -18)


@fx('puff', 3, peak=-10, loud=-23, firm=0)
def puff(v, r):
    """pfff. The Blackout goes off like a powder box: soft, dusty, no harm done."""
    m = Mix(.6, 2)
    n = N(.34)
    e = pulse(n, .022, .022, .31, 1.4)
    m.add(norm(air(n, r, curve([(0, around(980, .1, v, 3)), (.34, 280)], n, exp=True), e, .7, 1.0, dust=.35)), 0, -2, -.1)
    m.add(norm(cloth(n, r, e, .8)), 0, -7, .15)
    k = N(.4)
    m.add(norm(crackle(k, r, 120 * decay(k, .3) + 4, decay(k, .3), 2600, 8000)), .05, -22, .3)                    # powder comes down
    m.add(finger(r), .012, -9)
    return near(m.out, -18)


@fx('drip', 3, peak=-9, loud=-23, firm=0)
def drip(v, r):
    """tok, p-lip. The Blackout hits an umbrella and runs off."""
    m = Mix(.6, 2)
    drum = np.array([196, 294, 415]) * around(1, .06, v, 3)
    m.add(norm(modes(N(.16), drum, [.09, .06, .04], [1, .7, .4])), 0, -2)
    m.add(snap(r, .3, 1.1, low=2, sec=.06), 0, -7)
    for i, (t, f) in enumerate(((.13, 760), (.20, 1080), (.31, 900))):
        k = N(.07)
        m.add(norm(modes(k, [f * around(1, .05, v, 3)], [.05], [1], glide=1 + .5 * np.clip(T(k) / .045, 0, 1) ** 2)), t + r.uniform(-.01, .01), -7 - 4 * i, -.3 + .3 * i)
    return near(m.out, -17)


# ---------------------------------------------------------------- the word you say to her
@fx('word_works', 1, peak=-6, loud=-19, firm=0, fout=.06)
def word_works(v, r):
    """ta-ding! She takes it back. A card whisks away, and two bells wink."""
    m = Mix(.95, 2)
    n = N(.09)
    m.add(norm(air(n, r, curve([(0, 700), (.09, 2300)], n), pulse(n, .06, .06, .03), 1.1, .3)), 0, -11, .3)
    m.add(snap(r, .5, .85, low=1), .06, -8, .3)
    for t, note, g in ((.07, 76, -7), (.16, 81, -5)):
        m.add(musicbox(float(hz(note)), .7, 1, r, soft=.3), t, g, -.1)
        m.add(musicbox(float(hz(note + 12)), .5, 1, r, soft=.5), t, g - 9, .15)
    return near(m.out, -18)


@fx('word_fails', 1, peak=-7, loud=-19, firm=.6)
def word_fails(v, r):
    """b-womp. The word falls on the floor."""
    m = Mix(.8, 2)
    m.add(wood(r, .5, 1.1, .2), 0, -7)
    for t, a, b, g in ((.02, 330, 311, -5), (.17, 262, 156, -2)):
        k = N(.26 if t > .1 else .12)
        glide = curve([(0, 1), (k / SR, b / a)], k, .02)
        m.add(norm(lp(modes(k, np.array([a, 2 * a, 3 * a, 4 * a]), [.5, .35, .25, .2], [1, .6, .5, .3], glide=glide), 1500) * np.clip((k / SR - T(k)) / .04, 0, 1)), t, g, -.05)
    return near(m.out, -18)


# ---------------------------------------------------------------- she lies face down
HIT = .27                                      # seconds from the start until her forehead meets the table (`flop` in src/table/sounds.ts stops the music then)


@fx('face_down', 2, peak=-4, loud=-17, firm=1.0)
def face_down(v, r):
    """fwoooo-BUMP. She tips over slowly, then all at once. Cards jump, a glass answers, and then there is nothing at all."""
    m = Mix(1.2, 2)
    n = N(HIT)
    m.add(norm(air(n, r, curve([(0, 950), (HIT, 300)], n, exp=True), pulse(n, HIT * .85, HIT * .85, HIT * .15, 1.3), .9, .8)), 0, -9)
    k = N(HIT)
    m.add(norm(modes(k, [around(740, .05, v, 2)], [3.0], [1], glide=curve([(0, 1), (HIT, .34)], k)) * curve([(0, 0), (.05, .7), (HIT * .9, 1), (HIT, 0)], k, .01)), 0, -19)     # a slide whistle, far back
    m.add(wood(r, .22, .86, .5, 1.6), HIT, 0)
    m.add(wood(r, .55, 1.2, .3), HIT + .001, -5)
    m.add(norm(modes(N(.35), [73, 110, 147], [.22, .16, .10], [1, .8, .4], glide=1 + .3 * decay(N(.35), .08))), HIT, -4)
    m.add(norm(lp(burst(.12, r, [-8, -3, 0, -4, -10, -18, -30, -40], [80, 60, 45, 30, 18, 12, 8, 5], rise=.0025), 1900)), HIT, -5)
    for i, (t, g, p) in enumerate(((.060, -12, .5), (.083, -14, -.45), (.118, -15, .25), (.160, -18, -.2))):
        m.add(snap(r, .4, .9, low=1, sec=.06), HIT + t, g, p)
    m.add(glass(r, 1980, .20, .3, .7, .4), HIT + .055, -20, .5)
    m.add(glass(r, 1980, .20, .3, .7, .4), HIT + .135, -25, .5)
    return near(m.out, -17)


@fx('in_dark', 1, peak=-8, loud=-21, firm=0, fout=.08)
def in_dark(v, r):
    """wmmm. No lamp is lit, and two eyes open in the dark."""
    m = Mix(.9, 2)
    n = N(.7)
    e = curve([(0, 0), (.10, 1), (.7, 0)], n, .02)
    m.add(norm(svf(mains(n, r, curve([(0, 82.4), (.12, 110), (.7, 110)], n), 1.1, .2, .2), 240 + 900 * e, 1.4, 'low') * e), 0, -4)
    for t, p in ((.09, -.25), (.17, .25)):
        k = N(.2)
        m.add(norm(modes(k, [659, 1318], [.15, .08], [1, .3], glide=1 + .12 * np.clip(T(k) / .04, 0, 1))), t, -9, p)
    return near(m.out, -15)
