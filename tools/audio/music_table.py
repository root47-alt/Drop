"""What the three pieces of the card table have in common: how they are written down, and how their layers are weighed.

A piece has eight layers of the same length. While she gets dizzier, the game takes the band apart (src/table/tipsy.ts):

    cool        bass drums keys pluck pad      everything tight
    pink        + bells
    giggling    the drums fall behind, she begins to hum along
    double      the bass is gone, the keys sway in pitch
    nearly out  only the music box and her humming

So `box` never plays together with the band. It has to carry the tune alone, with her `hum` beside it.
Falling behind and swaying is done by the game (src/engine/audio/loose.ts), not in the files.
"""
from music_band import *
from music_check import chord
from music_core import *
from music_kitchen import Track, main

BAND = ['bass', 'drums', 'keys', 'pluck', 'bells', 'pad']
# The game puts these on their places on the stage (`pan` in the sidecar): one channel is half the download and half the memory.
ONE_CHANNEL = ('bass', 'pluck', 'bells', 'hum', 'box')
PLACES = {'pluck': -.3, 'bells': .34, 'box': .1}
STEP = {'X': .92, 'x': .72, 'o': .5, '-': .32}


def harmony(text, beats):
    """'Dm9 | Em7b5 A7b9' becomes one chord for every beat, the way music_check reads it. The chords of a bar share its beats."""
    rows = []
    for bar in text.replace('\n', '|').split('|'):
        chords = bar.split()
        rows += [' '.join(c for c in chords for _ in range(beats // len(chords)))] if chords else []
    return '|'.join(rows)


def sequencer(grid, first, count, **rows):
    """A step sequencer with two steps to a beat. rows: K='x..o|x...' is a line of two bars, a line that is too short starts again.
    X hard, x normal, o soft, - barely, anything else is a rest. Returns the notes of `count` bars from bar `first` on."""
    notes = []
    for letter, line in rows.items():
        patterns = [p.strip() for p in line.split('|')]
        for i in range(count):
            for step, mark in enumerate(patterns[i % len(patterns)]):
                if mark in STEP:
                    notes.append(Note(grid.at(first + i, 1 + step / 2), .1, letter, STEP[mark]))
    return notes


def spelled(name_):
    """'Em7b5' -> (pitch class of the root, of the third, of the fifth or what stands in for it)."""
    tones, bass = chord(name_)
    root = midi(re.match(r'[A-G][#b]?', name_)[0] + '4') % 12
    third = next((root + i) % 12 for i in (3, 4, 5, 2) if (root + i) % 12 in tones)
    fifth = next((root + i) % 12 for i in (7, 6, 8) if (root + i) % 12 in tones)
    return root, third, fifth


def broken_chords(grid, chords, figure, low='C4', vel=.42):
    """The left hand of a music box. figure: [(beat, 0 root 1 third 2 fifth, beats)], every note as close above `low` as it goes."""
    rows, notes, floor = [bar.split() for bar in chords.split('|')], [], midi(low)
    for i, row in enumerate(rows):
        for beat, tone, length in figure:
            pitch = spelled(row[int(beat - 1)])[tone]
            notes.append(Note(grid.at(i + 1, beat), length * grid.beat, floor + (pitch - floor) % 12, vel))
    return notes


def gears(grid, seed, per_beat=2):
    """The works of a music box: a tooth of the wheel on every step, no two alike."""
    r, out = rng('gears', seed), np.zeros((grid.n + SR, 2))
    count = int(grid.bars * grid.meter * per_beat)
    for i in range(count):
        length = N(.012)
        tick = r.standard_normal(length) * np.exp(-np.arange(length) / SR / .0016)
        at = N(i * grid.len / count + abs(r.normal(0, .003)))
        out[at:at + length] += (tick * r.uniform(.3, 1) * (1.5 if i % 8 == 0 else 1))[:, None]
    return around(fold(out, grid.n), lambda x: hp(lp(x, 7000), 1800)) * .012


def music_box(grid, tune, left_hand, seed, tired=9.0):
    """An old music box: the comb is not quite in tune with itself, and the spring runs down and is wound up again (`tired` cents)."""
    n = grid.n
    notes = feel(tune, 'box', late=.006, jitter=.011, vj=.06, drift=.012, seed=seed)
    notes += feel(left_hand, 'boxleft', late=.012, jitter=.011, vj=.06, drift=.012, seed=seed)
    y = toys(notes, n, seed, 'box', ring=3.6, scatter=7, spread=.2) + gears(grid, seed)
    y = around(y, lambda x: eq(hp(x, 220, 2), (900, 1.5, .8), ('hi', 7500, -3)))
    y = warp(y, wobble(n, seed, wow=tired, flutter=1.4))
    return space(space(y, .22, 'bedroom', lo=300), .20, 'hall', lo=500)


def table_track(name_, grid, chords, key, doors, layers):
    """layers: {name: function}, all eight of them. The band is mixed to -18 LUFS, the music box and the hum stand beside it.
    doors: the bars in which a round may begin. Every round takes the next one, so that nobody hears the same first minute all night long."""
    weights = dict(bass=-23, drums=-24, keys=-25, pluck=-25, bells=-28.5, pad=-30.5, hum=-26, box=-24)
    stems = {s: (fn, weights[s]) for s, fn in layers.items()}
    return Track(name_, grid, stems, tape=(3.0, .7), full=BAND, chords=chords, key=key, quality=5, mono=ONE_CHANNEL,
                 alone=(), info={'swing': grid.swing, 'pan': PLACES, 'doors': [round(grid.at(bar, 1), 4) for bar in doors]}, ceil=-3.4)
