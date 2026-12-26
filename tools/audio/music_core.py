"""Studio for the music of MOTH GIRL BLACKOUT: samplers, room, tape, loops, mp3, sidecars.

Needs (not in the repository, all free for commercial use, see public/audio/LICENSES.txt):
  * VCSL, CC0            https://github.com/sgossner/VCSL            unpacked at  $MGB_SAMPLES/vcsl
  * VSCO 2 CE, CC0       https://github.com/sgossner/VSCO-2-CE       unpacked at  $MGB_SAMPLES/vsco
  * MuseScore_General and FluidR3 soundfonts, MIT:  apt-get install fluidsynth musescore-general-soundfont-lossless fluid-soundfont-gm
  * python: numpy scipy numba soundfile ; ffmpeg with libmp3lame

Everything is written as notes in plain text (see `bars`) and rendered here. Loops are periodic: whatever rings over the end comes back at the start.
Units: seconds, MIDI numbers, linear gain, float arrays (n, 2) at 44.1 kHz.
"""
import ctypes, glob, json, os, pathlib, re, subprocess, zlib
import numpy as np
import soundfile as sf
from numba import njit
from scipy import signal
from scipy.signal import fftconvolve

SR = 44100
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'audio'
SMP = pathlib.Path(os.environ.get('MGB_SAMPLES', '/tmp/claude-0/s/526822425406/scratchpad/audio/composer/smp'))
TMP = pathlib.Path(os.environ.get('MGB_TMP', '/tmp/claude-0/s/526822425406/scratchpad/audio/composer/tmp')); TMP.mkdir(parents=True, exist_ok=True)
FRAME = 1152                                                  # samples in one mp3 frame
SF2 = {'mus': '/usr/share/sounds/sf2/MuseScore_General_Full.sf2', 'flu': '/usr/share/sounds/sf2/FluidR3_GM.sf2'}
PRE = 0.5

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def midi(s):
    """'C#4' -> 61, 'Bb3' -> 58."""
    m = re.fullmatch(r'([A-G])([#b]*)(-?\d)', s)
    if not m: raise ValueError(f'not a note: {s!r}')
    return NOTE[m[1]] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)


def name(m): m = int(round(m)); return f'{NAMES[m % 12]}{m // 12 - 1}'
def hz(m): return 440.0 * 2.0 ** ((np.asarray(m, float) - 69) / 12)
def db(x): return 10.0 ** (np.asarray(x, float) / 20)
def rng(*key): return np.random.default_rng(zlib.crc32('/'.join(map(str, key)).encode()))
def N(sec): return int(round(sec * SR))


# ------------------------------------------------------------------ time and notes
class Grid:
    """Bars and beats to seconds. Eighths swing, triplets and quarters do not."""
    def __init__(self, bpm, bars, meter=4, swing=0.5):
        self.bpm, self.bars, self.meter, self.swing, self.beat = bpm, bars, meter, swing, 60 / bpm
        self.n = int(round(bars * meter * 60 / bpm * SR)); self.len = self.n / SR

    def at(self, bar, beat, straight=False, swing=None):
        """bar from 1, beat from 1.0 (may lie outside the bar)."""
        x = beat - 1; b = np.floor(x + 1e-9); f = x - b; s = self.swing if swing is None else swing
        if not straight: f = f * s / 0.5 if f < 0.5 else s + (f - 0.5) * (1 - s) / 0.5
        return ((bar - 1) * self.meter + b + f) * self.beat


class Flex(Grid):
    """A grid that breathes. points: [(bar, speed)], speed 1 is the written tempo, 0.8 is a fifth slower; smooth in between, periodic over the loop."""
    def __init__(self, bpm, bars, meter=4, swing=0.5, points=((1, 1),)):
        super().__init__(bpm, bars, meter, swing); R = 48; k = bars * meter * R; x = np.arange(k) / R / meter + 1; p = sorted(points); px = np.array([q[0] for q in p], float); py = np.array([q[1] for q in p], float); px = np.concatenate([[px[-1] - bars], px, [px[0] + bars]]); py = np.concatenate([[py[-1]], py, [py[0]]])
        i = np.clip(np.searchsorted(px, x, 'right') - 1, 0, len(px) - 2); u = np.clip((x - px[i]) / np.maximum(px[i + 1] - px[i], 1e-9), 0, 1); u = u * u * (3 - 2 * u); self.speed = py[i] + (py[i + 1] - py[i]) * u; T = np.concatenate([[0], np.cumsum(self.beat / R / self.speed)]); self.n = int(round(T[-1] * SR)); self.len = self.n / SR; self.map = T * self.len / T[-1]; self.res = R

    def at(self, bar, beat, straight=False, swing=None):
        x = super().at(bar, beat, straight, swing) / self.beat; tot = self.bars * self.meter; w = np.floor(x / tot); return float(np.interp((x - w * tot) * self.res, np.arange(len(self.map)), self.map) + w * self.len)


class Note:
    __slots__ = ('t', 'd', 'm', 'v', 'pan', 'x')
    def __init__(self, t, d, m, v=0.7, pan=0.0, **x): self.t, self.d, self.m, self.v, self.pan, self.x = t, d, m, v, pan, x
    def copy(self, **k):
        n = Note(self.t, self.d, self.m, self.v, self.pan, **self.x)
        for a, b in k.items(): (n.x.__setitem__(a, b) if a not in Note.__slots__ else setattr(n, a, b))
        return n


POS = re.compile(r'(\d+)(&|e|a|t2|t3|s\d+)?$')


def pos(tok):
    """'2&' -> (2.5, swung), '2t2' second triplet eighth, '3e' '3a' sixteenths, '1s5' fifth thirty-second-ish slot of 8."""
    m = POS.fullmatch(tok)
    if not m: raise ValueError(f'bad position {tok!r}')
    b, s = int(m[1]), m[2]
    if s in (None, '&', 'e', 'a'): return b + {None: 0, '&': .5, 'e': .25, 'a': .75}[s], False
    if s in ('t2', 't3'): return b + (int(s[1]) - 1) / 3, True
    return b + (int(s[1:]) - 1) / 8, True


def bars(grid, text, start=1, tr=0, vel=0.7, gate=0.92, swing=None):
    """Read notes. One bar per '|' (or line), tokens separated by commas: position note(+note) beats [marks].
    Marks: ! accent, !! strong, ? ghost, ?? barely, ^ short, _ full length, / roll up, \\ roll down, m mordent, tr trill, g<note> grace note,
    s<n> slide in from n semitones, v<0-99> velocity, p<-9..9> pan, name=value anything else for the instrument.
    '.' alone is an empty bar, '%' repeats the bar before."""
    out = []; lines = [l.split('#!')[0].strip() for l in text.replace('|', '\n').split('\n')]; lines = [l for l in lines if l]; prev = '.'
    for i, line in enumerate(lines):
        if line == '%': line = prev
        prev = line
        if line == '.': continue
        for tok in line.split(','):
            w = tok.split()
            if not w: continue
            p, straight = pos(w[0]); t0 = grid.at(start + i, p, straight, swing); d = eval(w[2], {'__builtins__': {}}) if len(w) > 2 else 1.0
            e = p + d; t1 = grid.at(start + i, e, straight or abs(d * 3 - round(d * 3)) < 1e-6 and abs(d * 2 - round(d * 2)) > 1e-6, swing)
            v, g, x, pan = vel, gate, {}, 0.0
            for k in w[3:]:
                if k == '!': v += .14
                elif k == '!!': v += .26
                elif k == '?': v -= .2
                elif k == '??': v -= .34
                elif k == '^': g = 0.45
                elif k == '_': g = 1.02
                elif k in ('/', '\\'): x['roll'] = 1 if k == '/' else -1
                elif k == 'm': x['orn'] = 'm'
                elif k == 'tr': x['orn'] = 'tr'
                elif re.fullmatch(r'g[A-G][#b]*\d', k): x['grace'] = midi(k[1:]) + tr
                elif re.fullmatch(r's-?\d+(\.\d+)?', k): x['slide'] = float(k[1:])
                elif re.fullmatch(r'v\d+', k): v = int(k[1:]) / 100
                elif re.fullmatch(r'p-?\d', k): pan = int(k[1:]) / 9
                elif '=' in k: a, b = k.split('=', 1); x[a] = float(b) if re.fullmatch(r'-?\d+(\.\d+)?', b) else b
                else: raise ValueError(f'unknown mark {k!r} in {tok!r}')
            ps = [midi(q) + tr for q in w[1].split('+')] if re.match(r'[A-G][#b]*-?\d', w[1]) else [w[1]]
            for j, m in enumerate(ps): out.append(Note(t0, max(0.03, (t1 - t0) * g), m, float(np.clip(v, .04, 1)), pan, idx=j, of=len(ps), beat=p, bar=start + i, **x))
    return out


def feel(notes, who, late=0.0, jitter=0.005, vj=0.05, accent=None, drift=0.004, roll=0.016, seed=0):
    """Hands. Constant lateness, a slow drift, small random errors, chords that are never quite together, softer weak beats."""
    r = rng('feel', who, seed); out = []; notes = sorted(notes, key=lambda n: (n.t, n.m if not isinstance(n.m, str) else 0)); ph = r.uniform(0, 6.28, 3); err = 0.0; last = None; pit = [n.m for n in notes if not isinstance(n.m, str)]; mid = np.convolve(pit, np.ones(9) / 9, 'same') if len(pit) > 20 else None; i = -1
    for n in notes:
        if last is None or abs(n.t - last) > 1e-4: err = r.normal(0, jitter) + drift * (np.sin(n.t * .41 + ph[0]) + .6 * np.sin(n.t * 1.13 + ph[1])); dv = r.normal(0, vj); last = n.t
        i += 1; lift = 0 if mid is None or isinstance(n.m, str) or i < 5 or i > len(pit) - 6 else float(np.clip((n.m - mid[i]) * .006, -.05, .05))      # a line that climbs gets a little louder
        b = n.x.get('beat', 1.0) % 1; av = 0 if accent is None else (accent[0] if abs(b) < .01 else accent[1])
        k = n.x.get('idx', 0); of = n.x.get('of', 1); ro = n.x.get('roll', 0)
        sp = (k if ro >= 0 else of - 1 - k) * (roll if ro else 0.0035) + abs(r.normal(0, .002)) * (of > 1)
        out.append(n.copy(t=n.t + late + err + sp, d=max(.03, n.d - sp), v=float(np.clip(n.v + av + dv + lift + .025 * np.sin(n.t * .55 + ph[2]) + r.normal(0, vj * .4), .05, 1))))
    return out


def ornament(notes, step=0.062, scale=(0, 2, 4, 5, 7, 9, 11)):
    """Baroque fingers: mordents, short trills and grace notes become real notes."""
    out = []
    def up(m):
        q = m + 1
        while q % 12 not in scale: q += 1
        return q
    for n in notes:
        o = n.x.get('orn'); g = n.x.get('grace')
        if g is not None: out.append(n.copy(t=n.t - step * .8, d=step * .9, m=g, v=n.v * .72))
        if o == 'm':
            u = up(n.m); out += [n.copy(d=step * .95), n.copy(t=n.t + step, d=step * .95, m=u, v=n.v * .78), n.copy(t=n.t + 2 * step, d=max(.05, n.d - 2 * step), v=n.v * .9)]
        elif o == 'tr':
            u = up(n.m); k = max(2, int(min(n.d * .6, .5) / step) // 2); t = n.t
            for i in range(k): out += [n.copy(t=t, d=step * .95, m=u, v=n.v * (.7 + .02 * i)), n.copy(t=t + step, d=step * .95, v=n.v * .72)]; t += 2 * step
            out.append(n.copy(t=t, d=max(.05, n.d - (t - n.t)), v=n.v * .85))
        else: out.append(n)
    return out


# ------------------------------------------------------------------ sample players
@njit(cache=True, fastmath=True)
def _read(src, start, ratio, n, bend):
    """Read a (frames, 2) sample at a moving speed, 6-point Hermite-like (Catmull with extra support). bend: speed factor per output frame or length 1."""
    out = np.zeros((n, 2)); p = start; m = len(src); nb = len(bend)
    for i in range(n):
        j = int(p)
        if j + 4 >= m: break
        f = p - j
        for c in range(2):
            a = src[j - 2, c] if j > 1 else 0.0; b = src[j - 1, c] if j > 0 else 0.0
            c0 = src[j, c]; d = src[j + 1, c]; e = src[j + 2, c]; g = src[j + 3, c]
            z = f - 0.5; e1 = d + c0; o1 = d - c0; e2 = e + b; o2 = e - b; e3 = g + a; o3 = g - a       # optimal 6-point, 5th order (Niemitalo)
            k0 = e1 * 0.40513396007145713 + e2 * 0.09251794438424393 + e3 * 0.00234806603570670
            k1 = o1 * 0.28342806338906690 + o2 * 0.21703277024054901 + o3 * 0.01309294748731515
            k2 = e1 * -0.191337682540351941 + e2 * 0.16187844487943592 + e3 * 0.02946017143111912
            k3 = o1 * -0.16471626190554542 + o2 * -0.00154547203542499 + o3 * 0.03399271444851909
            k4 = e1 * 0.03845798729588149 + e2 * -0.05712936104242644 + e3 * 0.01866750929921070
            k5 = o1 * 0.04317950185225609 + o2 * -0.01802814255926417 + o3 * 0.00152170021558204
            out[i, c] = ((((k5 * z + k4) * z + k3) * z + k2) * z + k1) * z + k0
        p += ratio * (bend[i] if i < nb else bend[nb - 1])
    return out


def place(out, y, at, n):
    """Put a sound on a canvas whose first n frames are the loop and the rest is room for tails (`fold` brings those back). Players hit early, so a note on the
    first beat begins before the loop point: that head belongs to the end of the loop. (Cutting it off made a click once per round.)"""
    if at < 0: k = min(-at, len(y)); out[n + at:n + at + k] += y[:k]; y = y[k:]; at = 0
    m = min(len(y), len(out) - at)
    if m > 0: out[at:at + m] += y[:m]


def f0_near(x, sr, guess):
    """Fundamental of a tone within a semitone and a half of the guess, by a fine search over harmonic sums."""
    x = x[:min(len(x), int(sr * 1.2))]; w = x * np.hanning(len(x)); n = 1 << 18; s = np.abs(np.fft.rfft(w, n)); c = np.arange(-160, 161, 1.0); best = None
    for ci in c:
        f = guess * 2 ** (ci / 1200); k = np.arange(1, 9) * f * n / sr; k = k[k < len(s) - 2]; j = k.astype(int); v = s[j] * (1 - (k - j)) + s[j + 1] * (k - j); e = np.sum(np.log(v + 1e-3 * s.max()))
        if best is None or e > best[0]: best = (e, f)
    return best[1]


def refine(x, sr, f0, hs=(1, 2, 3, 4, 5), a=.03, w=.38):
    """Plucked strings: what counts is the pitch of the loud partials in the first moment. Weighted mean of their errors."""
    s = x[int(a * sr):int((a + w) * sr)]; n = 1 << 19; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), n)); c, g = [], []
    for h in hs:
        k0, k1 = int(f0 * h * 2 ** (-48 / 1200) * n / sr), int(f0 * h * 2 ** (48 / 1200) * n / sr) + 1; i = k0 + int(np.argmax(S[k0:k1])); c.append(1200 * np.log2(i * sr / n / (f0 * h))); g.append(S[i] ** .7)
    return f0 * 2 ** (np.average(c, weights=g) / 1200)


def focused(x, sr, f0, depth=-16.0, cents=45, keep=(.006, .030), top=(1800, 4500)):
    """Plucked strings: the pluck itself stays as it is, a moment later everything between the partials of the note (thump of the wood, open strings next door) goes down by `depth` dB.
    Without it a written A4 of the viola section has its loudest partial at 457 Hz and the next one at 400. Nothing changes above 4.5 kHz."""
    n = len(x); m = 1 << int(np.ceil(np.log2(n + sr))); f = np.maximum(np.fft.rfftfreq(m, 1 / sr), 1); k = np.maximum(np.round(f / f0), 1); off = np.abs(1200 * np.log2(f / (k * f0)))
    wide = np.maximum(cents, 1200 * np.log2(1 + 9 / (k * f0))); g = np.clip((off - wide) / np.maximum(wide, 30), 0, 1); g = g * g * (3 - 2 * g); u = np.clip(np.log(f / top[0]) / np.log(top[1] / top[0]), 0, 1)
    y = np.fft.irfft(np.fft.rfft(x, m, axis=0) * (10 ** (depth * g * (1 - u) / 20))[:, None], m, axis=0)[:n]; e = np.clip((np.arange(n) / sr - keep[0]) / (keep[1] - keep[0]), 0, 1); e = (e * e * (3 - 2 * e))[:, None]
    return x * (1 - e) + y * e


_cache = {}


class Sampler:
    """One instrument made of single-note files. Pitches are measured, not believed."""
    def __init__(self, folder, pat, octave=0, layers=None, norm=0.75, tune=True, only=None, head=0.0015, partials=None, focus=None):
        self.key = f'{folder}|{pat}'; self.z = []; files = sorted(glob.glob(str(SMP / folder / '*.wav'))); r = re.compile(pat); cf = TMP / 'tune.json'; tc = json.loads(cf.read_text()) if cf.exists() else {}; dirty = False
        for f in files:
            b = os.path.basename(f); m = r.search(b)
            if not m or (only and not re.search(only, b)): continue
            g = m.groupdict(); mid = midi(g['n'].replace('s', '#') if 'n' in g else 'C4') + 12 * octave; vl = g.get('v') or '1'; vl = {'pp': 1, 'p': 1, 'mp': 2, 'mf': 2, 'f': 3, 'ff': 4, 'quiet': 1, 'soft': 1, 'medium': 2, 'loud': 3}.get(vl, vl); vl = int(vl)
            x, sr = sf.read(f, always_2d=True, dtype='float64'); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1); a = np.abs(x).max(1); pk = a.max()
            if pk < 1e-4: continue
            on = int(np.argmax(a > pk * 0.03)); on = max(0, on - int(head * sr)); x = x[on:]; k = min(len(x), int(sr * .4)); lev = np.sqrt((x[:k] ** 2).mean()) + 1e-9
            if tune:
                if b not in tc: tc[b] = float(f0_near(x.mean(1)[int(sr * .04):], sr, float(hz(mid)))); dirty = True
                f0 = tc[b]
                if partials:
                    kb = f'{b}|{partials}'
                    if kb not in tc: tc[kb] = float(refine(x.mean(1), sr, f0, partials)); dirty = True
                    f0 = tc[kb]
            else: f0 = float(hz(mid))
            if focus: x = focused(x, sr, f0, focus); lev = np.sqrt((x[:k] ** 2).mean()) + 1e-9
            self.z.append(dict(m=69 + 12 * np.log2(f0 / 440), v=vl, x=x.copy(), sr=sr, f0=f0, lev=lev, b=b))
        if dirty: cf.write_text(json.dumps(tc))
        if not self.z: raise FileNotFoundError(f'{folder} {pat}')
        self.vs = sorted({z['v'] for z in self.z}); ref = np.median([z['lev'] for z in self.z])
        for z in self.z: z['g'] = (ref / z['lev']) ** norm * 0.1 / ref
        self.last = {}

    def pick(self, m, v, r):
        """Nearest sample; the right loudness layer is worth two semitones of stretching. Never the same file twice in a row if there is a choice."""
        vi = min(len(self.vs) - 1, int(v * len(self.vs))); cost = [abs(z['m'] - m) + 2.0 * abs(self.vs.index(z['v']) - vi) for z in self.z]; d = min(cost); c = [z for z, k in zip(self.z, cost) if k < d + .4]
        if len(c) > 1: c = [z for z in c if z['b'] != self.last.get(round(m))] or c
        z = c[int(r.integers(len(c)))]; self.last[round(m)] = z['b']; return z

    def play(self, notes, n, rel=0.12, attack=0.0, curve=1.6, bright=None, detune=0.0, seed=0, spread=0.0, tail=6.0, offset=0.0, hold=False, width=1.0, bend=None):
        """rel: seconds to die after the key goes up (60 dB). bright: (Hz at v=0, Hz at v=1) low-pass per note. detune: cents. hold: ignore key up. bend: f(note, t array) -> semitones."""
        r = rng(self.key, seed); out = np.zeros((n + N(tail), 2))
        for q in notes:
            z = self.pick(q.m, q.v, r); cts = detune + r.normal(0, 1.2); ratio = float(hz(q.m) / z['f0'] * 2 ** (cts / 1200)) * z['sr'] / SR; at = int(round(q.t * SR))
            avail = int((len(z['x']) - offset * z['sr']) / ratio) - 8; L = avail if hold else min(avail, N(q.d + rel * 1.6))
            if L < 32: continue
            b = np.ones(1); sl = q.x.get('slide')
            if sl or bend:
                tt = np.arange(L) / SR; s = np.zeros(L)
                if sl: s += -sl * np.exp(-tt / .035) if sl > 0 else -sl * np.exp(-tt / .05)
                if bend: s += bend(q, tt)
                b = 2 ** (s / 12)
            y = _read(z['x'], offset * z['sr'], ratio, L, b) * z['g'] * q.v ** curve
            if attack > 0: a = min(L, N(attack)); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None] ** 2
            if not hold:
                k = N(q.d)
                if k < L: y[k:] *= 10 ** (-3 * np.arange(L - k) / SR / rel)[:, None]
            e = min(L, 256); y[-e:] *= np.linspace(1, 0, e)[:, None]
            if bright: fc = min(20000, bright[0] * (bright[1] / bright[0]) ** q.v); y = signal.sosfilt(signal.butter(1, fc, 'low', fs=SR, output='sos'), y, axis=0)
            if width != 1.0: mid = y.mean(1, keepdims=True); y = mid + (y - mid) * width
            p = q.pan + spread * r.uniform(-1, 1); y = y * [np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142]
            place(out, y, at, n)
        return out


def sampler(*a, **k):
    key = repr((a, sorted(k.items(), key=str)))
    if key not in _cache: _cache[key] = Sampler(*a, **k)
    return _cache[key]


# ------------------------------------------------------------------ soundfonts
class Font:
    """libfluidsynth through ctypes, offline, dry, float."""
    lib = None
    def __init__(self, which, bank, prog):
        if Font.lib is None:
            L = Font.lib = ctypes.CDLL('libfluidsynth.so.3'); vp, i, d, s = ctypes.c_void_p, ctypes.c_int, ctypes.c_double, ctypes.c_char_p
            for fn, res, args in [('new_fluid_settings', vp, []), ('fluid_settings_setnum', i, [vp, s, d]), ('fluid_settings_setint', i, [vp, s, i]), ('new_fluid_synth', vp, [vp]), ('fluid_synth_sfload', i, [vp, s, i]), ('fluid_synth_program_select', i, [vp, i, i, i, i]), ('fluid_synth_noteon', i, [vp, i, i, i]), ('fluid_synth_noteoff', i, [vp, i, i]), ('fluid_synth_pitch_bend', i, [vp, i, i]), ('fluid_synth_cc', i, [vp, i, i, i]), ('fluid_synth_write_float', i, [vp, i, vp, i, i, vp, i, i]), ('fluid_synth_pitch_wheel_sens', i, [vp, i, i]), ('delete_fluid_synth', None, [vp]), ('fluid_synth_all_sounds_off', i, [vp, i])]:
                f = getattr(L, fn); f.restype = res; f.argtypes = args
            L.fluid_set_log_function.argtypes = [i, vp, vp]; L.fluid_set_log_function.restype = vp
            for lv in (2, 3, 4): L.fluid_set_log_function(lv, None, None)
        L = Font.lib; st = L.new_fluid_settings()
        L.fluid_settings_setnum(st, b'synth.sample-rate', float(SR)); L.fluid_settings_setnum(st, b'synth.gain', 0.5); L.fluid_settings_setint(st, b'synth.reverb.active', 0); L.fluid_settings_setint(st, b'synth.chorus.active', 0); L.fluid_settings_setint(st, b'synth.dynamic-sample-loading', 1); L.fluid_settings_setint(st, b'synth.polyphony', 512); L.fluid_settings_setint(st, b'synth.midi-channels', 32)
        self.s = L.new_fluid_synth(st); self.id = L.fluid_synth_sfload(self.s, SF2[which].encode(), 0); self.drum = bank == 128
        for c in range(32):
            if c % 16 == 9 and bank != 128: continue
            L.fluid_synth_program_select(self.s, c, self.id, bank, prog); L.fluid_synth_pitch_wheel_sens(self.s, c, 2)

    def play(self, notes, n, tail=6.0, detune=0.0, curve=1.0, vlo=20, vhi=120, rel_cc=None, seed=0, drift=1.0):
        """Every note gets its own channel, so it can be slightly out of tune on its own."""
        L = self.lib; ev = []; r = rng('font', seed); chs = [c for c in range(32) if c % 16 != 9] if not self.drum else [9]
        for k, q in enumerate(sorted(notes, key=lambda q: q.t)):
            c = chs[k % len(chs)]; m = int(round(q.m)); fr = q.m - m + (detune + r.normal(0, drift)) / 100; vel = int(np.clip(vlo + (vhi - vlo) * q.v ** curve, 1, 127)); ev += [(int(q.t * SR), 1, c, m, vel, fr), (int((q.t + q.d) * SR), 0, c, m, 0, 0)]
        ev.sort(key=lambda e: (e[0], e[1])); total = n + N(tail); out = np.zeros((total, 2), np.float32); at = 0
        def run(k):
            nonlocal at
            while k > 0:
                b = min(k, 8192); a = np.zeros(b, np.float32); c = np.zeros(b, np.float32); L.fluid_synth_write_float(self.s, b, a.ctypes.data, 0, 1, c.ctypes.data, 0, 1); out[at:at + b, 0] = a; out[at:at + b, 1] = c; at += b; k -= b
        for t, on, c, m, v, fr in ev:
            t = min(max(t, 0), total)
            if t > at: run(t - at)
            if on:
                if not self.drum: L.fluid_synth_pitch_bend(self.s, c, int(np.clip(8192 + fr * 4096, 0, 16383)))
                L.fluid_synth_noteon(self.s, c, m, v)
            else: L.fluid_synth_noteoff(self.s, c, m)
        run(total - at)
        for c in chs: L.fluid_synth_all_sounds_off(self.s, c)
        a = np.zeros(4096, np.float32); L.fluid_synth_write_float(self.s, 4096, a.ctypes.data, 0, 1, a.ctypes.data, 0, 1)
        return out.astype(float)


def font(which, prog, bank=0):
    k = ('font', which, bank, prog)
    if k not in _cache: _cache[k] = Font(which, bank, prog)
    return _cache[k]


# ------------------------------------------------------------------ one-shots (drums and toys)
class Shots:
    """Named groups of one-shot files with random variation: hit('snare', t, v)."""
    def __init__(self): self.g = {}; self.last = {}
    def add(self, nm, pattern, gain=1.0, lo=None, hi=None, dur=None, pitch=0.0, norm=True):
        fs = sorted(glob.glob(str(SMP / pattern)));
        if not fs: raise FileNotFoundError(pattern)
        L = []
        for f in fs:
            x, sr = sf.read(f, always_2d=True, dtype='float64'); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1); a = np.abs(x).max(1); on = max(0, int(np.argmax(a > a.max() * .05)) - int(.001 * sr)); x = x[on:]
            if dur: k = min(len(x), int(dur * sr)); x = x[:k].copy(); f_ = min(k, int(.4 * dur * sr)); x[-f_:] *= np.linspace(1, 0, f_)[:, None] ** 2
            y = _read(np.ascontiguousarray(x), 0.0, sr / SR * 2 ** (pitch / 12), int(len(x) / (sr / SR * 2 ** (pitch / 12))) - 6, np.ones(1))
            if lo: y = hp(y, lo)
            if hi: y = lp(y, hi)
            L.append(y * gain / ((np.abs(y).max() + 1e-9) if norm else 1))
        self.g[nm] = L; return self
    def put(self, nm, arrs): self.g[nm] = arrs; return self
    def play(self, notes, n, tail=4.0, curve=1.5, seed=0, pan=None):
        out = np.zeros((n + N(tail), 2)); r = rng('shots', seed); pan = pan or {}
        for q in notes:
            L = self.g[q.m]; k = int(r.integers(len(L)))
            if len(L) > 1 and k == self.last.get(q.m): k = (k + 1) % len(L)
            self.last[q.m] = k; y = L[k]; p = float(np.clip(q.pan + pan.get(q.m, 0), -1, 1)); g = q.v ** curve; ra = 2 ** (r.normal(0, .25) / 12)
            y = _read(np.ascontiguousarray(y), 0.0, ra, int(len(y) / ra) - 6, np.ones(1)) * g * [np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142]
            place(out, y, int(round(q.t * SR)), n)
        return out


# ------------------------------------------------------------------ filters, dynamics, colour
def sos(x, kind, f, order=2): return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
def hp(x, f, order=2): return sos(x, 'high', f, order)
def lp(x, f, order=2): return sos(x, 'low', f, order)


def eq(x, *bands):
    """Bands: (Hz, dB, Q) bell, ('lo', Hz, dB), ('hi', Hz, dB) shelves."""
    for b in bands:
        if b[0] in ('lo', 'hi'):
            f, g = b[1], b[2]; a = 10 ** (g / 40); w = 2 * np.pi * f / SR; co = np.cos(w); k = 2 * np.sqrt(a) * np.sin(w) / 2 * np.sqrt(2); s = 1 if b[0] == 'hi' else -1
            B = [a * ((a + 1) + s * (a - 1) * co + k), -s * 2 * a * ((a - 1) + s * (a + 1) * co), a * ((a + 1) + s * (a - 1) * co - k)]; A = [(a + 1) - s * (a - 1) * co + k, s * 2 * ((a - 1) - s * (a + 1) * co), (a + 1) - s * (a - 1) * co - k]
        else:
            f, g, q = b; a = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); B = [1 + al * a, -2 * np.cos(w), 1 - al * a]; A = [1 + al / a, -2 * np.cos(w), 1 - al / a]
        x = signal.lfilter(np.array(B) / A[0], np.array(A) / A[0], x, axis=0)
    return x


def sat(x, drive=1.0, bias=0.0, os=2):
    """Warm clipping. drive in linear gain; small signals keep their level."""
    def f(x): y = signal.resample_poly(x, os, 1, axis=0) if os > 1 else x; y = (np.tanh(y * drive + bias) - np.tanh(bias)) / (drive * (1 - np.tanh(bias) ** 2)); return signal.resample_poly(y, 1, os, axis=0) if os > 1 else y
    return joined(x, f)


@njit(cache=True)
def _env(x, a, r):
    y = np.zeros(len(x)); e = 0.0
    for i in range(len(x)): c = a if x[i] > e else r; e = c * e + (1 - c) * x[i]; y[i] = e
    return y


def comp(x, thr=-18.0, ratio=3.0, att=0.008, rel=0.12, knee=6.0, key=None, ret=False):
    k = np.abs(x if key is None else key).max(1); e = _env(k, np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))); L = 20 * np.log10(e + 1e-7); o = L - thr; g = np.where(o <= -knee / 2, 0, np.where(o >= knee / 2, o, (o + knee / 2) ** 2 / (2 * knee))) * (1 / ratio - 1); g = 10 ** (g / 20)
    return g if ret else x * g[:, None]


def pump(n, times, depth=0.3, up=0.22, hold=0.03, n_loop=None):
    """Side-chain breathing without a compressor: gain curve that dips at every given time and recovers."""
    g = np.ones(n); L = N(up * 3); t = np.arange(L) / SR; d = np.where(t < .006, t / .006, np.where(t < hold, 1.0, np.exp(-(t - hold) / up * 1.6)))
    for q in times:
        i = int(q * SR) % (n_loop or n); k = min(L, n - i); g[i:i + k] = np.minimum(g[i:i + k], 1 - depth * d[:k])
        if n_loop and i + L > n: w = i + L - n; g[:w] = np.minimum(g[:w], 1 - depth * d[L - w:])
    return g


def width(x, w): m = x.mean(1, keepdims=True); return m + (x - m) * w
def pan(x, p): return x * [np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142]
def lowmono(x, f=140.0):
    """Everything under f in the middle."""
    s = (x[:, 0] - x[:, 1]) / 2; s = around(s, lambda z: sos(z, 'high', f, 2)); m = x.mean(1); return np.stack([m + s, m - s], 1)


# ------------------------------------------------------------------ rooms
def noise(n, r, pts):
    """Periodic noise with a drawn spectrum [(Hz, dB)...], RMS 1."""
    f = np.fft.rfftfreq(n, 1 / SR); p = np.array(pts, float); g = np.interp(np.log2(np.maximum(f, 1)), np.log2(p[:, 0]), p[:, 1]); s = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * 10 ** (g / 20), n); return s / (np.sqrt((s ** 2).mean()) + 1e-12)


def make_room(size=(3.6, 4.3, 2.5), rt=(0.42, 0.36, 0.22), pre=0.0, bright=6500, er=1.0, late=1.0, seed=1, src=(1.2, 1.4, 1.1), mic=(2.3, 2.9, 1.3), gap=0.19):
    """Shoebox room: real first reflections (image sources, two ears), then a dense tail whose lows, mids and highs die at their own speed."""
    r = rng('room', seed); T = max(rt) * 1.35; n = N(T + pre + .05); out = np.zeros((n, 2)); S = np.array(size); c = 343.0
    for ix in range(-3, 4):
        for iy in range(-3, 4):
            for iz in range(-2, 3):
                k = np.array([ix, iy, iz]); o = np.abs(k).sum()
                if o == 0 or o > 4: continue
                p = np.where(k % 2 == 0, k * S + np.array(src), (k + 1) * S - np.array(src))
                for ch in range(2):
                    m = np.array(mic) + np.array([(-gap / 2, gap / 2)[ch], 0, 0]); d = np.linalg.norm(p - m); dd = np.linalg.norm(np.array(src) - m); i = N((d - dd) / c + pre)
                    if i < n - 40: a = er * .72 ** o * dd / d * r.choice([-1, 1]) * r.uniform(.8, 1.1); w = min(24, 2 + 3 * int(o)); out[i:i + w, ch] += a * np.hanning(w + 2)[1:-1] / np.hanning(w + 2).sum()
    t = np.arange(n) / SR; tail = np.zeros((n, 2)); on = np.clip((t - pre - .006) / .02, 0, 1) ** 1.5
    for (lo, hi), q in zip(((40, 260), (260, 2600), (2600, bright)), rt):
        for ch in range(2): x = r.standard_normal(n); x = signal.sosfilt(signal.butter(2, [lo, min(hi, 20000)], 'band', fs=SR, output='sos'), x); tail[:, ch] += x * 10 ** (-3 * np.maximum(t - pre, 0) / q)
    tail *= on[:, None]; tail /= np.sqrt((tail ** 2).sum(0).mean()); e = np.sqrt((out ** 2).sum(0).mean()) + 1e-9; out = out / e * er * .7 + tail * late; return out / np.sqrt((out ** 2).sum(0).mean())


def reverb(x, ir, wet=0.2, dry=1.0, lo=None, hi=None):
    y = np.stack([fftconvolve(x[:, c], ir[:, c]) for c in range(2)], 1)[:len(x) + len(ir)]; y = y[:max(len(x), 1)] if len(y) > len(x) else y
    if lo: y = hp(y, lo)
    if hi: y = lp(y, hi)
    return x * dry + y * wet


# ------------------------------------------------------------------ loops and tape
def fold(x, n):
    """Bring everything that rings over the end back to the start."""
    y = x[:n].copy(); k = n
    while k < len(x): m = min(n, len(x) - k); y[:m] += x[k:k + m]; k += n
    return y


def around(x, fn, warm=4.0):
    """Run something with memory (filter, compressor) on a periodic signal: feed it its own end first."""
    k = min(len(x), N(warm)); y = fn(np.concatenate([x[-k:], x])); return y[k:k + len(x)]


def joined(x, fn, k=256):
    """The same for things that look forwards as well as back (changing the sample rate): both ends touch while fn works. fn keeps the length."""
    k = min(len(x), k); y = fn(np.concatenate([x[-k:], x, x[:k]])); return y[k:k + len(x)]


def conv_loop(x, ir):
    """Circular convolution."""
    n = len(x); h = fold(ir, n) if len(ir) > n else np.concatenate([ir, np.zeros((n - len(ir), 2))]); return np.stack([np.fft.irfft(np.fft.rfft(x[:, c]) * np.fft.rfft(h[:, c]), n) for c in range(2)], 1)


def wobble(n, seed=1, wow=4.0, flutter=0.9):
    """Tape speed error as a time shift curve in samples, periodic over the loop. wow, flutter: peak pitch error in cents, roughly."""
    r = rng('tape', seed); t = np.arange(n) / n * 2 * np.pi; T = n / SR; d = np.zeros(n)
    for f, c in ((.31, .35), (.47, .5), (.72, .8), (1.13, .45), (1.9, .18)): k = max(1, round(f * T)); a = (2 ** (wow * c / 1200) - 1) / (2 * np.pi * k / T); d += a * np.sin(k * t + r.uniform(0, 6.28))
    for f, c in ((6.3, .7), (9.1, .5), (14.7, .25)): k = max(1, round(f * T)); a = (2 ** (flutter * c / 1200) - 1) / (2 * np.pi * k / T); d += a * np.sin(k * t + r.uniform(0, 6.28))
    return (d - d[0]) * SR


def warp(x, shift):
    """Read a periodic signal with a moving offset."""
    n = len(x); p = np.arange(n) + shift; pad = 4096; y = np.concatenate([x[-pad:], x, x[:pad]]); return _at(y, p + pad)


@njit(cache=True, fastmath=True)
def _at(s, p):
    n = len(p); out = np.zeros((n, 2))
    for i in range(n):
        j = int(p[i]); f = p[i] - j
        for c in range(2):
            a, b, d, e, g, h = s[j - 2, c], s[j - 1, c], s[j, c], s[j + 1, c], s[j + 2, c], s[j + 3, c]
            z = f - 0.5; e1 = e + d; o1 = e - d; e2 = g + b; o2 = g - b; e3 = h + a; o3 = h - a
            k0 = e1 * 0.40513396007145713 + e2 * 0.09251794438424393 + e3 * 0.00234806603570670; k1 = o1 * 0.28342806338906690 + o2 * 0.21703277024054901 + o3 * 0.01309294748731515
            k2 = e1 * -0.191337682540351941 + e2 * 0.16187844487943592 + e3 * 0.02946017143111912; k3 = o1 * -0.16471626190554542 + o2 * -0.00154547203542499 + o3 * 0.03399271444851909
            k4 = e1 * 0.03845798729588149 + e2 * -0.05712936104242644 + e3 * 0.01866750929921070; k5 = o1 * 0.04317950185225609 + o2 * -0.01802814255926417 + o3 * 0.00152170021558204
            out[i, c] = ((((k5 * z + k4) * z + k3) * z + k2) * z + k1) * z + k0
    return out


def dust(n, seed=1, hiss=1.0, clicks=1.0, rate=5.0):
    """Record dust, periodic: a soft hiss without highs, and little ticks of very different sizes. About -60 dB when both are 1."""
    r = rng('dust', seed); f = np.fft.rfftfreq(n, 1 / SR); g = 10 ** (np.interp(np.log2(np.maximum(f, 1)), np.log2([20, 120, 500, 2500, 6000, 9000, 16000]), [-30, -12, -6, 0, -3, -16, -50]) / 20); out = np.zeros((n, 2))
    for c in range(2): s = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * g, n); out[:, c] = s / np.sqrt((s ** 2).mean()) * 0.0011 * hiss
    k = r.poisson(rate * n / SR)
    for _ in range(k):
        i = int(r.integers(n)); L = int(r.integers(12, 90)); a = 0.0035 * np.exp(r.normal(0, .8)) * clicks; w = np.sin(np.linspace(0, np.pi, L)) ** 2 * r.choice([-1, 1]) * np.cos(np.linspace(0, r.uniform(2, 9), L)); p = r.uniform(.25, .75); idx = (i + np.arange(L)) % n; out[idx, 0] += a * w * p; out[idx, 1] += a * w * (1 - p)
    return out


# ------------------------------------------------------------------ loudness, files
def kweight(x):
    x = signal.lfilter([1.5308412300498355, -2.6509799951536985, 1.1690790799210682], [1.0, -1.6636551132560204, 0.7125954280732254], x, axis=0); return signal.lfilter([1.0, -2.0, 1.0], [1.0, -1.9891696736297957, 0.9891990357870394], x, axis=0)


def lufs(x):
    """Integrated, gated (BS.1770)."""
    y = kweight(np.concatenate([x[-SR:], x]))[SR:] ** 2; y = y.sum(1); w, h = N(.4), N(.1); c = np.concatenate([[0], np.cumsum(y)]); i = np.arange(0, max(1, len(y) - w), h); z = (c[np.minimum(i + w, len(y))] - c[i]) / w; L = -0.691 + 10 * np.log10(z + 1e-12); a = z[L > -70]
    if not len(a): return -99.0
    g = -0.691 + 10 * np.log10(a.mean()) - 10; b = z[(L > -70) & (L > g)]; return float(-0.691 + 10 * np.log10(b.mean()))


def truepeak(x): return float(20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max() + 1e-12))


def limit(x, ceil=-1.8, look=0.004, rel=0.09):
    """Clean look-ahead limiter for a periodic signal, same gain left and right."""
    c = 10 ** (ceil / 20); p = np.abs(x).max(1); g = np.minimum(1, c / np.maximum(p, 1e-9)); k = N(look); n = len(g)
    if g.min() >= 1: return x
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    m = minimum_filter1d(g, 2 * k + 1, mode='wrap'); e = 1 - _env(np.concatenate([1 - m, 1 - m]), 0.0, np.exp(-1 / (rel * SR)))[n:]; e = np.minimum(e, m); e = uniform_filter1d(e, k, mode='wrap'); return x * np.minimum(e, 1)[:, None]


def whole(n): return max(1, round(n / FRAME)) * FRAME


def encode(x, path, quality=3, mono=False):
    """x is one period. Layout: last PRE seconds, loop, first PRE seconds. Returns the length of the loop in samples, that is what belongs in the sidecar.
    The loop is stretched by a few samples (at most 0.04 percent, less than a cent) to a whole number of mp3 frames: then the encoder meets the same samples in the
    same places at both ends and writes the same sound twice. Otherwise the two copies differ by their coding noise, and that is a small tick once per round."""
    m = whole(len(x)); x = x if m == len(x) else signal.resample(x, m); k = N(PRE); encode_raw(np.concatenate([x[-k:], x, x[:k]]), path, quality, mono); return m


def encode_raw(y, path, quality=3, mono=False):
    """Variable bit rate, quality 0 (large) to 9 (small); 3 is about 128 kbit/s here. A constant rate is worse twice: harpsichord and drums get too few bits (coding noise
    above the masking threshold in 14 and 26 percent of the time, now in under 1 and 5), and its bit reservoir lets the past change how a frame is written, so the two ends of a ring differ."""
    path = pathlib.Path(path); path.parent.mkdir(parents=True, exist_ok=True); y = y.mean(1, keepdims=True) if mono else y; y = np.clip(y, -1, 1); ch = y.shape[1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', str(quality), '-compression_level', '0', *(['-joint_stereo', '1'] if ch == 2 else []), str(path)], input=y.astype(np.float32).tobytes(), check=True); return path


def decode(path):
    """Back to float the way a browser does it: a mono file plays at full level on both sides."""
    ch = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', str(path)], capture_output=True, check=True, text=True).stdout.strip().strip(',')); x = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; x = np.frombuffer(x, np.float32).reshape(-1, ch).astype(float); return x if ch == 2 else np.repeat(x, 2, 1)


def sidecar(kind, track, info):
    p = OUT / kind / f'{track}.json'; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(info, indent=1) + '\n'); return p
