#!/usr/bin/env python3
"""TWO MORE PLACES, for the card table.

    python music_amb_table.py                  both
    python music_amb_table.py asleep           only this one

asleep    she lies with her head on the table. Three crickets who have waited for this moment, and somebody small who snores through her nose
counter   Watt's shop at night: a neon sign, a clock, a shelf full of lamps. In the back room an old radio plays LATE (music_late.py, bars 17 to 32)
"""
from music_amb import *

RADIO_BARS = (17, 33)
# The game starts `asleep` while her head is still falling. First there has to be a moment of nothing.
FIRST_CHIRP = 1.0


def chirp(r, pitch):
    """One rub of a wing: a few quick teeth. Slower, or with an echo, it is a smoke alarm."""
    out = np.zeros(N(.12))
    for i, loud in enumerate((.5, .8, 1, .75, .55)[:int(r.integers(4, 6))]):
        t = np.arange(N(.011)) / SR
        phase = 2 * np.pi * pitch * (1 - .9 * t) * t
        at = N(.018 * i)
        out[at:at + len(t)] += (np.sin(phase) + .1 * np.sin(2 * phase)) * np.sin(np.pi * t / .011) ** .8 * loud
    return out


def cricket(n, r, pitch, pace, loud, side, start):
    """He counts to eight or so, then he listens whether anybody is coming."""
    ring, t, left = Ring(n), start, 7
    while t < n / SR - .6:
        ring.put(chirp(r, pitch), t, loud, side)
        left -= 1
        t += pace * r.uniform(.97, 1.03)
        if left <= 0:
            t += r.uniform(1.4, 3.6)
            left = int(r.integers(4, 10))
    return ring.x


def snore(r, sec):
    """Breath goes out through a small nose, and something in there flutters like a paper bag."""
    length = N(sec)
    t = np.arange(length) / SR
    shape = hump(length, .3, 1.3)
    rate = 21 + 7 * t / sec
    flutter = np.clip(np.sin(2 * np.pi * np.cumsum(rate) / SR), 0, 1) ** 2.2
    nose = shaped(length, r, 210, 900, 1)
    tone = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((172, 1), (344, .5), (516, .3), (688, .18)))
    return (nose / nose.std() * .5 + tone * .8) * flutter * shape


def asleep_(n, r):
    seconds = n / SR
    air = wide(n, r, [(25, -26), (55, -8), (120, -2), (300, -2), (800, -10), (2200, -21), (6000, -30), (14000, -48)], .15) * (.0022 * (1 + .25 * lfo(n, r, .2)))[:, None]
    meadow = pn(n, r, [(2500, -60), (3600, -12), (4300, 0), (5000, -8), (7000, -45)]) * (.00075 * (1 + .5 * lfo(n, r, 2.5, .5)))         # all the others, far away
    near = cricket(n, r, 4400, .50, .0145, .55, FIRST_CHIRP)
    left = cricket(n, r, 4060, .57, .0062, -.7, 3.1)
    back = cricket(n, r, 4720, .46, .0040, .05, 7.4)
    sleeper, count = Ring(n), 9
    for i in range(count):
        t = FIRST_CHIRP - .25 + i * seconds / count + r.normal(0, .07)
        sleeper.put(breath(r, 1.3), t, .0045 * r.uniform(.85, 1.1), -.06)
        sleeper.put(snore(r, 1.15), t + 1.55, .0125 * r.uniform(.8, 1.1), -.06)
        if i in (3, 7):                                                                     # and sometimes a sigh that ends higher
            sigh = notes_(r, [(0, .34, 392, 494, .05, .5)])
            sleeper.put(sigh, t + 2.75, .0085, -.06)
    tube = buzz([Note(0, seconds, midi('A2'), .5, -.3), Note(0, seconds, midi('E3'), .35, .35)], n, 3, flick=.0)
    tube = tube * db(-50 - lufs(tube))
    crickets = space(near, .10, 'night', lo=900) + space(left, .5, 'night', lo=900) + space(back, 1.0, 'night', lo=900)
    return air + pan(np.repeat(meadow[:, None], 2, 1), -.1) + crickets + space(sleeper.x, .2, 'bedroom') + tube


def radio_music():
    """Sixteen bars of LATE, cut on the bar line. The last moment fades into what comes before the first bar, so it goes round without a seam."""
    from music_late import G, T
    T.render()
    T.mix(say=False)
    a, b = (N(G.at(bar, 1)) for bar in RADIO_BARS)
    k = N(.06)
    x = T.sum[a:b].copy()
    fade = np.sin(np.linspace(0, np.pi / 2, k))[:, None]
    x[-k:] = x[-k:] * fade[::-1] + T.sum[a - k:a] * fade
    return x


def through_a_radio(x):
    """A loudspeaker as large as a saucer in a wooden box, a tired valve, and a station that is not quite tuned in."""
    n = len(x)
    y = x.mean(1, keepdims=True).repeat(2, 1)
    y = around(y, lambda z: eq(lp(hp(z, 300, 2), 3000, 2), (780, 5, 1.6), (1850, 4, 1.8)))
    y = sat(y / np.abs(y).max() * 1.6, 1.8)
    y = warp(y, wobble(n, 77, wow=7, flutter=1.5))
    static = dust(n, 78, hiss=6, clicks=5, rate=3)
    return y / np.sqrt((y ** 2).mean()) + around(static, lambda z: lp(hp(z, 500), 3400)) / .0066 * .035


def in_the_back_room(x):
    """Behind a door that stands ajar."""
    return pan(space(around(x, lambda z: lp(z, 2300, 1)), 1.0, 'hall', lo=250, hi=2400, dry=.55), -.45)


def neon_sign(n, r):
    """A tube that sings on A, and now and then has to think."""
    seconds = n / SR
    sign = buzz([Note(0, seconds, midi('A2'), .6, .5), Note(0, seconds, midi('A3'), .3, .55), Note(0, seconds, midi('E4'), .16, .45)], n, 5, bright=1.1, flick=.0)
    gaps = np.ones(n)
    for at in (6.3, 6.52, 21.4, 30.9, 31.02, 31.3):
        i, k = N(at), N(r.uniform(.03, .07))
        gaps[i:i + k] = .12
    gaps = around(gaps[:, None], lambda z: lp(z, 160, 1))
    ticks = Ring(n)
    for at in (6.3, 6.52, 21.4, 30.9, 31.02, 31.3):
        t = np.arange(N(.03)) / SR
        ticks.put(shaped(len(t), r, 1800, 8000) * np.exp(-t / .0035), at, .010 * r.uniform(.6, 1), .5)
    return sign * db(-46 - lufs(sign)) * gaps + space(ticks.x, .4, 'bedroom')


def counter_(n, r):
    seconds = n / SR
    shop = wide(n, r, [(25, -26), (50, -7), (100, 0), (240, -5), (700, -15), (1800, -25), (5000, -38), (14000, -60)], .25) * .0026
    clock = Ring(n)                                                                          # a slow one with a wooden case
    beats = int(round(seconds / 1.2245))
    for i in range(beats):
        tick = ringing(.12, [(980, 860)[i % 2], 2350, 410], [.03, .012, .06], [1, .4, .5], r)
        clock.put(tick, (i + .5) * seconds / beats, .0075 * r.uniform(.85, 1.1), .75)
    shelf = Ring(n)                                                                          # bulbs on a shelf: a tram goes by, and they talk about it
    for at, count in ((11.6, 7), (27.2, 5)):
        for i in range(count):
            shelf.put(ringing(.3, [r.uniform(1900, 3200), r.uniform(4200, 6000)], [.16, .07], [1, .4], r), at + .11 * i + r.uniform(0, .05), .0034 * r.uniform(.4, 1), r.uniform(-.8, .3))
    radio = in_the_back_room(through_a_radio(radio_music()))
    radio = radio * db(-33.5 - lufs(radio))
    return shop + space(clock.x, .5, 'bedroom') + space(shelf.x, .7, 'bedroom') + neon_sign(n, r) + radio


def length_of_the_radio():
    from music_late import G
    return (N(G.at(RADIO_BARS[1], 1)) - N(G.at(RADIO_BARS[0], 1))) / SR


PLACES.clear()
PLACES.update(asleep=asleep_, counter=counter_)
LOUD.update(asleep=-32.0, counter=-31.5)

if __name__ == '__main__':
    SECS.update(asleep=37.8, counter=length_of_the_radio())
    for name_ in sys.argv[1:] or PLACES:
        render(name_)
