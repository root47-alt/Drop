"""Results. win and lose are the two halves of the hook (hook.json), played by the band of the soundtrack (music_band.py: CC0 and MIT samples).
If the sample libraries are not there, small synthetic instruments take over. Nothing here steps from B down to A: that belongs to MOONRISE.
"""
import numpy as np

from sfx_core import MAINS, Mix, N, SR, T, burst, colour, curve, db, decay, drift, fades, hook, hz, lag, lp, modes, norm, pulse, room, stereo, svf
from sfx_cards import FX, fx, near
from sfx_matter import BELL, air, bell, crackle, filament, finger, flutter, friction, glass, harpsichord, mains, musicbox, pluck, snap, spring, switch, wood

try:
    import music_band as B
    from music_core import Note
    BAND = B.s_harpsi('ital') is not None
except Exception as e:                                         # noqa: BLE001  (missing libraries, missing soundfonts)
    print('  (no sample libraries, results use synthetic instruments:', type(e).__name__, e, ')')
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
            s = {'harpsi': lambda: harpsichord(hz(p), d * BEAT + .1, v, r), 'lute': lambda: harpsichord(hz(p), d * BEAT + .1, v, r, .3, .35), 'bells': lambda: musicbox(hz(p), 1.6, v, r), 'upright': lambda: pluck(hz(p), d * BEAT + .15, v, r), 'pizz': lambda: pluck(hz(p), .35, v, r)}[who]()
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


@fx('lose', peak=-5, loud=-17, floor=-50, fout=.2, firm=0)
def lose(v, r):
    """The honest half, winding down. Every note lets go of its pitch, and the last one is a bulb."""
    L = 2.42
    J = jingle('lose')
    ln = [b - a for (a, _), (b, _) in zip(J, J[1:])] + [1.35]
    m = Mix(L, 2)
    for i, ((b, p), d) in enumerate(zip(J, ln)):
        sec = d * BEAT
        last = i == len(J) - 1
        droop = 85 if last else (38, 30, 55, 60, 70)[i]
        t0 = sec * (.12 if last else .45)

        def bend(t, sec=sec, droop=droop, t0=t0, last=last):
            u = np.clip((t - t0) / (sec - t0), 0, 1)
            return 55 * np.exp(-t / .028) - droop * u ** (1.3 if last else 1.8)

        n = N(sec + .05)
        gate = np.clip((sec + .05 - T(n)) / .07, 0, 1) if not last else np.clip((sec + .05 - T(n)) / .30, 0, 1)
        for oct_, g, pan in ((12, -6, .12), (0, -9, -.12)):
            m.add(musicbox(hz(p + oct_), sec + .05, 1, r, bend=bend, soft=.35) * gate, b * BEAT + .004 * i, g, pan)
    m.add(play('lute', [(b, min(d, 1.0) * .8, p, (.75, .6, .72, .74, .66, .7)[i]) for i, ((b, p), d) in enumerate(zip(J, ln))], L, 1), 0, 0)
    m.add(play('lute', [(3, .9, p, .55, dict(idx=i, of=4)) for i, p in enumerate((52, 56, 62, 65))], L, 2), .012, -4)      # E7 with a flat nine: a question with its shoes off
    m.add(play('upright', [(0, .95, 45, .78), (1, .9, 43, .6), (2, .92, 41, .78, dict(slide=1)), (3, 1.3, 40, .8, dict(slide=1))], L, 3), 0, 1)
    m.add(play('drums', [(1, .2, 'k', .5), (2, .2, 'k', .5)], L, 4, dusty=0), 0, 0)
    at = 3 * BEAT + .02                                                                                # tnk. The light goes with it
    m.add(filament(r, .6, 1320, 34, .40), at, -21, .2)
    m.add(glass(r, 3100, .10, .3, .8, .8), at, -21, .25)
    n = N(.62)
    h = mains(n, r, MAINS * 2 ** (-curve([(0, 0), (.08, .1), (.62, 1.5)], n, .03)), 1.1, .3)
    m.add(norm(svf(h, curve([(0, 2200), (.62, 180)], n), .7, 'low') * curve([(0, 0), (.02, 1), (.12, .8), (.62, 0)], n, .012)), at, -20, .1)
    return room(m.out, -26, 'bedroom')[:N(L)]


@fx('called', peak=-5, loud=-17, firm=0)
def called(v, r):
    """CAUGHT. The card is slapped down, the harpsichord points at her, and she is all wings and no answer."""
    L = 1.0
    m = Mix(L, 2)
    m.add(snap(r, .8, .95, low=2), 0, -6)
    ch = [(0, .30, p, .92, dict(idx=i, of=4, roll=0)) for i, p in enumerate((52, 64, 68, 74))]          # E7
    m.add(play('harpsi', ch + [(0, .30, 79, .95)], L, 1, wet=.14, hall=.02), 0, 0)
    m.add(play('bells', [(0, .5, 79, .9), (0, .5, 86, .7)], L, 2, wet=.15, hall=.05), 0, 0)
    m.add(play('upright', [(0, .32, 40, .85)], L, 3), 0, 0)
    n = N(.52)                                                                                         # flusterflusterfluster
    rate = curve([(0, 27), (.22, 22), (.52, 11)], n)
    e = curve([(0, 0), (.03, 1), (.25, .75), (.52, 0)], n, .015)
    ph = np.cumsum(rate) / SR
    ch_ = np.clip(np.sin(2 * np.pi * ph), 0, 1) ** 1.5
    for pan in (-.45, .45):
        m.add(norm(air(n, r, 380 + 420 * ch_, e * (.12 + ch_), .75, .35, dust=.2)), .135, -13, pan)
    m.add(norm(flutter(n, r, rate, e, .6)), .135, -17, .1)
    m.add(bell(r, BELL, .35, ((0, .8), (.07, .5), (.125, .9), (.21, .4), (.30, .3)), .6, .9), .15, -21, -.15)
    for i, t in enumerate((.20, .29, .36, .47, .58)):                                                  # one pinch of dust shakes loose
        m.add(musicbox(hz((107, 103, 100, 98, 95)[i]), .2, 1, r, soft=1), t, -25 - i, r.uniform(-.7, .7))
    return near(m.out, -20)[:N(.92)]


@fx('reward', peak=-5, loud=-18, floor=-52, fout=.15, firm=0)
def reward(v, r):
    """Something nice is put into your hand. Warm, open, no fanfare."""
    L = 1.55
    m = Mix(L, 2)
    up = (60, 64, 67, 71, 76)                                                                          # C with a major seventh, E on top
    m.add(play('bells', [(i * .085, 1.6 - i * .085, p + 12, .62 + .05 * i) for i, p in enumerate(up)], L, 1, wet=.2), 0, 0)
    m.add(play('lute', [(i * .085, 1.0, p, .55) for i, p in enumerate(up[:4])], L, 2), 0, -5)
    m.add(play('upright', [(0, 1.5, 48, .72)], L, 3, slap=.2), 0, -3)
    for i in range(12):
        u = i / 11
        m.add(musicbox(hz((95, 100, 103, 107)[int(r.integers(4))]) * 2 ** (r.normal(0, 12) / 1200), .25, 1, r, soft=1), .20 + .55 * u + r.uniform(0, .03), -27 - 6 * u, r.uniform(-.8, .8))
    n = N(.9)
    s = colour(n, r, [(1500, -30), (3500, -10), (6500, 0), (10500, -7), (15000, -22)])
    m.add(norm(s * pulse(n, .22, .22, .65, 1.5)), .05, -36)
    return m.out[:N(1.35)]


@fx('trick', peak=-6, loud=-19, firm=0)
def trick(v, r):
    """The note that lies, the note it wanted to be, and a cork."""
    L = .85
    m = Mix(L, 2)
    m.add(play('pizz', [(0, .22, 61, .8), (.25, .5, 62, .9)], L, 1), 0, 0)
    m.add(play('upright', [(.0, .2, 49, .7), (.25, .45, 50, .75)], L, 2, slap=.3), 0, -3)
    k = N(.12)
    t = T(k)
    ph = 2 * np.pi * np.cumsum(390 * 2 ** (1.25 * (1 - np.exp(-t / .013)))) / SR
    at = .315
    m.add(norm((np.sin(ph) + .3 * np.sin(2.02 * ph)) * np.exp(-t / .021) * np.clip(t / .0012, 0, 1)), at, -10, .12)
    m.add(norm(burst(.04, r, [-34, -26, -14, -6, -1, 0, -5, -13], [18, 18, 14, 11, 8, 6, 4, 3])), at, -21, .12)
    for i, (nte, g) in enumerate(((93, -20), (98, -22), (105, -25))):
        m.add(musicbox(hz(nte), .35, 1, r, soft=1), at + .035 + .04 * i, g, -.4 + .4 * i)
    return near(m.out, -21)[:N(.80)]


@fx('double', peak=-6, loud=-19, firm=0)
def double(v, r):
    """Two lights? One bulb, one more bulb, and somebody's pulse under the table."""
    m = Mix(1.2, 2)
    for i, (t, nte, f, pan) in enumerate(((0, 88, 2950, -.3), (.24, 95, 3500, .3))):
        m.add(switch(r, 1.05 + .1 * i, .05), t, -17, pan)
        m.add(glass(r, f, .16, .4, .9, .7), t + .004, -10, pan)
        m.add(filament(r, .5, 1450 + 180 * i, 44, .28), t + .004, -18, pan)
        for c, g in ((0, 0), (5, -5)):
            m.add(musicbox(hz(nte) * 2 ** (c / 1200), .9, 1, r, soft=.85), t + .005, -8 + g, pan * .5)
        m.add(musicbox(hz(nte - 12), .9, 1, r, soft=.9), t + .005, -14, pan * .5)
    for t, g in ((.0, -7), (.24, -5), (.40, -11)):
        n = N(.24)
        q = T(n)
        ph = 2 * np.pi * np.cumsum(82.4 * (1 + 1.1 * np.exp(-q / .013))) / SR
        m.add(norm((np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.exp(-q / .036) * np.clip(q / .003, 0, 1)), t, g)
        m.add(norm(modes(n, [247, 370, 520], [.05, .04, .03], [1, .7, .4]) * np.clip(q / .003, 0, 1)), t, g - 5)
    return near(m.out, -18)[:N(1.0)]
