#!/usr/bin/env python3
"""GONE. She has all the lamps now. Eight bulbs somewhere in the dark buzz her song: every one of them only knows a single note.
Short flicker, short flicker, long: they even get the rhythm right. 63 BPM, 10 bars. No tune, no voice. The last bulb tries, and does not make it.
"""
from music_kitchen import *
from music_band import *

G = Grid(63, 10, 4, .5); n = G.n
CHORDS = "Am Am Am Am|A7 A7 Dm E7|N N N N|Am Am Am Am|A7 A7 Dm E7|N N N N|Fmaj7 Fmaj7 Fmaj7 Fmaj7|E7 E7 E7 E7|N N N N|N N N N"
#  bulb: (note, place). Two flickers and a long one, as she would hum it
BULB = {'E3': -.7, 'A2': -.15, 'C4': .45, 'C#4': .6, 'D4': .25, 'B3': -.4, 'E4': -.55, 'A3': .1, 'F3': .75, 'G#3': -.85, 'G2': 0, 'E2': 0, 'F2': 0}
SONG = """
1 E3 .42 !, 1& A2 .42, 2 C4 2.0 _, 2 A2+E3 1.9 _ ?, 4 E3 .42, 4& A2 .42
1 C#4 2.0 _ !, 1 G2+E3 1.9 _ ?, 3 D4 .95 _, 3 F2+A3 .95 _ ?, 4 B3 2.6 _, 4 E2+G#3 1.6 _ ?
.
1 E4 .42 ?, 1& A3 .42 ?, 2 C4 2.0 _, 2 A2+E3 1.9 _ ?, 4 E4 .42 ?, 4& A3 .42 ?
1 C#4 2.0 _ !, 1 G2+E3+A3 1.9 _ ?, 3 D4 .95 _, 3 F2+A3 .95 _ ?, 4 B3 3.2 _, 4 E2+G#3 1.2 _ ?
.
1 F2+C4 2.5 _ ??, 1& A3 2.2 _ ??, 2 E3 3.4 _ ??
1 G#3 3.0 _ ??, 1 E2 2.4 _ ??, 2 D4 1.4 _ ??, 3 B3 1.7 _ ??
.
2 A2 .3 !, 2& A2 .3, 3& A2 .9 ?
"""
BOX = ".|.|1 E6 .5 ??, 2& C6 .5 ??|.|.|2 B6 1.5 ??|3 E6 .5 ??|1& D6 .5 ??|1 A5 .5 ??|."
LOW = "1 A2+E3 4 _ | 1 G2+E3 2 _, 3 F2+D3 1 _, 4 E2+D3 1 _ | 1 E2+B2 4 _ | 1 A2+E3 4 _ | 1 G2+E3 2 _, 3 F2+D3 1 _, 4 E2+D3 1 _ | 1 E2+B2 4 _ | 1 F2+C3 4 _ | 1 E2+D3 4 _ | 1 E2+B2 4 _ | 1 E2+B2 3 _"


def lampset(seed):
    r = rng('gone', seed); q = []
    for x in bars(G, SONG, vel=.72, gate=1.0): q.append(x.copy(t=x.t + r.normal(.01, .012), pan=BULB[name(x.m).replace('A#', 'Bb')]))
    y = buzz(q, n, seed, wet=.22, bright=1.25, flick=.30)
    # every bulb clicks when the filament catches and pings when it cools
    z = np.zeros((n + SR, 2))
    for x in q:
        for t, g, f in ((x.t, .035, 2900), (x.t + x.d, .022, 1750)):
            k = tine(f * r.uniform(.85, 1.2), .25, .7, r, 'glass') * g * x.v; i = int((t % G.len) * SR); p = x.pan; z[i:i + len(k)] += k[:, None] * [np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142]
    return y + fold(z, n) * .5


def all_():
    a = lampset(1); m = around(noise(n, rng('hum0'), [(20, -40), (40, -12), (110, 0), (220, -10), (500, -26), (4000, -40), (16000, -60)])[:, None] * np.ones((1, 2)), lambda z: z); t = np.arange(n) / SR; mains = (np.sin(2 * np.pi * round(55 * G.len) / G.len * t) + .6 * np.sin(2 * np.pi * round(110 * G.len) / G.len * t + 1) + .22 * np.sin(2 * np.pi * round(220 * G.len) / G.len * t + 2))[:, None] * np.ones((1, 2))
    s = strings(bars(G, LOW, vel=.5), n, 3, 'celli', attack=.8, rel=1.2, lo=60, hi=900, bright=(350, 1100), wet=.9, kind='night'); b = bells(bars(G, BOX, vel=.6), n, 4, hall=.6, celesta=.4)
    moth = kit().play([Note(G.at(9, 2.6), .5, 'm', .8, -.5), Note(G.at(9, 3.5), .5, 'm', .6, .1), Note(G.at(10, 3.95), .3, 't', .5, .2), Note(G.at(6, 3.4), .5, 'm', .5, .6)], n); moth = space(fold(moth, n), .5, 'hall', lo=200); L = lambda x, v: x * db(v - lufs(x))
    return L(a, -19) + mains * .010 + m * .004 + L(s, -29) + L(b, -33) + moth * .55 + dust(n, 5, 1.0, .5, 2)


T = Track('gone', G, {'all': (all_, -20.0)}, tape=(3.0, .6), chords=None, total=-20.0, quality=3, info={'swing': .5})
if __name__ == '__main__': main(T)
