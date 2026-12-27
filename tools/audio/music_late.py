#!/usr/bin/env python3
"""LATE. The table, first nights: three in the morning in the kitchen. D dorian, 98 BPM, a swung limp of 3+3+2, 40 bars.

The grid counts eighth notes, so a bar has eight positions and `&` is a sixteenth that lies back.
A    (1-8)    the tune: long, short, middle, always one step lower, like somebody going down stairs in the dark. The tap answers with two drips
A'   (9-16)   the tune in sixths, then it climbs
B    (17-24)  the light in the fridge: F major, a long line on the electric piano
A''  (25-32)  the tune again, the whole kitchen joins in with spoons and fingers
C    (33-40)  only the fridge is left. She hums what she always hums (E A C, E A C#, D B) and does not finish it
One A sounds through everything. That is the fridge: every chord was chosen so that it may stay.
"""
from music_hum import hum
from music_table import *

G = Grid(196, 40, meter=8, swing=.58)
n = G.n
CHORDS = harmony("""
Dm9 | G13 | Bbmaj9 | A7b9 | Dm9 | G13 | Em7b5 A7b9 | Dm9
Dm9 | G13 | Bbmaj9 | A7b9 | Dm9 | G13 | Bbmaj9 A7b9 | Dm9 C13
Fmaj9 | Am7 | Bbmaj9 | C13 | Am7 | D9 | Gm9 | A7sus A7b9
Dm9 | G13 | Bbmaj9 | A7b9 | Dm9 | G13 | Em7b5 A7b9 | Dm9
Am9 | A7 A7 Dm9 G13 | Cmaj9 | Em7b5 A7 | Am9 | A7 A7 Dm9 G13 | Bbmaj9 | A7sus A7b9
""", 8)

BASS = """
1 D2 2.5 !, 4 A2 1.4, 5& D2 .4 ??, 7 C3 .9, 8 A2 .8 ?
1 G1 2.5 !, 4 D2 1.4, 5& G1 .4 ??, 7 B1 .9, 8 A1 .8 ?
1 Bb1 2.5 !, 4 F2 1.4, 5& Bb1 .4 ??, 7 D2 .9, 8 Bb1 .8 ?
1 A1 2.5 !, 4 E2 1.4, 5& A1 .4 ??, 7 G2 .9, 8 C#2 .8
1 D2 2.5 !, 4 A2 1.4, 5& D2 .4 ??, 7 F2 .9, 8 D2 .8 ?
1 G1 2.5 !, 4 D2 1.4, 5& G1 .4 ??, 7 F2 .9, 8 D2 .8 ?
1 E2 1.4 !, 2& Bb1 .4 ?, 4 D2 .9 ?, 5 A1 1.4 !, 6& E2 .4 ?, 7 G2 .9, 8 C#2 .8
1 D2 2.5 !, 4 A1 1.4, 5& D2 .4 ??, 7 C2 .9, 8 C#2 .8

1 D2 1.4 !, 2& D2 .4 ?, 4 A2 1.4, 5& C3 .5 ?, 6 A2 .9 ?, 7 F2 .9, 8 A1 .8 ?
1 G1 1.4 !, 2& G1 .4 ?, 4 D2 1.4, 5& F2 .5 ?, 6 D2 .9 ?, 7 B1 .9, 8 A1 .8 ?
1 Bb1 1.4 !, 2& Bb1 .4 ?, 4 F2 1.4, 5& A2 .5 ?, 6 F2 .9 ?, 7 D2 .9, 8 Bb1 .8 ?
1 A1 1.4 !, 2& A1 .4 ?, 4 E2 1.4, 5& G2 .5 ?, 6 E2 .9 ?, 7 C#2 .9, 8 E2 .8 ?
1 D2 1.4 !, 2& D2 .4 ?, 4 F2 1.4, 5& A2 .5 ?, 6 F2 .9 ?, 7 A2 .9, 8 D2 .8 ?
1 G2 1.4 !, 2& G1 .4 ?, 4 B1 1.4, 5& D2 .5 ?, 6 F2 .9 ?, 7 G2 .9, 8 B1 .8 ?
1 Bb1 2.4 !, 4 F2 .9 ?, 5 A1 1.4 !, 6& E2 .4 ?, 7 G2 .9, 8 C#2 .8
1 D2 2.4 !, 4 A2 .9 ?, 5 C2 1.4 !, 6& G2 .4 ?, 7 Bb2 .9, 8 E2 .8

1 F2 2.5 !, 4 C2 1.9, 6 F2 .9 ?, 7 A2 .9, 8 G2 .8 ?
1 A2 2.5 !, 4 E2 1.9, 6 A1 .9 ?, 7 C2 .9, 8 A1 .8 ?
1 Bb1 2.5 !, 4 F2 1.9, 6 Bb1 .9 ?, 7 D2 .9, 8 Bb1 .8 ?
1 C2 2.5 !, 4 G2 1.9, 6 Bb2 .9 ?, 7 G2 .9, 8 E2 .8 ?
1 A1 2.5 !, 4 E2 1.9, 6 G2 .9 ?, 7 E2 .9, 8 C2 .8 ?
1 D2 2.5 !, 4 F#2 1.9, 6 A2 .9 ?, 7 C3 .9, 8 F#2 .8 ?
1 G2 2.5 !, 4 D2 1.9, 6 Bb1 .9 ?, 7 G1 .9, 8 Bb1 .8 ?
1 A1 2.5 !, 4 E2 .9 ?, 5 A1 1.4, 6& A1 .4 ?, 7 C#2 .9 !, 8 E2 .8 !

1 D2 .9 !, 2& D3 .4 ?, 4 A2 1.4, 5& D2 .4 ?, 7 C3 .9, 8 A2 .8 ?
1 G1 .9 !, 2& G2 .4 ?, 4 D2 1.4, 5& G1 .4 ?, 7 F2 .9, 8 B1 .8 ?
1 Bb1 .9 !, 2& Bb2 .4 ?, 4 F2 1.4, 5& Bb1 .4 ?, 7 A2 .9, 8 D2 .8 ?
1 A1 .9 !, 2& A2 .4 ?, 4 E2 1.4, 5& A1 .4 ?, 7 G2 .9, 8 C#2 .8
1 D2 .9 !, 2& D3 .4 ?, 4 A2 1.4, 5& C3 .4 ?, 7 A2 .9, 8 F2 .8 ?
1 G2 .9 !, 2& G1 .4 ?, 4 D2 1.4, 5& B1 .4 ?, 7 G1 .9, 8 B1 .8 ?
1 E2 1.4 !, 2& Bb1 .4 ?, 4 D2 .9 ?, 5 A1 1.4 !, 6& E2 .4 ?, 7 G2 .9, 8 C#2 .8
1 D2 2.5 !, 4 A1 .9 ?, 5 D2 3.2

1 A1 5.8 !, 7 E2 .9 ?, 8 G2 .8 ?
1 A1 3.8, 5 D2 1.9, 7 G1 1.9
1 C2 5.8, 7 G2 .9 ?, 8 E2 .8 ?
1 E2 3.8, 5 A1 3.6
1 A1 5.8 !, 7 E2 .9 ?, 8 C3 .8 ?
1 A1 3.8, 5 D2 1.9, 7 G1 1.9
1 Bb1 3.8, 5 F2 1.9 ?, 7 D2 1.8 ?
1 A1 1.9 !, 3 A1 .9 ?, 4 E2 .9 ?, 5 A1 .9, 6 C#2 .9, 7 E2 .9 !, 8 C#2 .8 !
"""

TUNE = """
1 D5 1.4 !, 2& C5 .5 ?, 3 A4 .95, 4 C5 1.4, 5& A4 .5 ?, 6 G4 .95, 7 F4 1.6
1 G4 1.4, 2& A4 .5 ?, 3 B4 .95, 4 D5 2.2 !
1 D5 1.4 !, 2& C5 .5 ?, 3 A4 .95, 4 C5 1.4, 5& A4 .5 ?, 6 F4 .95, 7 D4 1.6
1 C#5 1.4 !, 2& Bb4 .5 ?, 3 G4 .95, 4 E4 1.4, 5& G4 .5 ?, 6 Bb4 .95, 7 C#5 1.6
1 D5 1.4 !, 2& C5 .5 ?, 3 A4 .95, 4 C5 1.4, 5& A4 .5 ?, 6 G4 .95, 7 F4 1.6
1 G4 1.4, 2& A4 .5 ?, 3 B4 .95, 4 D5 1.4, 5& E5 .5 ?, 6 F5 2.4 !
1 E5 1.4 !, 2& D5 .5 ?, 3 Bb4 .95, 4 D5 .95 ?, 5 C#5 1.4, 6& Bb4 .5 ?, 7 G4 .95, 8 E4 .9
1 A4 3.4 !, 6 A4 .8 ?, 7 C5 .9 ?, 8 C#5 .8
"""
IN_SIXTHS = """
1 F4+D5 1.4 !, 2& E4+C5 .5 ?, 3 C4+A4 .95, 4 E4+C5 1.4, 5& C4+A4 .5 ?, 6 C4+G4 .95, 7 A3+F4 1.6
1 B3+G4 1.4, 2& C4+A4 .5 ?, 3 D4+B4 .95, 4 F4+D5 2.2 !
1 F4+D5 1.4 !, 2& E4+C5 .5 ?, 3 C4+A4 .95, 4 E4+C5 1.4, 5& C4+A4 .5 ?, 6 A3+F4 .95, 7 F3+D4 1.6
1 E4+C#5 1.4 !, 2& C#4+Bb4 .5 ?, 3 Bb3+G4 .95, 4 G3+E4 1.4, 5& Bb3+G4 .5 ?, 6 C#4+Bb4 .95, 7 E4+C#5 1.6
"""
CLIMB = """
1 F5 1.4 !, 2& E5 .5 ?, 3 D5 .95, 4 E5 1.4, 5& D5 .5 ?, 6 C5 .95, 7 A4 1.6
1 B4 1.4, 2& C5 .5 ?, 3 D5 .95, 4 F5 1.4 !, 5& G5 .5 ?, 6 A5 2.4 !
1 A5 1.4 !, 2& F5 .5 ?, 3 D5 .95, 4 C5 .95 ?, 5 G5 1.4 !, 6& E5 .5 ?, 7 C#5 .95, 8 Bb4 .9
1 A4 3.4 !, 6 G4 .8 ?, 7 A4 .8 ?, 8 Bb4 .8 ?
"""
OFFBEATS = """
2 G4+C5 .4 ?, 4 G4+C5 .4 ??, 6 A4+E5 .4 ?, 8 G4+C5 .4 ??
2 G4+C5 .4 ?, 4 G4+C5 .4 ??, 6 E4+A4 .4 ?, 8 G4+C5 .4 ??
2 F4+A4 .4 ?, 4 F4+A4 .4 ??, 6 F4+C5 .4 ?, 8 F4+A4 .4 ??
2 G4+Bb4 .4 ?, 4 G4+Bb4 .4 ??, 6 A4+D5 .4 ?, 8 G4+Bb4 .4 ??
2 G4+C5 .4 ?, 4 E4+A4 .4 ??, 6 G4+C5 .4 ?, 8 E4+A4 .4 ??
2 F#4+A4 .4 ?, 4 F#4+C5 .4 ??, 6 F#4+A4 .4 ?, 8 E4+A4 .4 ??
2 F4+Bb4 .4 ?, 4 D4+G4 .4 ??, 6 F4+Bb4 .4 ?, 8 D4+G4 .4 ??
2 G4+D5 .4 ?, 4 E4+A4 .4 ??, 5& G4+C#5 .4 ?, 6& G4+C#5 .4, 7& G4+C#5 .4, 8& A4 .4
"""
DRIPS = """
.
.
4 E5 .5 ?, 5& D5 .4 ??, 7 E5 .5 ??
2 D5 .5 ?, 4 Bb4 .5 ??, 6 C#5 .5 ?, 8 E5 .5 ??
.
.
2 D5 .5 ?, 4 F5 .5 ?, 6 A5 .5, 8 F5 .5 ?
1 G4 .9 ?, 2 A4 .9 ?, 3 D5 .9, 4 E5 .9, 5 C#5 .9, 6 E5 .9, 7 G5 .9 !, 8 C#5 .8 !
"""

COMPING = """
1 F3+A3+C4+E4 3.6 ??, 5 F3+A3+C4 2.2 ?, 8 F3+A3+C4 .5 ??
1 F3+A3+B3+E4 3.6 ??, 5 F3+A3+B3+E4 2.2 ?, 8 F3+B3+E4 .5 ??
1 D3+F3+A3+C4 3.6 ??, 5 D3+F3+A3+C4 2.2 ?, 8 D3+A3+C4 .5 ??
1 E3+G3+Bb3+C#4 3.6 ??, 5 E3+G3+Bb3+C#4 2.2 ?, 7& E4 .5 ??, 8 G3+C#4 .5 ??
1 F3+A3+C4+E4 3.6 ??, 5 F3+A3+C4 2.2 ?, 8 F3+A3+C4 .5 ??
1 F3+A3+B3+E4 3.6 ??, 5 F3+A3+B3 2.2 ?, 8 F3+B3 .5 ??
1 G3+Bb3+D4 3.4 ??, 5 G3+Bb3+C#4+E4 3.4 ?
1 F3+A3+C4+E4 4.4 ?, 6 A3 .5 ??, 6& C4 .5 ??, 7 E4 .5 ?, 7& A4 .5 ??

1 F3+A3+C4 1.9 ?, 3& C4 .5 ??, 5 F3+A3+C4 2.2 ?, 7& A3+C4 .5 ??, 8 D4 .5 ??
1 F3+A3+B3+E4 2.6 ?, 5 F3+A3+B3 1.4 ?, 7 G5 .5 ??, 7& E5 .5 ?, 8 D5 .5 ??
1 D3+F3+A3+C4 2.6 ?, 3& C4 .5 ??, 5 D3+F3+A3+C4 2.2 ?, 7& A3+C4 .5 ??, 8 D4 .5 ??
1 E3+G3+Bb3+C#4 2.6 ?, 5 E3+G3+Bb3+C#4 1.4 ?, 7 E5 .5 ??, 7& G5 .5 ?, 8 E5 .5 ??
1 F3+A3+C4 2.6 ?, 3& C4 .5 ??, 5 F3+A3+C4 2.2 ?, 7& A3+C4 .5 ??, 8 D4 .5 ??
1 F3+A3+B3+E4 2.6 ?, 5 F3+A3+B3 1.4 ?, 7& B3 .5 ??
1 D3+F3+A3+C4 3.4 ?, 5 G3+Bb3+C#4+E4 3.4 ?
1 F3+A3+C4+E4 3.4 ?, 5 Bb3+D4+E4+A4 3.2 ?

.|.|.|.|.|.|.|.
1 F3+A3+C4+E4 3.6 ?, 5 F3+A3+C4 2.2 ?, 7& A3+C4 .5 ??, 8 D4 .5 ??
1 F3+A3+B3+E4 3.6 ?, 5 F3+A3+B3 1.4 ?, 6& B4 .5 ?, 7 D5 .5 ?, 7& E5 .5 ?, 8 G5 .8 ?
1 D3+F3+A3+C4 3.6 ?, 5 D3+F3+A3+C4 2.2 ?, 7& A3+C4 .5 ??, 8 D4 .5 ??
1 E3+G3+Bb3+C#4 3.6 ?, 5 E3+G3+Bb3+C#4 1.4 ?, 6& E5 .5 ?, 7 G5 .5 ?, 7& Bb5 .5 ?, 8 G5 .8 ?
1 F3+A3+C4+E4 3.6 ?, 5 F3+A3+C4 2.2 ?, 7& A3+C4 .5 ??, 8 D4 .5 ??
1 F3+A3+B3+E4 3.6 ?, 5 F3+A3+B3 2.2 ?, 8 F3+B3 .5 ??
1 G3+Bb3+D4 3.4 ?, 5 G3+Bb3+C#4+E4 3.4 ?
1 F3+A3+C4+E4 7 ?

1 G3+C4+E4 7.4 ??, 5 B4 .9 ??, 6 C5 .9 ??, 7 E5 1.6 ??
1 G3+C#4+E4 3.8 ??, 5 F3+C4+E4 1.8 ??, 7 F3+B3+E4 1.8 ??
1 G3+B3+E4 5.4 ?, 5 G5 .5 ??, 5& E5 .5 ??, 6 D5 .9 ??, 7 B4 1.6 ??
1 G3+Bb3+D4 3.6 ??, 5 G3+C#4+E4 3.4 ??
1 G3+C4+E4 7.4 ??, 5 B4 .9 ??, 6 C5 .9 ??, 7 G5 1.6 ??
1 G3+C#4+E4 3.8 ??, 5 F3+C4+E4 1.8 ??, 7 F3+B3+E4 1.8 ??
1 F3+A3+C4+D4 7.4 ?
1 G3+A3+D4 3.6 ?, 5 G3+Bb3+C#4+E4 1.4 ?, 6& G3+Bb3+C#4 .5 ?, 7 G3+Bb3+C#4+E4 .9, 8 G3+Bb3+C#4+E4 .7
"""
FRIDGE_LIGHT = """
1 C5 2.9 !, 4 A4 .95, 5 C5 1.9, 7 D5 1.9
1 E5 4.8 !, 6 D5 .95 ?, 7 C5 1.4, 8& A4 .5 ?
1 D5 2.9 !, 4 C5 .95, 5 D5 1.9, 7 F5 1.9
1 E5 4.8 !, 6 D5 .95 ?, 7 C5 .95, 8 D5 .9
1 E5 1.4 !, 2& D5 .5 ?, 3 C5 .95, 4 E5 1.4, 5& D5 .5 ?, 6 C5 .95, 7 G5 1.9
1 F#5 4.8 !, 6 E5 .95 ?, 7 D5 .95, 8 C5 .9
1 Bb4 1.4 !, 2& A4 .5 ?, 3 G4 .95, 4 Bb4 1.4, 5& C5 .5 ?, 6 D5 .95, 7 F5 1.9
1 E5 3.4 !, 5 C#5 .95, 6 E5 .95, 7 G5 1.8 !
"""
UNDER_THE_LIGHT = """
1 A3+C4+E4 3.8 ??, 5 G3+C4+E4 3.6 ??
1 G3+C4+E4 3.8 ??, 5 G3+C4+E4 3.6 ??
1 F3+A3+C4 3.8 ??, 5 F3+Bb3+D4 3.6 ??
1 G3+Bb3+E4 3.8 ??, 5 G3+Bb3+D4 3.6 ??
1 G3+C4+E4 3.8 ??, 5 G3+A3+C4 3.6 ??
1 F#3+A3+E4 3.8 ??, 5 F#3+A3+C4 3.6 ??
1 F3+Bb3+D4 3.8 ??, 5 F3+Bb3+D4 3.6 ??
1 G3+A3+D4 3.6 ??, 5 G3+Bb3+C#4 3.4 ??
"""

ANSWERS = """
.
7 A5 .5 ?, 7& B5 .5 ?, 8 D6 2.4
.
2& C#6 .9 ?, 4 Bb5 .9 ??, 5& G5 .9 ?, 7 E5 .9 ??
.
2 D6 .9 ??, 3 B5 .9 ??
1 Bb5 1.9 ??, 3 D6 1.9 ??, 5 C#6 1.9 ?, 7 E6 1.9 ?
1 D6 1.4 ?, 2& A5 .5 ??, 3 E5 .95 ??, 4 A5 3.4 ??

1 A6 .9 ??, 4 E6 .9 ??, 7 A6 .9 ??
1 A6 .9 ??, 4 E6 .9 ??, 7 A5 .5 ?, 7& B5 .5 ?, 8 D6 2.4
1 A6 .9 ??, 4 D6 .9 ??, 7 A6 .9 ??
1 A6 .9 ??, 4 E6 .9 ??, 7 C#6 .9 ?, 8 E6 .9 ??
1 A6 .9 ??, 4 E6 .9 ??, 7 A6 .9 ??
1 A6 .9 ??, 4 E6 .9 ??, 7 D6 1.9 ?
1 D6 3.4 ??, 5 C#6 1.9 ?, 7 E6 1.8 ?
1 E6 1.4 ?, 2& D6 .5 ??, 3 A5 1.4 ??, 5 E5 .9 ??, 6 G5 .9 ??, 7 C6 .9 ?, 8 D6 .9 ?

1 E5+A5 3.8 ??, 5 G5 3.6 ??
1 C5+G5 3.4 ??, 3 C6 .5 ?, 3& E6 .5 ?, 4 G6 2.9 ?
1 F5+A5 3.8 ??, 5 F5 3.6 ??
1 Bb4+G5 3.4 ??, 3 Bb5 .5 ?, 3& D6 .5 ?, 4 E6 2.9 ?
1 C6 3.8 ??, 5 A5 3.6 ??
1 A5 3.4 ??, 3 A5 .5 ?, 3& C6 .5 ?, 4 E6 2.9 ?
1 D6 3.8 ??, 5 Bb5 3.6 ??
1 A5 1.9 ??, 3 D6 1.9 ??, 5 C#6 .9 ?, 6 E6 .9 ?, 7 G6 1.8

1 E6 .5 ??, 1& D6 .5 ??, 2 A5 1.4 ??, 7 D6 .5 ??, 7& E6 .5 ??
7 A5 .5 ?, 7& B5 .5 ?, 8 D6 2.4
.
2& C#6 .9 ?, 4 Bb5 .9 ??, 5& G5 .9 ?, 7 E5 .9 ??, 8 G6 .9 ??
1 E6 .5 ??, 1& D6 .5 ??, 2 A5 1.4 ??, 7 D6 .5 ??, 7& E6 .5 ??
2 D6 .9 ??, 3 B5 .9 ??, 6 A6 2.4 ??
1 Bb5 1.9 ??, 3 D6 1.9 ??, 5 C#6 1.9 ?, 7 E6 1.9 ?
1 D6 1.4 ?, 2& A5 .5 ??, 3 E5 .95 ??, 4 A5 3.8 ??

.
.
1 E6 1.9 ??, 3 D6 1.9 ??, 5 B5 3.4 ??
1 Bb5 1.9 ??, 3 G5 1.9 ??, 5 E5 3.4 ??
.
.
1 F6 1.9 ??, 3 D6 1.9 ??, 5 C6 1.9 ??, 7 A5 1.9 ??
1 D6 3.4 ??, 5 C#6 .9 ??, 6 E6 .9 ??, 7 G6 .9 ?, 8 E6 .9 ?
"""

HUM = """
1 D4 2.9, 4 C4 2.9, 7 A3 1.9
1 B3 2.9, 4 D4 4.2 br=1
1 D4 2.9, 4 C4 2.9, 7 A3 1.9
1 C#4 2.9, 4 Bb3 2.9, 7 C#4 1.7 br=1
1 D4 2.9, 4 C4 2.9, 7 A3 1.9
1 B3 2.9, 4 D4 1.4, 5& E4 .5, 6 F4 2.2 br=1
1 E4 3.8 !, 5 C#4 3.6
1 D4 4.8 br=1

.
4 D4 .9 style=soft, 5 F4 .9, 6 D4 2.6 br=1
.
4 E4 .9 style=soft, 5 G4 .9, 6 E4 2.6 br=1
1 F4 2.9, 4 E4 2.9, 7 C4 1.9
1 B3 2.9, 4 D4 4.2 br=1
1 D4 3.8, 5 C#4 3.6
1 D4 4.4 br=1

1 C4 2.9 ! style=open, 4 A3 .95, 5 C4 1.9, 7 D4 1.9
1 E4 4.8 !, 6 D4 .95, 7 C4 1.5 br=1
1 D4 2.9 !, 4 C4 .95, 5 D4 1.9, 7 F4 1.9
1 E4 5.6 ! br=1
1 E4 2.9, 4 C4 2.9, 7 G4 1.9 !
1 F#4 4.8 !, 6 E4 .95, 7 D4 1.5 br=1
1 Bb3 2.9, 4 D4 2.9, 7 F4 1.9
1 E4 3.6 !, 5 C#4 2.6 br=1

.
4 D4 .9 style=soft, 5 F4 .9, 6 D4 2.6 br=1
.
4 E4 .9 style=soft, 5 G4 .9, 6 E4 2.6 br=1
1 D4 2.9, 4 C4 2.9, 7 A3 1.9
1 B3 2.9, 4 D4 1.4, 5& E4 .5, 6 F4 2.2 br=1
1 E4 3.8 !, 5 C#4 3.6
1 D4 5.6 br=1

1 E4 .95, 2 A3 .95, 3 C4 3.85 !, 7 E4 .95, 8 A3 .95
1 C#4 3.85 !, 5 D4 1.95, 7 B3 2.6 end=lift
.
.
1 E4 .95, 2 A3 .95, 3 C4 3.85 !, 7 E4 .95, 8 A3 .95
1 C#4 3.85 !, 5 D4 1.95, 7 B3 1.7 end=lift
.
.
"""

CELLI = """
1 D3+A3 8 _ | 1 D3+B3 8 _ | 1 D3+A3 8 _ | 1 C#3+G3 8 _ | 1 D3+A3 8 _ | 1 D3+B3 8 _ | 1 D3+G3 4 _, 5 C#3+G3 4 _ | 1 D3+A3 7.6 _
1 D3+F3 8 _ | 1 D3+F3 8 _ | 1 D3+F3 8 _ | 1 C#3+E3 8 _ | 1 D3+A3 8 _ | 1 D3+B3 8 _ | 1 D3+F3 4 _, 5 C#3+G3 4 _ | 1 D3+A3 4 _, 5 C3+G3 4 _
1 C3+A3 8 _ | 1 C3+G3 8 _ | 1 D3+F3 8 _ | 1 C3+G3 8 _ | 1 C3+G3 8 _ | 1 C3+A3 8 _ | 1 D3+F3 8 _ | 1 D3+A3 4 _, 5 C#3+G3 3.6 _
1 D3+A3 8 _ | 1 D3+B3 8 _ | 1 D3+A3 8 _ | 1 C#3+G3 8 _ | 1 D3+A3 8 _ | 1 D3+B3 8 _ | 1 D3+G3 4 _, 5 C#3+G3 4 _ | 1 D3+A3 7.6 _
1 C3+E3 8 _ | 1 C#3+E3 4 _, 5 D3+F3 2 _, 7 D3+F3 2 _ | 1 C3+E3 8 _ | 1 D3+G3 4 _, 5 C#3+G3 3.8 _
1 C3+E3 8 _ | 1 C#3+E3 4 _, 5 D3+F3 2 _, 7 D3+F3 2 _ | 1 D3+F3 8 _ | 1 D3+A3 4 _, 5 C#3+G3 3.6 _
"""
VIOLINS = """
.|.|.|.|.|.|.|.
1 A4 8 _ ??|1 B4 8 _ ??|1 A4 8 _ ??|1 G4 8 _ ??|1 A4 8 _ ??|1 B4 8 _ ??|1 F4 4 _ ??, 5 G4 4 _ ??|1 A4 4 _ ??, 5 G4 4 _ ??
1 C5+E5 8 _ ?|1 C5+G5 8 _ ?|1 D5+F5 8 _ ?|1 C5+E5 8 _ ?|1 C5+G5 8 _ ?|1 C5+F#5 8 _ ?|1 Bb4+F5 8 _ ?|1 A4+E5 4 _ ?, 5 G4+E5 3.6 _ ?
.|.|.|.|.|.|.|.
.|.|.|.|.|.|1 F5 8 _ ??|1 D5 4 _ ??, 5 E5 3.6 _ ??
"""


def bass():
    return upright(bars(G, BASS, vel=.7), n, seed=101, late=.012, sus=1.6, slap=.4)


def groove():
    """Pillow, brush, a spoon against a cup, and the tap that drips. The whole kitchen joins in the second time round."""
    tune = dict(K='X.....x...-.....|X.....x...x.-...', S='....x.......x...|....x.......x.-.', s='.......-.-.....-|.-.....-.....-..',
                h='o...o...o...o.-.|o...o.-.o...o...', c='..-.-.-...-.-.-.', t='................|............x.o.')
    fuller = tune | dict(h='o.-.o.-.o.-.o--.|o.-.o--.o.-.o.-.', n='....o.......o...', c='-.o.-.o.-.o.-.o-')
    ride = dict(K='X.......x.....-.|X.....-.x.......', x='....o.......o...', s='..........-....-|......-.........', y='o...-.-.o...-.-.|o...-.-.o.-.-...', c='..-...-...-...-.')
    party = fuller | dict(a='............-...|....-.......o...', k='..-.....-..-....|..-..-....-.....', S='....X.......X...|....X.......X.-.')
    fridge = dict(u='o...............|................', t='..........-.....|......-.........|............-.o.|................', c='-.......-.......')
    fill = dict(K='X.......x.......', S='....x..-..x-x.X.', s='..-..-..-..-.x.x', h='o...o...o.......')
    crash = dict(r='o...............')
    seq = lambda first, count, rows: sequencer(G, first, count, **rows)
    notes = seq(1, 7, tune) + seq(8, 1, fill) + seq(9, 7, fuller) + seq(16, 1, fill)
    notes += seq(17, 7, ride) + seq(24, 1, fill | dict(n='....o...o...o.oo')) + seq(25, 7, party) + seq(32, 1, dict(K='X.......', S='....x...', t='............x.o.'))
    notes += seq(33, 7, fridge) + seq(40, 1, fill) + seq(17, 1, crash) + seq(25, 1, crash)
    return drums(notes, n, seed=102, late={'S': .016, 'n': .012, 't': .004}, wet=.18, dusty=1.0)


def keys():
    high = bars(G, FRIDGE_LIGHT, start=17, vel=.74)
    low = bars(G, COMPING, vel=.72) + bars(G, UNDER_THE_LIGHT, start=17, vel=.72)
    return epiano(low, n, seed=103, trem=3.1, depth=.26) + 1.25 * epiano(high, n, seed=104, trem=3.1, depth=.2, tine_=.8)


def tune_():
    again = bars(G, TUNE, start=25, vel=.74) + [q.copy(m=q.m + 12, v=q.v * .55) for q in bars(G, TUNE, start=25, vel=.74)]
    return bars(G, TUNE, vel=.74) + bars(G, IN_SIXTHS, start=9, vel=.72) + bars(G, CLIMB, start=13, vel=.74) + bars(G, OFFBEATS, start=17, vel=.68) + again + bars(G, DRIPS, start=33, vel=.66)


def pluck():
    return pizz(tune_(), n, seed=105, wet=.26, side=0) + .85 * lute(tune_(), n, seed=106)


def bells_():
    notes = bars(G, ANSWERS, vel=.74)
    return vibes([q for q in notes if q.m < 88], n, seed=107, trem=3.1) + .5 * bells(notes, n, seed=108, glock=.1, hall=.24)


def fridge_hum():
    return buzz([Note(G.at(1 + 4 * i, 1), 32 * G.beat + .2, midi('A2'), .5, pan=(-.3, .3)[i % 2]) for i in range(10)], n, 109, bright=.6, flick=.05)


def pad():
    low = strings(bars(G, CELLI, vel=.55), n, 110, 'celli', attack=.4, rel=.7, lo=90, hi=2600, bright=(500, 2300), wet=.4)
    high = strings(bars(G, VIOLINS, vel=.55), n, 111, 'violins', attack=.6, rel=.8, lo=350, hi=7000, bright=(1200, 5200), wet=.5)
    return low + high * .6 + fridge_hum() * .55


def hum_():
    return hum(bars(G, HUM, vel=.7, gate=.98), n, 'soft', seed=112, double=.3, wet=.18, hall=.26)


def box():
    """The tune an octave higher. In the fridge part it plays the drips, she has the rest."""
    parts = bars(G, TUNE, tr=12) + bars(G, TUNE, start=9, tr=12) + bars(G, FRIDGE_LIGHT, start=17, tr=12) + bars(G, TUNE, start=25, tr=12) + bars(G, DRIPS, start=33, tr=12)
    left = broken_chords(G, CHORDS, [(1, 0, 3), (3, 2, 2), (5, 1, 3), (7, 2, 2)])
    return music_box(G, parts, left, seed=113)


T = table_track('late', G, CHORDS, 'D dorian', (1, 17, 9, 25), dict(bass=bass, drums=groove, keys=keys, pluck=pluck, bells=bells_, pad=pad, hum=hum_, box=box))
if __name__ == '__main__':
    main(T)
