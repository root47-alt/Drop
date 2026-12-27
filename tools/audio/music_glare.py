#!/usr/bin/env python3
"""GLARE. The table, last nights: a synthesizer that has had too much light. E minor, 125 BPM, 48 bars.

The grid counts eighth notes, `&` is a sixteenth. Three wheels turn at different speeds: the sparks repeat after seven sixteenths,
the bells ring on every third eighth, the band counts to four. So hardly any bar is like the one before, although everybody plays something simple.
A    (1-8)    the riff in threes: B E D, B G A
A'   (9-16)   an octave on top, and the bass walks under it
B    (17-24)  the moth flies: one long line that climbs to a high B
A''  (25-32)  the riff again, now it dances
C    (33-40)  the plug is pulled. A glow, a hum (E A C, E A C#, D B), and the light comes back
D    (41-48)  everything at once, the chords change twice as fast
"""
from music_hum import hum
from music_synth import *
from music_table import *

G = Grid(250, 48, meter=8, swing=.53)
n = G.n
CHORDS = harmony("""
Em9 | Em9 | Cmaj9 | Cmaj9 | Am9 | Am9 | B7sus | B7b9
Em9 | Em9/D | Cmaj9 | Cmaj9 | Am9 | A7/C# | B7sus | B7b9
Cmaj9 | D13 | Bm7 | Em9 | Am9 | D13 | Gmaj9 | B7b9/D#
Em9 | Em9/D | Cmaj9 | Cmaj9 | Am9 | A7/C# | B7sus | B7b9
Am9 | Am9 | A7/C# | D13 Bm7 | Am9 | Am9 | A7/C# | D13 B7b9
Em9 | Cmaj9 | Am9 | B7b9 | Em9 | Cmaj9 | Am9 D13 | B7sus B7b9
""", 8)

RIFF = """
1 B4 1.4 !, 2& E5 1.4, 4 D5 .9, 5 B4 1.4 !, 6& G4 1.4, 8 A4 .9
1 B4 2.4 !, 4 A4 .9, 5 G4 1.4, 6& F#4 1.4, 8 E4 .9
1 B4 1.4 !, 2& E5 1.4, 4 D5 .9, 5 B4 1.4 !, 6& G4 1.4, 8 A4 .9
1 G4 2.4 !, 4 E4 .9, 5 D4 1.4, 6& E4 1.4, 8 G4 .9
1 C5 1.4 !, 2& E5 1.4, 4 D5 .9, 5 C5 1.4 !, 6& A4 1.4, 8 B4 .9
1 C5 2.4 !, 4 B4 .9, 5 A4 1.4, 6& G4 1.4, 8 E4 .9
1 F#4 1.4 !, 2& B4 1.4, 4 A4 .9, 5 F#4 1.4 !, 6& E4 1.4, 8 F#4 .9
1 D#5 2.4 !, 4 C5 .9, 5 A4 1.4, 6& F#4 1.4, 8 D#4 .9
"""
RIFF_WARM = RIFF.replace('1 C5 2.4 !', '1 C#5 2.4 !')     # over A7
RIFF_IN_A_HURRY = """
1 B4 1.4 !, 2& E5 1.4, 4 D5 .9, 5 B4 1.4 !, 6& G4 1.4, 8 A4 .9
1 B4 1.4 !, 2& E5 1.4, 4 D5 .9, 5 B4 1.4 !, 6& G4 1.4, 8 B4 .9
1 C5 1.4 !, 2& E5 1.4, 4 D5 .9, 5 C5 1.4 !, 6& A4 1.4, 8 B4 .9
1 A4 1.4 !, 2& D#5 1.4, 4 C5 .9, 5 A4 1.4 !, 6& F#4 1.4, 8 A4 .9
1 B4 1.4 !, 2& G5 1.4, 4 F#5 .9, 5 E5 1.4 !, 6& D5 1.4, 8 B4 .9
1 B4 1.4 !, 2& G5 1.4, 4 E5 .9, 5 D5 1.4 !, 6& B4 1.4, 8 G4 .9
1 C5 1.4 !, 2& A5 1.4, 4 G5 .9, 5 F#5 1.4 !, 6& E5 1.4, 8 D5 .9
1 E5 1.4 !, 2& F#5 1.4, 4 E5 .9, 5 D#5 1.4 !, 6& C5 1.4, 8 A4 .9
"""
FLIGHT = """
1 E5 5.95 !, 7 D5 1.95
1 F#5 3.95, 5 E5 1.95, 7 D5 1.8
1 D5 5.95 !, 7 B4 1.95
1 B4 3.95, 5 D5 1.95, 7 E5 1.8
1 G5 5.95 !, 7 E5 1.95
1 F#5 3.95, 5 A5 1.95, 7 F#5 1.8
1 B5 5.95 !, 7 A5 1.95
1 A5 2.95, 4 F#5 .95, 5 D#5 2.95, 8 F#5 .8
"""

# How the bass pumps, one bar for every chord: 3+3+2 with an octave in the hole.
PUMP = {
    'Em9': ('E2', 'E3', 'B2', 'D3'), 'Em9/D': ('D2', 'D3', 'B1', 'D2'), 'Cmaj9': ('C2', 'C3', 'G2', 'B1'), 'Am9': ('A1', 'A2', 'E2', 'G2'),
    'A7/C#': ('C#2', 'C#3', 'E2', 'A1'), 'B7sus': ('B1', 'B2', 'F#2', 'A2'), 'B7b9': ('B1', 'B2', 'D#2', 'F#2'), 'B7b9/D#': ('D#2', 'D#3', 'F#2', 'B1'),
    'D13': ('D2', 'D3', 'A2', 'F#2'), 'Bm7': ('B1', 'B2', 'F#2', 'D2'), 'Gmaj9': ('G1', 'G2', 'D2', 'B1'),
}
PULLED = """
1 A1 7.4 ? | . | 1 C#2 7.4 ? | 1 D2 3.8 ?, 5 B1 3.4 ?
1 A1 7.4 ? | 5 A1 1.9 ??, 7 A1 1.9 ?? | 1 C#2 1.4 ??, 3 C#2 1.4 ??, 5 C#2 1.4 ?, 7 C#2 1.4 ? | 1 D2 .8 ?, 2 D2 .8 ?, 3 D2 .8 ?, 4 D2 .8, 5 B1 .8, 6 B1 .8, 7 D#2 .8 !, 8 F#2 .8 !
"""

# The steps of the ladder the sparks climb on, and what the glow holds.
LADDER = {
    'Em9': 'E4 G4 B4 D5 F#5', 'Em9/D': 'D4 G4 B4 D5 F#5', 'Cmaj9': 'E4 G4 B4 D5 E5', 'Am9': 'E4 A4 C5 E5 G5', 'A7/C#': 'E4 G4 A4 C#5 E5', 'B7sus': 'E4 F#4 A4 B4 E5',
    'B7b9': 'D#4 F#4 A4 C5 D#5', 'B7b9/D#': 'D#4 F#4 A4 C5 D#5', 'D13': 'D4 F#4 A4 C5 E5', 'Bm7': 'D4 F#4 A4 B4 D5', 'Gmaj9': 'D4 G4 B4 D5 F#5',
}
ZIGZAG = (0, 2, 1, 3, 2, 4, 3)
GLOW = {
    'Em9': 'G3 B3 D4 F#4', 'Em9/D': 'G3 B3 D4 F#4', 'Cmaj9': 'G3 B3 D4 E4', 'Am9': 'G3 C4 E4 B4', 'A7/C#': 'G3 A3 C#4 E4', 'B7sus': 'F#3 A3 B3 E4',
    'B7b9': 'F#3 A3 C4 D#4', 'B7b9/D#': 'F#3 A3 C4 D#4', 'D13': 'F#3 A3 C4 E4', 'Bm7': 'F#3 A3 B3 D4', 'Gmaj9': 'F#3 A3 B3 D4',
}
RINGING = {
    'Em9': 'B5 F#6 D6', 'Em9/D': 'B5 F#6 D6', 'Cmaj9': 'B5 E6 G6', 'Am9': 'C6 E6 G6', 'A7/C#': 'C#6 E6 G6', 'B7sus': 'B5 E6 F#6', 'B7b9': 'A5 D#6 F#6', 'B7b9/D#': 'A5 D#6 F#6',
    'D13': 'A5 E6 F#6', 'Bm7': 'B5 D6 F#6', 'Gmaj9': 'B5 D6 F#6',
}

# A lamp hums in E: (bar, eighth, how long in eighths, side). It goes out for a moment whenever the chord wants a D sharp.
LAMP = [(1, 1, 56, -1), (9, 1, 56, 1), (17, 1, 56, -1), (25, 1, 56, 1), (33, 1, 60, -1), (41, 1, 24, 1), (45, 1, 28, -1)]

HUM = """
.|.|.|.|.|.|.|.
1 B3 1.45, 2& E4 1.45, 4 D4 .95, 5 B3 3.2 br=1
.
1 B3 1.45, 2& E4 1.45, 4 D4 .95, 5 B3 3.2 br=1
.
1 C4 1.45, 2& E4 1.45, 4 D4 .95, 5 C4 3.2 br=1
.
1 B3 1.45, 2& F#4 1.45, 4 E4 .95, 5 B3 3.2 br=1
1 A3 1.45, 2& F#4 1.45, 4 E4 .95, 5 D#4 2.8 br=1
1 E4 5.95 ! style=open, 7 D4 1.95 | 1 F#4 3.95, 5 E4 1.95, 7 D4 1.5 br=1 | 1 D4 5.95, 7 B3 1.95 | 1 B3 3.95, 5 D4 1.95, 7 E4 1.5 br=1
1 G4 5.95 !, 7 E4 1.95 | 1 F#4 3.95, 5 A4 1.95, 7 F#4 1.5 br=1 | 1 G4 5.95 !, 7 F#4 1.95 | 1 F#4 3.95, 5 D#4 2.8 br=1
1 B3 1.45, 2& E4 1.45, 4 D4 .95, 5 B3 3.2 br=1
.
1 B3 1.45, 2& E4 1.45, 4 D4 .95, 5 B3 3.2 br=1
.
1 C4 1.45, 2& E4 1.45, 4 D4 .95, 5 C4 3.2 br=1
.
1 B3 1.45, 2& F#4 1.45, 4 E4 .95, 5 B3 3.2 br=1
1 A3 1.45, 2& F#4 1.45, 4 E4 .95, 5 D#4 2.8 br=1
1 E4 1.95 style=soft, 3 A3 1.95, 5 C4 7.6 ! | 5 E4 1.95, 7 A3 1.95 | 1 C#4 7.8 ! | 1 D4 3.9, 5 B3 3.2 end=lift
1 E4 1.95 style=soft, 3 A3 1.95, 5 C4 7.6 ! | 5 E4 1.95, 7 A3 1.95 | 1 C#4 7.8 ! | 1 D4 3.9, 5 B3 3.0 end=lift
1 B3 1.45, 2& E4 1.45, 4 D4 .95, 5 B3 3.6 | 1 B3 1.45, 2& E4 1.45, 4 D4 .95, 5 B3 3.0 br=1 | 1 C4 1.45, 2& E4 1.45, 4 D4 .95, 5 C4 3.6 | 1 A3 1.45, 2& D#4 1.45, 4 C4 .95, 5 A3 3.0 br=1
1 B3 1.45, 2& G4 1.45, 4 F#4 .95, 5 E4 3.6 | 1 B3 1.45, 2& G4 1.45, 4 E4 .95, 5 D4 3.0 br=1 | 1 C4 1.45, 2& A4 1.45, 4 G4 .95, 5 F#4 3.6 | 1 E4 3.8, 5 D#4 2.9 br=1
"""

ROWS = [bar.split() for bar in CHORDS.split('|')]
SECTIONS = (1, 9, 17, 25, 33, 41)


def pumping(first, last):
    """The bass of these bars, out of the chords."""
    text = []
    for row in ROWS[first - 1:last]:
        (a, high, fifth, step), (b, _, fifth2, step2) = PUMP[row[0]], PUMP[row[4]]
        text.append(f'1 {a} 1.2 !, 2& {a} .5 ?, 4 {high} .5 ?, 5 {b} 1.2, 6& {fifth2 if b != a else fifth} .9, 8 {step2 if b != a else step} .7 ?')
    return bars(G, '|'.join(text), start=first, vel=.72)


def sparks():
    """Seven steps up and down the ladder of the chord, sixteen to the bar. The first of the seven is louder, so the accent wanders."""
    notes = []
    for bar, row in enumerate(ROWS, 1):
        since = bar - max(s for s in SECTIONS if s <= bar)
        for step in range(16):
            k = (since * 16 + step) % 7
            ladder = LADDER[row[step // 2]].split()
            loud = .66 if k == 0 else .5 if k in (2, 5) else .4
            notes.append(Note(G.at(bar, 1 + step / 2), .5 * G.beat, midi(ladder[ZIGZAG[k]]), loud, pan=.34 * (-1) ** k))
    return notes


def in_bars(notes, *spans):
    return [q for q in notes if any(G.at(a, 1) - .02 <= q.t < G.at(b + 1, 1) - .02 for a, b in spans)]


def bass():
    pump = pumping(1, 32) + pumping(41, 48)
    low = pump + bars(G, PULLED, start=33, vel=.72)
    return synth(low, n, 'rubber', 141) + .55 * upright(pump, n, seed=142, late=.004, slap=.5, sus=.8)


def groove():
    """A drum machine somebody built out of things from the bedroom."""
    step = dict(K='X..-......x.....|X..-......x..-..', n='....x.......x...', s='.......-.-......|.......-.-.....-', h='o.x.o.x.o.x.o.x.', c='-.--.-.--.--.-.-', t='................|..............o.')
    walk = step | dict(K='X..-..x...x.....|X..-..x...x..-..', S='....o.......o...', o='..............-.', a='....-.......o...')
    fly = dict(K='X.......x.-.....|X.......x.....-.', x='....x.......x...', y='o.-.o.-.o.-.o.-.', b='..-...-...-...-.', c='-.--.-.--.--.-.-')
    dance = walk | dict(K='X...o...X...o...|X...o...X...o.-.', a='....o.......x...', o='..o...o...o...o.', h='o...o...o...o...')
    pulled = dict(u='o...............|................', t='........-.......|................|..-.............|............-...')
    back = dict(s='o.-.o.-.o.-.o-o-|o-o-o-o-ooooxxxx', c='-...-...-...-...|-.-.-.-.oooooooo', K='x.......x.......|x...x...x.x.x.x.')
    fill = dict(K='X..-..x.........', S='....x..o..o.x.xo', h='o.x.o.x.........', p='........o.......', P='..........o.....')
    seq = lambda first, count, rows: sequencer(G, first, count, **rows)
    notes = seq(1, 7, step) + seq(8, 1, fill) + seq(9, 7, walk) + seq(16, 1, fill) + seq(17, 7, fly) + seq(24, 1, fill)
    notes += seq(25, 7, dance) + seq(32, 1, dict(K='X...x...X.......', S='....x...........', a='....x...........', t='..........x.o.-.')) + seq(33, 6, pulled) + seq(39, 2, back)
    notes += seq(41, 7, dance | dict(B='....-.......-...', k='..-..-....-..-..')) + seq(48, 1, fill) + seq(41, 1, dict(r='o...............', y='x...............')) + seq(17, 1, dict(r='o...............'))
    return drums(notes, n, seed=143, late={'S': .006, 'n': .006, 'a': .008, 'h': -.002}, wet=.14, crush=.5, tone=14000, dusty=.7)


def keys():
    """The sparks. They burn low in the beginning, brighter each time, and nearly go out when the plug is pulled."""
    light = breathing(G, [(1, .75), (8, 1.1), (16, 1.5), (17, 1.0), (24, 1.35), (32, 1.7), (33.5, .42), (37, .5), (40.8, 1.9), (44, 1.5), (48, 1.7)])
    quiet = [q.copy(v=q.v * (.62 if G.at(33, 1) - .02 <= q.t < G.at(40, 1) else 1)) for q in sparks()]
    return space(chorus(synth(quiet, n, 'sparks', 144, light), 145), .16, 'plate', lo=400)


def tune_(octave=0):
    riff = bars(G, RIFF, tr=octave, vel=.72)
    again = bars(G, RIFF_WARM, start=9, tr=octave, vel=.72) + bars(G, RIFF_WARM, start=25, tr=octave, vel=.76)
    return riff + again + bars(G, RIFF_IN_A_HURRY, start=41, tr=octave, vel=.78)


def flight(octave=0):
    return bars(G, FLIGHT, start=17, tr=octave, vel=.76)


def pluck():
    """The riff is plucked, with a square wave leaning on it. The flight is the synthesizer alone."""
    high = in_bars(tune_(12), (9, 16), (25, 32), (41, 48))
    wire = synth(tune_(), n, replace_patch('sparks', cutoff=900, decay=.3, sustain=.25, width=0), 146) + synth([q.copy(v=q.v * .5) for q in high], n, 'sparks', 147)
    line = synth(flight() + [q.copy(m=q.m - 12, v=q.v * .55) for q in flight()], n, 'moth', 148)
    return pizz(tune_(), n, seed=149, wet=.22, side=0) + 1.5 * space(wire, .16, 'plate', lo=400) + 2.4 * space(line, .3, 'hall', lo=350)


def replace_patch(name_, **changes):
    from dataclasses import replace
    return replace(PATCHES[name_], **changes)


def ringing():
    """A bell on every third eighth note, whatever the bar line says."""
    notes = []
    for i, eighth in enumerate(range(0, G.bars * 8, 3)):
        bar, beat = eighth // 8, eighth % 8
        row = RINGING[ROWS[bar][beat]].split()
        soft = .30 if bar < 8 or 32 <= bar < 40 else .42
        notes.append(Note(G.at(bar + 1, beat + 1), 1.5 * G.beat, midi(row[i % 3]), soft + (.08 if i % 3 == 0 else 0)))
    return notes


def bells_():
    notes = [q for q in ringing() if not G.at(33, 1) - .1 < q.t < G.at(37, 1)]
    return bells(notes, n, seed=150, glock=.1, hall=.28, box=.5) + .5 * toys(notes, n, 151, 'glass', ring=1.8)


def pad():
    held = []
    for bar, row in enumerate(ROWS, 1):
        halves = [(1, row[0], 8 if row[4] == row[0] else 4)] + ([(5, row[4], 4)] if row[4] != row[0] else [])
        held += [Note(G.at(bar, beat), beats_ * G.beat, midi(m), .5 if i else .42, pan=(-.4, .4, -.15, .15)[i]) for beat, c, beats_ in halves for i, m in enumerate(GLOW[c].split())]
    light = breathing(G, [(1, .9), (16, 1.2), (24, 1.7), (32, 1.2), (34, 1.5), (40.5, 2.6), (42, 1.4)])
    glow = chorus(synth(held, n, 'glow', 152, light), 153, wet=.7)
    kicks = [G.at(b, beat) for b in list(range(1, 33)) + list(range(41, 49)) for beat in (1, 5)]
    lamp = buzz([Note(G.at(bar, beat), eighths * G.beat, midi('E3'), .5, pan=side * .4) for bar, beat, eighths, side in LAMP], n, 154, bright=1.1)
    return (space(glow, .3, 'hall', lo=300) * 1.6 + lamp * .35) * pump(n, kicks, .28, .16, n_loop=n)[:, None]


def hum_():
    return hum(bars(G, HUM, vel=.7, gate=.98), n, 'soft', seed=155, double=.3, wet=.18, hall=.28)


def box():
    """The riff and the flight on the music box. While she hums it only plays what the bells play."""
    glimmer = [q.copy(v=.5) for q in in_bars(ringing(), (33, 40))]
    left = [q for q in broken_chords(G, CHORDS, [(1, 0, 2), (4, 2, 1), (5, 1, 2), (7, 2, 1)])]
    return music_box(G, tune_(12) + flight(12) + glimmer, left, seed=156)


T = table_track('glare', G, CHORDS, 'E minor', (1, 17, 41, 9, 25), dict(bass=bass, drums=groove, keys=keys, pluck=pluck, bells=bells_, pad=pad, hum=hum_, box=box))
if __name__ == '__main__':
    main(T)
