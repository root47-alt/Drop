#!/usr/bin/env python3
"""CANDLE. Night 5, the power is out. A music box, wine glasses, a little harp, and her. The hook in slow three-four, A minor, 80 BPM, 24 bars.

The box runs down at the end of each part like a real one. In the last bar somebody winds it up again.
The hook starts with a pickup here, so its missing last note leaves a hole exactly on the strong beat.
"""
from music_kitchen import *
from music_band import *
from music_hum import hum

G = Flex(80, 24, 3, .5, [(1, 1.0), (6, 1.0), (8.5, .93), (9.5, 1.03), (14, 1.04), (16.5, .92), (17.5, 1.0), (19.5, .95), (20.7, .84), (22, .86), (23.5, .78), (24.6, .86)]); n = G.n
CHORDS = """Am Am Am|A7/G A7/G Dm/F|E7 E7 E7|E7 E7 E7|Am/C Am/C Am/C|F#m7 F#m7 Bm7b5|E7sus E7sus E7sus|E7 E7 E7
Dm9 Dm9 Dm9|G13 G13 G13|Cmaj7 Cmaj7 Cmaj7|Fmaj7 Fmaj7 Fmaj7|Bm7b5 Bm7b5 Bm7b5|E7b9 E7b9 E7b9|Am9 Am9 Am9|A7/C# A7/C# A7/C#
Dm Dm Dm|D7/F# D7/F# Gm6|A7 A7 A7|E7b9 E7b9 E7b9|Am/E Am/E Am/E|A7/E A7/E Dm/E|E7 E7 E7|E7 E7 E7"""
BOX = """
1 A4 1 ?, 1& E5 1 ??, 2 A5 1 ?, 2& C6 1 ??, 3 E6 .8 ?, 3& A5 .8 ??
1 G4 1 ?, 1& E5 1 ??, 2 A5 1 ?, 2& C#6 1 ??, 3 F5+D6 1 ?, 3& A5 .8 ??
1 E4+G#5 1 ?, 1& B4 1 ??, 2 G#5 1 ?, 2& D6 1 ??, 3 B5 1 ??
2 B6 1.5 ??, 3 E6 .5 ?, 3& A5 .5 ??
1 C5 1 ?, 1& E5 1 ??, 2 A5 1 ?, 2& C6 1 ??, 3 E6 .8 ?, 3& A5 .8 ??
1 F#4 1 ?, 1& E5 1 ??, 2 A5 1 ?, 2& C#6 1 ??, 3 F5+D6 1 ?, 3& B5 .8 ??
1 E4 1 ?, 1& B4 1 ??, 2 E5 1 ?, 2& A5 1 ??, 3 B5 1 ?, 3& E6 .8 ??
1 G#4 1 ?, 1& D5 1 ??, 2 G#5 1 ?, 2& B5 1 ??, 3 E6 1 ?, 3& D6 .8 ??
1 F4 1 ?, 1& C5 1 ??, 2 E5 1 ??, 2& A5 1 ??, 3 C6 .5, 3& E6 .5
1 F6 2 !, 1& B4 1 ??, 2 E5 1 ??, 2& B5 1 ??, 3 E6 .5 ?, 3& D6 .5 ?
1 G4+B5 1 ?, 1& B4 1 ??, 2 E5 1 ??, 2& G5 1 ??, 3 B5 .5, 3& D6 .5
1 E6 2 !, 1& A4 1 ??, 2 C5 1 ??, 2& A5 1 ??, 3 C6 .5 ?, 3& B5 .5 ?
1 D5+A5 1 ?, 1& F5 1 ??, 2 A5 1 ??, 2& D6 1 ??, 3 F6 .8 ?, 3& D6 .8 ??
1 E4 .8 ?, 1& F6 2, 1& D5 1 ??, 2 G#5 1 ??, 2& B5 1 ??, 3 D6 .8 ?, 3& B5 .8 ??
1 A4+C6 1 ?, 1& E5 1 ??, 2 G5 1 ??, 2& B5 1 ??, 3 E6 1.5 ?
1 C#5+E5 1 ?, 2 G5 1 ??, 2& A5 1 ??, 3 A6 .8 ?, 3& D6 .8 ??
1 D5 1 ?, 1& A5 1 ??, 2 D6 1 ?, 2& F6 1 ??, 3 A6 .8 ?, 3& D6 .8 ??
1 F#5 1 ?, 1& A5 1 ??, 2 C6 1 ?, 2& F#6 1 ??, 3 Bb5+G6 1 ?, 3& D6 .8 ??
1 A4 1 ?, 1& E5 1 ??, 2 G5 1 ?, 2& C#6 1 ??, 3 E6 1 ?, 3& G6 .8 ??
1 F6 1.5 ?, 2 D6 1 ??, 2& B5 1 ??, 3 E6 .8 ?, 3& A5 .8 ??
1 A4+C6 1.8 ?, 2& E5 1 ??, 3 E6 .8 ?, 3& A5 .8 ??
1 A4+C#6 1.8 ?, 2& G5 1 ??, 3 F5+D6 1 ?
1 G#4+B5 2 ?, 2& D5 1 ??, 3 E5 1 ??
2 B6 1.5 ??, 3 E6 .5 ??, 3& A5 .5 ??
"""
HARP = """
1 A2+E3 2.8 / | 1 G2+E3 1.9 /, 3 F2+A3 1 ? | 1 E2+B2 2.8 / | 3 E2 1 ?? | 1 C3+G3 2.8 / | 1 F#2+E3 1.9 /, 3 B2+F3 1 ? | 1 E2+B2 2.8 / | 1 G#2+E3 2.8 / ?
1 D2+A2+F3 2.8 / | 1 G2+F3 2.8 / | 1 C2+G2+E3 2.8 / | 1 F2+C3+A3 2.8 / | 1 B2+F3 2.8 / | 1 E2+D3+G#3 2.8 / | 1 A2+E3+G3 2.8 / | 1 C#3+G3 2.8 / ?
1 D2+A2+F3 2.8 / | 1 F#2+C3 1.9 /, 3 G2+D3 1 ? | 1 A2+E3+G3 2.8 / | 1 E2+D3+G#3 2.8 / | 1 E2+E3+A3 2.8 / ? | 1 E2+C#3 1.9 / ??, 3 E2+D3 1 ?? | 1 E2+G#2+D3 2.8 / ?? | .
"""
AIR = """
1 E4+A4 6 _ | . | 1 E4+G#4 6 _ | . | 1 E4+A4 3 _ | 1 E4+A4 2 _, 3 F4+B4 1 _ | 1 E4+A4 3 _ | 1 E4+G#4 3 _
1 A4+C5 3 _ | 1 F4+B4 3 _ | 1 E4+B4 3 _ | 1 E4+A4 3 _ | 1 F4+A4 3 _ | 1 G#4+D5 3 _ | 1 E4+G4 3 _ | 1 E4+G4 3 _
1 F4+A4 3 _ | 1 F#4+A4 2 _, 3 G4+Bb4 1 _ | 1 G4+A4 3 _ | 1 G#4+D5 3 _ | 1 E4+A4 6 _ | . | 1 E4+G#4 6 _ | .
"""
HUM = """
1 C4 1.95 !, 3 E4 .5, 3& A3 .5
1 C#4 1.95 !, 3 D4 .95
1 B3 2.6 end=lift
3 E4 .5, 3& A3 .5
1 C4 1.95, 3 E4 .5, 3& A3 .5
1 C#4 1.95, 3 D4 .95
1 B3 1.95, 3 A3 .95
1 G#3 1.6 br=1, 3 C4 .5, 3& D4 .5
1 F4 1.95 !, 3 E4 .5, 3& D4 .5
1 B3 1.95, 3 C4 .5, 3& D4 .5
1 E4 1.95 !, 3 D4 .5, 3& C4 .5
1 A3 2.4 br=1
1 D4 1.95, 3 C4 .5, 3& B3 .5
1 G#3 1.95, 3 B3 .95
1 C4 2.6 br=1
3 A4 .5 style=soft, 3& D4 .5
1 F4 1.95, 3 A4 .5, 3& D4 .5
1 F#4 1.95 !, 3 G4 .95
1 E4 2.6
3 E4 .5 style=dark, 3& A3 .5
1 C4 1.95, 3 E4 .5, 3& A3 .5
1 C#4 1.95, 3 D4 .95
1 B3 2.8 end=lift
3 E4 .5, 3& A3 .5
"""


def music():
    b = bars(G, BOX, vel=.66); q = feel(b, 'box', late=0, jitter=.004, vj=.05, seed=1)
    a = toys(q, n, 2, 'box', 5.0, scatter=3.0) + .30 * toys([x.copy(t=x.t + .013, m=x.m + .05, pan=-x.pan) for x in q], n, 3, 'box', 4.0, scatter=3.0) + .5 * fold(font('mus', 8).play([x.copy(d=max(.3, x.d), v=x.v * .8) for x in q], n, detune=-1.5, vlo=25, vhi=80, seed=4, drift=.5), n)
    a = space(space(around(a, lambda z: eq(hp(z, 240, 2), (480, -2, .8), ('hi', 8000, -2))), .25, 'bedroom', lo=400), .30, 'hall', lo=500)
    h = around(fold(s_harp().play(feel(bars(G, HARP, vel=.55), 'harp', late=.012, jitter=.008, roll=.045, seed=5), n, rel=.9, curve=1.2, bright=(900, 5000), seed=5, width=.8), n), lambda z: eq(hp(z, 60, 2), (240, -2, .8))); h = space(h, .25, 'bedroom', lo=200)
    g = strings(bars(G, AIR, vel=.5), n, 6, 'glass', attack=.9, rel=1.4, lo=260, hi=6000, wet=.8, bright=(1500, 6000), det=3, late=-.1); w = around(np.stack([noise(n, rng('air', c), [(20, -60), (200, -14), (500, -4), (1100, 0), (2400, -8), (6000, -26), (16000, -60)]) for c in range(2)], 1), lambda z: z); br = .5 + .5 * np.sin(np.arange(n) / n * 2 * np.pi * 8 - 1.3)
    turn = space(kit().play([Note(G.at(24, b), .3, 'q', v, .3) for b, v in ((2.05, .28), (2.42, .34), (2.8, .26))], n)[:n], .3, 'bedroom')
    return a * 1.0 + h * db(-19 - lufs(h)) * .30 + g * db(-19 - lufs(g)) * .085 + w * .0011 * br[:, None] + turn * .30 + dust(n, 7, .8, .6, 2)


def voice_(): return hum(bars(G, HUM, vel=.68, gate=.98), n, 'soft', seed=8, double=0, wet=.20, hall=.30)


T = Track('candle', G, {'music': (music, -20.5), 'hum': (voice_, -20.5)}, tape=(4.5, .8), chords=CHORDS, total=-18.5, info={'swing': .5})
if __name__ == '__main__': main(T)
