#!/usr/bin/env python3
"""The hook. Everything in MOTH GIRL BLACKOUT is made of these eight notes. Run this file to (re)write hook.json.

    beat   1     &    2 . . .   4     &    1 . . .   3      4      (1)
           E4    A3   C4------  E4    A3   C#4-----  D4     B3----  (A3)
           hm -  m  - hmmm      hm -  m  - hmmm      hm     hmmm    ...

Why this one:
* Three little calls. Each one drops by a third (E-C, E-C#, D-B), the interval people use to call a name through a house.
  The quick low A in the middle makes it a shrug: a closed-mouth "I dunno".
* She says the same thing twice, and the second time it is a tiny bit too sweet. C# instead of C: a painted smile in a minor tune.
  That is the lie, and it sits on the strongest beat of the whole phrase so that nobody can miss it.
* 3 beats + 3 beats + 2 beats. Easy to tap (x x X - - -  x x X - - -  X - X -), but the accent falls on 2, then on 1, then on 3.
* The pattern is three groups of three with the last note missing. The hole is on a downbeat, so everybody hears it.
  She brushes past home (the short low A) twice and never stays.
* Range: a fifth (220 to 330 Hz), exactly her speaking voice. The scale steps are mi la do / mi la do# / re ti / (la).
* A is also the pitch light bulbs buzz at (110 Hz in this world), so home is the lamp.
* In MOONRISE the ninth note lands on an A major chord. The wrong note was the third of the right chord all along.
* The bass under it walks down A G F E while the long notes creep up C C# D: a lament wearing a party hat.
"""
import json, pathlib

TEMPO, SWING = 112.0, 0.63          # swing = where the second eighth sits inside a beat (0.5 straight, 0.667 triplet)
HOOK = [  # midi, start in eighths (straight grid), length in eighths
    (64, 0, 1), (57, 1, 1), (60, 2, 4),
    (64, 6, 1), (57, 7, 1), (61, 8, 4),
    (62, 12, 2), (59, 14, 2),
]
NINTH = (57, 16, 6)

# Every candidate that was tried, transposed to A minor. 'x' marks the wrong note. Kept so nobody walks the same road twice.
CANDIDATES = [
    ('ladder',        'E3 A3 C4- E3 A3 C#4x- D4 B3',       'Starts 5-1-b3 upwards. On a celesta in three-four that is a famous owl. Out.'),
    ('la-dee-da',     'A3 E4 C4- A3 E4 C#4x- D4 B3',       'Lovely shrug, but the second group is 1-5-3: slowly hummed it turns into a very famous wedding song. Out.'),
    ('tiptoe',        'A3 B3 C4- A3 B3 C#4x- D4 B3',       'Only steps. A singing lesson for burglars, nothing sticks. Out.'),
    ('nyah nyah',     'C4 C4 A3- C#4x C#4x A3- D4 B3',     'Two wrong notes, and it sits down at home twice, so nothing is missing at the end. Out.'),
    ('stairs down',   'E4 C4 A3- E4 C#4x A3- D4 B3',       'Good calls, but the long notes are home. The ninth note would be no news. Out.'),
    ('mirror',        'A3 C4 E4- E4- C#4x A3 D4 B3',       'Up in minor, down in major. Clever on paper, a bugle in the ear. Out.'),
    ('elise',         'E4 D#4x E4 C4 A3- C4 D4 B3',        'Wrong note as a neighbour of the fifth: everybody had that piano lesson. Out.'),
    ('cellar door',   'E4 C4 A3- D#4x C4 A3- D4 B3',       'Tritone instead of major third. Sounds evil, not fibbing. Out as hook, kept as the creeping line of the tension layer.'),
    ('detective',     'A3 B3 C4 E4 D#4x E4- C4 B3',        'Every cartoon burglar ever. The wrong note is only decoration. Out.'),
    ('long sigh',     'E4- C4 B3 C4 A3- C#4x D4- B3',      'The best tune of the losers, but you cannot tap it and the lie passes too fast. Its shape lives on in the B part.'),
    ('sixth',         'E3 C4 B3 G#3 A3 C#4x D4 B3',        'Starts with a jump of a sixth. A ballad, and nobody hits that in the shower. Out.'),
    ('two bits',      'A3 E3 E3 F3 E3- G#3x - -',          'The oldest unfinished joke in music. It belongs to a cartoon rabbit. Out (its knock survives in KNOCK KNOCK).'),
    ('circle',        'E4 A3 C4- E4 A3 C#4x- B3 G#3',      'Above home, below home, never home. Beautiful idea, but after the C# it is simply a major tune and the lie disappears. Out.'),
    ('drop',          'E4 A3 C4- E4 A3 C#4x- D4 G#3',      'Last step a falling tritone. Very gothic, hard to sing, and it nags when it comes back a hundred times. Out.'),
    ('the call',      'E4 A3 C4- E4 A3 C#4x- D4 B3 (A3)',  'KEPT.'),
]

NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def name(m): return f'{NAMES[m % 12]}{m // 12 - 1}'
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def swung(e, swing=SWING):
    """Position in beats of eighth number e with swing."""
    b, r = divmod(e, 2)
    return b + (swing if r >= 1 else 0) + (r - 1 if r > 1 else 0) if r in (0, 1) else b + r / 2


def data():
    def note(i, n):
        m, s, d = n; a, b = swung(s), swung(s + d)
        return {'n': i, 'name': name(m), 'midi': m, 'hz': round(hz(m), 2), 'beat': round(a, 4), 'beats': round(b - a, 4), 'beat_straight': s / 2, 'beats_straight': d / 2}
    n = [note(i + 1, x) for i, x in enumerate(HOOK)]; n[5]['wrong'] = True
    return {
        'about': 'The hook. Eight notes, never resolved. The ninth belongs to MOONRISE (and to KNOCK KNOCK) only: never put it in an effect, a hum or a jingle.',
        'tempo': TEMPO, 'swing': SWING, 'meter': '4/4', 'key': 'A minor', 'tonic': 'A3', 'tonic_midi': 57,
        'length_beats': 8, 'seconds': round(8 * 60 / TEMPO, 4),
        'notes': n, 'wrong_note': 6,
        'ninth': {**note(9, NINTH), 'only_in': ['moonrise', 'knock']},
        'tap': 'x x X - - - x x X - - - X - X -',
        'chords': [{'beat': 0, 'chord': 'Am', 'bass': 'A'}, {'beat': 4, 'chord': 'A7', 'bass': 'G'}, {'beat': 6, 'chord': 'Dm', 'bass': 'F'}, {'beat': 7, 'chord': 'E7', 'bass': 'E'}],
        'feel': 'Lazy: the long notes arrive 20 to 40 ms late, with a small slide up into them. The C# is held a little straighter and sweeter than everything else, as if nothing was wrong. The last note hangs, with a tiny lift at its end, like a question.',
        'scale': {'why': 'A dorian/natural mix that fits every bar of the duel tracks', 'names': ['A3', 'B3', 'C4', 'D4', 'E4', 'G4', 'A4', 'B4'], 'midi': [57, 59, 60, 62, 64, 67, 69, 71]},
        'jingles': {
            'win':  {'idea': 'The sweet half, going up, stopping on the step before home with a wink. Fast triplets at 112, bells and harpsichord.', 'names': ['E4', 'A4', 'C#5', 'E5', 'D5', 'B5'], 'midi': [64, 69, 73, 76, 74, 83], 'beats': [0, 0.333, 0.667, 1, 1.667, 2], 'chord_at_end': 'E9 (E G# B D F#)'},
            'lose': {'idea': 'The honest half, sagging. Every note slides down into the next one, the last one is a bulb going out.', 'names': ['E4', 'A3', 'C4', 'D#4', 'D4', 'B3'], 'midi': [64, 57, 60, 63, 62, 59], 'beats': [0, 0.63, 1, 2, 2.5, 3], 'chord_at_end': 'Fmaj7 (F A C E) or E7b9'},
        },
    }


if __name__ == '__main__':
    out = pathlib.Path(__file__).with_name('hook.json'); out.write_text(json.dumps(data(), indent=1) + '\n'); print(out); print(json.dumps(data()['notes'], indent=0)[:900])
    for c in CANDIDATES: print(f'{c[0]:12s} {c[1]:38s} {c[2]}')
