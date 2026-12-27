#!/usr/bin/env python3
"""Checks everything in public/audio against docs/AUDIO.md. It only trusts the finished mp3 files (decoded with ffmpeg, like a browser does).

    python tools/audio/check.py                      everything (a few minutes)
    python tools/audio/check.py files loops          only these chapters: files, loops, level, music, effects
    python tools/audio/check.py --only duel,tap      only these names
    python tools/audio/check.py --plots DIR          draws what it measured: seams, balance, notes, effects over the music
    python tools/audio/check.py --json FILE          all numbers, to compare two versions
    python tools/audio/check.py -v                   also list everything that is fine

FAIL breaks the brief, look is something for human ears. Exit code 1 if anything fails.
Needs numpy, scipy and ffmpeg. The chapter music also reads the scores (music_*.py), so it needs numba and soundfile, but no sample libraries. Plots need matplotlib.
"""
import argparse
import importlib
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
from scipy import signal

sys.dont_write_bytecode = True
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
AUDIO = ROOT / 'public' / 'audio'
BRIEF = ROOT / 'docs' / 'AUDIO.md'
SR = 44100

# ------------------------------------------------------------------ limits, all in one place
FOLDER = 45e6                       # bytes
MIX, MIX_OFF = -18.0, 2.2           # LUFS of a full mix, and how far the quiet scenes may be away from it
TRUE_PEAK = -1.5                    # dB, full mixes
LEAD = 15.0                         # ms of silence before an attack
MOOD_SPREAD = 3.0                   # dB between the moods of her voice
TWIN = .90                          # two variations of an effect are the same sound above this correlation
SECONDS = {'win': (.8, 2.5), 'lose': (.8, 2.5), 'rise': (2.5, 3.6), 'bulb_buzz': (.9, 1.6), 'draw': (.6, 1.1), 'sing': (3.2, 5.2), 'sing_dark': (4, 9), 'note': (.15, .8)}
INTERFACE = ('ui_move', 'ui_ok', 'ui_back', 'ui_deny', 'ui_open', 'ui_type', 'card_hover', 'note', 'ant_twitch', 'tap', 'press', 'page', 'dust', 'bell',
             'tag', 'eyes', 'ants', 'wings', 'shuffle', 'lamp_spark', 'shop_swap', 'shop_receipt', 'shop_pocket', 'print_line', 'comes_down', 'tag_lie')
BIG = ('crash', 'thunder', 'win', 'lose', 'called', 'stamp', 'blackout_take', 'power_down', 'power_up', 'thud', 'flop', 'reveal', 'reward', 'trick', 'double', 'poster', 'knock', 'toast', 'plug', 'bulb_kiss', 't_photo', 'card_pair', 'window_close', 'door',
       'clack', 'jackpot', 'face_down', 'run_lost', 'again', 'word_works')  # these may hit
SWELL = ('rise', 'wind', 'fridge', 'dust', 'heartbeat', 'blow', 'bulb_buzz', 'thunder', 'power_up', 'wing_open', 'lipstick', 'draw', 'phone_buzz', 'bulb_squeak',
         'pull', 'into_head', 'over', 'face_down', 'in_dark', 'run_won', 'new_lamp', 'again', 'shop_sticker', 'shop_drawer', 'shop_receipt', 't_plugs', 't_gloves', 't_box', 't_coffee', 'no_better')  # these may take their time
IN_ORDER = ('note', 'lamp', 'lamp_says', 'lamp_dies', 'new_lamp', 'ha', 'got_away', 'say', 'into_head', 'over', 'lamp_times', 'shop_drawer')   # a scale or a row of sizes: the game picks the one it needs, so two of them may be alike
# What the game does with the layers (levels() in src/game.ts): lamps -> gain of every stem. Buses as in src/engine/audio.ts.
LAMPS = {0: dict(bass=1, pad=.25, hum=.8), 1: dict(bass=1, pluck=1, pad=.7, hum=.8), 3: dict(bass=1, pluck=1, keys=1, pad=.7, hum=.35), 5: dict(bass=1, pluck=1, keys=1, drums=1, pad=.7, hum=.35),
         7: dict(bass=1, pluck=1, keys=1, drums=1, bells=1, pad=.7, hum=.35), 'two cards': dict(bass=.25, pad=.3, tension=1)}
BAND = ('bass', 'drums', 'keys', 'pluck', 'bells', 'pad')           # what plays together in a piece of the card table; `box` stands in for the band when she can hardly hold her cards
LENGTH = {'fake': (20, 30), 'moonrise': (80, 100), 'late': (90, 130), 'waltz': (90, 130), 'glare': (90, 130)}      # seconds; every other track 30 to 80
BUS = {k: v * v * 1.2 for k, v in dict(master=.9, music=.7, sfx=.9, voice=.9, amb=.7).items()}


def tipsy():
    """[{layer: gain}] for every step of her dizziness, asked from the game itself (src/table/tipsy.ts)."""
    ask = "import('./src/table/tipsy.ts').then((m) => console.log(JSON.stringify(m.MIXES.map(m.levelsOf))))"
    return json.loads(subprocess.run(['node', '-e', ask], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


# ------------------------------------------------------------------ ears
def db(x):
    return 10.0 ** (np.asarray(x, float) / 20)


def dB(x):
    return 20 * np.log10(np.maximum(x, 1e-9))


_cache = {}


def load(name):
    """(samples x channels, rate, complaints of the decoder). Nothing is resampled here."""
    if name not in _cache:
        r = subprocess.run(['ffmpeg', '-v', 'warning', '-i', str(AUDIO / name), '-f', 'wav', '-c:a', 'pcm_f32le', '-'], capture_output=True)
        b = r.stdout
        i = b.find(b'fmt ')
        j = b.find(b'data')
        if i < 0 or j < 0:
            return np.zeros((0, 1)), 0, r.stderr.decode().strip() or 'no sound in it'
        ch, sr = int.from_bytes(b[i + 10:i + 12], 'little'), int.from_bytes(b[i + 12:i + 16], 'little')
        x = np.frombuffer(b[j + 8:len(b) - (len(b) - j - 8) % (4 * ch)], np.float32).reshape(-1, ch)
        if len(_cache) > 24:
            _cache.pop(next(iter(_cache)))
        _cache[name] = (x, sr, r.stderr.decode().strip())
    return _cache[name]


def stereo(x):
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x


def k_weight(x):
    """ITU-R BS.1770 at 44.1 kHz."""
    y = signal.lfilter([1.5308412300498355, -2.6509799951536985, 1.1690790799210682], [1.0, -1.6636551132560204, 0.7125954280732254], x, axis=0)
    return signal.lfilter([1.0, -2.0, 1.0], [1.0, -1.9891696736297957, 0.9891990357870394], y, axis=0)


def windows(x, secs, hop=None):
    """Loudness (LUFS) of every window of this length. A mono file comes out of both speakers."""
    p = (k_weight(x).astype(np.float64) ** 2).sum(1) * (2 if x.shape[1] == 1 else 1)
    n = int(secs * SR)
    if len(p) < n:
        p = np.pad(p, (0, n - len(p)))
    c = np.concatenate([[0], np.cumsum(p)])
    i = np.arange(0, len(p) - n + 1, int((hop or secs / 4) * SR))
    return -0.691 + 10 * np.log10(np.maximum((c[i + n] - c[i]) / n, 1e-12))


def lufs(x):
    """Integrated loudness with both gates."""
    w = windows(x, .4, .1)
    e = 10 ** (w / 10)
    k = w > -70
    if not k.any():
        return -99.0
    k &= w > 10 * np.log10(e[k].mean()) - 10
    return float(10 * np.log10(e[k].mean()))


def true_peak(x):
    """Four times oversampled, but only near the places that could matter."""
    a = np.abs(x).max(1)
    hot = np.unique(np.flatnonzero(a > a.max() * .6) // 256)
    best = a.max()
    for h in hot:
        s = x[max(0, h * 256 - 64):(h + 1) * 256 + 64]
        best = max(best, np.abs(signal.resample_poly(s, 4, 1, axis=0)).max())
    return float(dB(best))


def erb_bands(n_fft, lo=60, hi=15000, count=36, sr=SR):
    e = lambda f: 21.4 * np.log10(1 + .00437 * f)
    edge = (10 ** (np.linspace(e(lo), e(hi), count + 1) / 21.4) - 1) / .00437
    f = np.arange(n_fft // 2 + 1) * sr / n_fft
    w = np.zeros((count, len(f)))
    for i in range(count):
        a, b = edge[i], edge[i + 1]
        w[i] = np.clip((np.minimum(f + sr / n_fft / 2, b) - np.maximum(f - sr / n_fft / 2, a)) / (sr / n_fft), 0, 1)
    return w, np.sqrt(edge[1:] * edge[:-1])


def excite(x, win=1024, hop=512):
    """Power per ear band and frame (bands x frames), both channels added."""
    w, f = erb_bands(win)
    x = np.pad(x, ((0, max(0, 2 * win - len(x))), (0, 0)))
    out = 0
    for c in range(x.shape[1]):
        _, _, z = signal.stft(x[:, c], SR, nperseg=win, noverlap=win - hop, boundary='zeros', padded=True)
        out = out + w @ (np.abs(z) ** 2)
    return out * (2 if x.shape[1] == 1 else 1) + 1e-14, f


def spread(p):
    """How far a loud band covers its neighbours: 27 dB per band downwards, 11 dB per band upwards (bands are about one ERB wide)."""
    n = len(p)
    i = np.arange(n)
    d = i[:, None] - i[None, :]
    return 10 ** (np.where(d >= 0, -11.0 * d, 27.0 * d) / 10) @ p


# ------------------------------------------------------------------ report
class Report:
    def __init__(self, loud=False):
        self.rows, self.loud, self.numbers = [], loud, {}

    def put(self, ok, what, value, limit='', look=False):
        """ok: fine. look: not fine, but only worth a look."""
        kind = 'ok' if ok else 'look' if look else 'FAIL'
        self.rows.append((self.chapter, kind, what, value, limit))
        if kind != 'ok' or self.loud:
            print(f'  {kind:4s}  {what:34s} {value}{"   (" + limit + ")" if limit else ""}', flush=True)
        return ok

    def say(self, text):
        print('  ' + text, flush=True)

    def start(self, chapter, title):
        self.chapter = chapter
        print(f'\n{chapter.upper()}  {title}', flush=True)

    def keep(self, key, value):
        self.numbers.setdefault(self.chapter, {})[key] = value

    def end(self):
        print('\nSUMMARY')
        for c in dict.fromkeys(r[0] for r in self.rows):
            k = [r[1] for r in self.rows if r[0] == c]
            print(f'  {c:8s} {len(k):4d} checks, {k.count("FAIL"):3d} failed, {k.count("look"):3d} to look at')
        return any(r[1] == 'FAIL' for r in self.rows)


# ------------------------------------------------------------------ what the brief and the game want
def brief():
    """{'sfx': {name: count}, 'hum': {...}, 'music': {track: [stems]}, 'amb': [names]} read out of docs/AUDIO.md."""
    t = BRIEF.read_text()
    part = lambda a: re.search(rf'^## {a}.*?$(.*?)(?=^## |\Z)', t, re.S | re.M)[1]
    sfx = {n: int(c or 1) for n, c in re.findall(r'`([a-z_]+)`(?: (\d+))?', part('Effects'))}
    v = part('Her voice')
    four, rest = v.split('variations each:')[1].split('Two each:')
    two, notes = rest.split('Notes for')
    hum = {n: 4 for n in re.findall(r'`([a-z_]+)`', four)} | {n: 2 for n in re.findall(r'`([a-z_]+)`', two)} | {n: int(c) for n, c in re.findall(r'`([a-z_]+)` (\d)', notes)}
    music = {m[1]: [s.strip() for s in m[2].split(',')] for m in re.finditer(r'^\| `([a-z0-9_]+)` \| ([^|]+) \|', part('Music'), re.M)}
    for k, s in music.items():
        if s == ['same names']:
            music[k] = music['duel']
    return dict(sfx=sfx, hum=hum, music=music, amb=re.findall(r'`([a-z]+)`', part('Ambience')))


def used():
    """Names the game asks for by word. Names that are put together at run time are not seen."""
    out = dict(sfx=set(), hum=set(), music=set(), amb=set())
    for p in (ROOT / 'src').rglob('*.ts'):
        t = p.read_text()
        for kind, pat in (('sfx', r"\.sfx\(\s*'([a-z_]+)'\s*[,)]"), ('sfx', r"\bsfx: '([a-z_]+)'"), ('hum', r"\.hum\(\s*'([a-z_]+)'"), ('hum', r"\bhum: '([a-z_]+)'"), ('music', r"\.(?:music|playMusic)\(\s*'([a-z0-9_]+)'"), ('music', r"\bmusic: '([a-z0-9_]+)'"), ('amb', r"\.ambience\(\s*'([a-z_]+)'"), ('amb', r"\bamb(?:ience)?: '([a-z_]+)'")):
            out[kind] |= set(re.findall(pat, t))
    return out


def audible(x, floor=-40):
    """First and last second at which a file is above floor dB under its own loudest millisecond."""
    a = np.abs(x).max(1)
    k = 44
    a = a[:len(a) // k * k].reshape(-1, k).max(1) if len(a) >= k else a[None].max(1)
    i = np.flatnonzero(a > a.max() * db(floor))
    return (i[0] * k / SR, (i[-1] + 1) * k / SR) if len(i) else (0, 0)


# ------------------------------------------------------------------ 1 files
def files(R, man, only):
    R.start('files', 'everything there, everything readable, sensible lengths')
    want, call = brief(), used()
    for kind in ('sfx', 'hum'):
        for n, c in want[kind].items():
            k = len(man[kind].get(n, []))
            R.put(k >= c, f'{kind} {n}', f'{k} variations', f'brief wants {c}')
        extra = sorted(set(man[kind]) - set(want[kind]))
        R.say(f'{kind}: {len(want[kind])} names in the brief, {sum(len(v) for v in man[kind].values())} files. Not in the brief: {", ".join(extra) or "none"}')
    for n, stems in want['music'].items():
        R.put(set(stems) == set(man['music'].get(n, {}).get('stems', {})), f'music {n}', ' '.join(man['music'].get(n, {}).get('stems', {})) or 'missing', ' '.join(stems))
    for n in want['amb']:
        R.put(n in man['amb'], f'amb {n}', 'there' if n in man['amb'] else 'missing')
    for kind, names in call.items():
        miss = sorted(n for n in names if n not in man[kind])
        R.put(not miss, f'{kind} called in src', f'{len(names)} names, missing: {", ".join(miss) or "none"}')
        never = sorted(n for n in man[kind] if n not in names)
        if never:
            R.say(f'{kind} never called by a literal name in src: {", ".join(never)}')
    names = [f for k in ('sfx', 'hum') for v in man[k].values() for f in v] + [f for k in ('music', 'amb') for t in man[k].values() for f in t['stems'].values()]
    known = set(names) | {'manifest.json', 'LICENSES.txt'}
    lost = [str(p.relative_to(AUDIO)) for p in AUDIO.rglob('*') if p.is_file() and str(p.relative_to(AUDIO)) not in known and p.suffix != '.json']
    R.put(not lost, 'files nobody uses', ', '.join(lost) or 'none')
    size = sum(p.stat().st_size for p in AUDIO.rglob('*') if p.is_file())
    R.put(size < FOLDER, 'folder', f'{size / 1e6:.2f} MB', f'under {FOLDER / 1e6:.0f}')
    R.keep('bytes', size)
    bad = 0
    for f in names:
        if only and not any(f.split('/')[1].startswith(o) for o in only):
            continue
        x, sr, err = load(f)
        fine = len(x) and sr == SR and not err and np.isfinite(x).all() and np.abs(x).max() > db(-50)
        if not fine:
            bad += 1
            R.put(False, f, f'{len(x)} samples, {sr} Hz, {err[:80]}', 'decodes at 44100 Hz')
        rate = (AUDIO / f).stat().st_size * 8 / max(1e-3, len(x) / max(1, sr)) / 1000
        if f.startswith('sfx/') or f.startswith('hum/'):
            n = re.sub(r'_\d+$', '', pathlib.Path(f).stem)
            a, b = audible(x)
            lo, hi = SECONDS.get(n, (.25, 1.1) if f.startswith('hum/') else (.006, .6) if n.startswith('ui_') else (.03, 4.5))
            hi_ = hi * 1.15 if f.startswith('hum/') else hi                       # a tail of breath is not a long syllable
            R.put(lo <= b - a <= hi_, f'{f} length', f'{b - a:.2f} s heard, {len(x) / sr:.2f} s long', f'{lo} to {hi}', look=f.startswith('hum/'))
            R.keep(f, [round(len(x) / sr, 3), round(b - a, 3), x.shape[1], round(rate)])
    R.put(not bad, 'decoding', f'{len(names)} files, {bad} with trouble')
    for n, t in man['music'].items():
        lo, hi = LENGTH.get(n, (30, 80))
        R.put(lo <= t['len'] <= hi, f'music {n} length', f'{t["len"]:.2f} s', f'{lo} to {hi}')
    for n, t in man['amb'].items():
        R.put(20 <= t['len'] <= 40, f'amb {n} length', f'{t["len"]:.2f} s', '20 to 40')
    d = man['music'].get('duel', {})
    if 'bpm' in d:
        R.put(104 <= d['bpm'] <= 118 and 24 <= d['bars'] <= 40, 'duel form', f'{d["bpm"]} BPM, {d["bars"]} bars', '104 to 118 BPM, 24 to 40 bars')


# ------------------------------------------------------------------ 2 loops
def loops(R, man, only, plots):
    R.start('loops', 'the engine jumps from pre + len back to pre')
    for kind in ('music', 'amb'):
        for n, t in man[kind].items():
            if only and n not in only:
                continue
            pre, L = int(round(t['pre'] * SR)), int(round(t['len'] * SR))
            size, draw = set(), []
            for s, f in t['stems'].items():
                x = stereo(load(f)[0]).astype(np.float64)
                size.add(len(x))
                if len(x) < pre + L + pre // 2:
                    R.put(False, f'{n}/{s}', f'{len(x) / SR:.3f} s', f'at least {(pre + L) / SR + pre / 2 / SR:.3f} s')
                    continue
                k = int(.05 * SR)
                a, b = x[pre - k:pre + k], x[pre + L - k:pre + L + k]                                # the same 100 ms, once at the front and once at the back
                same = float((a * b).sum() / np.sqrt((a ** 2).sum() * (b ** 2).sum() + 1e-12))
                heard = np.concatenate([x[pre + L - SR // 2:pre + L], x[pre:pre + SR // 2]])         # what the engine plays
                calm = np.concatenate([x[pre + L - SR // 2:pre + L], x[pre + L:]])[:len(heard)]      # the same place if there were no jump: the file simply goes on
                calm = np.pad(calm, ((0, len(heard) - len(calm)), (0, 0)))
                jump = float(dB(np.abs(heard[SR // 2] - heard[SR // 2 - 1] - calm[SR // 2] + calm[SR // 2 - 1]).max()))
                tick = tick_of(heard, calm)
                # a cut tail is a sudden loss in many bands at once: compare the seam with every other moment of the loop
                p, _ = excite(np.concatenate([x[pre:pre + L], x[pre:pre + SR]]), 1024, 441)
                q = 10 * np.log10(p + 1e-9)
                drop = np.maximum(0, q[:, :-3] - q[:, 3:]).mean(0)
                at = L // 441
                cut, worst = float(drop[at - 4:at + 3].max()), float(drop[6:at - 8].max())
                R.put(same > .75, f'{n}/{s} is a ring', f'front and back copy agree to {same:.3f}', 'over 0.75')
                R.put(tick < 0, f'{n}/{s} no tick', f'jump {jump:.0f} dB, {tick:+.0f} dB against what covers it, signal there {dB(np.abs(a).max()):.0f} dB', 'under 0', look=tick < 6)
                corner = corner_of(heard)
                R.put(corner < 3, f'{n}/{s} no corner', f'the bend at the loop point is {corner:+.0f} dB against the sharpest one near it', 'under +3: else a note is cut at its head, or a filter starts cold', look=corner < 6)
                R.put(cut <= max(worst + .5, 2.5), f'{n}/{s} no cut tail', f'sudden loss {cut:.1f} dB, elsewhere up to {worst:.1f}', 'not more than elsewhere')
                R.keep(f'{n}/{s}', dict(same=round(same, 3), jump=round(jump, 1), tick=round(tick, 1), corner=round(corner, 1), drop=round(cut, 2), worst=round(worst, 2)))
                draw.append((s, heard, calm, tick))
            R.put(len(size) == 1, f'{n} equal lengths', f'{len(t["stems"])} stems, {", ".join(str(v) for v in sorted(size))} samples, loop {L} samples')
            if plots and draw:
                seam_plot(plots / f'seam_{kind}_{n}.png', n, draw)


def tick_of(heard, calm):
    """How far a jump in the middle of a second of sound sticks out of the sound itself, in its best ear band. Short windows, because a tick is short."""
    n = 512
    w, _ = erb_bands(2048, 200, 15000, 24)
    h = np.hanning(n)[:, None]
    m = len(heard) // 2
    out = -60.0
    for o in (-128, 0, 128):
        i = m + o - n // 2
        p, q = (w @ (np.abs(np.fft.rfft(v[i:i + n] * h, 2048, axis=0)) ** 2).sum(1) for v in (heard, calm))
        cover = spread(w @ (np.abs(np.fft.rfft(calm[i - n // 2:i + n + n // 2] * np.hanning(2 * n)[:, None], 2048, axis=0)) ** 2).sum(1) / 2)
        floor = 10 ** (-88 / 10) * (h ** 2).sum() * n / 24                         # nobody hears less than this on headphones
        out = max(out, float(10 * np.log10(np.maximum(p - q, 1e-12) / (cover + floor)).max()))
    return out


def corner_of(heard):
    """A step at the loop point that both copies share, because it is in the music itself: `tick_of` cannot see it. Compares the second difference there (middle and side) with
    the sharpest one in the 12 ms before and after. A real attack starts softly and is as sharp a millisecond later, a cut one is not."""
    m, k, out = len(heard) // 2, int(.012 * SR), -60.0
    for y in (heard.mean(1), (heard[:, 0] - heard[:, 1]) / 2):
        d = np.abs(np.diff(y, 2, prepend=[0, 0]))
        near = np.concatenate([d[m - k:m - 12], d[m + 14:m + k]])
        out = max(out, float(dB(d[m - 3:m + 5].max() / max(near.max(), db(-84)))))
    return out


def seam_plot(path, title, draw):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    fig, ax = plt.subplots(len(draw), 3, figsize=(17, 1.75 * len(draw) + .5), squeeze=False, gridspec_kw=dict(width_ratios=[1.2, .8, 1.4]))
    for i, (s, y, c, tick) in enumerate(draw):
        m = len(y) // 2
        k = int(.05 * SR)
        t = np.arange(-k, k) / SR * 1000
        ax[i, 0].plot(t, y[m - k:m + k], lw=.7)
        ax[i, 0].axvline(0, color='r', lw=.6)
        ax[i, 0].set_ylabel(s, fontsize=9)
        z = int(.003 * SR)
        ax[i, 1].plot(np.arange(-z, z) / SR * 1000, c[m - z:m + z, 0], '-', lw=1.6, color='#ddd')
        ax[i, 1].plot(np.arange(-z, z) / SR * 1000, y[m - z:m + z, 0], '.-', lw=.6, ms=2)
        ax[i, 1].text(.01, .9, f'tick {tick:+.0f} dB', transform=ax[i, 1].transAxes, fontsize=7)
        ax[i, 1].axvline(0, color='r', lw=.6)
        q = y[m - SR // 4:m + SR // 4].mean(1)
        f, u, S = signal.stft(q, SR, nperseg=512, noverlap=448, nfft=1024)
        d = dB(np.abs(S))
        ax[i, 2].pcolormesh(u * 1000 - 250, f / 1000, d, vmin=d.max() - 75, vmax=d.max(), cmap='magma', shading='nearest', rasterized=True)
        ax[i, 2].axvline(0, color='w', lw=.4, ls=':')
        for c in range(3):
            ax[i, c].tick_params(labelsize=6)
    ax[0, 0].set_title(f'{title}: last and first 50 ms', fontsize=9)
    ax[0, 1].set_title('3 ms around the jump', fontsize=9)
    ax[0, 2].set_title('250 ms on each side, kHz', fontsize=9)
    fig.tight_layout(pad=.4)
    fig.savefig(path, dpi=70)
    plt.close(fig)


# ------------------------------------------------------------------ 3 level
def placed(x, pan):
    """A stem in one channel on its place on the stage, as loud as before (Sound.placed in src/engine/audio.ts)."""
    if x.shape[1] == 2 or not pan:
        return stereo(x)
    at = (pan + 1) * np.pi / 4
    return stereo(x) * np.sqrt(2) * np.array([np.cos(at), np.sin(at)])


def body(man, kind, n, s):
    t = man[kind][n]
    x = placed(load(t['stems'][s])[0], t.get('pan', {}).get(s, 0))
    a = int(round(t['pre'] * SR))
    return x[a:a + int(round(t['len'] * SR))].astype(np.float64)


def full_mix(man, n):
    return sum(body(man, 'music', n, s) for s in man['music'][n]['stems'] if s != 'tension')


def presence(stem, rest):
    """Share of the time a stem is playing in which at least one ear band belongs to it, and by how much (dB, median over that time)."""
    a, _ = excite(stem, 2048, 1024)
    b, _ = excite(rest, 2048, 1024)
    on = 10 * np.log10(a.sum(0)) > 10 * np.log10(np.quantile(a.sum(0), .95)) - 25
    snr = 10 * np.log10(a / spread(b))
    top = np.where(a > a.max(0) * 1e-3, snr, -99).max(0)
    return float((top[on] > 0).mean()), float(np.median(top[on]))


def level(R, man, only, plots):
    R.start('level', 'loudness, peaks, balance')
    want = brief()
    for n, t in man['music'].items():
        if only and n not in only:
            continue
        stems = {s: body(man, 'music', n, s) for s in t['stems']}
        for_table = 'box' in stems
        full = sum(x for s, x in stems.items() if (s in BAND if for_table else s != 'tension'))
        L, P = lufs(full), true_peak(full)
        R.put(abs(L - MIX) <= (MIX_OFF if n in ('gone', 'moonrise', 'candle') else 1.0), f'{n} full mix', f'{L:.1f} LUFS, true peak {P:.1f} dB, loudest 3 s {windows(full, 3.0).max():.1f}', f'about {MIX:.0f} LUFS')
        R.put(P <= TRUE_PEAK, f'{n} true peak', f'{P:.1f} dB', f'under {TRUE_PEAK}')
        mono = lufs(np.repeat(full.mean(1, keepdims=True), 2, 1)) - L
        R.put(mono > -2.5, f'{n} in mono', f'{mono:+.1f} LU when both sides go to one speaker', 'not more than 2.5 lost', look=True)
        R.keep(n, dict(lufs=round(L, 2), peak=round(P, 2), mono=round(mono, 2), stems={s: round(lufs(x), 1) for s, x in stems.items()}))
        for s, x in stems.items():
            dc = float(np.abs(x.mean(0)).max())
            if dc > 5e-4:
                R.put(False, f'{n}/{s} DC', f'{dc:.5f}', 'none')
        if len(stems) == 1:
            continue
        if for_table:
            line = []
            for step, gains in enumerate(tipsy()):
                y = sum(stems[s] * v for s, v in gains.items())
                l, p = lufs(y), true_peak(y)
                line.append(round(l, 1))
                R.put(p <= TRUE_PEAK and abs(l - L) <= 3, f'{n}, dizzy {step}', f'{l:.1f} LUFS, true peak {p:.1f} dB, {l - L:+.1f} against the whole band', f'within 3, peak under {TRUE_PEAK}')
            R.keep(f'{n} dizzy', line)
            g = {s: 1 for s in BAND}
        elif 'tension' in stems:
            last = None
            line = []
            for k, g in LAMPS.items():
                y = sum(stems[s] * v for s, v in g.items())
                l, p = lufs(y), true_peak(y)
                line.append((k, l))
                R.put(p <= TRUE_PEAK, f'{n}, {k if isinstance(k, str) else f"{k} lamps"}', f'{l:.1f} LUFS, true peak {p:.1f} dB, {l - L:+.1f} against the full mix' + (f', new layer adds {l - last:+.1f}' if last is not None and k != 'two cards' else ''), f'peak under {TRUE_PEAK}')
                if k != 'two cards':
                    if last is not None and k > 1:
                        R.put(.2 <= l - last <= 5, f'{n}, step to {k} lamps', f'{l - last:+.1f} LU', 'between +0.2 and +5', look=True)
                    last = l
                else:
                    R.put(abs(l - last) <= 5, f'{n}, last two cards', f'{l - last:+.1f} LU against all lamps', 'within 5', look=True)
            R.keep(f'{n} lamps', {str(k): round(l, 1) for k, l in line})
            g = LAMPS[7]
        else:
            g = {s: 1 for s in stems}
        play = {s: stems[s] * v for s, v in g.items()}
        mix = sum(play.values())
        info = []
        for s, x in play.items():
            rest = mix - x
            share, clear = presence(x, rest)
            over = lufs(x) - lufs(rest)
            info.append((s, over, share, clear))
            R.put(share >= .5, f'{n}/{s} heard', f'{share:.0%} of its time in front somewhere, {clear:+.0f} dB in its best band, {over:+.1f} LU against the rest', 'at least 50 %', look=True)
            R.put(over <= 1.5, f'{n}/{s} not on top', f'{over:+.1f} LU against the rest', 'under +1.5', look=True)
            if s == 'bass':
                share, clear = presence(small_speaker(x), small_speaker(rest))
                R.put(share >= .25, f'{n}/{s} on a phone', f'{share:.0%} of its time in front somewhere above 400 Hz, {clear:+.0f} dB', 'at least 25 %', look=True)
        R.keep(f'{n} balance', {s: [round(o, 1), round(h, 2), round(c, 1)] for s, o, h, c in info})
    for n in man['amb']:
        if only and n not in only:
            continue
        x = body(man, 'amb', n, next(iter(man['amb'][n]['stems'])))
        l = lufs(x)
        top = float(np.sort(windows(x, .4))[-3:].mean())
        R.put(-40 <= l <= -26 and top - l < 14, f'amb {n}', f'{l:.1f} LUFS, loudest moment {top - l:+.1f} LU, true peak {true_peak(x):.1f} dB', 'between -40 and -26, nothing jumps out')
        R.keep(f'amb {n}', [round(l, 1), round(top - l, 1)])
    if only and not any(o in man['hum'] for o in only):
        return
    moods = {}
    for n, fs in man['hum'].items():
        v = [windows(load(f)[0], .4, .01).max() for f in fs]
        ph = [windows(small_speaker(load(f)[0]), .4, .01).max() for f in fs]
        moods[n] = (float(np.mean(v)), float(np.ptp(v)), float(np.mean(ph)))
    four = [n for n, c in want['hum'].items() if c == 4]
    ref = np.median([moods[n][0] for n in four])
    rp = np.median([moods[n][2] for n in four])
    for n in moods:
        l, sp, ph = moods[n]
        if n in four:
            R.put(abs(l - ref) <= MOOD_SPREAD / 2 + .5, f'hum {n}', f'{l:.1f} LUFS ({l - ref:+.1f}), spread between takes {sp:.1f}, on a phone {ph - rp:+.1f}', f'near the middle, all within {MOOD_SPREAD} dB')
            R.put(ph - rp > -6, f'hum {n} on a phone', f'{ph - rp:+.1f} dB against the other moods', 'not more than 6 dB lost', look=True)
        else:
            R.say(f'hum {n}: {l:.1f} LUFS ({l - ref:+.1f}), spread between takes {sp:.1f}, on a phone {ph - rp:+.1f}')
    R.keep('moods', {n: [round(q, 1) for q in v] for n, v in moods.items()})
    v = [moods[n][0] for n in four]
    R.put(max(v) - min(v) <= MOOD_SPREAD, 'hum moods together', f'{max(v) - min(v):.1f} dB from {min(v):.1f} to {max(v):.1f}', f'within {MOOD_SPREAD}')


def small_speaker(x):
    """What a phone leaves over: nothing under 400 Hz."""
    return signal.sosfilt(signal.butter(3, 480, 'high', fs=SR, output='sos'), x, axis=0)


# ------------------------------------------------------------------ 4 music
HOOK = (0, -7, (-4, -3), 0, -7, (-3, -4), -2, -5)                          # E A C E A C# D B, seen from its first note; in a major key the thirds change places
PLAYERS = 'bassline upright harpsi lute pizz piano vibes harp toys bells epiano strings reed buzz hum toytrumpet synth'.split()
SINGERS = [w for w in PLAYERS if w not in ('bassline', 'upright', 'strings')]              # who can carry a tune
NOTES = 'C C# D D# E F F# G G# A A# B'.split()


def name(m):
    return f'{NOTES[int(m) % 12]}{int(m) // 12 - 1}'


def never_together(a, b):
    """In a piece of the card table the music box plays alone with her hum."""
    return 'box' in (a, b) and 'hum' not in (a, b)


def score(track):
    """The notes of every stem, read out of music_<track>.py without making a sound: every instrument is replaced by somebody who writes down what he should play.
    Returns (module, {stem: [(who, second, length, midi, velocity)]})."""
    sys.path.insert(0, str(HERE))
    m = importlib.import_module('music_' + track)
    out, now, air = {}, [None], np.random.default_rng(1)

    def scribe(who):
        def write(notes, n=None, *a, **k):
            out[now[0]] += [(who, float(q.t), float(q.d), 0 if isinstance(q.m, str) else int(round(float(q.m))), float(q.v)) for q in notes]     # drums have no pitch: 0
            return air.standard_normal((m.n, 2)) * 1e-3
        return write

    class Silent:
        def play(self, notes, n, **k):
            return np.zeros((n, 2))
    quick = {w: scribe(w) for w in PLAYERS} | dict(around=lambda x, *a, **k: x, space=lambda x, *a, **k: x, sat=lambda x, *a, **k: x, dust=lambda n, *a, **k: np.zeros((n, 2)), drums=scribe('drums'), kit=Silent,
                                                   whistle=lambda *a, **k: np.zeros((m.n, 2)), crowd=lambda *a, **k: np.zeros((m.n, 2)), fold=lambda x, n: x[:n])
    others = [importlib.import_module(o) for o in ('music_band', 'music_table')]                     # their helpers play too
    keep = [(o, k, getattr(o, k)) for o in (m, *others) for k in quick if hasattr(o, k)]
    for o, k, _ in keep:
        setattr(o, k, quick[k])
    try:
        for s, (fn, _) in m.T.stems.items():
            now[0], out[s] = s, []
            fn()
    finally:
        for o, k, v in keep:
            setattr(o, k, v)
    return m, {s: sorted(v, key=lambda q: (q[1], q[3])) for s, v in out.items()}


def statements(notes, beat_at, paces=(1, 2)):
    """Finds the hook in the top line of one player: right intervals in the right order, any rhythm, at most one stranger between two of its notes.
    `paces`: how slow it may go. A score that counts eighth notes needs twice as many.
    Returns [(beat of the first note, how slow, first midi, [index of the eight notes])]."""
    b = np.array([beat_at(q[1]) for q in notes])
    p = np.array([q[3] for q in notes])
    top = [i for i in range(len(b)) if p[i] and not any(abs(b[j] - b[i]) < .09 and p[j] > p[i] for j in range(max(0, i - 8), min(len(b), i + 9)))]
    out, free = [], -9.0
    for a, i in enumerate(top):
        if b[i] < free:
            continue
        for slow in paces:
            at, ids = a, [i]
            for k in range(1, 8):
                want = [p[i] + h for h in (HOOK[k] if isinstance(HOOK[k], tuple) else (HOOK[k],))]
                nxt = next((c for c in range(at + 1, min(at + 3, len(top))) if p[top[c]] in want and .2 * slow < b[top[c]] - b[top[at]] < 3.4 * slow), None)
                if nxt is None:
                    break
                at = nxt
                ids.append(top[at])
            if len(ids) == 8 and b[ids[-1]] - b[i] > 3.4 * slow:
                out.append((float(b[i]), slow, int(p[i]), ids))
                free = b[ids[-1]] - .1
                break
    return out


def pitch_of(x, lo=130, hi=900, hop=.01, win=.035):
    """Pitch of one voice every 10 ms (Hz, nan where nobody sings): autocorrelation at 11 kHz."""
    y = signal.resample_poly(x.mean(1), 1, 4)
    sr = SR // 4
    n, h = int(win * sr), hop * sr
    i = (np.arange(int((len(y) - n) / h)) * h).astype(int)
    f = y[i[:, None] + np.arange(n)] * np.hanning(n)
    r = np.fft.irfft(np.abs(np.fft.rfft(f, 1024, axis=1)) ** 2, axis=1)[:, :n]
    w = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(n), 1024)) ** 2)[:n]
    e = r[:, 0].copy()
    r = r / (e[:, None] + 1e-12) / (w / w[0] + 1e-3)
    a, b = int(sr / hi), min(n - 2, int(sr / lo))
    seg = r[:, a:b] - .02 * np.log2(np.arange(a, b) / a)
    j = np.argmax(seg, 1) + a
    k = np.arange(len(j))
    y0, y1, y2 = r[k, j - 1], r[k, j], r[k, j + 1]
    hz = sr / (j + .5 * (y0 - y2) / (y0 - 2 * y1 + y2 - 1e-9))
    hz[(y1 < .6) | (e < e.max() * 1e-4)] = np.nan
    return i / sr + win / 2, hz


def off_by(voice, q, G):
    """How far a voice is from a written note, in semitones (nan: nobody there). Only the first two thirds of the note: after that she breathes, and what sounds is the hall."""
    tt, hz = voice
    a = q[1] % G.len
    v = hz[(tt > a + min(.10, q[2] * .35)) & (tt < a + max(.14, q[2] * .65))]
    return float(np.nanmedian(69 + 12 * np.log2(v / 440)) - q[3]) if np.isfinite(v).sum() > 2 else np.nan


def absent(x, l, G):
    """Written notes of one player that cannot be found in the sound: neither the note nor anything below it that could hide it as an overtone."""
    l = [q for q in l if 40 <= q[3] <= 98 and q[4] >= .4]
    if len(l) < 4:
        return l, []
    y = np.concatenate([x, x[:SR]])
    own = 0
    for part in (0, .3, .6):                                               # strings need time to speak
        A = np.pad(heard(y, [q[1] % G.len + .02 + part * min(q[2], 2.0) for q in l]), ((24, 0), (0, 0)))
        own = np.maximum(own, np.array([max(A[q[3] - 16 - d, i] for d in (0, 12, 19, 24)) for i, q in enumerate(l)]))
    return l, [q for q, v in zip(l, own) if v < np.median(own) * db(-24)]


def heard(x, at, lo=40, hi=98, length=.17):
    """Which notes sound right after each of these moments: a non-negative mix of overtone rows is fitted to the spectrum. Returns (notes x moments), in the units of the spectrum."""
    y = signal.resample_poly(x.mean(1), 1, 4)
    sr = SR // 4
    n, size = int(length * sr), 4096
    y = np.pad(y, (0, size))
    w = np.hanning(n)
    i = (np.asarray(at) * sr).astype(int)
    V = np.abs(np.fft.rfft(y[i[:, None] + np.arange(n)] * w, size, axis=1)).T[:2000]
    f = np.arange(len(V)) * sr / size
    T = []
    lobe = lambda d: np.abs(np.sinc(d * n / sr) + .5 * np.sinc(d * n / sr - 1) + .5 * np.sinc(d * n / sr + 1))
    for m in range(lo, hi + 1):
        f0 = 440 * 2 ** ((m - 69) / 12)
        for fall in (.35, .8):                                          # a dull and a bright voice for every note
            T.append(sum(fall ** (h - 1) * lobe(f - h * f0) for h in range(1, 14) if h * f0 < f[-1]))
    W = np.array(T).T
    W /= np.sqrt((W ** 2).sum(0))
    H = np.full((W.shape[1], V.shape[1]), V.mean() + 1e-9)
    WV, WW = W.T @ V, W.T @ W
    for _ in range(150):
        H *= WV / (WW @ H + 1e-9)
    return (H[0::2] + H[1::2]) / n * 4


def music(R, man, only, plots):
    R.start('music', 'the hook, wrong notes, repetition, tension')
    try:
        sys.path.insert(0, str(HERE))
        from music_check import beats, chord
    except Exception as e:
        R.put(False, 'scores', f'cannot be read: {e}', 'pip install numba soundfile', look=True)
        return
    for n in man['music']:
        if only and n not in only:
            continue
        try:
            m, notes = score(n)
        except Exception as e:
            R.put(False, f'{n} score', f'cannot be read: {type(e).__name__} {e}', look=True)
            continue
        G, beat = m.G, 60 / m.G.bpm
        if hasattr(G, 'map'):
            beat_at = lambda t, G=G: float(np.interp(t % G.len, G.map, np.arange(len(G.map)) / G.res) + t // G.len * G.bars * G.meter)
        else:
            beat_at = lambda t, b=beat: t / b
        where = lambda b, G=G: f'bar {int(b % (G.bars * G.meter) // G.meter + 1e-6) + 1} beat {b % G.meter + 1:.2g}'
        total = G.bars * G.meter
        x = {s: body(man, 'music', n, s) for s in man['music'][n]['stems']}
        x = {s: signal.resample(v, G.n) if len(v) != G.n else v for s, v in x.items()}                      # the file is a few samples longer or shorter than the score (whole mp3 frames)
        # ---- the hook: where is it written, is it really there, and what comes after it
        found = []
        for s, l in notes.items():
            for who in dict.fromkeys(q[0] for q in l):
                if who not in SINGERS:
                    continue
                l1 = [q for q in l if q[0] == who]
                l2 = l1 + [(w, t + G.len, d, p, v) for w, t, d, p, v in l1 if t < 12 * beat]             # the loop goes on
                for b0, sc, p0, ids in statements(l2, beat_at, (2, 4) if G.meter == 8 else (1, 2)):
                    if b0 < total:
                        found.append((s, who, b0, sc, p0, [l2[i] for i in ids], l2))
        found.sort(key=lambda q: q[2])
        good, landed, soft, faint = 0, [], [], {}
        voices = {s: pitch_of(x[s]) for s in x if s == 'hum'}
        errs, drift = [], []
        for s, who, b0, sc, p0, eight, line in found:
            t0 = [q[1] % G.len for q in eight]
            if who == 'hum' and s in voices:
                got = [off_by(voices[s], q, G) for q in eight]
                ok = np.sum(np.abs(got) < .6)
                errs += [abs(g) * 100 for g in got if np.isfinite(g)]
            else:
                there = np.zeros(8, bool)
                for part in (0, .3, .6):                                                                # a clarinet needs a moment to speak
                    A = heard(x[s], [min(t + .012 + part * min(q[2], 1.0), G.len - .3) for t, q in zip(t0, eight)])
                    there |= [40 <= q[3] <= 98 and max(A[q[3] - 40, i], A[min(q[3] + 12, 98) - 40, i]) > .25 * A[max(0, p0 - 49):, i].max() for i, q in enumerate(eight)]
                ok = int(there.sum())
            twin = next((k for k in faint if k[0] == s and abs(k[1] - b0) < .1), (s, b0))              # doubled by a second instrument of the same stem: one of them is enough
            faint[twin] = max(faint.get(twin, (0, '')), (int(ok), who))
            # the ninth note
            last = eight[-1]
            end = beat_at(last[1])
            nxt = [q for q in line if q[1] > last[1] + .02 and beat_at(q[1]) - end < 2.6 * max(1, sc)]
            if nxt:
                t1 = nxt[0][1]
                top = max((q for q in nxt if q[1] < t1 + .03), key=lambda q: q[3])
                if (top[3] - p0 + 7) % 12 == 0 and beat_at(t1) - end < 2.1 * max(1, sc):
                    landed.append((s, who, where(b0), where(beat_at(t1) % total), name(top[3])))
            for s2, l in notes.items():
                if s2 in (s, 'tension', 'bass') or s == 'tension' or never_together(s, s2):
                    continue
                for w2 in dict.fromkeys(q[0] for q in l):
                    if w2 in SINGERS and w2 != 'buzz':
                        for home in (end + sc, np.ceil((end + .5) / G.meter) * G.meter):                       # a beat after the eighth note, or the next bar line
                            near = [q for q in l if q[0] == w2 and abs((beat_at(q[1]) - home + total / 2) % total - total / 2) < .12]
                            if near and (max(q[3] for q in near) - p0 + 7) % 12 == 0 and max(near, key=lambda q: q[3])[4] > .45:
                                soft.append(f'{s2}/{w2} on {name(max(q[3] for q in near))} at {where(home % total)} after {s} at {where(b0)}')
        for (s, b0), (ok, who) in faint.items():
            if ok < 7:
                R.put(False, f'{n}/{s} hook at {where(b0)}', f'only {ok} of 8 notes can be heard ({who})', 'at least 7')
        good = sum(ok >= 7 for ok, _ in faint.values())
        by = {}
        for s, who, b0, sc, p0, *_ in found:
            by.setdefault(s if s == who else f'{s}/{who}', []).append(where(b0) + ('' if sc == 1 else f' x{sc:g}') + ('' if p0 % 12 == 4 else f' from {name(p0)}'))
        R.put(bool(found), f'{n} has the hook', '; '.join(f'{k}: {", ".join(v)}' for k, v in by.items()) or 'not found', 'at least once')
        if found:
            R.put(good == len(faint), f'{n} hook is audible', f'{good} of {len(faint)} statements found again in the mp3' + (f', the voice is {np.median(errs):.0f} cents off (worst {max(errs):.0f})' if errs else ''))
        may = n in ('moonrise', 'knock')
        R.put(bool(landed) == may, f'{n} ninth note', '; '.join(f'{s}/{w}: hook at {a}, home on {p} at {b}' for s, w, a, b, p in landed) or 'never lands', 'lands' if may else 'must not land')
        if soft and not may:
            R.put(False, f'{n} somebody else lands', ', '.join(dict.fromkeys(soft)), 'the place of the ninth note stays empty', look=True)
        R.keep(f'{n} hook', dict(where=by, landed=landed, soft=soft, cents=[round(float(np.median(errs))), round(float(max(errs)))] if errs else None))
        # ---- is everything there that was written? (One hum was cut off in the middle of the hook once, and nobody had noticed.)
        for s, l in notes.items():
            for who in dict.fromkeys(q[0] for q in l):
                l1 = [q for q in l if q[0] == who]
                if s in voices:
                    off = [off_by(voices[s], q, G) for q in l1]
                    gone = [q for q, o in zip(l1, off) if not abs(o) < .7 and q[2] > .3]
                    R.put(not gone, f'{n}/{s} sings every note', f'{len(l1) - len(gone)} of {len(l1)}, half of them within {100 * np.nanmedian(np.abs(off)):.0f} cents' + (': not ' + ', '.join(f'{name(q[3])} in {where(beat_at(q[1]))}' for q in gone[:6]) if gone else ''), 'all', look=len(gone) < 3)
                elif who != 'drums':
                    l1, gone = absent(x[s], l1, G)
                    if l1:
                        R.put(len(gone) <= .05 * len(l1), f'{n}/{s} {who} plays every note', f'{len(l1) - len(gone)} of {len(l1)}' + (': not ' + ', '.join(f'{name(q[3])} in {where(beat_at(q[1]))}' for q in gone[:6]) if gone else ''), 'at least 95 %', look=True)
        # ---- rubs between stems that sound together, as heard
        if G.meter * G.bars and getattr(m.T, 'chords', None):
            ch = beats(m.T.chords)
            slot = [(b, k) for b in range(total) for k in (0, 1)]
            at = [min(G.at(b // G.meter + 1, b % G.meter + 1 + .5 * k) + .015, G.len - .25) for b, k in slot]
            band = [s for s in x if s not in ('tension', 'drums')]
            act = {s: heard(x[s] * LAMPS[7].get(s, 1), at) for s in band if s != 'bass'} | ({'tension': heard(x['tension'], at)} if 'tension' in x else {})
            if 'bass' in band:                                            # low notes need a longer look
                act['bass'] = np.pad(heard(x['bass'], at, 28, 72, .25), ((0, 26), (0, 0)))[12:]
            level_ = np.max([act[s].max(0) for s in band], 0)
            ref = np.quantile(level_, .5)
            written = {s: written_at(notes[s], at) for s in act}
            rub = {}
            for i, s in enumerate(band):
                for u in [u for u in band[i + 1:] if not never_together(s, u)] if len(band) > 1 else [s]:
                    for d in (-13, -1, 1, 13):
                        a = act[s]
                        b = np.roll(act[u], -d, 0)
                        if d > 0:
                            b[-d:] = 0
                        else:
                            b[:-d] = 0
                        hit = np.minimum(a, b) > np.maximum(.30 * level_, .25 * ref)
                        for q, j in zip(*np.nonzero(hit)):
                            lo, hi = q + 40, q + 40 + d
                            pcs = chord(ch[min(len(ch) - 1, slot[j][0])])[0]
                            if not pcs or (lo % 12 in pcs and hi % 12 in pcs):
                                continue
                            really = lo in written[s][j] and hi in written[u][j]
                            rub.setdefault((s, name(lo), u, name(hi), really), []).append(slot[j])
            lines = []
            for (s, a, u, b, really), w in sorted(rub.items(), key=lambda q: q[1]):
                run = longest(w)
                if len(run) >= 2 and really:
                    lines.append(f'{where(run[0][0] + run[0][1] * .5)} {s} {a} x {u} {b} for {len(run) / 2:g} beats over {ch[run[0][0]]}')
            R.put(not lines, f'{n} rubs between stems', '; '.join(lines) or 'none longer than half a beat', 'no semitone against a note outside the chord', look=True)
            R.keep(f'{n} rubs', lines)
            # ---- notes in the sound that nobody wrote
            alien = []
            clean = [s for s in act if not {'drums', 'toys', 'buzz'} & {q[0] for q in notes[s]}]
            moments = 0
            for s in clean:
                a = act[s]
                calm = settled(notes[s], at, .25 if s == 'bass' else .17)
                moments += len(calm)
                for j in calm:
                    around_ = set().union(*written[s][max(0, j - 3):j + 1])
                    for q in np.flatnonzero(a[:, j] > np.maximum(.5 * a[:, j].max(), .35 * np.quantile(a.max(0), .6))):
                        p = q + 40
                        near = max(a[max(0, q - 1), j], a[min(len(a) - 1, q + 1), j])
                        slide = any(abs(p - w) == 1 for w in around_) and (near > a[q, j] * .6 or s in ('hum', 'all', 'voice'))        # a plucked string starts sharp, a voice slides
                        if around_ and not slide and not any((p - w) % 12 == 0 or p - w in (7, 19, 28, 31, 16) for w in around_):
                            alien.append((s, name(p), slot[j]))
            few = {}
            for s, p, w in alien:
                few.setdefault(s, []).append(f'{p} {where(w[0] + w[1] * .5)}')
            share = len(alien) / max(1, moments)
            R.put(share < .03, f'{n} nothing unwritten', f'{share:.1%} of the moments have a strong note that is not in the score' + (': ' + '; '.join(f'{s}: {", ".join(v[:4])}' for s, v in few.items()) if few else ''), 'under 3 %', look=True)
            R.keep(f'{n} unwritten', round(share, 4))
        # ---- repetition
        if G.bars >= 16 and not hasattr(G, 'map'):
            full = sum(x[s] * LAMPS[7].get(s, 1) for s in x if s != 'tension') if 'tension' in x else sum(x[s] for s in x if 'box' not in x or s in BAND)
            S = same_bars(full, G)
            np.fill_diagonal(S, 0)
            twin = [(i + 1, int(np.argmax(S[i])) + 1, S[i].max()) for i in range(G.bars) if S[i].max() > .93]
            nxt = np.array([S[i, (i + 1) % G.bars] for i in range(G.bars)])
            ph = [lufs(full[int(i * 4 * G.meter * beat * SR):int((i + 1) * 4 * G.meter * beat * SR)]) for i in range(G.bars // 4)]
            R.put(len(twin) <= G.bars // 4 and nxt.mean() < .85, f'{n} variety', f'{G.bars - len(twin)} of {G.bars} bars have no twin, a bar is {1 - nxt.mean():.0%} different from the next one, phrases of 4 bars between {min(ph):.1f} and {max(ph):.1f} LUFS' + (f', twins: {", ".join(f"{a}={b}" for a, b, _ in twin)}' if twin else ''), 'at most a quarter of the bars twice')
            R.keep(f'{n} variety', dict(twins=[(a, b, round(float(c), 2)) for a, b, c in twin], next=round(float(nxt.mean()), 3), phrases=[round(p, 1) for p in ph]))
        # ---- tension
        if 'tension' in x:
            pulse = lambda s, who: sorted({round(q[1] % G.len, 3) for q in notes[s] if q[0] == who and q[4] > .4})
            (late, clear), (late2, clear2) = lag_of(x['tension'], pulse('tension', 'drums'), G), lag_of(x['drums'], pulse('drums', 'drums'), G)
            R.put(clear > 4 and abs(late - late2) < 15, f'{n} tension keeps time', f'its {len(pulse("tension", "drums"))} beats come {late - late2:+.0f} ms against the drums of the duel (they stand out by {clear:.0f} and {clear2:.0f} sigma)', 'under 15 ms')
            a = act['tension']
            pedal = int(np.argmax([np.median(a[[q for q in range(len(a)) if (q + 40) % 12 == c]].sum(0)) for c in range(12)]))          # the held string may stay where it is

            def inside(shift):
                """How much of what is heard belongs to the chord of the duel, `shift` beats later."""
                v = []
                for j, (b, k) in enumerate(slot):
                    pcs = chord(ch[(b + shift) % len(ch)])[0]
                    if pcs:
                        v.append((a[[q for q in range(len(a)) if (q + 40) % 12 in pcs | {pedal}], j].sum() / (a[:, j].sum() + 1e-9), slot[j]))
                return v
            fit = {d: float(np.mean([v for v, _ in inside(d)])) for d in range(-8, 9)}
            other = max((v, d) for d, v in fit.items() if abs(d) > 1)
            worst = sorted(inside(0))[:4]
            R.put(fit[0] > .6 and fit[0] >= max(fit.values()) - .005, f'{n} tension harmony', f'{fit[0]:.0%} of what is heard belongs to the chord of the duel or is the held {NOTES[pedal]}; moved by {other[1]} beats it would be {other[0]:.0%}. Least at ' + ', '.join(f'{where(s_[0] + s_[1] * .5)} ({v:.0%} in {ch[s_[0]]})' for v, s_ in worst), 'over 60 %, and nowhere better than in its place')
            R.keep(f'{n} tension', dict(late=round(late - late2, 1), clear=round(clear, 1), inside={str(k): round(v, 2) for k, v in fit.items()}))
        if plots:
            note_plot(plots / f'notes_{n}.png', n, x, notes, G, beat_at, voices)


def written_at(notes, at):
    """For every moment the notes that sound then (or were let go a moment before)."""
    out = [set() for _ in at]
    at = np.asarray(at)
    for who, t, d, p, v in notes:
        if not p:
            continue
        for j in np.flatnonzero((at > t - .03) & (at < t + max(d, .12) + (.05 if who != 'bells' else .5))):
            out[j].add(p)
    return out


def settled(notes, at, length):
    """The moments after which nobody plays anything new for `length` seconds. Only there `heard` does not listen into the middle of a change."""
    begin = np.array([q[1] for q in notes if q[3]])
    return [j for j, t in enumerate(at) if not np.any((begin > t + .03) & (begin < t + length))]


def longest(slots):
    """Longest run of neighbouring half beats."""
    s = sorted(set(slots))
    best, run = [], []
    for q in s:
        run = run + [q] if run and (q[0] * 2 + q[1]) - (run[-1][0] * 2 + run[-1][1]) == 1 else [q]
        best = max(best, run, key=len)
    return best


def lag_of(x, times, G, hop=64, far=.12):
    """How late the attacks in the sound are against a list of written times (ms), and how much that place stands out of all others: the written beats are slid over the rise of energy."""
    p, _ = excite(x, 512, hop)
    q = 10 * np.log10(p + 1e-8)
    up = np.maximum(0, q[:, 4:] - q[:, :-4]).mean(0)
    n = int(round(G.len * SR / hop))
    up = np.pad(up, (2, 0))[:n]
    up = np.pad(up, (0, n - len(up)))
    train = np.zeros(n)
    np.add.at(train, np.round(np.asarray(times) * SR / hop).astype(int) % n, 1)
    c = np.fft.irfft(np.fft.rfft(up - up.mean()) * np.conj(np.fft.rfft(train)), n)
    k = int(far * SR / hop)
    i = np.arange(-k, k + 1)
    best = i[np.argmax(c[i])]
    rest = np.delete(c, np.arange(best - k, best + k + 1) % n)
    return float(best * hop / SR * 1000), float(c[best] / (np.std(rest) + 1e-9))


def same_bars(x, G):
    """How much every bar sounds like every other bar (1 = the same): who hits when (6 bands, 16 slots) and which notes (12 tones, 8 slots)."""
    L = G.meter * 60 / G.bpm
    p, f = excite(x, 1024, 256)
    fr = lambda t: int(t * SR / 256)
    out = []
    from numpy.linalg import norm
    y = signal.resample_poly(x.mean(1), 1, 8)
    sr = SR / 8
    for b in range(G.bars):
        a = [np.log10(p[k * 6:(k + 1) * 6, fr(b * L + L / 16 * i):max(fr(b * L + L / 16 * i) + 1, fr(b * L + L / 16 * (i + 1)))].mean() + 1e-7) for k in range(6) for i in range(16)]
        a = np.array(a).reshape(6, 16)
        a = np.maximum(0, np.diff(a, axis=1, prepend=a[:, :1])).ravel()
        c = []
        for i in range(8):
            s = y[int((b * L + L / 8 * i) * sr):int((b * L + L / 8 * (i + 1)) * sr)]
            S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 8192))
            q = np.arange(len(S)) * sr / 8192
            k = (q > 100) & (q < 1500)
            v = np.bincount(np.round(69 + 12 * np.log2(q[k] / 440)).astype(int) % 12, S[k] ** 2, 12) ** .5
            c.append(v / (norm(v) + 1e-9))
        c = np.array(c) - np.mean(c, 0)
        out.append(np.concatenate([a / (norm(a) + 1e-9), c.ravel() / (norm(c) + 1e-9)]))
    v = np.array(out)
    return v @ v.T / 2


def note_plot(path, title, x, notes, G, beat_at, voices):
    """What is written (outlines) over what is heard."""
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    rows = [s for s in x if any(q[3] for q in notes.get(s, []))]
    fig, ax = plt.subplots(len(rows), 1, figsize=(22, 2.5 * len(rows) + .4), squeeze=False)
    step = .06
    at = np.arange(0, G.len - .3, step)
    for r, s in enumerate(rows):
        a = heard(x[s], at)
        d = dB(a / np.quantile(a.max(0), .9))
        ax[r, 0].pcolormesh(at, np.arange(40, 99), d, vmin=-32, vmax=0, cmap='magma', shading='nearest', rasterized=True)
        for who, t, d_, p, v in notes[s]:
            if not p:
                continue
            ax[r, 0].plot([t, t + d_], [p, p], color='#4de0ff' if who != 'hum' else '#9dff70', lw=1.1, alpha=.8)
        for b in range(G.bars + 1):
            ax[r, 0].axvline(G.at(b + 1, 1), color='w', lw=.25, alpha=.6)
        ax[r, 0].set_xticks([G.at(b + 1, 1) for b in range(G.bars)])
        ax[r, 0].set_xticklabels(range(1, G.bars + 1), fontsize=6)
        ax[r, 0].set_yticks([45, 57, 69, 81, 93])
        ax[r, 0].set_yticklabels(['A2', 'A3', 'A4', 'A5', 'A6'], fontsize=6)
        ax[r, 0].set_xlim(0, G.len)
        lo = min((q[3] for q in notes[s] if q[3]), default=45)
        hi = max((q[3] for q in notes[s]), default=93)
        ax[r, 0].set_ylim(max(39.5, lo - 4), min(98.5, hi + 8))
        ax[r, 0].set_ylabel(f'{title}/{s}', fontsize=8)
    fig.tight_layout(pad=.3)
    fig.savefig(path, dpi=70)
    plt.close(fig)


# ------------------------------------------------------------------ 5 effects
def volumes():
    """The smallest and largest vol the game uses for an effect."""
    out = {}
    for p in (ROOT / 'src').rglob('*.ts'):
        for n, o in re.findall(r"\.(?:sfx|hum)\(\s*'([a-z_]+)'(?:, \{([^}]*)\})?", p.read_text()):
            m = re.search(r'vol: ([\d.]+)', o)
            v = float(m[1]) if m else 1.0
            a, b = out.get(n, (9, 0))
            out[n] = (min(a, v), max(b, v))
    return out


def alike(a, b):
    """Highest correlation of two sounds over all shifts up to 30 ms, and the distance of their spectrograms in dB."""
    n = max(len(a), len(b))
    x, y = np.pad(a, (0, n - len(a))), np.pad(b, (0, n - len(b)))
    c = signal.fftconvolve(x, y[::-1])
    k = int(.03 * SR)
    r = np.abs(c[n - 1 - k:n + k]).max() / (np.sqrt((x ** 2).sum() * (y ** 2).sum()) + 1e-12)
    p, q = (10 * np.log10(excite(v[:, None], 1024, 256)[0] + 1e-9) for v in (x, y))
    top = max(p.max(), q.max()) - 45
    p, q = np.maximum(p, top), np.maximum(q, top)
    on = (np.maximum(p, q) > top + .1)
    return float(r), float(np.abs(p - q)[on].mean()) if on.any() else 0.0


EAR_CANAL = signal.butter(2, [2500, 5000], 'band', fs=SR, output='sos')


def music_behind(man, seconds=32):
    """What an effect has to stand up to: the whole band of the pieces of the card table, half a minute out of the middle of each."""
    out = []
    for n in (n for n, t in man['music'].items() if 'box' in t['stems']):
        x = sum(body(man, 'music', n, s) for s in BAND)
        out.append(x[len(x) // 4:][:seconds * SR])
    return np.concatenate(out) * BUS['music'] * BUS['master']


def effects(R, man, only, plots):
    R.start('effects', 'attack, ending, variations, sharpness, over the full band')
    vol = volumes()
    x = music_behind(man)
    p, freq = excite(x)
    cover = spread(p)
    busy = np.quantile(cover, .75, axis=1)
    around = float(np.median(windows(x, 3.0)))
    R.say(f'the music of the card table comes out of the master at {around:.1f} LUFS')
    R.keep('music at master', round(around, 1))
    table = []
    for kind in ('sfx', 'hum'):
        for n, fs in man[kind].items():
            if only and n not in only:
                continue
            takes = []
            for f in fs:
                y = load(f)[0].astype(np.float64)
                a = np.abs(y).max(1)
                top = a.max()
                pk = float(dB(top))
                tp = true_peak(y)
                first = float(np.argmax(a > max(top * db(-40), db(-60))) / SR * 1000)
                rise = float(np.argmax(a > top * db(-12)) / SR * 1000)
                dc = float(np.abs(y.mean(0)).max())
                end = float(dB(np.sqrt((y[-132:] ** 2).mean()) + 1e-9))
                # the ending: quiet at the last sample, and not still in full voice a moment before it falls silent
                stop = np.flatnonzero(a > max(top * db(-58), db(-80)))[-1] + 1
                before = float(dB(np.sqrt((y[max(0, stop - int(.011 * SR)):max(1, stop - int(.007 * SR))] ** 2).mean()) + 1e-9) - pk)
                R.put(first <= LEAD, f'{f} starts', f'{first:.1f} ms of nothing', f'under {LEAD:.0f}')
                if n not in SWELL and kind == 'sfx':
                    R.put(rise <= 60 or n in ('door', 'crash'), f'{f} attack', f'{rise:.0f} ms until it is there', 'quick', look=True)
                R.put(dc < 1e-3, f'{f} DC', f'{dc:.5f}', 'none')
                R.put(end < -55 and before < -20, f'{f} ends', f'last 3 ms {end:.0f} dB, 9 ms before it falls silent {before:.0f} dB against its peak', 'no hard cut')
                R.put(tp <= -3 and pk >= -24, f'{f} peak', f'{pk:.1f} dB, true peak {tp:.1f}', 'about -6, small ones about -16')
                g = BUS['sfx' if kind == 'sfx' else 'voice'] * BUS['master'] * (.55 if n == 'note' else 1)
                e, _ = excite(y * g, 1024, 256)
                e2 = np.minimum(e[:, :-1], e[:, 1:]) if e.shape[1] > 1 else e              # it has to stand there for more than one frame
                snr = np.where(((freq > 150) & (freq < 9000))[:, None], 10 * np.log10(e2 / busy[:, None]), -99)     # nobody should need the very top to hear it
                clear = float(snr.max())
                l1 = float(windows(y * g, .1, .01).max())
                l4 = float(windows(y * g, .4, .01).max())
                # sharpness: the ear canal rings between 2.5 and 5 kHz
                b = (freq > 2500) & (freq < 5000)
                loud = e[:, np.argmax(e.sum(0))]
                kw = 10 ** (dB(np.abs(signal.freqz([1.5308412300498355, -2.6509799951536985, 1.1690790799210682], [1.0, -1.6636551132560204, 0.7125954280732254], freq, fs=SR)[1])) / 10)
                edge = float((loud * kw)[b].sum() / (loud * kw).sum())
                edge_db = float(windows(signal.sosfiltfilt(EAR_CANAL, y * g, axis=0), .1, .01).max())                    # what this band alone would be as a sound, loudest 100 ms
                takes.append(dict(f=f, y=y.mean(1), clear=clear, l1=l1, l4=l4, edge=edge, edge_db=edge_db, pk=pk, at=freq[np.unravel_index(np.argmax(snr), snr.shape)[0]]))
                R.keep(f, dict(peak=round(pk, 1), l100=round(l1, 1), l400=round(l4, 1), first=round(first, 1), rise=round(rise, 1), clear=round(clear, 1), edge=round(edge, 2), edge_db=round(edge_db, 1), end=round(end), before=round(before)))
            lo, hi = vol.get(n, (1, 1))
            c = np.median([t['clear'] for t in takes])
            l = np.median([t['l1'] for t in takes])
            R.put(c >= 3, f'{n} over the full band', f'{c:+.0f} dB in its best band ({np.median([t["at"] for t in takes]):.0f} Hz), {l - around:+.0f} LU', 'at least +3 dB')
            if lo < 1:
                R.put(c + dB(lo) >= 0, f'{n} at the quietest the game plays it', f'{c + dB(lo):+.0f} dB with vol {lo:g}', 'at least 0 dB', look=True)
            most = max(t['l1'] for t in takes)
            lim = 14 if n in BIG else 1 if n.startswith('ui_') or n == 'card_hover' else 12 if kind == 'hum' else 10
            R.put(most - around <= lim, f'{n} does not startle', f'{most - around:+.1f} LU over the music (loudest 100 ms)', f'under {lim:+d}')
            if n in INTERFACE:
                w = max(takes, key=lambda t: t['edge_db'])
                sharp = w['edge_db'] + dB(hi) - around
                R.put(sharp < -4 or w['edge'] < .35, f'{n} not sharp', f'{w["edge"]:.0%} of its loudest moment between 2.5 and 5 kHz, that part alone {sharp:+.1f} LU against the music' + (f' at vol {hi:g}, the most the game uses' if hi < 1 else ''), 'under 35 % or 4 LU under the music')
            worst = (0, 99, '')
            for i in range(len(takes)):
                for j in range(i):
                    r, d = alike(takes[i]['y'], takes[j]['y'])
                    if r > worst[0]:
                        worst = (r, d, f'{j + 1} and {i + 1}')
            if len(takes) > 1 and n not in IN_ORDER:
                R.put(worst[0] < TWIN and worst[1] > 1.5, f'{n} variations', f'closest pair {worst[2]}: correlation {worst[0]:.2f}, {worst[1]:.1f} dB apart', f'under {TWIN}')
            table.append((n, c, l - around, most - around, lo))
    if plots and len(table) > 4:
        level_plot(plots / 'effects_over_duel.png', table)


def level_plot(path, table):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    t = sorted(table, key=lambda r: r[2])
    fig, ax = plt.subplots(figsize=(17, 5.4))
    i = np.arange(len(t))
    ax.bar(i, [r[2] for r in t], color='#8f6bd8', label='loudest 100 ms against the music (LU)')
    ax.plot(i, [r[1] for r in t], 'o', color='#ff3d8b', ms=4, label='clearest band over the music (dB)')
    ax.plot(i, [r[1] + dB(r[4]) for r in t], '_', color='#222', ms=6, label='the same at the lowest vol in src')
    ax.set_xticks(i)
    ax.set_xticklabels([r[0] for r in t], rotation=90, fontsize=6.5)
    ax.axhline(0, color='k', lw=.6)
    ax.grid(axis='y', alpha=.3)
    ax.legend(fontsize=8)
    ax.margins(x=.005)
    fig.tight_layout()
    fig.savefig(path, dpi=75)
    plt.close(fig)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('chapters', nargs='*')
    a.add_argument('--only', default='')
    a.add_argument('--plots', type=pathlib.Path)
    a.add_argument('--json', type=pathlib.Path)
    a.add_argument('-v', action='store_true')
    o = a.parse_args()
    only = [s for s in o.only.split(',') if s]
    if o.plots:
        o.plots.mkdir(parents=True, exist_ok=True)
    man = json.loads((AUDIO / 'manifest.json').read_text())
    R = Report(o.v)
    ch = o.chapters or ['files', 'loops', 'level', 'music', 'effects']
    if 'files' in ch:
        files(R, man, only)
    if 'loops' in ch:
        loops(R, man, only, o.plots)
    if 'level' in ch:
        level(R, man, only, o.plots)
    if 'music' in ch:
        music(R, man, only, o.plots)
    if 'effects' in ch:
        effects(R, man, only, o.plots)
    bad = R.end()
    if o.json:
        o.json.write_text(json.dumps(R.numbers, indent=1))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
