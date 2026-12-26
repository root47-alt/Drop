#!/usr/bin/env python3
"""Ears for somebody who cannot listen: chords bar by bar, layer prefixes, balance, loop seam, decoded files.

  python music_check.py duel            everything about one track, from the finished mp3 files
  python music_check.py duel bars       chord table, bar by bar and stem by stem
  python music_check.py all             short line per file
"""
import json, sys
import numpy as np
from scipy import signal
from music_core import *
from music_kitchen import bands

PREFIX = ['bass', 'pluck', 'keys', 'drums', 'bells']
CH = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'mM7': (0, 3, 7, 11), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'm7b5': (0, 3, 6, 10), 'dim7': (0, 3, 6, 9), '7b9': (0, 4, 7, 10, 1), '7sus': (0, 5, 7, 10), '9': (0, 4, 7, 10, 2), 'm9': (0, 3, 7, 10, 2), 'maj9': (0, 4, 7, 11, 2), '13': (0, 4, 7, 10, 2, 9), 'add9': (0, 4, 7, 2), '69': (0, 4, 7, 9, 2), 'sus4': (0, 5, 7), 'maj7#11': (0, 4, 7, 11, 6), 'mM7': (0, 3, 7, 11), 'aug': (0, 4, 8), '7#5': (0, 4, 8, 10), 'm11': (0, 3, 7, 10, 2, 5), 'sus2': (0, 2, 7), '5': (0, 7), 'maj13': (0, 4, 7, 11, 2, 9), 'dim': (0, 3, 6), '7sus4': (0, 5, 7, 10), '9sus': (0, 5, 7, 10, 2), '7b13': (0, 4, 7, 10, 8), 'mmaj7': (0, 3, 7, 11), '7#9': (0, 4, 7, 10, 3), '7#11': (0, 4, 7, 10, 6), 'maj7/9': (0, 4, 7, 11, 2), '13b9': (0, 4, 7, 10, 1, 9), '13#11': (0, 4, 7, 10, 2, 9, 6), 'maj9#11': (0, 4, 7, 11, 2, 6), '13sus': (0, 5, 7, 10, 2, 9), 'm69': (0, 3, 7, 9, 2)}


def chord(s):
    """'D7/F#' -> set of pitch classes, bass pitch class."""
    if s in ('N', '-'): return set(), None
    a, _, b = s.partition('/'); m = re.match(r'([A-G][#b]?)(.*)', a); r = midi(m[1] + '4') % 12; q = {'M7': 'maj7', 'mM7': 'mM7'}.get(m[2], m[2]); ps = {(r + i) % 12 for i in CH[q]}; bs = midi(b + '4') % 12 if b else r; return ps | {bs}, bs


def beats(chords): return [c for bar in chords.replace('\n', '|').split('|') for c in bar.split() if bar.strip()]


def chroma(x, t0, t1, lo=45, hi=96):
    """Energy per pitch class between two times, sum of partial-free peaks: only local maxima that are not an overtone of something louder count."""
    s = x[N(t0):N(t1)]; s = s.mean(1) if s.ndim == 2 else s; n = 1 << 16; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), n)); f = np.arange(len(S)) * SR / n; out = np.zeros(12); L = np.zeros(128)
    for m in range(lo - 17, hi + 1):
        k = (f > hz(m - .35)) & (f < hz(m + .35)); L[m] = S[k].max() if k.any() else 0
    for m in range(lo - 17, hi + 1):
        v = L[m]
        if v < L.max() * .03 or v < max(L[m - 1] if m else 0, L[m + 1]) * 1.02: continue
        over = max([L[m - d] * g for d, g in ((12, .9), (19, .8), (24, .7), (28, .6), (31, .5), (34, .4), (36, .4)) if m - d > 0] + [0])
        if over > v * 1.0: continue
        out[m % 12] += v
    return out / (out.max() + 1e-9)


def bass_note(x, t0, t1):
    s = x[N(t0):N(t1)].mean(1); n = 1 << 17; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), n)); f = np.arange(len(S)) * SR / n; k = (f > 38) & (f < 200); i = np.argmax(S * k); return 69 + 12 * np.log2(f[i] / 440)


def table(stems, grid_beat, chords, which=None, every=1):
    """Notes heard per beat that do not belong to the written chord, with their strength."""
    b = beats(chords); bad = 0
    for i, c in enumerate(b):
        ps, bs = chord(c)
        if not ps: continue
        row = []
        for s, x in stems.items():
            if which and s not in which: continue
            h = chroma(x, i * grid_beat + .03, (i + 1) * grid_beat + .02); w = [f'{NAMES[p]}{h[p]:.1f}' for p in range(12) if h[p] > .33 and p not in ps]
            if w: row.append(f'{s}: ' + ' '.join(w))
        if row: bad += 1; print(f'  bar {i // 4 + 1}.{i % 4 + 1} {c:8s} ' + ' | '.join(row))
    print(f'  {bad} of {len(b)} beats have a strong foreign note')


def score(parts, grid, chords=None, least=.3, quiet=False):
    """Reads the written notes instead of the sound. parts: {name: [Note]}. Lists rubs (a semitone or a minor ninth held together for a while) and long notes outside the chord."""
    ev = [(s, q) for s, l in parts.items() for q in l if not isinstance(q.m, str)]; b = grid.beat; out = []
    for i, (s, q) in enumerate(ev):
        for u, w in ev[i + 1:]:
            if (s[:2] == 't_') != (u[:2] == 't_'): continue                           # the tension stem never plays with the others
            lo, hi = sorted((round(q.m), round(w.m))); iv = hi - lo; both = min(q.t + q.d, w.t + w.d) - max(q.t, w.t)
            if both > least * b and iv in (1, 13, 25): out.append((max(q.t, w.t), f'{s} {name(q.m)} x {u} {name(w.m)}', both / b))
    if hasattr(grid, 'map'):                                                  # a breathing grid: count in beats again
        beat_of = lambda t: float(np.interp(t, grid.map, np.arange(len(grid.map)) / grid.res)); ev = [(s, q.copy(t=beat_of(q.t) * b, d=(beat_of(q.t + q.d) - beat_of(q.t)) * b)) for s, q in ev]; out = [(beat_of(t) * b, a, d) for t, a, d in out]
    where = lambda t: f'{int(t / b / grid.meter + 1e-6) + 1}.{(t / b) % grid.meter + 1:.2f}'
    for t, a, d in sorted(set(out)): print(f'  rub  {where(t):8s} {a}  for {d:.2f} beats')
    if chords:
        c = beats(chords); f = []
        for s, q in ev:
            i = int(q.t / b + 1e-3); h = 0.0
            while i < len(c) and i * b < q.t + q.d - 1e-3:
                ps, _ = chord(c[i]); ov = min(q.t + q.d, (i + 1) * b) - max(q.t, i * b)
                if ps and round(q.m) % 12 not in ps: h += ov
                i += 1
            if h > .62 * b: f.append((q.t, f'{s} {name(q.m)} against {c[min(len(c) - 1, int(q.t / b + 1e-3))]}', h / b))
        for t, a, d in sorted(f): print(f'  out  {where(t):8s} {a}  for {d:.2f} beats')


def load(track, kind='music'):
    d = json.loads((OUT / kind / f'{track}.json').read_text()); a = {}
    for s, f in d['stems'].items(): x = decode(OUT / f); a[s] = x
    return d, a


def seam(x, d, pre=PRE):
    """How well the loop closes in the decoded file: the engine jumps from pre + len to pre. Compare what follows both points."""
    i, j = N(pre), N(pre) + int(round(d['len'] * SR)); k = N(.05); a = x[i:i + k]; b = x[j:j + k]; m = min(len(a), len(b)); e = np.sqrt(((a[:m] - b[:m]) ** 2).mean()) / (np.sqrt((a[:m] ** 2).mean()) + 1e-6); jump = np.abs(x[j - 1] - x[i]).max(); step = np.abs(np.diff(x[i - 2000:i + 2000], axis=0)).max(); return 20 * np.log10(e + 1e-9), jump, step


def body(x, d, pre=PRE): return x[N(pre):N(pre) + int(round(d['len'] * SR))]


def one(track, kind='music'):
    d, a = load(track, kind); print(f"{track}: len {d['len']:.6f} s, {len(a)} stems")
    for s, x in a.items(): e, j, st = seam(x, d); y = body(x, d); print(f'  {s:8s} file {len(x) / SR:.3f} s  {lufs(y):6.1f} LUFS  tp {truepeak(x):6.1f}  dc {np.abs(y.mean(0)).max():.5f}  seam error {e:5.0f} dB, jump {j:.4f} (normal step {st:.4f})')
    full = sum(body(x, d) for s, x in a.items() if s != 'tension'); print(f'  full mix {lufs(full):.1f} LUFS, true peak {truepeak(full):.1f} dB'); return d, a


if __name__ == '__main__':
    a = sys.argv[1:] or ['all']
    if a[0] == 'all':
        for kind in ('music', 'amb'):
            for p in sorted((OUT / kind).glob('*.json')): one(p.stem, kind)
    else: one(a[0], 'amb' if (OUT / 'amb' / f'{a[0]}.json').exists() and a[0] not in ('candle',) else 'music')
