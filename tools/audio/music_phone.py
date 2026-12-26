#!/usr/bin/env python3
"""PHONE. The evening before she comes. A slow beat out of a small speaker in the next room, under messages and shopping.
92 BPM, swung, 16 bars. It sits in F major and never says so: the same hook, but over the daydream chords.
"""
from music_kitchen import *
from music_band import *

G = Grid(92, 16, 4, .62); n = G.n
CHORDS = """Fmaj9 Fmaj9 Fmaj9 Fmaj9|F#m7 F#m7 Bm7b5 E7|Am9 Am9 Am9 Am9|Gm9 Gm9 C13 C13|Fmaj9 Fmaj9 Fmaj9 Fmaj9|F#m7 F#m7 Bm7b5 E7|Am9 Am9 D9 D9|E7sus E7sus E7b9 E7b9
Dm9 Dm9 Dm9 Dm9|G13 G13 G13 G13|Cmaj9 Cmaj9 Cmaj9 Cmaj9|A7 A7 A7 A7|Dm9 Dm9 Dm9 Dm9|G13 G13 E7b9 E7b9|Am9 Am9 Am9 Am9|Gm9 Gm9 C13 C13"""
BASS = """
1 F1 1.4 !, 2& C2 .4 ?, 3& F2 .5, 4 E2 .8
1 F#1 1.4, 2& C#2 .4 ?, 3 B1 .9, 4 E2 .5, 4& G#1 .4 ?
1 A1 1.4 !, 2& E2 .4 ?, 3& G2 .5, 4 A2 .5, 4& G#2 .4 ?
1 G2 1.4, 2& D2 .4 ?, 3 C2 1.4, 4& E2 .4 ?
1 F2 1.4 !, 2& C2 .4 ?, 3& F1 .5, 4 A1 .8
1 F#1 1.4, 2& C#2 .4 ?, 3 B1 .9, 4 E1 .5, 4& G#1 .4 ?
1 A1 1.4 !, 2& E2 .4 ?, 3 D2 .9, 4& F#2 .5
1 E2 1.4, 2& B1 .4 ?, 3 E1 .9, 4 G#1 .5, 4& B1 .4 ?
1 D2 1.4 !, 2& A2 .4 ?, 3& C3 .5, 4 A2 .8
1 G1 1.4, 2& D2 .4 ?, 3& F2 .5, 4 D2 .8
1 C2 1.4 !, 2& G2 .4 ?, 3& B2 .5, 4 G2 .8
1 A1 1.4, 2& E2 .4 ?, 3 C#2 .9, 4 E2 .5, 4& C#2 .4 ?
1 D2 1.4 !, 2& A2 .4 ?, 3& C3 .5, 4 A2 .8
1 G1 1.4, 2& D2 .4 ?, 3 E1 .9, 4 G#1 .5, 4& B1 .4 ?
1 A1 1.4 !, 2& E2 .4 ?, 3& G2 .5, 4 E2 .8
1 G2 1.4, 2& D2 .4 ?, 3 C2 1.4, 4& C2 .4 ??
"""
EP = """
1 A3+C4+E4+G4 1.6, 2& A3+C4+E4+G4 .4 ?, 4 G3+C4+E4 .6 ?
1 A3+C#4+E4 1.6, 3 A3+D4+F4 .8, 4 G#3+D4+E4 .9
1 G3+B3+C4+E4 1.6, 2& G3+C4+E4 .4 ?, 4 G3+C4+E4 .6 ?
1 F3+A3+Bb3+D4 1.6, 3 E3+A3+Bb3+D4 1.4, 4& E3+A3+Bb3 .4 ??
1 A3+C4+E4+G4 1.6, 2& A3+C4+E4+G4 .4 ?, 4 G3+C4+E4 .6 ?
1 A3+C#4+E4 1.6, 3 A3+D4+F4 .8, 4 G#3+D4+E4 .9
1 G3+B3+C4+E4 1.6, 3 F#3+C4+E4 1.4, 4& F#3+C4+E4 .4 ??
1 A3+B3+D4 1.6, 3 G#3+D4+F4 1.4, 4& G#3+D4+F4 .4 ??
1 F3+A3+C4+E4 1.6, 2& F3+C4+E4 .4 ?, 4 F3+C4+E4 .6 ?
1 F3+A3+B3+E4 1.6, 2& F3+B3+E4 .4 ?, 4 F3+B3+E4 .6 ?
1 E3+G3+B3+D4 1.6, 2& E3+B3+D4 .4 ?, 4 E3+B3+D4 .6 ?
1 G3+C#4+E4 1.6, 2& G3+C#4+E4 .4 ?, 4 G3+C#4+E4 .6 ?
1 F3+A3+C4+E4 1.6, 2& F3+C4+E4 .4 ?, 4 F3+C4+E4 .6 ?
1 F3+A3+B3+E4 1.6, 3 G#3+D4+F4 1.4, 4& G#3+D4+F4 .4 ??
1 G3+B3+C4+E4 1.6, 2& G3+C4+E4 .4 ?, 4 G3+C4+E4 .6 ?
1 F3+A3+Bb3+D4 1.6, 3 E3+A3+Bb3+D4 1.4, 4& E3+A3+Bb3 .4 ??
"""
LEAD = """
1 E5 .5, 1& A4 .5, 2 C5 1.9, 4 E5 .5, 4& A4 .5
1 C#5 1.9, 3 D5 .95, 4 B4 1.4
2& E5 .5 ?, 3 G5 .5, 3& E5 .5 ?, 4 C5 .8 ?
1 D5 1.4, 2& Bb4 .5 ?, 3 A4 1.6
1 E5 .5, 1& A4 .5, 2 C5 1.4, 3& C5 .4 ?, 4 E5 .5, 4& A4 .5
1 C#5 1.9, 3 D5 .95, 4 B4 .9
1 C5 .9, 2 E5 .9, 3 F#5 1.4, 4& E5 .5
1 D5 1.4, 2& E5 .5 ?, 3 F5 1.4
1 A5 .5, 1& E5 .5, 2 F5 1.9, 4 E5 .5, 4& D5 .5
1 B4 2.4, 4 D5 .5, 4& E5 .5
1 G5 .5, 1& D5 .5, 2 E5 1.9, 4 D5 .5, 4& C5 .5
1 C#5 2.4, 4 E5 .5, 4& G5 .5
1 F5 1.4, 2& E5 .5 ?, 3 D5 .9, 4 C5 .9
1 B4 1.4, 2& C5 .5 ?, 3 D5 .9, 4 B4 .9
1 C5 .5, 1& E4 .5, 2 A4 2.4
3 D5 .5 ?, 3& C5 .5 ?, 4 Bb4 .5 ?, 4& A4 .5 ?
"""
DR = "|".join(["1 K 1, 2& K 1 ??, 3& K 1 ?, 2 S 1, 4 S 1, 1 h 1 ?, 1& h 1 ??, 2 h 1 ?, 2& h 1 ??, 3 h 1 ?, 3& h 1 ??, 4 h 1 ?, 4& h 1 ??", "1 K 1, 3 K 1 ?, 4& K 1 ??, 2 S 1, 3a s 1 ??, 4 S 1, 1 h 1 ?, 1& h 1 ??, 2 h 1 ?, 2& t 1 ??, 3 h 1 ?, 3& h 1 ??, 4 h 1 ?, 4& o 1 ??"] * 3 + ["1 K 1, 2& K 1 ??, 3& K 1 ?, 2 S 1, 4 S 1, 1 h 1 ?, 1& h 1 ??, 2 h 1 ?, 2& h 1 ??, 3 h 1 ?, 3& h 1 ??, 4 h 1 ?, 4& h 1 ??", "1 K 1, 3 K 1 ?, 2 S 1, 3 s 1 ??, 3& s 1 ?, 4 S 1, 4& s 1 ?, 1 h 1 ?, 2 h 1 ?, 2& h 1 ??"] +
              ["1 K 1, 2& K 1 ??, 3& K 1 ?, 2 x 1, 4 x 1, 1 c 1 ?, 1& c 1 ??, 2 c 1 ?, 2& c 1 ??, 3 c 1 ?, 3& c 1 ??, 4 c 1 ?, 4& c 1 ??", "1 K 1, 3 K 1 ?, 4& K 1 ??, 2 x 1, 4 x 1, 1 c 1 ?, 1& c 1 ??, 2 c 1 ?, 2& t 1 ??, 3 c 1 ?, 3& c 1 ??, 4 c 1 ?, 4& c 1 ??"] * 3 + ["1 K 1, 2& K 1 ??, 3& K 1 ?, 2 S 1 ?, 4 S 1 ?, 1 h 1 ?, 1& h 1 ??, 2 h 1 ?, 2& h 1 ??, 3 h 1 ?, 3& h 1 ??, 4 h 1 ?, 4& h 1 ??", "1 K 1, 3 K 1 ?, 2 S 1 ?, 4 n 1, 1 h 1 ?, 2 h 1 ?"])


def speaker(x, near=.62):
    """A phone face down on a shelf, one wall away: no bottom, no air, a little plastic, and the room it stands in."""
    y = around(x, lambda z: comp(z, -22, 3, .005, .12)); m = y.mean(1, keepdims=True); y = m + (y - m) * .35
    y = around(y, lambda z: eq(hp(z, 170, 2), (420, 2.0, .9), (980, 2.5, 1.1), (2500, 3.5, 1.3), (3900, -2, 1.5))); y = sat(y * 2.4, 1.0, .18) / 2.4; y = around(y, lambda z: lp(z, 5200, 2))
    far = around(space(y, .9, 'bedroom', lo=180, hi=4000, dry=.0), lambda z: lp(eq(z, (300, 3, .7)), 2300, 1)); low = around(lp(x.mean(1, keepdims=True), 200, 2), lambda z: hp(z, 55, 2)); return y * near + far * .55 + low * .42


def bed():
    b = upright(bars(G, BASS, vel=.68), n, 1, late=.016, slap=.3); d = drums(bars(G, DR, vel=.66), n, 2, dusty=2.2, wet=.2); w = strings(bars(G, "|".join(["1 C4+E4 4 _", "1 C#4+E4 2 _, 3 D4+F4 1 _, 4 D4+E4 1 _", "1 C4+E4 4 _", "1 Bb3+D4 4 _"] + ["1 C4+E4 4 _", "1 C#4+E4 2 _, 3 D4+F4 1 _, 4 D4+E4 1 _", "1 C4+E4 4 _", "1 B3+D4 4 _"] + ["1 C4+F4 4 _", "1 B3+F4 4 _", "1 B3+E4 4 _", "1 C#4+E4 4 _", "1 C4+F4 4 _", "1 B3+F4 2 _, 3 B3+D4 2 _", "1 C4+E4 4 _", "1 Bb3+D4 4 _"]), vel=.45), n, 3, 'violas', attack=.4, rel=.6, lo=160, hi=3000, bright=(700, 2500), wet=.3)
    return speaker(b + d * .9 + w * db(-24 - lufs(w)) * .30)


def keys():
    a = epiano(bars(G, EP, vel=.55), n, 4, wet=.1, trem=3.1, depth=.3); l = epiano(bars(G, LEAD, vel=.72), n, 5, wet=.1, trem=5.2, depth=.18, tine_=.9) + .55 * bells([q.copy(m=q.m + 12) for q in bars(G, LEAD, vel=.5) if q.x['beat'] % 1 < .01 or q.d > .5], n, 6, hall=.0); return speaker(a * .8 + l * 1.0, .66)


T = Track('phone', G, {'bed': (bed, -21.5), 'keys': (keys, -21.0)}, tape=(6.0, 1.4), chords=CHORDS, total=-18.5, key='F major / A minor', info={'swing': .62})
if __name__ == '__main__': main(T)
