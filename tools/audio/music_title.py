#!/usr/bin/env python3
"""TITLE. One lamp, one voice, 3 AM. The hook at walking-home speed. A minor, 72 BPM, 16 bars.

She hums it (1-2), a celesta answers from the shelf (3-4), she hums it again over a bass that climbs (5-8),
a middle part that nearly forgets to be sad (9-12), and the hook once more over one held low E, very close (13-14).
The celesta gets the last word and leaves the door open.
"""
from music_kitchen import *
from music_band import *
from music_hum import hum

G = Grid(72, 16, 4, .64); n = G.n
CHORDS = """Am9 Am9 Am9 Am9|A7/G A7/G Dm6/F E7|Fmaj7 Fmaj7 Fmaj7 Fmaj7|Bm7b5/D Bm7b5/D E7sus E7|Am7/C Am7/C Am7/C Am7/C|F#m7 F#m7 Bm7b5 E7b9|Fmaj7 Fmaj7 Dm9 Dm9|E7sus E7sus E7b9 E7b9
Dm9 Dm9 Dm9 Dm9|G13 G13 G13 G13|Cmaj9 Cmaj9 Cmaj9 Cmaj9|B7b9 B7b9 B7b9/D# B7b9/D#|Am/E Am/E Am/E Am/E|A7/E A7/E Dm/E E7|Fmaj7 Fmaj7 Dm9 Dm9|E7sus E7sus E7b9 E7b9"""
BASS = """
1 A1 2.6 !, 4 E2 .9 ?
1 G2 1.9, 3 F2 .95, 4 E2 .95
1 F2 2.4, 3& C2 .4 ??, 4 F2 .9 ?
1 D2 1.9, 3 E2 .95, 4 G#1 .9
1 C2 2.6, 4 E2 .9 ?
1 F#2 1.9, 3 B1 .95, 4 E2 .95
1 F2 1.9, 3 D2 1.4, 4& F2 .4 ??
1 E2 1.9, 3 E1 1.4, 4& G#1 .4 ?
1 D2 2.4 !, 3& A2 .4 ??, 4 A2 .9 ?
1 G2 1.9, 3 F2 .95, 4 D2 .95
1 C2 2.4 !, 3& G2 .4 ??, 4 G2 .9 ?
1 B1 1.9, 3 D#2 1.4, 4& B1 .4 ??
1 E2 2.6 !, 4 E2 .9 ?
1 E2 1.9, 3 E2 .95 ?, 4 E2 .95 ?
1 F2 1.9, 3 D2 1.4, 4& F2 .4 ??
1 E2 1.9, 3 E1 1.4 , 4& G#1 .4 ?
"""
EP = """
1 G3+C4+E4 3.4 | 1 G3+C#4+E4 1.9, 3 F3+B3+D4 .95, 4 E3+G#3+D4 .95 | 1 E3+A3+E4 3.4 | 1 F3+A3+D4 1.9, 3 A3+D4+E4 .95, 4 G#3+D4+E4 .95
1 G3+C4+E4 3.4 | 1 A3+C#4+E4 1.9, 3 A3+D4+F4 .95, 4 G#3+D4+F4 .95 | 1 E3+A3+C4 1.9, 3 F3+A3+C4 1.9 | 1 A3+B3+D4 1.9, 3 G#3+D4+F4 1.7
1 F3+A3+C4 3.4 | 1 F3+B3+E4 3.4 | 1 E3+B3+D4 3.4 | 1 F#3+A3+D#4 1.9, 3 A3+D#4+F#4 1.7
1 A3+C4 3.4 | 1 G3+C#4 1.9, 3 F3+A3 .95, 4 G#3+D4 .95 | 1 E3+A3+E4 1.9, 3 F3+A3+C4 1.9 | 1 A3+B3+D4 1.9, 3 G#3+D4+F4 1.7
"""
STR = """
1 E3+C4 4 _ | 1 E3+C#4 2 _, 3 D3+D4 1 _, 4 D3+B3 1 _ | 1 C3+A3 4 _ | 1 F3+D4 2 _, 3 D3+B3 2 _ | 1 G3+E4 4 _ | 1 E3+C#4 2 _, 3 D3+D4 1 _, 4 D3+B3 1 _ | 1 C3+C4 2 _, 3 F3+A3 2 _ | 1 D3+B3 4 _
1 F3+C4 4 _ | 1 F3+B3 4 _ | 1 E3+B3 4 _ | 1 F#3+A3 4 _ | 1 C3+A3 4 _ | 1 C#3+A3 2 _, 3 D3+A3 1 _, 4 D3+G#3 1 _ | 1 C3+A3 2 _, 3 F3+A3 2 _ | 1 D3+B3 4 _
"""
HIGH = ".|.|1 E6 4 _|1 D6 2 _, 3 B5 2 _|.|.|1 C6 2 _, 3 A5 2 _|1 B5 4 _|1 A5 4 _|1 B5 4 _|1 G5 4 _|1 F#5 4 _|1 E5 4 _|1 E5 2 _, 3 F5 1 _, 4 E5 1 _|1 E6 2 _, 3 F6 2 _|1 E6 2 _, 3 D6 2 _"
CEL = """
.
1 C#6+E6 1.4 ??
2 C6 .5 ?, 2& A5 .5 ?, 3 E6 1.4, 4& D6 .5
1 B5 1.9, 3 A5 .95 ?, 4 G#5 .95 ?
.
.
2& C6 .5 ??, 3 F6 1.4 ?, 4& E6 .5 ??
1 E6 1.4 ?, 2& D6 .5 ??, 3 B5 1.4 ?, 4& G#5 .5 ??
3 A6 .5 ??, 3& E6 .5 ??, 4 C6 .5 ??
3 G6 .5 ??, 3& E6 .5 ??, 4 B5 .5 ??
3 G6 .5 ??, 3& D6 .5 ??, 4 B5 .5 ??
3 F#6 .5 ??, 3& C6 .5 ??, 4 A5 .5 ??
1 E6 .5 ??, 1& A5 .5 ??, 2 C6 1.4 ??
1 C#6+E6 1.4 ??
2 A5 .5 ?, 2& C6 .5 ?, 3 F6 1.4, 4& E6 .5
1 D6 1.4, 2& B5 .5 ?, 3 G#5 1.9
"""
HARP = """
1 A3+E4+C5 2 / ?, 3& E5 .4 ??
.
.
1 D4+F4+A4 1.6 / ??, 3 E4+A4+B4 .8 / ??, 4 E4+G#4+B4 .8 / ??
1 E4 .5 ?, 1& G4 .5 ??, 2 C5 .5 ??, 2& E5 .5 ?, 3 G5 .5 ?, 3& E5 .5 ??, 4 C5 .5 ??, 4& G4 .5 ??
1 E4 .5 ?, 1& A4 .5 ??, 2 C#5 .5 ??, 2& E5 .5 ?, 3 F5 .5 ?, 3& D5 .5 ??, 4 E5 .5 ??, 4& G#4 .5 ??
1 A4 .5 ?, 1& C5 .5 ??, 2 E5 .5 ??, 2& C5 .5 ??, 3 F5 .5 ?, 3& C5 .5 ??, 4 A4 .5 ??, 4& F4 .5 ??
1 E4 .5 ?, 1& A4 .5 ??, 2 B4 .5 ??, 2& D5 .5 ??, 3 F5 1.2 m ?, 4& D5 .4 ??
1 D4 .5 ?, 1& F4 .5 ??, 2 A4 .5 ??, 2& C5 .5 ??, 3 E5 .5 ?, 3& C5 .5 ??, 4 A4 .5 ??, 4& F4 .5 ??
1 D4 .5 ?, 1& F4 .5 ??, 2 G4 .5 ??, 2& B4 .5 ??, 3 E5 .5 ?, 3& B4 .5 ??, 4 G4 .5 ??, 4& F4 .5 ??
1 E4 .5 ?, 1& G4 .5 ??, 2 B4 .5 ??, 2& D5 .5 ??, 3 E5 .5 ?, 3& D5 .5 ??, 4 B4 .5 ??, 4& G4 .5 ??
1 D#4 .5 ?, 1& F#4 .5 ??, 2 A4 .5 ??, 2& C5 .5 ??, 3 D#5 1.2 m ?, 4& C5 .4 ??
.
3 D4+F4+A4 .8 / ??, 4 D4+G#4+B4 .8 / ??
.
1 A4 .5 ??, 1& B4 .5 ??, 2 D5 .5 ??, 2& E5 .5 ??, 3 F5 1.2 m ?, 4& D5 .4 ??
"""
PIZ = ".|.|2 E4+A4 .3 ?, 4 E4+A4 .3 ??|2 D4+F4 .3 ?|.|.|2 E4+A4 .3 ?, 4 F4+A4 .3 ??|2 D4+E4 .3 ??|.|.|.|.|.|.|2 E4+A4 .3 ?, 4 F4+A4 .3 ??|2 D4+E4 .3 ??, 4 D4+F4 .3 ??"
HUM = """
1 E4 .5, 1& A3 .5, 2 C4 1.92 !, 4 E4 .5, 4& A3 .5
1 C#4 1.92 !, 3 D4 .97, 4 B3 1.5 end=lift
.
.
1 E4 .5, 1& A3 .5, 2 C4 1.92, 4 E4 .5, 4& A3 .5
1 C#4 1.92, 3 D4 .97, 4 B3 .97 br=1
1 C4 1.45, 2& B3 .5 ?, 3 A3 1.7
1 B3 1.45 style=soft, 2& C4 .5, 3 D4 1.6 end=lift br=1
1 F4 2.92 !, 4 E4 .5, 4& D4 .5
1 B3 2.4 br=1, 3& C4 .5, 4 D4 .97
1 E4 1.92 !, 3 G4 .97, 4 E4 .97
1 D#4 1.92, 3 C4 .97, 4 B3 .8 br=1
1 E4 .5 style=dark, 1& A3 .5, 2 C4 1.92, 4 E4 .5, 4& A3 .5
1 C#4 1.92, 3 D4 .97, 4 B3 1.9 end=lift
.
.
"""
DR = ("|".join(["1 K 1 ??, 1 ~ 1, 2 s 1 ?, 3 ~ 1, 4 s 1 ?", "1 K 1 ??, 1 ~ 1, 2 s 1 ?, 2& t 1 ??, 3 ~ 1, 3 K 1 ??, 4 s 1 ?, 4& h 1 ??"] * 6) + "|1 u 1 ??|.|1 K 1 ??, 1 ~ 1, 2 s 1 ?, 3 ~ 1, 4 s 1 ?|1 K 1 ??, 1 ~ 1, 2 s 1 ?, 3 ~ 1, 4 s 1 ?, 4& t 1 ??")


def bed():
    lo = strings(bars(G, STR, vel=.5), n, 1, 'celli', attack=.5, rel=.7, lo=90, hi=2400, bright=(450, 2200), wet=.45); hi = strings(bars(G, HIGH, vel=.4), n, 2, 'violins', attack=.7, rel=.9, lo=600, hi=8000, bright=(1200, 5200), wet=.8)
    b = upright(bars(G, BASS, vel=.68), n, 3, late=.014, sus=1.7, slap=.25); d = drums(bars(G, DR, vel=.62), n, 4, dusty=1.6, wet=.25); bz = buzz([Note(0, G.len * .5 + .2, midi('A2'), .6, -.4), Note(G.len * .5, G.len * .5 + .2, midi('A2'), .6, -.4)], n, 5)
    ep = epiano(bars(G, EP, vel=.5), n, 6, wet=.2, trem=3.4); return b * 1.0 + d * .95 + lo * .17 + hi * .035 + bz * .55 + ep * .42


def keys():
    c = bells(bars(G, CEL, vel=.68), n, 7, late=.012, hall=.32, ring=4.0); h = harpsi(bars(G, HARP, vel=.6), n, 8, late=.006, pair=('ital', 'flemish'), wet=.3, bright=.6, hall=.10); l = lute(bars(G, HARP, vel=.6, start=1), n, 9); p = pizz(bars(G, PIZ, vel=.6), n, 10); return c * 1.0 + h * .34 + l * .16 + p * .5


def voice_(): return hum(bars(G, HUM, vel=.7, gate=.98), n, 'lead', seed=12, double=.18, wet=.18, hall=.32)


T = Track('title', G, {'bed': (bed, -22.0), 'keys': (keys, -26.0), 'hum': (voice_, -21.5)}, tape=(5.5, 1.1), chords=CHORDS, info={'swing': .64})
if __name__ == '__main__': main(T)
