"""You have won: the first half of the hook (hook.json), played by the band of the soundtrack (music_band.py: CC0 and MIT samples).
If the sample libraries are not there, small synthetic instruments take over. Nothing here steps from B down to A: that belongs to MOONRISE.
"""
import numpy as np

from sfx_core import Mix, N, fades, hook, hz
from sfx_cards import fx
from sfx_matter import BELL, bell, harpsichord, musicbox, pluck, snap, spring

try:
    import music_band as B
    from music_core import Note
    BAND = B.s_harpsi('ital') is not None
except Exception as e:                                         # noqa: BLE001  (missing libraries, missing soundfonts)
    print('  (no sample libraries, `win` uses synthetic instruments:', type(e).__name__, e, ')')
    BAND = False

BEAT = 60 / hook()['tempo']
LONG = N(9.0)                                                  # the band plays loops; nine seconds leave room for every tail


def play(who, notes, sec, seed=0, **kw):
    """notes: (beat, beats, midi or drum letter, strength, extras...). Stereo, `sec` long, cut softly."""
    if BAND:
        q = [Note(b * BEAT + .05, d * BEAT, m, v, 0.0, **(x[0] if x else {})) for b, d, m, v, *x in notes]
        y = getattr(B, who)(q, LONG, seed=seed, **kw)[N(.05):N(.05 + sec)]
    else:
        m = Mix(sec, 2)
        for b, d, p, v, *x in notes:
            if isinstance(p, str):
                m.add(snap(np.random.default_rng(int(b * 100)), v, .8), b * BEAT, -14)
                continue
            r = np.random.default_rng(int(p))
            s = {'harpsi': lambda: harpsichord(hz(p), d * BEAT + .1, v, r), 'bells': lambda: musicbox(hz(p), 1.6, v, r), 'upright': lambda: pluck(hz(p), d * BEAT + .15, v, r)}[who]()
            m.add(s, b * BEAT, -12)
        y = m.out[:N(sec)]
    return fades(y, .0005, .12)


def jingle(name):
    j = hook()['jingles'][name]
    return list(zip(j['beats'], j['midi']))


@fx('win', peak=-4, loud=-15.5, floor=-52, fout=.25, firm=0)
def win(v, r):
    """The sweet half, going up in triplets. It stops on the step before home, waits a beat, and winks."""
    L = 2.42
    J = jingle('win')
    ln = [b - a for (a, _), (b, _) in zip(J, J[1:])] + [2.0]
    lead = [(b, d * .96, p, (.80, .72, .78, .92, .70, .95)[i]) for i, ((b, p), d) in enumerate(zip(J, ln))]
    m = Mix(L, 2)
    m.add(play('harpsi', lead, L, 1, wet=.16), 0, 0)
    m.add(play('harpsi', [(b, d, p - 12, v_ * .75) for b, d, p, v_ in lead[:3]], L, 2, wet=.16), 0, -6)
    m.add(play('bells', [(b, d, p + 12 if p < 80 else p, v_ * .9) for b, d, p, v_ in lead], L, 3, wet=.18), 0, 1)
    end = [(2, 1.9, p, .66, dict(idx=i, of=5)) for i, p in enumerate((52, 56, 62, 66, 71))]             # E9, rolled: everything but home
    m.add(play('harpsi', end, L, 4, wet=.16, roll=.021), 0, -3)
    m.add(play('upright', [(0, .60, 45, .80), (1, .55, 52, .72), (1.667, .30, 44, .62), (2, 1.9, 40, .92)], L, 5), 0, 1)
    m.add(play('drums', [(0, .2, 'k', .6), (.667, .2, 'k', .5), (1, .2, 'n', .85), (1.667, .2, 'k', .55), (2, .2, 'S', .60), (2, .2, 'T', .8)], L, 6, dusty=0), 0, 2)
    t = 3 * BEAT                                                                                       # the wink
    m.add(bell(r, BELL, .40, ((0, 1.0), (.066, .5)), .6, .8), t, -14, -.25)
    m.add(spring(r, 1100, 36, .085, .20, .34, .12), t + .004, -17, .3)
    return m.out[:N(L)]
