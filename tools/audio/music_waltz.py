#!/usr/bin/env python3
"""WALTZ. The table, middle nights: a moth and a lamp. A minor, 156 BPM in three, 80 bars, a tempo that breathes.

The tune is the moth: it flutters round a note (E F E D E) and bumps into the glass, twice (A, A). Then one note lower, and again.
At the end of every eight bars the three turns into twos: that is where one loses count.
A    (1-16)   the moth and the lamp. The third beat after the two bumps stays empty until the bells join in and fill it
A'   (17-32)  the piano is the moth now, the strings are plucked from below. It ends in C
B    (33-48)  the wide waltz: long notes, wings of a harp under them, and one sad F minor in the middle
A''  (49-64)  everybody. The last two bumps are the end: it sits
C    (65-80)  it sits on the warm glass. She hums (E A C, E A C#, D B), and then it starts to flutter again
"""
from music_hum import hum
from music_table import *

G = Flex(156, 80, meter=3, swing=.53, points=[(1, 1.0), (58, 1.0), (64, .92), (66, .95), (77, .95), (80, .90)])
n = G.n
CHORDS = harmony("""
Am | Am | Dm6/F | E7 | Am/C | Fmaj7 | Bm7b5 | Bm7b5 E7b9 E7b9 | Am | Am/G | D7/F# | Fmaj7 | Am/E | E7 | Am | Am E7 E7
Am | Am | Dm6/F | E7 | Am/C | Fmaj7 | Bm7b5 | Bm7b5 E7b9 E7b9 | A7/C# | A7 | Dm9 | G13 | Cmaj7 | Am7 | Dm9 | Dm9 G13 G13
Cmaj7 | Cmaj7 | Em7/B | A7 | Dm9 | Dm9 | G13 | G13 | Cmaj7 | C7/Bb | Fmaj7/A | Fm6/Ab | C/G | A7/C# | D7/F# | E7b9
Am | Am | Dm6/F | E7 | Am/C | Fmaj7 | Bm7b5 | Bm7b5 E7b9 E7b9 | Am | Am/G | D7/F# | Fmaj7 | Am/E | E7b9 | Am | Am
Am9 | Am9 | A7/G | A7/G | Dm9/F | E7 | E7b9 | E7b9 | Am9 | Am9 | A7/G | A7/G | Dm9/F | Bm7b5 | E7sus | E7b9
""", 3)

MOTH = """
1 E5 .5 !, 1& F5 .5, 2 E5 .5, 2& D5 .5, 3 E5 .9
1 A4 .5 !, 2 A4 .5 !
1 D5 .5 !, 1& E5 .5, 2 D5 .5, 2& C5 .5, 3 D5 .9
1 G#4 .5 !, 2 G#4 .5 !
1 C5 .5 !, 1& D5 .5, 2 C5 .5, 2& B4 .5, 3 C5 .9
1 A4 .5 !, 2 A4 .5 !, 3 C5 .9 ?
1 D5 1.9 !, 3 F5 1.9 !
2 E5 1.9 !
"""
MOTH_CLIMBS = """
1 E5 .5 !, 1& F5 .5, 2 E5 .5, 2& D5 .5, 3 E5 .9
1 C5 .5 !, 2 C5 .5 !
1 F#5 .5 !, 1& G5 .5, 2 F#5 .5, 2& E5 .5, 3 F#5 .9
1 C5 .5 !, 2 C5 .5 !
1 A5 .5 !, 1& B5 .5, 2 A5 .5, 2& G#5 .5, 3 A5 .9
1 G#5 .5, 1& E5 .5, 2 D5 .5, 2& B4 .5, 3 G#4 .9
"""
AND_AGAIN = "1 A4 1.9 !, 3 C5 1.9\n2 B4 .9, 3 D5 .5 ?, 3& D#5 .5 ?"
AND_SITS = "1 A4 .5 !!, 2 A4 .5 !!\n."
MOTH_GOES_TO_C = """
1 E5 .5 !, 1& F#5 .5, 2 E5 .5, 2& D5 .5, 3 E5 .9
1 C#5 .5 !, 2 C#5 .5 !, 3 E5 .9 ?
1 F5 .5 !, 1& G5 .5, 2 F5 .5, 2& E5 .5, 3 F5 .9
1 D5 .5 !, 2 D5 .5 !, 3 F5 .9 ?
1 E5 .5 !, 1& F5 .5, 2 E5 .5, 2& D5 .5, 3 E5 .9
1 C5 .5 !, 2 C5 .5 !, 3 A4 .9 ?
1 D5 1.9 !, 3 F5 1.9 !
2 A5 .9 !, 3 B5 .9 !
"""
WIDE = """
1 E5 1.9 !, 3 G5 .95
1 B5 1.9, 3 A5 .95
1 G5 2.9
1 C#5 .95, 2 E5 .95, 3 G5 .95
1 F5 1.9 !, 3 A5 .95
1 C6 1.9, 3 B5 .95
1 A5 2.9
1 F5 .95, 2 D5 .95, 3 B4 .95
1 E5 1.9 !, 3 G5 .95
1 Bb5 1.9 !, 3 A5 .95
1 A5 1.9, 3 C6 .95
1 Ab5 1.9 !, 3 F5 .95
1 G5 1.9, 3 E5 .95
1 C#5 .95, 2 E5 .95, 3 G5 .95
1 F#5 1.9 !, 3 A5 .95
1 G#5 1.9, 3 D5 .95
"""

BASS = """
1 A1 1.7 !, 3 E2 .8 ? | 1 A2 1.7, 3 E2 .8 ? | 1 F2 1.7 !, 3 D2 .8 ? | 1 E2 1.7, 3 B1 .8 ?
1 C2 1.7 !, 3 E2 .8 ? | 1 F2 1.7, 3 A2 .8 ? | 1 B1 1.8 !, 3 F2 1.8 ! | 2 E2 1.8 !
1 A1 1.7 !, 3 C2 .8 ? | 1 G2 1.7, 3 E2 .8 ? | 1 F#2 1.7 !, 3 D2 .8 ? | 1 F2 1.7, 3 C2 .8 ?
1 E2 1.7 !, 3 A2 .8 ? | 1 E2 .8, 2 B1 .8 ?, 3 G#1 .8 | 1 A1 1.8 !, 3 E2 1.8 | 2 E1 .9, 3 G#1 .8
1 A1 .9 !, 2 E2 .8 ?, 3 C2 .8 ? | 1 A1 .9, 2 C2 .8 ?, 3 E2 .8 ? | 1 F2 .9 !, 2 D2 .8 ?, 3 A1 .8 ? | 1 E2 .9, 2 D2 .8 ?, 3 B1 .8 ?
1 C2 .9 !, 2 E2 .8 ?, 3 A2 .8 ? | 1 F2 .9, 2 C2 .8 ?, 3 A1 .8 ? | 1 B1 1.8 !, 3 F2 1.8 ! | 2 E2 1.8 !
1 C#2 1.7 !, 3 E2 .8 ? | 1 A2 1.7, 3 G2 .8 ? | 1 D2 1.7 !, 3 F2 .8 ? | 1 G2 1.7, 3 F2 .8 ?
1 C2 1.7 !, 3 E2 .8 ? | 1 A2 1.7, 3 E2 .8 ? | 1 D2 1.8 !, 3 A2 1.8 ! | 2 G2 .9 !, 3 B1 .8
1 C2 2.5 !, 3& G2 .4 ?? | 1 E2 2.5, 3& C2 .4 ?? | 1 B1 2.5 !, 3& E2 .4 ?? | 1 A1 1.8, 3 C#2 .9 ?
1 D2 2.5 !, 3& A2 .4 ?? | 1 F2 1.8, 3 D2 .9 ? | 1 G2 2.5 !, 3& D2 .4 ?? | 1 G1 .9, 2 A1 .9 ?, 3 B1 .9 ?
1 C2 2.5 !, 3& G2 .4 ?? | 1 Bb1 2.5, 3& G2 .4 ?? | 1 A1 2.5 !, 3& F2 .4 ?? | 1 Ab1 2.5, 3& F2 .4 ??
1 G1 1.8 !, 3 C2 .9 ? | 1 C#2 1.8, 3 A1 .9 ? | 1 F#2 1.8 !, 3 D2 .9 ? | 1 E2 .9, 2 B1 .9 ?, 3 G#1 .9
1 A1 .9 !, 2 E2 .8 ?, 3 C2 .8 ? | 1 A1 .9, 2 C2 .8 ?, 3 E2 .8 ? | 1 F2 .9 !, 2 D2 .8 ?, 3 A1 .8 ? | 1 E2 .9, 2 D2 .8 ?, 3 B1 .8 ?
1 C2 .9 !, 2 E2 .8 ?, 3 A2 .8 ? | 1 F2 .9, 2 C2 .8 ?, 3 A1 .8 ? | 1 B1 1.8 !, 3 F2 1.8 ! | 2 E2 1.8 !
1 A1 .9 !, 2 E2 .8 ?, 3 C2 .8 ? | 1 G2 .9, 2 E2 .8 ?, 3 C2 .8 ? | 1 F#2 .9 !, 2 D2 .8 ?, 3 A1 .8 ? | 1 F2 .9, 2 C2 .8 ?, 3 A1 .8 ?
1 E2 .9 !, 2 C2 .8 ?, 3 A1 .8 ? | 1 E2 .9, 2 B1 .8 ?, 3 G#1 .8 | 1 A1 .5 !!, 2 A1 .5 !! | .
1 A1 5.4 ? | . | 1 G1 5.4 ? | . | 1 F1 2.8 ? | 1 E1 2.8 ? | 1 E2 2.8 ?? | .
1 A1 5.4 ? | . | 1 G1 5.4 ? | . | 1 F1 2.8 ? | 1 B1 2.8 ? | 1 E1 1.8, 3 E2 .9 ? | 1 E2 .9, 2 D2 .9 ?, 3 B1 .9
"""

LEFT_HAND = """
2 A3+C4+E4 .5 ?, 3 A3+C4+E4 .5 ?? | 3 A3+C4+E4 .5 ? | 2 A3+B3+D4 .5 ?, 3 A3+B3+D4 .5 ?? | 3 G#3+B3+D4 .5 ?
2 A3+C4+E4 .5 ?, 3 A3+C4+E4 .5 ?? | 3 A3+C4+E4 .5 ? | 1 A3+D4+F4 1.8 ?, 3 A3+B3+F4 1.8 ? | 2 G#3+B3+D4 1.6 ?
2 A3+C4+E4 .5 ?, 3 A3+C4+E4 .5 ?? | 3 G3+C4+E4 .5 ? | 2 A3+C4+D4 .5 ?, 3 A3+C4+D4 .5 ?? | 3 A3+C4+E4 .5 ?
2 A3+C4+E4 .5 ?, 3 A3+C4+E4 .5 ?? | 1 G#3+D4 .5 ?, 2 G#3+D4 .5 ??, 3 G#3+B3+D4 .5 ? | 1 A3+C4+E4 1.8 ?, 3 A3+C4+E4 1.8 ? | 2 G#3+B3+D4 1.7 ?
2 A3+C4+E4 .5 ?, 3 A3+C4+E4 .5 ?? | 3 A3+C4+E4 .5 ? | 2 A3+B3+D4 .5 ?, 3 A3+B3+D4 .5 ?? | 3 G#3+B3+D4 .5 ?
2 A3+C4+E4 .5 ?, 3 A3+C4+E4 .5 ?? | 3 A3+C4+E4 .5 ? | 1 A3+D4+F4 1.8 ?, 3 A3+B3+F4 1.8 ? | 2 G#3+B3+D4 1.6 ?
2 G3+A3+E4 .5 ?, 3 G3+A3+E4 .5 ?? | 3 G3+C#4+E4 .5 ? | 2 F3+A3+C4 .5 ?, 3 F3+A3+C4 .5 ?? | 3 F3+B3+D4 .5 ?
2 G3+B3+E4 .5 ?, 3 G3+B3+E4 .5 ?? | 3 G3+C4+E4 .5 ? | 1 F3+A3+C4 1.8 ?, 3 F3+A3+C4 1.8 ? | 2 F3+B3+D4 .9 ?, 3 F3+B3+D4 .9 ?
"""
WIDE_LEFT = """
1 G3+B3 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ?? | 1 G3+B3 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ?? | 1 G3+B3 2.8 ??, 2 D4 .8 ??, 3 D4 .8 ?? | 1 G3+C#4 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ??
1 F3+C4 2.8 ??, 2 D4 .8 ??, 3 D4 .8 ?? | 1 F3+C4 2.8 ??, 2 D4 .8 ??, 3 D4 .8 ?? | 1 F3+B3 2.8 ??, 2 D4 .8 ??, 3 D4 .8 ?? | 1 F3+B3 2.8 ??, 2 D4 .8 ??, 3 D4 .8 ??
1 G3+B3 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ?? | 1 G3+Bb3 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ?? | 1 A3+C4 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ?? | 1 Ab3+C4 2.8 ??, 2 D4 .8 ??, 3 D4 .8 ??
1 G3+C4 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ?? | 1 G3+C#4 2.8 ??, 2 E4 .8 ??, 3 E4 .8 ?? | 1 F#3+C4 2.8 ??, 2 D4 .8 ??, 3 D4 .8 ?? | 1 G#3+B3 2.8 ??, 2 D4 .8 ??, 3 F4 .8 ??
"""
LAMP_LIGHT = """
1 E3+G3+E4 5.4 ?? | . | 1 E3+G3+E4 5.4 ?? | . | 1 F3+A3+E4 2.7 ?? | 1 E3+G#3+D4 2.7 ?? | 2 G#3+D4 .5 ??, 3 G#3+D4 .5 ?? | 2 G#3+D4 .5 ??, 3 G#3+D4 .5 ??
1 E3+G3+E4 5.4 ?? | . | 1 E3+G3+E4 5.4 ?? | . | 1 F3+A3+E4 2.7 ?? | 1 F3+A3+D4 2.7 ?? | 2 A3+D4+E4 .5 ??, 3 A3+D4+E4 .5 ?? | 2 G#3+D4+F4 .5 ?, 3 G#3+D4+F4 .5 ?
"""

PLUCKED_FROM_BELOW = """
1 C5 .6 ?, 2 A4 .6 ??, 3 E4 .6 ?? | 1 E4+A4 .5 !, 2 E4+A4 .5 ! | 1 F4 .6 ?, 2 A4 .6 ??, 3 B4 .6 ?? | 1 E4+G#4 .5 !, 2 E4+G#4 .5 !
1 E4 .6 ?, 2 A4 .6 ??, 3 C5 .6 ?? | 1 F4+A4 .5 !, 2 F4+A4 .5 ! | 1 F4+B4 1.8, 3 A4+D5 1.8 | 2 G#4+B4 1.8 !
1 E4 .6 ?, 2 G4 .6 ??, 3 C#5 .6 ?? | 1 E4+A4 .5 !, 2 E4+A4 .5 ! | 1 F4 .6 ?, 2 A4 .6 ??, 3 D5 .6 ?? | 1 F4+B4 .5 !, 2 F4+B4 .5 !
1 E4 .6 ?, 2 G4 .6 ??, 3 B4 .6 ?? | 1 E4+A4 .5 !, 2 E4+A4 .5 ! | 1 F4+A4 1.8 !, 3 A4+D5 1.8 | 2 B4+F5 .9 !, 3 D5+G5 .9
"""
WINGS = """
1 E4 .5, 1& G4 .5 ?, 2 B4 .5 ?, 2& C5 .5 ?, 3 B4 .5 ?, 3& G4 .5 ?? | 1 E4 .5, 1& G4 .5 ?, 2 B4 .5 ?, 2& E5 .5 ?, 3 B4 .5 ?, 3& G4 .5 ??
1 D4 .5, 1& G4 .5 ?, 2 B4 .5 ?, 2& E5 .5 ?, 3 B4 .5 ?, 3& G4 .5 ?? | 1 C#4 .5, 1& E4 .5 ?, 2 G4 .5 ?, 2& A4 .5 ?, 3 G4 .5 ?, 3& E4 .5 ??
1 D4 .5, 1& F4 .5 ?, 2 A4 .5 ?, 2& C5 .5 ?, 3 A4 .5 ?, 3& F4 .5 ?? | 1 D4 .5, 1& F4 .5 ?, 2 A4 .5 ?, 2& E5 .5 ?, 3 A4 .5 ?, 3& F4 .5 ??
1 B3 .5, 1& F4 .5 ?, 2 G4 .5 ?, 2& B4 .5 ?, 3 G4 .5 ?, 3& F4 .5 ?? | 1 B3 .5, 1& D4 .5 ?, 2 F4 .5 ?, 2& G4 .5 ?, 3 F4 .5 ?, 3& D4 .5 ??
1 E4 .5, 1& G4 .5 ?, 2 B4 .5 ?, 2& C5 .5 ?, 3 B4 .5 ?, 3& G4 .5 ?? | 1 E4 .5, 1& G4 .5 ?, 2 Bb4 .5 ?, 2& C5 .5 ?, 3 Bb4 .5 ?, 3& G4 .5 ??
1 F4 .5, 1& A4 .5 ?, 2 C5 .5 ?, 2& E5 .5 ?, 3 C5 .5 ?, 3& A4 .5 ?? | 1 F4 .5, 1& Ab4 .5 ?, 2 C5 .5 ?, 2& D5 .5 ?, 3 C5 .5 ?, 3& Ab4 .5 ??
1 E4 .5, 1& G4 .5 ?, 2 C5 .5 ?, 2& E5 .5 ?, 3 C5 .5 ?, 3& G4 .5 ?? | 1 C#4 .5, 1& E4 .5 ?, 2 G4 .5 ?, 2& A4 .5 ?, 3 G4 .5 ?, 3& E4 .5 ??
1 D4 .5, 1& F#4 .5 ?, 2 A4 .5 ?, 2& C5 .5 ?, 3 A4 .5 ?, 3& F#4 .5 ?? | 1 D4 .5, 1& G#4 .5 ?, 2 B4 .5 ?, 2& D5 .5 ?, 3 B4 .5 ?, 3& G#4 .5 ??
"""
FAR_FLUTTER = """
1 E5 .5 ??, 1& F5 .5 ??, 2 E5 .5 ??, 2& D5 .5 ??, 3 E5 .9 ?? | 1 B4 .5 ??, 2 B4 .5 ??
. | . | . | . | . | . | 1 E5 .5 ?, 1& F5 .5 ?, 2 E5 .5 ?, 2& D5 .5 ?, 3 E5 .9 ? | 1 G#4 .5 ?, 2 G#4 .5 ?, 3 D5 .5 ?, 3& D#5 .5 ?
"""

TING = """
. | 1 A5 .5 ?, 2 A5 .5 ?, 3 E6 1.4 | . | 1 G#5 .5 ?, 2 G#5 .5 ?, 3 D6 1.4 | . | 1 A5 .5 ?, 2 A5 .5 ?, 3 C6 1.4 | 1 F6 1.9 ?, 3 D6 1.9 ? | 2 B5 1.9 ?
. | 1 C6 .5 ?, 2 C6 .5 ?, 3 E6 1.4 | . | 1 C6 .5 ?, 2 C6 .5 ?, 3 A6 1.4 | 1 E6 2.8 ?? | 3 B5 .9 ??
"""
TWOS_OVER_THREE = """
1 E6 1.9 ??, 3 C6 1.9 ?? | 2 A5 1.9 ?? | 1 F6 1.9 ??, 3 D6 1.9 ?? | 2 B5 1.9 ?? | 1 E6 1.9 ??, 3 C6 1.9 ?? | 2 A5 1.9 ?? | 1 A5 1.9 ?, 3 D6 1.9 ? | 2 G#5 1.9 ?
1 G6 1.9 ??, 3 E6 1.9 ?? | 2 C#6 1.9 ?? | 1 F6 1.9 ??, 3 D6 1.9 ?? | 2 B5 1.9 ?? | 1 E6 1.9 ??, 3 C6 1.9 ?? | 2 G5 1.9 ?? | 1 A5 1.9 ?, 3 D6 1.9 ? | 2 F6 .9 ?, 3 G6 .9 ?
"""
GLINTS = """
3 G6 .9 ?? | 1 B6 1.9 ?? | 2 B5 .5 ?, 2& E6 .5 ?, 3 G6 .9 ? | . | 3 A6 .9 ?? | 1 E6 1.9 ?? | 2 B5 .5 ?, 2& D6 .5 ?, 3 F6 .9 ? | .
3 G6 .9 ?? | 1 C6 1.9 ?? | 1 E6 2.8 ?? | 1 F6 1.9 ?, 3 D6 .9 ? | 1 E6 1.9 ??, 3 C6 .9 ?? | . | 1 A5 .9 ??, 2 C6 .9 ??, 3 D6 .9 ? | 1 B5 .9 ?, 2 D6 .9 ?, 3 G#6 .9 ?
"""
WARM_GLASS = """
. | 2 B5 .9 ??, 3 E6 2 ?? | . | 2 G5 .9 ??, 3 C#6 2 ?? | . | . | 1 D6 .9 ??, 2 B5 .9 ??, 3 G#5 .9 ?? | 1 E5 2.4 ??
. | 2 B5 .9 ??, 3 E6 2 ?? | . | 2 G5 .9 ??, 3 C#6 2 ?? | . | . | 1 E6 .9 ??, 2 D6 .9 ??, 3 B5 .9 ?? | 3 G#6 .9 ?
"""

HUM = """
1 A3 2.9 | 1 C4 2.9 | 1 D4 2.9 | 1 B3 2.6 br=1 | 1 C4 2.9 | 1 A3 2.9 | 1 D4 1.9 !, 3 F4 1.9 ! | 2 E4 1.6 br=1
1 E4 2.9 | 1 C4 2.9 | 1 D4 2.9 | 1 C4 2.6 br=1 | 1 E4 2.9 | 1 D4 1.9, 3 B3 .95 | 1 C4 3.7 br=1 | .
. | 1 A3 .8 style=sly, 2 A3 .7 br=1 | . | 1 G#3 .8 style=sly, 2 G#3 .7 br=1 | . | 1 A3 .8 style=sly, 2 A3 .8, 3 C4 .9 | 1 D4 1.9 !, 3 F4 1.9 ! | 2 E4 1.6 br=1
1 E4 2.9 | 1 C#4 1.9, 3 E4 .95 | 1 F4 2.9 | 1 D4 1.9, 3 F4 .95 | 1 E4 2.9 | 1 C4 2.5 br=1 | 1 D4 1.9, 3 F4 1.9 | 2 G4 1.6 br=1
1 E4 1.9 ! style=open, 3 G4 .95 | 1 G4 2.9 | 1 E4 2.6 br=1 | 1 C#4 .95, 2 E4 .95, 3 G4 .95 | 1 F4 1.9 !, 3 A4 .95 | 1 A4 1.9, 3 F4 .95 | 1 F4 2.6 br=1 | 1 F4 .95, 2 D4 .95, 3 B3 .95
1 E4 1.9 !, 3 G4 .95 | 1 G4 1.9, 3 E4 .95 | 1 A4 2.6 br=1 | 1 Ab4 1.9 !, 3 F4 .95 | 1 G4 1.9, 3 E4 .95 | 1 C#4 .95, 2 E4 .95, 3 G4 .95 | 1 F#4 1.9 !, 3 A4 .95 | 1 G#4 2.4 br=1
1 A3 2.9 | 1 C4 2.9 | 1 D4 2.9 | 1 B3 2.6 br=1 | 1 C4 2.9 | 1 A3 2.9 | 1 D4 1.9 !, 3 F4 1.9 ! | 2 E4 1.6 br=1
1 E4 2.9 | 1 C4 2.9 | 1 D4 2.9 | 1 C4 2.6 br=1 | 1 E4 2.9 | 1 D4 1.9, 3 B3 .9 br=1 | 1 A3 .8 style=sly, 2 A3 .8 | .
1 E4 .97 style=soft, 2 A3 .97, 3 C4 3.9 ! | . | 1 E4 .97, 2 A3 .97, 3 C#4 3.9 ! | . | 1 D4 2.95 | 1 B3 3.4 end=lift | . | .
1 E4 .97 style=dark, 2 A3 .97, 3 C4 3.9 ! | . | 1 E4 .97, 2 A3 .97, 3 C#4 3.9 ! | . | 1 D4 2.95 | 1 B3 2.8 end=lift | . | .
"""

CELLI = """
1 E3+C4 3 _ | 1 E3+C4 3 _ | 1 F3+D4 3 _ | 1 E3+B3 3 _ | 1 E3+C4 3 _ | 1 F3+C4 3 _ | 1 F3+D4 4 _ | 2 E3+B3 2 _ | 1 E3+C4 3 _ | 1 E3+C4 3 _ | 1 F#3+C4 3 _ | 1 F3+C4 3 _ | 1 E3+C4 3 _ | 1 E3+B3 3 _ | 1 E3+C4 4 _ | 2 E3+B3 2 _
1 E3+C4 3 _ | 1 E3+C4 3 _ | 1 F3+D4 3 _ | 1 E3+B3 3 _ | 1 E3+C4 3 _ | 1 F3+C4 3 _ | 1 F3+D4 4 _ | 2 E3+B3 2 _ | 1 G3+C#4 3 _ | 1 G3+C#4 3 _ | 1 F3+A3 3 _ | 1 F3+B3 3 _ | 1 G3+B3 3 _ | 1 G3+C4 3 _ | 1 F3+A3 4 _ | 2 F3+B3 2 _
1 E3+G3 3 _ | 1 E3+G3 3 _ | 1 D3+G3 3 _ | 1 C#3+G3 3 _ | 1 F3+A3 3 _ | 1 F3+A3 3 _ | 1 D3+F3 3 _ | 1 D3+F3 3 _ | 1 E3+G3 3 _ | 1 E3+G3 3 _ | 1 F3+A3 3 _ | 1 F3+Ab3 3 _ | 1 E3+G3 3 _ | 1 E3+G3 3 _ | 1 D3+F#3 3 _ | 1 D3+G#3 3 _
1 E3+C4 3 _ | 1 E3+C4 3 _ | 1 F3+D4 3 _ | 1 E3+B3 3 _ | 1 E3+C4 3 _ | 1 F3+C4 3 _ | 1 F3+D4 4 _ | 2 E3+B3 2 _ | 1 E3+C4 3 _ | 1 E3+C4 3 _ | 1 F#3+C4 3 _ | 1 F3+C4 3 _ | 1 E3+C4 3 _ | 1 E3+B3 2.8 _ | . | .
1 E3+C4 6 _ ? | . | 1 E3+C#4 6 _ ? | . | 1 F3+D4 3 _ ? | 1 E3+B3 3 _ ? | 1 E3+B3 6 _ ? | . | 1 E3+C4 6 _ ? | . | 1 E3+C#4 6 _ ? | . | 1 F3+D4 3 _ ? | 1 F3+B3 3 _ ? | 1 E3+B3 3 _ ? | 1 E3+B3 2.9 _ ?
"""
TREMBLE = """
1 E5+C6 3 _ ?? | 1 E5+C6 3 _ ?? | 1 D5+B5 3 _ ?? | 1 D5+B5 3 _ ?? | 1 C5+A5 3 _ ?? | 1 C5+A5 3 _ ?? | 1 D5+F5 4 _ ?? | 2 D5+E5 2 _ ??
1 E5+C6 3 _ ?? | 1 E5+C6 3 _ ?? | 1 D5+C6 3 _ ?? | 1 C5+A5 3 _ ?? | 1 E5+C6 3 _ ?? | 1 D5+B5 2.6 _ ??
"""


def bass():
    return upright(bars(G, BASS, vel=.7), n, seed=121, late=.010, sus=1.5, slap=.35)


def groove():
    """Wings while the moth flutters, a nail on the glass when it bumps. At the end of every eight bars the threes become twos."""
    soft = {'K': 'X.....|x.....|X.....|x.....|X.....|x.....|X...x.|..x...', 's': '..o.-.|....o.|..o.-.|....o.|..o.-.|....o.|..o...|o...o.',
            't': '......|x.x...|......|x.x...|......|x.x...|......|......', '~': 'o.....', 'm': '-.....|......|-.....|......|-.....|......|......|......'}
    dance = soft | {'x': '......|....o.|......|....o.|......|....o.|......|......', 'c': 'o.-.-.|o.-.-.|o.-.-.|o.-.-.|o.-.-.|o.-.-.|o...o.|..o...', 'h': '..o.o.|..o.o.|..o.o.|..o.o.|..o.o.|..o.o.|......|......',
                    'n': '......|......|......|......|......|......|..o...|o...o.'}
    wide = {'K': 'X.....|x.....|X.....|x...-.', 's': '....o.|..-.o.|....o.|..o.o.', 'y': 'o...-.|o.-.-.|o...-.|o.-.-.', 'b': '..-.-.|..-.o.', '~': '-.....'}
    party = dance | {'S': '..o.o.|....o.|..o.o.|....o.|..o.o.|....o.|..x...|x...x.', 'a': '......|......|......|......|......|......|..o...|o...o.', 'B': '..-.-.|....-.|..-.-.|....-.|..-.-.|....-.|......|......',
                     'k': '......|x.x...|......|x.x...|......|x.x...|......|......'}
    sits = {'u': 'o.....|......|......|......|-.....|......|......|......', 'm': '......|......|......|......|......|......|-.....|......', 't': '......|......|......|......|......|......|......|-.-...', '~': '-.....|......'}
    seq = lambda first, count, rows: sequencer(G, first, count, **rows)
    notes = seq(1, 8, soft) + seq(9, 6, soft) + seq(15, 2, dict(K='X...x.|..x...', s='..o...|o.o-oo'))
    notes += seq(17, 16, dance) + seq(33, 15, wide) + seq(48, 1, dict(K='X...x.', S='..o.xx')) + seq(33, 1, dict(r='o.....')) + seq(41, 1, dict(r='-.....'))
    notes += seq(49, 14, party) + seq(63, 2, dict(K='X.X...|......', S='x.x...|......', t='X.X...|......')) + seq(65, 16, sits) + seq(80, 1, dict(s='o.-.o.', K='x.....'))
    return drums(notes, n, seed=122, late={'S': .010, 's': .008, 't': .0}, wet=.2, dusty=.9)


def moth(octave=0, vel=.74):
    """The whole tune of the first part, sixteen bars from bar 1 on."""
    return bars(G, MOTH, tr=octave, vel=vel) + bars(G, MOTH_CLIMBS, start=9, tr=octave, vel=vel) + bars(G, AND_AGAIN, start=15, tr=octave, vel=vel)


def moth_for_everybody(octave=0, vel=.76):
    """The same from bar 49 on, but it ends with the two bumps."""
    return bars(G, MOTH, start=49, tr=octave, vel=vel) + bars(G, MOTH_CLIMBS, start=57, tr=octave, vel=vel) + bars(G, AND_SITS, start=63, tr=octave, vel=vel)


def keys():
    """An upright piano: hum-pa-pa, then the moth, then the wide tune in octaves."""
    first_half = [q for q in bars(G, LEFT_HAND, vel=.7)]
    again = [q for q in bars(G, LEFT_HAND, start=49, vel=.72) if q.x['bar'] < 63]
    second_moth = bars(G, MOTH, start=17, tr=12, vel=.70) + bars(G, MOTH_GOES_TO_C, start=25, tr=12, vel=.70)
    wide = bars(G, WIDE, start=33, vel=.74) + [q.copy(m=q.m + 12, v=q.v * .6) for q in bars(G, WIDE, start=33, vel=.74)]
    sitting = bars(G, LAMP_LIGHT, start=65, vel=.72) + bars(G, "1 A3+C4+E4 .5 !, 2 A3+C4+E4 .5 !", start=63, vel=.7)
    return piano(first_half + again + second_moth + wide + bars(G, WIDE_LEFT, start=33, vel=.72) + sitting, n, seed=123, wet=.2, hall=.12)


def pluck():
    tune = moth() + moth_for_everybody() + bars(G, FAR_FLUTTER, start=71, vel=.74)
    below = bars(G, PLUCKED_FROM_BELOW, start=17, vel=.68)
    high = [q.copy(m=q.m + 12, v=q.v * .55) for q in moth_for_everybody()]
    return pizz(tune + below + high, n, seed=124, wet=.26, side=0) + .6 * harpsi(tune + high, n, seed=125, wet=.22, bright=.8, hall=0) + harp(bars(G, WINGS, start=33, vel=.62), n, seed=126, wet=.2, hall=.12)


def bells_():
    notes = bars(G, TING, vel=.72) + bars(G, "1 C6 1.9 ??, 3 E6 1.9 ??\n2 D6 1.9 ??", start=15, vel=.72) + bars(G, TWOS_OVER_THREE, start=17, vel=.74)
    notes += bars(G, GLINTS, start=33, vel=.74) + bars(G, TING, start=49, vel=.76) + bars(G, "1 A5 .5 !, 2 A5 .5 !", start=63, vel=.7) + bars(G, WARM_GLASS, start=65, vel=.76)
    return bells(notes, n, seed=127, glock=.14, hall=.24) + .35 * toys(notes, n, 128, 'glass', ring=1.6)


def pad():
    low = strings(bars(G, CELLI, vel=.55), n, 129, 'celli', attack=.25, rel=.6, lo=90, hi=2800, bright=(500, 2500), wet=.4)
    song = strings(legato(bars(G, WIDE, start=33, vel=.6)), n, 130, 'violins', attack=.16, rel=.5, lo=350, hi=8500, bright=(1500, 6500), wet=.5)
    wings = strings(bars(G, TREMBLE, start=49, vel=.6), n, 131, 'trem', attack=.3, rel=.5, lo=500, hi=8000, bright=(1500, 6000), wet=.5)
    return low + song * .7 + wings * .4 + buzz([Note(G.at(65, 1), G.at(80, 3) - G.at(65, 1), midi('A2'), .5)], n, 132, bright=.7) * .5


def hum_():
    return hum(bars(G, HUM, vel=.7, gate=.98), n, 'soft', seed=133, double=.3, wet=.18, hall=.28)


def box():
    tune = moth(12) + bars(G, MOTH, start=17, tr=12, vel=.72) + bars(G, MOTH_GOES_TO_C, start=25, tr=12, vel=.72) + bars(G, WIDE, start=33, tr=12, vel=.7) + moth_for_everybody(12) + bars(G, WARM_GLASS, start=65, vel=.9)
    left = [q for q in broken_chords(G, CHORDS, [(1, 0, 1), (2, 2, .8), (3, 1, .8)]) if not G.at(63, 1) - .1 < q.t < G.at(65, 1) - .1]
    return music_box(G, tune, left, seed=134)


T = table_track('waltz', G, CHORDS, 'A minor', (1, 33, 17, 49), dict(bass=bass, drums=groove, keys=keys, pluck=pluck, bells=bells_, pad=pad, hum=hum_, box=box))
if __name__ == '__main__':
    main(T)
