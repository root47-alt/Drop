#!/usr/bin/env python3
"""DUEL. Nights 1 to 3, the loop players hear for an hour. A minor, 112 BPM, swung eighths, 32 bars.

A  (1-8)    the hook on harpsichord, bells answer, harpsichord answers back, then plucked strings steal the hook
A' (9-16)   the hook in a dream (F, F sharp minor), then a fourth higher in D minor
B  (17-24)  round the circle of fifths; the hook's rhythm turned round: long, short, short
Break       everybody plays the hook together, and stops one step before home. A whole bar of nothing where the ninth note should be
Out (29-32) the hook at half speed over a rising bass, back to the top

The wrong note always gets a tiny 'ting', like the sparkle on a false smile.
"""
from music_kitchen import *
from music_band import *
from music_hum import hum

G = Grid(112, 32, 4, .63); n = G.n
CHORDS = """Am Am Am Am|A7/G A7/G Dm/F E7|Am AmM7/G# Am/G D9/F#|Fmaj7 Fmaj7 E7 E7|Am Am Am Am|A7/G A7/G Dm/F E7|Dm7 Dm7 Bm7b5 Bm7b5|E7sus E7sus E7b9 E7b9
Fmaj7 Fmaj7 Fmaj7 Fmaj7|F#m7 F#m7 Bm7b5 E7|Am7 Am7 C/G C/G|D9/F# D9/F# Fmaj7 Fmaj7|Dm Dm Dm Dm|D7/C D7/C Gm6/Bb A7|Dm Dm D#dim7 D#dim7|E7sus E7sus E7 E7
Dm9 Dm9 Dm9 Dm9|G13 G13 G13 G13|Cmaj9 Cmaj9 Cmaj9 Cmaj9|Fmaj9 Fmaj9 Fmaj9 Fmaj9|Bbmaj7 Bbmaj7 Bbmaj7 Bbmaj7|E7b9 E7b9 E7b9 E7b9|Am9 Am9 Am9 Am9|D9/F# D9/F# Fmaj7 E7
Am Am Am Am|A7 A7 Dm E7|N N N N|E7b9 E7b9 E7b9 E7b9|Dm9 Dm9 Dm9 Dm9|Fmaj7 Fmaj7 Fmaj7 Fmaj7|F#m7 F#m7 F#m7 F#m7|Bm7b5 Bm7b5 E7 E7"""

BASS = """
1 A1 1 !, 2& E2 .5 ?, 3 A2 .5, 3& G2 .5, 4 E2 .8
1 G2 1.4, 2& E2 .3 ??, 3 F2 .9, 4 E2 .5, 4& G#1 .5
1 A2 .5, 2 G#2 .5, 3 G2 .5, 4 F#2 .5
1 F2 1.2, 2& C2 .4 ?, 3 E2 1, 4 B1 .5, 4& G#1 .5
1 A1 1 !, 2& C2 .5 ?, 3 E2 .5, 3& G2 .5, 4 A2 .8
1 G2 1.4, 2& A2 .3 ??, 3 F2 .9, 4 E2 .5, 4& D#2 .5
1 D2 1.3, 2& F2 .4 ?, 3 B1 .9, 4 D2 .5, 4& F2 .4 ?
1 E2 1.3, 2& E2 .3 ??, 3 E1 .9 !, 4 B1 .5, 4& E2 .5

1 F2 1.2, 2& C2 .5 ?, 3 F2 .5, 3& E2 .5, 4 C2 .8
1 F#2 1.4, 2& C#2 .4 ?, 3 B1 .9, 4 E2 .5, 4& G#1 .5
1 A1 1.2, 2& E2 .4 ?, 3 G2 .9, 4 C2 .5, 4& E2 .4 ?
1 F#2 1.4, 2& D2 .4 ?, 3 F2 .9, 4 C2 .5, 4& C#2 .5
1 D2 1 !, 2& A2 .5 ?, 3 D3 .5, 3& C3 .5, 4 A2 .8
1 C3 1.4, 2& A2 .3 ??, 3 Bb2 .9, 4 A2 .5, 4& C#2 .5
1 D2 1.4, 2& F2 .4 ?, 3 D#2 .9, 4 F#2 .5, 4& A2 .4 ?
1 E2 .9, 2 D2 .8, 3 B1 .9, 4 G#1 .5, 4& C#2 .5

1 D2 .95, 2 F2 .9, 3 A2 .95, 4 G#2 .9
1 G2 .95, 2 F2 .9, 3 B1 .95, 4 D2 .6, 4& B1 .3 ??
1 C2 .95, 2 E2 .9, 3 G2 .95, 4 F#2 .9
1 F2 .95, 2 G2 .9, 3 A2 .95, 4 C3 .6, 4& C3 .3 ??
1 Bb2 .95, 2 A2 .9, 3 F2 .95, 4 D2 .9
1 E2 .95, 2 G#2 .9, 3 B2 .95, 4 D3 .6, 4& B2 .3 ??
1 A2 .95, 2 C3 .9, 3 A2 .95, 4 G2 .9
1 F#2 1.4, 2& A2 .4 ?, 3 F2 .9, 4 E2 .5, 4& E1 .5 !

1 E3 .5 !, 1& A2 .5, 2 C3 1.6 ! s1, 4 E3 .5 !, 4& A2 .5
1 C#3 1.6 !! s1, 3 D3 .8 !, 4 B2 .7 !
.
1 E2 .4, 1& F2 .4, 2 F#2 .4, 2& G2 .4, 3 G#2 .9 !, 4& E1 .5 !
1 D2 1.4, 2& A2 .4 ?, 3 D3 .9, 4 C3 .5, 4& A2 .5 ?
1 F2 1.4, 2& C3 .4 ?, 3 F2 .9, 4 E2 .5, 4& F2 .5
1 F#2 1.4, 2& C#3 .4 ?, 3 F#2 .9, 4 E2 .5, 4& C#2 .5
1 B1 .9, 2 F2 .9, 3 E2 .5 !, 3& E2 .3 ??, 4 G#2 .5, 4& E1 .5 !
"""

PLUCK = """
2 C4+E4+A4 .3, 3& E4 .2 ??, 4 C4+E4+A4 .3 ?
2 C#4+G4+A4 .3, 3& D4+F4+A4 .25, 4& D4+E4+G#4 .25
1& C5+E5 .2, 2& C5+E5 .2 ?, 3& C5+E5 .2, 4& C5+E5 .2 ?
1& A4+E5 .2, 2& A4+C5 .2 ?, 3& G#4+D5 .2, 4& G#4+B4 .2 ?
1 E5 .5 !, 1& A4 .5, 2 C5 .6 !, 3 C5 .3 ?, 3& C5 .3 ??, 4 E5 .5, 4& A4 .5
1 C#5 .6 !!, 2 C#5 .3 ?, 2& C#5 .3 ??, 3 D5 .6 !, 4 B4 .6 !
1& B4 .3 ??, 2 A4+C5+F5 .3, 3& F4 .3 ?, 4 A4+B4+D5 .3
1& B4+E5 .2 ?, 2& A4+D5 .2, 3 F5 1/3 !, 3t2 D5 1/3, 3t3 B4 1/3, 4 G#4 .4, 4& F4 .4 ?

2 C5+E5 .3 ?, 4 A4+C5+E5 .3 ?
2 C#5+E5 .3 ?, 3& A4+D5 .25, 4& G#4+D5 .25
1& C5+E5 .2, 2& C5+E5 .2 ?, 3& C5+G5 .2, 4& C5+E5 .2 ?
1& C5+F#5 .2, 2& A4+E5 .2 ?, 3& C5+E5 .2, 4& A4+E5 .2 ?
2 F4+A4+D5 .3, 3& A4 .2 ??, 4 F4+A4+D5 .3 ?
2 F#4+A4+C5 .3, 3& D4+G4+Bb4 .25, 4& C#4+G4+A4 .25
1& F4+A4 .2, 2& F4+A4 .2 ?, 3& F#4+A4+C5 .2, 4& F#4+A4+C5 .2 ?
1& A4+B4 .2, 2& A4+B4 .2 ?, 3 E5 .5 !, 3& D5 .4, 4 B4 .4, 4& G#4 .4

2 F4+C5+E5 .4, 4 F4+C5+E5 .3 ?
2 F4+B4+E5 .4, 3& F4 .2 ??, 4 F4+B4+E5 .3 ?
2 E4+B4+D5 .4, 4 E4+B4+D5 .3 ?
2 A4+C5+E5 .4, 3& C5 .2 ??, 4 A4+C5+E5 .3 ?
2 D4+A4+C5 .4, 4 D4+A4+E5 .3 ?
2 D4+G#4+B4 .4, 3& F4 .2 ??, 4 D4+G#4+F5 .3 ?
2 C4+G4+B4 .4, 4 C4+G4+E5 .3 ?
1& C5+E5 .2, 2& C5+E5 .2 ?, 3 A4+C5 .3, 4 G#4+D5 .3 !

1 E5+E4 .5 !, 1& A4+A3 .4, 2 C5+C4 .7 !!, 4 E5+E4 .5 !, 4& A4+A3 .4
1 C#5+C#4 .7 !!, 3 D5+D4 .6 !!, 4 B4+B3 .6 !!
.
3& D5 .4 ?, 4 B4 .4, 4& G#4 .4 ?
1& A4+C5+F5 .2, 2& A4+C5+F5 .2 ?, 3& A4+C5+E5 .2, 4& A4+C5+E5 .2 ?
1& A4+C5+E5 .2, 2& A4+C5+E5 .2 ?, 3& A4+C5+F5 .2, 4 A4+C5+F5 .2, 4& A4+C5+F5 .2 ?
1& A4+C#5+E5 .2, 2& A4+C#5+E5 .2, 3& A4+C#5+F#5 .2, 4 A4+C#5+F#5 .2, 4& A4+C#5+F#5 .2
1 D5 .4, 1& A4 .3, 2 F5 .4, 2& D5 .3, 3 E5 .4 !, 3& G#4 .3, 4 B4 .4 !, 4& D5 .3
"""

KEYS = """
1 E5 .5, 1& A4 .5, 2 C5 1.9 m, 3 E4+A4 .4 ?, 4 E5 .5, 4& A4 .5
1 C#5 1.9 tr, 1 E4+G4 .5 ?, 3 D5 .9, 3 F4+A4 .4 ?, 4 B4 .9, 4 E4+G#4 .4 ?
.
3 B4 .25, 3e C5 .25, 3& D5 .25, 3a E5 .25, 4 F5 .25 !, 4e E5 .25, 4& D5 .25, 4a B4 .25
1& E4+A4+C5 .3 ?, 2& E4+A4+C5 .3, 3& E4+A4+C5 .3 ??
1& E4+G4+C#5 .3 ?, 2& E4+G4+C#5 .3, 3& F4+A4+D5 .3 ?, 4& E4+G#4+D5 .3 ?
1 F5 .5 !, 1& E5 .5, 2 D5 .5, 2& C5 .5, 3 B4 .95 m, 4 D5 .5, 4& F5 .5
1 E5 1.4 tr, 2& D5 .5, 3 B4 .8 m, 4 E4 .8 ?

1 F4+A4+C5+E5 2.6 / ?
1 F#4+A4+C#5+E5 1.8 / ?, 3 F4+A4+B4+D5 .9 / ?, 4 E4+G#4+B4+D5 .8 / ?
1 E5 .5, 1& A4 .5 ?, 2 C5 .5 ?, 2& E5 .5 ?, 3 G5 .5, 3& C5 .5 ?, 4 E5 .5 ?, 4& G4 .5 ?
1 F#5 .5, 1& A4 .5 ?, 2 D5 .5 ?, 2& F#5 .5 ?, 3 F5 .5 !, 3& A4 .5 ?, 4 C5 .5 ?, 4& E5 .5 ?
1 A5 .5, 1& D5 .5, 2 F5 1.9 m, 3 A4+D5 .4 ?, 4 A5 .5, 4& D5 .5
1 F#5 1.9 tr, 1 A4+C5 .5 ?, 3 G5 .9, 3 Bb4+D5 .4 ?, 4 E5 .9, 4 G4+C#5 .4 ?
1 F5 .5, 1& E5 .5, 2 D5 .5, 2& A4 .5, 3 C5 .5 !, 3& A4 .5, 4 F#4 .5, 4& D#4 .5
1 E4+A4+B4+E5 1.8 /, 3 D5 1/3, 3t2 E5 1/3, 3t3 F5 1/3, 4 E5 .5, 4& D5 .5

1 F5 .5, 1& C5 .5 ?, 2 A4 .5 ?, 2& C5 .5 ?, 3 F5 .5 ?, 3& C5 .5 ??, 4 A4 .5 ?, 4& C5 .5 ??
1 F5 .5, 1& B4 .5 ?, 2 G4 .5 ?, 2& B4 .5 ?, 3 F5 .5 ?, 3& B4 .5 ??, 4 G4 .5 ?, 4& B4 .5 ??
1 E5 .5, 1& B4 .5 ?, 2 G4 .5 ?, 2& B4 .5 ?, 3 E5 .5 ?, 3& B4 .5 ??, 4 G4 .5 ?, 4& B4 .5 ??
1 E5 .5, 1& A4 .5 ?, 2 F4 .5 ?, 2& A4 .5 ?, 3 E5 .5 ?, 3& A4 .5 ??, 4 F4 .5 ?, 4& A4 .5 ??
1 D5 .5, 1& A4 .5 ?, 2 F4 .5 ?, 2& A4 .5 ?, 3 D5 .5 ?, 3& A4 .5 ??, 4 F4 .5 ?, 4& A4 .5 ??
1 D5 .5, 1& G#4 .5 ?, 2 E4 .5 ?, 2& G#4 .5 ?, 3 F5 .5 !, 3& D5 .5 ?, 4 B4 .5 ?, 4& G#4 .5 ?
1 C5 .5, 1& G4 .5 ?, 2 E4 .5 ?, 2& G4 .5 ?, 3 C5 .5 ?, 3& G4 .5 ??, 4 E4 .5 ?, 4& G4 .5 ??
1 C5 .5, 1& F#4 .5 ?, 2 D4 .5 ?, 2& F#4 .5 ?, 3 C5 .5, 3& A4 .4 ?, 4 B4 .5 !, 4& G#4 .4

1 E5+E4 .5 !, 1& A4+A3 .5, 2 C5+C4 1.7 !! m, 4 E5+E4 .5 !, 4& A4+A3 .5
1 C#5+C#4 1.7 !!, 3 D5+D4 .8 !!, 4 B4+B3 .7 !!
.
3 E4+G#4+B4+D5+F5 .3 / ?
1 D4 .5 ?, 1& F4 .5 ?, 2 A4 .5 ?, 2& C5 .5, 3 E5 .5, 3& C5 .5 ?, 4 A4 .5 ?, 4& F4 .5 ?
1 F4 .5 ?, 1& A4 .5 ?, 2 C5 .5, 2& E5 .5, 3 A5 .5 !, 3& E5 .5, 4 C5 .5 ?, 4& A4 .5 ?
1 F#4 .5 ?, 1& A4 .5, 2 C#5 .5, 2& E5 .5, 3 A5 .5 !, 3& E5 .5, 4 C#5 .5, 4& A4 .5
1 B4 .5, 1& D5 .5, 2 F5 .5, 2& A5 .5 !, 3 G#5 .5 !, 3& F5 .5, 4 D5 .5, 4& B4 .5
"""

BELLS = """
.
1 C#6+E6 1.5 ?
1& C6 .5, 2 B5 .5, 2& C6 .5, 3 E6 .95 !, 4 D6 .95
1 C6 .95, 2 A5 1.4
2 C6 2 ??
1 C#6+E6 1.9, 3 D6 .9 ?, 4 B5 .9 ?
.
3& F6 .5 ?, 4 E6 .5, 4& D6 .5 ?

1 E6 .5 !, 1& A5 .5, 2 C6+A5 1.9 !, 4 E6 .5, 4& A5 .5
1 C#6+A5 1.9 !!, 3 D6+B5 .9, 4 B5+G#5 .9
.
3& E6 .5 ?, 4 C6 .5 ??, 4& A5 .5 ??
.
1 F#6+A6 1.5 ?
1& A5 .5 ?, 2 D6 .5, 2& F6 .5, 3 A6 .95 !, 4 F#6 .5 ?, 4& C6 .5 ?
1 B5 1.4, 3 E6 1.5 ??

1 F6 2.9 !, 4 E6 .5, 4& D6 .5
1 B5 2.9 !, 4 C6 .5, 4& D6 .5
1 E6 2.9 !, 4 D6 .5, 4& C6 .5
1 A5 2.9 !, 4 Bb5 .5, 4& C6 .5
1 D6 2.9 !, 4 C6 .5, 4& Bb5 .5
1 G#5 2.9 !, 4 B5 .5, 4& D6 .5
1 C6 1.9 !, 3 B5 .5, 3& C6 .5, 4 D6 .5, 4& E6 .5
1 F#6 1.9, 3 E6 .9, 4 D6 .5

1 E6 .5 !, 1& A5 .5, 2 C6 1.7 !!, 4 E6 .5 !, 4& A5 .5
1 C#6+E6 1.7 !!, 3 D6 .8 !, 4 B5 .8 !
3 B6 1 ??
2 F6 1/3 ?, 2t2 E6 1/3 ?, 2t3 D6 1/3 ?, 3 B5 1.4 ?
1 E6 1 !, 2 A5 1, 3 C6 1.9 !
1& A6 .5 ??, 2 C7 .5 ??, 3 E6 1 !, 4 A5 1
1 C#6+E6 2.5 !!, 2& A6 .5 ??, 3 C#7 .5 ??, 3& E7 .5 ??, 4 C#7 .5 ??
1 D6 1.9 !, 3 B5 1.9 !
"""
BELLS_ARP = """
.|.|.|.|.|.|.|.|.|.|.|.|.|.|.|.
2 A5 .5 ??, 2& C6 .5 ??, 3 E6 .5 ??, 3& C6 .5 ??
2 G5 .5 ??, 2& B5 .5 ??, 3 E6 .5 ??, 3& B5 .5 ??
2 G5 .5 ??, 2& B5 .5 ??, 3 D6 .5 ??, 3& B5 .5 ??
2 F5 .5 ??, 2& G5 .5 ??, 3 C6 .5 ??, 3& E6 .5 ??
2 F5 .5 ??, 2& A5 .5 ??, 3 E6 .5 ??, 3& A5 .5 ??
2 E5 .5 ??, 2& G#5 .5 ??, 3 F6 .5 ??, 3& D6 .5 ??
.
.
"""

HUM = """
1 E4 .5, 1& A3 .5, 2 C4 1.85 !, 4 E4 .5, 4& A3 .5
1 C#4 1.85 !, 3 D4 .95, 4 B3 1.3 end=lift
.
3& D4 .45 ?, 4 B3 1.1 ? end=lift
1 E4 .5, 1& A3 .5, 2 C4 1.85, 4 E4 .5, 4& A3 .5
1 C#4 1.85 !, 3 D4 .95, 4 B3 .95 br=1
1 D4 .95 ?, 2 C4 .5 ?, 2& A3 .5 ?, 3 B3 1.6
2 G#3 .5 style=soft, 2& B3 .5, 3 D4 1.6

1 E4 .5 style=soft, 1& A3 .5, 2 C4 1.85, 4 E4 .5, 4& A3 .5
1 C#4 1.85, 3 D4 .95, 4 B3 1.3
2 C4 .5, 2& D4 .5, 3 E4 1.95
1 D4 .95, 2 C4 .5, 2& A3 .5, 3 C4 1.5 end=fall br=1
1 A4 .5, 1& D4 .5, 2 F4 1.85 !, 4 A4 .5, 4& D4 .5
1 F#4 1.85 !, 3 G4 .95, 4 E4 1.4
2& F4 .5 ?, 3 C4 .95 ?, 4 A3 .95 ?
1 B3 1.5, 3 D4 .95, 4 E4 .95 br=1

1 F4 2.95 !, 4 E4 .5, 4& D4 .5
1 B3 2.8 br=1, 4 C4 .5 vib=0, 4& D4 .5
1 E4 2.95 !, 4 D4 .5, 4& C4 .5
1 A3 2.6 br=1, 4 Bb3 .5, 4& C4 .5
1 D4 2.95 !, 4 C4 .5, 4& Bb3 .5
1 G#3 2.6 br=1, 4 B3 .5, 4& D4 .5
1 C4 1.95 !, 3 B3 .5, 3& C4 .5, 4 D4 .5, 4& E4 .5
1 E4 1.9, 3 C4 .95, 4 B3 .6 br=1

1 E4 .5 ! style=sly, 1& A3 .5, 2 C4 1.75 !, 4 E4 .5 !, 4& A3 .5
1 C#4 1.75 !, 3 D4 .9 !, 4 B3 .85 ! end=keep
.
3 D4 1/3 ? end=fall, 3t2 C4 1/3 ?, 3t3 B3 1/3 ?, 4 G#3 .7 ? end=lift
1 E4 .98 style=open, 2 A3 .98, 3 C4 3.4 ! br=1
3 E4 .98, 4 A3 .98
1 C#4 3.8 !
1 D4 1.95, 3 B3 1.4 end=lift
"""

PAD_LOW = """
1 E3 4 _ | 1 E3 2 _, 3 D3 2 _ | 1 C3 4 _ | 1 C3 2 _, 3 B2 2 _ | 1 C3 4 _ | 1 C#3 2 _, 3 D3 2 _ | 1 F3 2 _, 3 D3 2 _ | 1 E3 2 _, 3 D3 2 _
1 C3 4 _ | 1 C#3 2 _, 3 D3 2 _ | 1 E3 4 _ | 1 D3 2 _, 3 C3 2 _ | 1 F3 4 _ | 1 F#3 2 _, 3 G3 1 _, 4 E3 1 _ | 1 F3 2 _, 3 F#3 2 _ | 1 E3 2 _, 3 D3 2 _
1 F3+C4 4 _ | 1 F3+B3 4 _ | 1 E3+B3 4 _ | 1 A3+C4 4 _ | 1 D3+F3 4 _ | 1 D3+G#3 4 _ | 1 E3+G3 4 _ | 1 C3+F#3 2 _, 3 C3+A3 1 _, 4 B2+G#3 .8
. | . | . | . | 1 F3+C4 4 _ | 1 E3+C4 4 _ | 1 E3+C#4 4 _ | 1 D3+A3 2 _, 3 D3+G#3 1.8 _
"""
PAD_HIGH = """
.|.|.|.|.|.|.|.
1 E5 4 _ | 1 E5 2 _, 3 D5 2 _ | 1 E5 4 _ | 1 F#5 2 _, 3 F5 2 _ | 1 A5 4 _ | 1 A5 2 _, 3 G5 2 _ | 1 F5 2 _, 3 F#5 2 _ | 1 E5 2 _, 3 D5 2 _
1 A4+D5 4 _ | 1 B4+D5 8 _ | . | 1 A4+C5 4 _ | 1 F4+D5 4 _ | 1 G#4+D5 4 _ | 1 G4+E5 4 _ | 1 A4+E5 3 _, 4 G#4+D5 .8
.|.|.|.| 1 E5 1 _, 2 A4 1 _, 3 C5 2 _ | 1 C5 2 _, 3 E5 1 _, 4 A4 1 _ | 1 C#5 4 _ | 1 D5 2 _, 3 B4 1.8 _
"""
PAD_BUZZ = """
1 A2 4 _ | 1 A2 3 _, 4 B2 1 _ | 1 A2 4 _ | 1 A2 2 _, 3 B2 2 _ | 1 A2 4 _ | 1 A2 3 _, 4 B2 1 _ | 1 A2 4 _ | 1 A2 2 _, 3 B2 2 _
1 A2 4 _ | 1 A2 3 _, 4 B2 1 _ | 1 A2 4 _ | 1 A2 4 _ | 1 A2 4 _ | 1 A2 2 _, 3 Bb2 1 _, 4 A2 1 _ | 1 A2 4 _ | 1 A2 2 _, 3 B2 2 _
1 A2 4 _ | 1 G2 4 _ | 1 G2 4 _ | 1 A2 4 _ | 1 A2 4 _ | 1 B2 4 _ | 1 A2 4 _ | 1 A2 3 _, 4 B2 .8
. | . | 1 A2 4 ?? _ | 1 B2 4 ?? _ | 1 A2 4 _ | 1 A2 4 _ | 1 A2 4 _ | 1 A2 2 _, 3 B2 2 _
"""

KS = """
1 K 1, 2& K 1 ?, 2 S 1, 4 S 1
1 K 1, 3 K 1 ?, 2 S 1, 3& s 1 ??, 4 S 1, 4a s 1 ??
1 K 1 ?, 3 K 1 ?, 1 w 1 ?, 2 W 1 ?, 3 w 1 ?, 4 W 1
1 K 1, 2& K 1 ??, 3 K 1 ?, 4 S 1, 4& s 1 ??
1 K 1, 2& K 1 ?, 2 S 1, 4 S 1, 3a s 1 ??
1 K 1, 3 K 1 ?, 2 S 1, 3& s 1 ??, 4 S 1
1 K 1, 2& K 1 ?, 3 K 1 ??, 2 S 1, 4 S 1
1 K 1, 2 S 1, 3 s 1 ?, 3t2 s 1 ?, 3t3 s 1, 4 S 1, 4& p 1 ?

1 K 1, 2& K 1 ?, 2 S 1, 4 S 1, 4& s 1 ??
1 K 1, 3 K 1 ?, 2 S 1, 3& s 1 ??, 4 S 1, 4a s 1 ??
1 K 1, 2& K 1 ?, 2 S 1, 3& K 1 ??, 4 S 1
1 K 1, 3 K 1 ?, 2 S 1, 4 S 1, 4& s 1 ?
1 K 1, 2& K 1 ?, 2 S 1, 4 S 1, 3a s 1 ??
1 K 1, 3 K 1 ?, 2 S 1, 3& s 1 ??, 4 S 1
1 K 1, 2& K 1 ?, 2 S 1, 3 K 1 ??, 4 S 1, 4a s 1 ??
1 K 1, 2 S 1, 2& L 1 ?, 3 L 1, 3& l 1, 4 S 1, 4& P 1

1 K 1, 3 K 1 ??, 2 x 1 ?, 4 x 1
1 K 1 ?, 2& K 1 ??, 3 K 1 ?, 2 x 1 ?, 4 x 1, 4& s 1 ??
1 K 1, 3 K 1 ??, 2 x 1 ?, 4 x 1
1 K 1 ?, 2& K 1 ??, 3 K 1 ?, 2 x 1 ?, 4 x 1, 3& s 1 ??
1 K 1, 3 K 1 ??, 2 x 1 ?, 4 x 1
1 K 1 ?, 2& K 1 ??, 3 K 1 ?, 2 x 1 ?, 4 x 1, 4a s 1 ??
1 K 1, 3 K 1 ?, 2 x 1 ?, 4 x 1
1 K 1, 2& K 1 ?, 2 S 1, 3 S 1, 4 S 1 !, 4 K 1

1 K 1 !, 1& d 1, 2 K 1 !, 2 d 1, 4 K 1, 4 d 1, 4& d 1
1 K 1 !, 1 d 1 !, 1 B 1 ?, 3 K 1 !, 3 S 1, 4 K 1, 4 S 1 !
1 w 1 ?, 2 W 1 ??, 3 w 1 ?, 4 W 1 ??
1 w 1 ?, 2 W 1 ??, 3 w 1 ?, 3 m 1, 4 p 1 ?, 4& P 1
1 K 1, 2& K 1 ??, 2 s 1, 3 K 1 ?, 4 s 1, 4& s 1 ??
1 K 1, 2& K 1 ??, 2 s 1, 3 K 1 ?, 4 S 1 ?, 4& s 1 ?
1 K 1, 2 S 1 ?, 2& K 1 ?, 3 K 1, 3& s 1 ?, 4 S 1, 4& s 1 ?
1 K 1, 2 S 1, 3 S 1 ?, 3& S 1 ?, 4 S 1, 4t2 S 1 ?, 4t3 S 1
"""
HATS_A = "1 h 1 ?, 1& h 1 ??, 2 h 1, 2& h 1 ??, 3 h 1 ?, 3& h 1 ??, 4 h 1, 4& h 1 ?"
HATS_B = "1 h 1 ?, 1& h 1 ??, 2 h 1, 2& t 1 ?, 3 h 1 ?, 3& h 1 ??, 4 h 1, 4& o 1 ?"
SHAKE = "1 c 1 ?, 1& c 1 ??, 2 c 1, 2& c 1 ??, 3 c 1 ?, 3& c 1 ??, 4 c 1, 4& c 1 ??"
RIDE = "1 y 1 ?, 2 y 1 ?, 2& t 1 ??, 3 y 1 ?, 4 y 1 ?, 4& t 1 ?, 1 ~ 1, 3 ~ 1"
H = [HATS_A, HATS_B, "1& t 1 ?, 2& t 1 ??, 3& t 1 ?, 4& t 1 ??", HATS_A] + [HATS_A, HATS_B] * 2
H += [HATS_A + ',' + SHAKE, HATS_B + ',' + SHAKE] * 4 + [RIDE] * 7 + ["1 y 1 ?, 2 h 1, 2& h 1 ?, 1 ~ 1"]
H += ['.', '.', '.', '1& t 1 ??, 3& t 1 ??', SHAKE, SHAKE + ', 2& t 1 ?', HATS_A + ',' + SHAKE, HATS_B + ',' + SHAKE + ', 1 ~ 1, 3 ~ 1']
SNAPS = '|'.join(['2 n 1 ?, 4 n 1 ?'] * 2 + ['.'] * 2 + ['2 n 1 ?, 4 n 1 ?'] * 4)

# ---- tension
T_PULSE = [('A1', 'A1'), ('A1', 'E1'), ('A1', 'A1'), ('F1', 'E1'), ('A1', 'A1'), ('A1', 'E1'), ('D2', 'B1'), ('E1', 'E1'), ('F1', 'F1'), ('F#1', 'E1'), ('A1', 'G1'), ('F#1', 'F1'), ('D2', 'D2'), ('C2', 'A1'), ('D2', 'D#2'), ('E1', 'E1'), ('D2', 'D2'), ('G1', 'G1'), ('C2', 'C2'), ('F1', 'F1'), ('Bb1', 'Bb1'), ('E1', 'E1'), ('A1', 'A1'), ('F#1', 'E1'), None, None, None, ('E1', 'E1'), ('D2', 'D2'), ('F1', 'F1'), ('F#1', 'F#1'), ('B1', 'E1')]
T_LINE = """
1 C4 3 _ | 1 C#4 2 _, 3 D4 1 _, 4 B3 1 _ | 1 C4 1 _, 2 B3 1 _, 3 Bb3 1 _, 4 A3 1 _ | 1 A3 2 _, 3 G#3 1.6 _ | 2 E3 3 _ | 1 G3 2 _, 3 F3 1 _, 4 E3 1 _ | 1 F3 1 _, 2 G3 1 _, 3 A3 1 _, 4 B3 1 _ | 1 D4 2 _, 3 C4 1 _, 4 B3 .8 _
1 C4 3 _ | 1 C#4 2 _, 3 D4 1 _, 4 B3 1 _ | 1 C4 2 _, 3 E4 2 _ | 1 D4 2 _, 3 C4 1.6 _ | 1 F4 3 _ | 1 F#4 2 _, 3 G4 1 _, 4 E4 1 _ | 1 F4 2 _, 3 D#4 2 _ | 1 E4 2 _, 3 D4 1.6 _
1 F4 3 _, 4 E4 1 _ | 1 F4 3 _ | 1 E4 3 _, 4 D#4 1 _ | 1 E4 3 _ | 1 D4 3 _, 4 C#4 1 _ | 1 D4 3 _ | 1 C4 3 _, 4 B3 1 _ | 1 C4 2 _, 3 C4 1 _, 4 B3 .7 _
1 E4 .5 !, 1& A3 .5, 2 C4 1.7 !, 4 E4 .5 !, 4& A3 .5 | 1 C#4 1.7 !, 3 D4 .9 !, 4 B3 .8 ! | . | 1 E3 .5, 1& F3 .5, 2 F#3 .5, 2& G3 .5, 3 G#3 1.6 _ | 1 A3 4 _ | 1 C4 4 _ | 1 C#4 4 _ | 1 D4 2 _, 3 B3 1.6 _
"""


def bass(): return upright(bars(G, BASS), n, seed=1)
def pluck(): return pizz(bars(G, PLUCK, vel=.68), n, seed=2)


def keys():
    x = harpsi(bars(G, KEYS, vel=.7), n, seed=3)
    # under the harpsichord, almost not there: a soft electric piano holding the two notes that matter in each chord
    shells = "1 G3+C4 3.2|1 G3+C#4 1.9, 3 F3+C4 .95, 4 G#3+D4 .9|1 G3+C4 3|1 A3+E4 1.9, 3 G#3+D4 1.9|1 G3+C4 3.2|1 G3+C#4 1.9, 3 F3+C4 .95, 4 G#3+D4 .9|1 F3+C4 1.9, 3 F3+A3 1.9|1 A3+D4 1.9, 3 G#3+D4 1.6" \
             "|1 A3+E4 3.4|1 A3+E4 1.9, 3 A3+D4 .95, 4 G#3+D4 .9|1 G3+C4 3.4|1 F#3+C4 1.9, 3 A3+E4 1.6|1 F3+A3 3.2|1 F#3+C4 1.9, 3 G3+E4 .95, 4 G3+C#4 .9|1 F3+A3 1.9, 3 F#3+C4 1.9|1 A3+D4 1.9, 3 G#3+D4 1.6" \
             "|1 F3+C4 3.6|1 F3+B3 3.6|1 E3+B3 3.6|1 E3+A3 3.6|1 D3+A3 3.6|1 D3+G#3 3.6|1 G3+C4 3.6|1 F#3+C4 1.9, 3 A3+C4 .95, 4 G#3+D4 .7|.|.|.|3 G#3+D4 .6|1 F3+C4 3.6|1 A3+E4 3.6|1 A3+E4 3.6|1 A3+D4 1.9, 3 G#3+D4 1.6"
    return x + .5 * epiano(bars(G, shells, vel=.52), n, seed=4)


def bells_(): return bells(bars(G, BELLS, vel=.66) + bars(G, BELLS_ARP, vel=.55), n, seed=5)


def hit_times(kinds=('K',)): return [q.t for q in bars(G, KS) if q.m in kinds and q.v > .45]


def pad():
    lo = strings(bars(G, PAD_LOW, vel=.6), n, 6, 'celli', attack=.35, rel=.5, lo=90, hi=2600, bright=(500, 2400), wet=.4); hi = strings(bars(G, PAD_HIGH, vel=.5), n, 7, 'violins', attack=.45, rel=.7, lo=420, hi=7000, bright=(1200, 5200), wet=.55)
    bz = buzz([q.copy(pan=(-.5, .5)[i % 2]) for i, q in enumerate(bars(G, PAD_BUZZ, vel=.6))], n, 8); y = lo * .8 + around(hi, lambda z: eq(z, (700, -4, .7))) * .5 + bz * 1.1; return y * pump(n, hit_times(), .22, .24, n_loop=n)[:, None] + dust(n, 9, 1.3, .7, 3)


def drums_():
    t = [q for i, l in enumerate(H) for q in bars(G, l, start=i + 1, vel=.62)]; return drums(bars(G, KS, vel=.7) + t + bars(G, SNAPS, vel=.6), n, seed=10)


def hum_(): return hum(bars(G, HUM, vel=.7, gate=.98), n, 'lead', seed=11)


def tension():
    p = []
    for i, r in enumerate(T_PULSE):
        if r: p += bars(G, f'1 {r[0]} .22, 1& {r[0]} .2 ??, 2& {r[0]} .2 ???'.replace(' ???', ' ??') + f', 3 {r[1]} .22, 3& {r[1]} .2 ??', start=i + 1, vel=.6)
    p += bars(G, "1 E3 .3 !, 1& A2 .3, 2 C3 .5 !, 4 E3 .3 !, 4& A2 .3|1 C#3 .5 !!, 3 D3 .5 !, 4 B2 .5 !", start=25)
    thump = [Note(G.at(i + 1, b), .3, 'u', v) for i, r in enumerate(T_PULSE) if r for b, v in ((1, .62), (1.5, .34), (3, .55), (3.5, .28))]
    tick = [Note(G.at(i + 1, b), .1, 'wW'[int(b) % 2], .34 if b in (1, 3) else .24, .3) for i in range(32) for b in (1, 2, 3, 4) if i not in (24, 25)]
    a = upright([q.copy(d=.13) for q in p], n, seed=12, slap=.2, late=0, sus=.35, growl=.7) + drums(thump + tick, n, seed=13, dusty=.8, wet=.3)
    s = strings(bars(G, '|'.join(['1 E5 4.3 _'] * 24 + ['.', '.', '1 E5 4.3 ?? _'] + ['1 E5 4.3 _'] * 5), vel=.5), n, 14, 'solotrem', attack=.5, rel=.6, lo=400, hi=6500, bright=(1500, 4500), wet=.6, width_=.8)
    f = strings(bars(G, '|'.join(['.'] * 7 + ['3 F5 2 _'] + ['.'] * 7 + ['3 F5 2 _'] + ['.'] * 5 + ['1 F5 4 _'] + ['.'] * 5 + ['1 F5 4 _'] + ['.'] * 3 + ['3 F5 2 _']), vel=.42), n, 15, 'solotrem', attack=.7, rel=.6, lo=400, hi=6500, bright=(1500, 4500), wet=.6, width_=.8)
    sw = .72 + .28 * np.sin(np.arange(n) / n * 2 * np.pi * 4 - 1.2); c = reed(bars(G, T_LINE, vel=.55), n, 16, 'clarinet', attack=.09, rel=.16, wet=.35, vib=.10)
    return a * 1.0 + (s * .30 + f * .26) * sw[:, None] + c * .50


T = Track('duel', G, {'bass': (bass, -23.0), 'drums': (drums_, -24.5), 'keys': (keys, -25.0), 'pluck': (pluck, -27.0), 'bells': (bells_, -28.5), 'pad': (pad, -31.0), 'hum': (hum_, -25.0), 'tension': (tension, -24.5)}, chords=CHORDS, mono=('bass',), info={'swing': .63})
if __name__ == '__main__': main(T)
