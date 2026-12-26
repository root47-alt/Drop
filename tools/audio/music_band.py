"""The band. Every player takes notes and gives back a periodic stereo stem (one loop long), already with hands, wood, room and a little tape in it."""
import numpy as np
from scipy import signal
from music_core import *
import music_core as C

_ir = {}


def room(kind='bedroom'):
    """bedroom: small, soft, full of laundry. hall: the stairwell outside, for bells and the voice. box: inside a music box."""
    if kind not in _ir:
        _ir[kind] = {
            'bedroom': lambda: make_room((3.6, 4.3, 2.5), (.42, .36, .2), pre=.002, bright=6000, er=1.0, seed=1),
            'hall': lambda: make_room((6.5, 11., 5.), (1.9, 1.75, .9), pre=.019, bright=7500, er=.45, seed=2, src=(2., 3., 1.4), mic=(4., 7., 1.6), gap=.35),
            'plate': lambda: make_room((5., 6., 3.), (1.1, 1.25, .8), pre=.008, bright=9000, er=.25, seed=5),
            'night': lambda: make_room((9., 15., 7.), (2.6, 2.9, 1.3), pre=.032, bright=6000, er=.3, seed=3, src=(3., 4., 1.5), mic=(5.5, 9., 1.7), gap=.5),
        }[kind]()
    return _ir[kind]


def space(x, wet=.2, kind='bedroom', lo=180, hi=9000, dry=1.0, predip=0):
    """Send to a room and add it back. The send is filtered so the room never gets muddy."""
    s = around(x, lambda q: lp(hp(q, lo), hi, 1)); y = conv_loop(s, room(kind))
    if predip: y = around(y, lambda q: eq(q, (550, predip, .7)))
    return x * dry + y * wet


def lagof(s):
    """Seconds from the start of a sample until it speaks (60 percent of its first peak): players hit early by that much."""
    for z in s.z:
        if 'lag' in z: continue
        x = np.abs(z['x']).max(1); k = int(.004 * z['sr']); e = np.convolve(x[:int(.25 * z['sr'])], np.ones(k) / k, 'same'); z['lag'] = float(min(.06, np.argmax(e > .6 * e.max()) / z['sr']))
    return s


def early(notes, s, amount=.8):
    """Shift notes so that slow-speaking samples land in time."""
    lagof(s); return [q.copy(t=q.t - amount * min(s.z, key=lambda z: abs(z['m'] - q.m))['lag']) for q in notes]


# ------------------------------------------------------------------ instruments (raw sound, n + tail long)
V, W = 'vsco', 'vcsl'
ZI = f'{W}/Chordophones/Zithers'
def s_bass(): return sampler(f'{V}/Strings/Solo Contrabass/Pizz', r'Pizz_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1, partials=(2, 3, 4))
def s_bass_sus(): return sampler(f'{V}/Strings/Solo Contrabass/SusNV', r'_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_viola_pizz(): return sampler(f'{V}/Strings/Viola Section/pizz', r'pizz_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1, partials=(1, 2, 3), focus=-16)
def s_cello_pizz(): return sampler(f'{V}/Strings/Cello Section/pizzT', r'pizzT_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1, partials=(1, 2, 3), focus=-16)
def s_violin_pizz(): return sampler(f'{V}/Strings/Solo Violin/Pizz', r'Pizz_(?P<n>[A-G]#?\d)_(?P<v>p|f)_', 1, partials=(1, 2, 3), focus=-16)
def s_harpsi(k): return {'ital': lambda: sampler(f'{ZI}/Harpsichord, Italian/Sustains/stop1', r'stop1_(?P<n>[A-G]#?\d)_', 1), 'french': lambda: sampler(f'{ZI}/Harpsichord, French/Sustains', r'Normal_(?P<n>[A-G]#?\d)_', 1), 'flemish': lambda: sampler(f'{ZI}/Harpsichord, Flemish/Sustains/High', r'Far_(?P<n>[A-G]#?\d)_', 1), 'lute': lambda: sampler(f'{ZI}/Harpsichord, English/Sustains/Lute', r'Sus_(?P<n>[A-G]#?\d)_', 1)}[k]()
def s_harpsi_rel(k): return {'ital': lambda: sampler(f'{ZI}/Harpsichord, Italian/Releases/stop1', r'rel_(?P<n>[A-G]#?\d)_', 1, tune=False), 'french': lambda: sampler(f'{ZI}/Harpsichord, French/Releases', r'Rel_(?P<n>[A-G]#?\d)_', 1, tune=False)}['french' if k == 'french' else 'ital']()
def s_psaltery(): return sampler(f'{ZI}/Psaltery, Bowed and Plucked/Pluck', r'Psaltery_(?P<n>[A-G]#?\d)_', 1)
def s_bowpsaltery(): return sampler(f'{ZI}/Psaltery, Bowed and Plucked/LongBow', r'Psaltery_(?P<n>[A-G]#?\d)_', 1)
def s_harp(): return sampler(f'{W}/Chordophones/Composite Chordophones/Folk Harp', r'Normal_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_glock(): return sampler(f'{W}/Idiophones/Struck Idiophones/Glockenspiel', r'glock_(?P<v>\w+)_(?P<n>[A-G]#?\d)_', 1)
def s_vibes(): return sampler(f'{W}/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets', r'soft_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_bowvibes(): return sampler(f'{W}/Idiophones/Struck Idiophones/Vibraphone/Bowed', r'bowed_(?P<n>[A-G]#?\d)_', 1)
def s_glass(): return sampler(f'{W}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', r'glass\d_(?P<n>[A-G]#?\d)_', 1)
def s_piano(): return sampler(f'{W}/Chordophones/Zithers/Upright Piano, Knight/Sustains', r'vl(?P<v>\d)_rr1_(?P<n>[A-G]#?-?\d)', 1, only=r'rr1_[A-G]#?[1-5]\.wav')
def s_xylo(): return sampler(f'{W}/Idiophones/Struck Idiophones/Xylophone/Medium Mallets', r'Medium_(?P<n>[A-G]#?\d)_(?P<v>pp|ff)_', 1)
def s_clarinet(): return sampler(f'{V}/Woodwinds/Clarinet/susLong', r'susLong_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_clar_stac(): return sampler(f'{V}/Woodwinds/Clarinet/stac', r'stac_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_bassoon(): return sampler(f'{V}/Woodwinds/Bassoon/stac', r'Bassoon_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_bassoon_sus(): return sampler(f'{V}/Woodwinds/Bassoon/sus', r'Bassoon_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_violins(): return sampler(f'{V}/Strings/Violin Section/susVib', r'susVib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_violins_trem(): return sampler(f'{V}/Strings/Violin Section/Trem', r'Trem_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_violas(): return sampler(f'{V}/Strings/Viola Section/susvib', r'susvib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_celli(): return sampler(f'{V}/Strings/Cello Section/susvib', r'susvib_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_violin_trem(): return sampler(f'{V}/Strings/Solo Violin/Trem', r'trem_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)
def s_harmon(): return sampler(f'{V}/Brass/Trumpet/harmonM-sus', r'harmonM-sus_(?P<n>[A-G]#?\d)_v(?P<v>\d)', 1)


def bassline(notes, n, seed=0, belly=1.0, wood=1.0, sus=1.0):
    """Double bass notes in two halves: fingers, wood and overtones come from a real plucked bass, the lowest partial is drawn clean, so every note weighs the same."""
    s = s_bass(); out = np.zeros((n + N(6), 2)); r = rng('bassline', seed)
    for q in early(notes, s, .7):
        f = float(hz(q.m)); y = s.play([q.copy(t=.0)], N(q.d + .3), rel=.10, curve=1.0, bright=(1300, 9000), seed=int(r.integers(1 << 30)), width=.35, tail=.1); y = signal.sosfilt(signal.butter(6, 1.5 * f, 'high', fs=SR, output='sos'), y, axis=0); k = N(.18); y *= (.045 / (np.sqrt((y[:k] ** 2).mean()) + 1e-6)) ** .7 * wood * q.v ** .9
        L = N(q.d + .16); t = np.arange(L) / SR; sl = q.x.get('slide'); st = (.18 * np.exp(-t / .03) if not sl else -sl * np.exp(-t / (.035 if sl > 0 else .05))); e = np.minimum(1, t / .009) * (.62 * np.exp(-t / (.95 * sus * (80 / f) ** .5)) + .38 * np.exp(-t / .16)); g = N(q.d); e[g:] *= np.exp(-np.arange(L - g) / SR / .028); ph = 2 * np.pi * np.cumsum(f * 2 ** (st / 12)) / SR; b = (np.sin(ph) + .16 * np.sin(2 * ph + .6) * np.exp(-t / .35)) * e * .125 * belly * q.v ** 1.1 * (1 if f > 50 else .85)
        i = N(q.t); i += n if i < 0 else 0; m = min(len(y), len(out) - i); out[i:i + m] += y[:m]; out[i:i + L] += b[:, None]
    return fold(out, n)


def upright(notes, n, seed=0, slap=.5, late=.009, vj=.05, wet=.13, growl=1.0, belly=1.0, sus=1.0):
    """Double bass through a small warm amp, so that phones hear it too."""
    q = feel(notes, 'bass', late=late, jitter=.0045, vj=vj, accent=(.02, -.03), seed=seed); y = bassline(q, n, seed, belly=belly, sus=sus)
    y = around(y, lambda z: comp(z, -20, 2.4, .016, .14)); y = around(y, lambda z: eq(hp(z, 32, 2), (240, -2.0, .9), (820, 2.5, .8), (2300, 1.5, .9), ('hi', 6000, -4)))
    y = y * .8 + around(sat(y * 4.0 * growl, 1.0, .25) / (4.0 * growl), lambda z: lp(hp(z, 150, 2), 2600, 1)) * .8
    if slap: y += _slap(q, n, seed) * slap
    return lowmono(space(y, wet, 'bedroom', lo=140, hi=5000))


def _slap(notes, n, seed):
    """String against fingerboard, louder on strong notes."""
    r = rng('slap', seed); out = np.zeros((n + SR, 2)); L = N(.045)
    for q in notes:
        if q.v < .5: continue
        t = np.arange(L) / SR; y = r.standard_normal(L) * np.exp(-t / .006); y = signal.sosfilt(signal.butter(2, [900, 4200], 'band', fs=SR, output='sos'), y) + .5 * np.sin(2 * np.pi * r.uniform(170, 210) * t) * np.exp(-t / .011); i = int((q.t + .002) * SR)
        if i < 0: i += n
        out[i:i + L] += (y * .030 * (q.v - .35) * r.uniform(.6, 1.2))[:, None]
    return fold(out, n)


def harpsi(notes, n, seed=0, late=-.003, pair=('ital', 'french'), det=4.0, wet=.2, bright=1.0, roll=.019, body=0.0, step=.058, rel=.085, jacks=1.0, hall=.05):
    """Two harpsichords that do not quite agree, left and right, with the little clack of the jacks falling back."""
    q = feel(ornament(notes, step), 'harpsi', late=late, jitter=.005, vj=.05, accent=(.03, -.03), roll=roll, seed=seed); out = 0
    for k, (w, sd) in enumerate(zip(pair, (-1, 1))):
        r = rng('hp2', seed, k); qq = [x.copy(t=x.t + (0 if k == 0 else r.normal(.007, .003)), pan=.42 * sd) for x in q]; s = s_harpsi(w); a = s.play(qq, n, rel=rel, curve=.75, detune=det / 2 * sd, seed=seed + k, bright=(2600, 15000), width=.5); out = out + fold(a, n) * (1.0 if k == 0 else .8)
        if jacks: out = out + fold(s_harpsi_rel(w).play([x.copy(t=x.t + x.d, v=.5, d=.2) for x in qq], n, hold=True, curve=1, seed=seed + 9 + k, width=.5), n) * .16 * jacks
    y = around(out, lambda z: eq(hp(z, 170, 2), (320, -3.5, .8), (620, -3, .9), (2600, 1.5 * bright, .8), ('hi', 7000, 2.5 * bright))); y = around(y, lambda z: comp(z, -20, 2, .004, .09)); y = sat(y * 1.6, 1.0, .08) / 1.6; y = space(y, wet, 'bedroom', lo=260); return space(y, hall, 'hall', lo=400) if hall else y


def lute(notes, n, seed=0, late=.0, det=5, wet=.22, gain=1.0):
    """The lute stop of an English harpsichord: felt on the strings. Dry, short, a bit guilty."""
    q = feel(ornament(notes), 'lute', late=late, jitter=.006, vj=.06, seed=seed); s = s_harpsi('lute'); a = fold(s.play(q, n, rel=.07, curve=.9, detune=det / 2, seed=seed, width=.6), n) + .7 * fold(s.play([x.copy(t=x.t + .006, pan=-x.pan) for x in q], n, rel=.07, curve=.9, detune=-det / 2, seed=seed + 1, width=.6), n)
    return space(around(a, lambda z: eq(hp(z, 180, 2), (420, -2.5, .8), (2200, 2, .8))) * gain, wet, 'bedroom', lo=250)


def pizz(notes, n, seed=0, late=.009, solo=.55, wet=.3, section=1.0, spark=.25, side=.22):
    """Plucked strings: a few violas, one violin close to you, and a plucked psaltery for a glint of metal."""
    q = feel(notes, 'pizz', late=late, jitter=.007, vj=.06, accent=(.02, -.02), roll=.012, seed=seed); lo = [x for x in q if x.m < 55]; hi = [x for x in q if x.m >= 55]; out = np.zeros((n, 2))
    if hi: s = s_viola_pizz(); out += section * fold(s.play(early(hi, s, .7), n, rel=.3, curve=1.25, bright=(1800, 10000), seed=seed, width=.8), n)
    if lo: s = s_cello_pizz(); out += section * fold(s.play(early(lo, s, .7), n, rel=.3, curve=1.25, bright=(1800, 10000), seed=seed, width=.8), n)
    v = [x for x in q if x.m >= 55]
    if solo and v: s = s_violin_pizz(); out += solo * fold(s.play(early([x.copy(t=x.t + .004, pan=x.pan * .5) for x in v], s, .7), n, rel=.25, curve=1.2, detune=1.5, bright=(2200, 12000), seed=seed + 1, width=.4), n)
    p = [x.copy(m=x.m + 12, pan=.3, v=x.v * .8) for x in q if x.m + 12 >= 69]
    if spark and p: out += spark * fold(s_psaltery().play(p, n, rel=.25, curve=1.3, bright=(1500, 9000), seed=seed + 2, width=.5), n)
    y = around(out, lambda z: eq(hp(z, 150, 2), (380, -2.0, .8), (1500, 1.5, .8), (3200, 2.0, .9))); y = around(y, lambda z: comp(z, -19, 2.2, .006, .1)); return space(pan(y, side), wet, 'bedroom', lo=220)


def piano(notes, n, seed=0, late=.004, wet=.16, hall=.08, bright=1.0, rel=.26, curve=1.2, gain=1.0, w=.7):
    """An upright piano that has been in the family for a while: close, a bit of felt, the room around it."""
    q = feel(ornament(notes, .058), 'piano', late=late, jitter=.006, vj=.05, accent=(.02, -.03), roll=.021, seed=seed); y = fold(s_piano().play(q, n, rel=rel, curve=curve, bright=(1500 * bright, 11000 * bright), seed=seed, width=w), n)
    y = around(y, lambda z: eq(hp(z, 85, 2), (260, -2.5, .8), (520, -2, .9), (2700, 2.0 * bright, .8), ('hi', 7500, 2.0 * bright))); y = around(y, lambda z: comp(z, -20, 2.2, .006, .12)); y = sat(y * 1.8, 1.0, .12) / 1.8 * gain
    y = space(y, wet, 'bedroom', lo=220); return space(y, hall, 'hall', lo=350) if hall else y


def vibes(notes, n, seed=0, late=.006, trem=4.3, depth=.20, rel=.7, wet=.14, hall=.22, gain=1.0):
    """Soft mallets, the motor turning slowly."""
    q = feel(notes, 'vibes', late=late, jitter=.007, vj=.05, roll=.02, seed=seed); y = fold(s_vibes().play(q, n, rel=rel, curve=1.15, bright=(1600, 9000), seed=seed, width=.8), n); y = around(y, lambda z: eq(hp(z, 160, 2), (420, -1.5, .8), (2600, 2, .8)))
    k = max(1, round(trem * n / SR)); m = np.sin(np.arange(n) / n * 2 * np.pi * k); y = y * np.stack([1 + depth * m, 1 - depth * .7 * m], 1) * gain; y = space(y, wet, 'bedroom', lo=300); return space(y, hall, 'hall', lo=400)


def harp(notes, n, seed=0, late=.008, rel=1.2, roll=.042, wet=.2, hall=.18, gain=1.0):
    q = feel(notes, 'harp', late=late, jitter=.008, vj=.05, roll=roll, seed=seed); y = fold(s_harp().play(q, n, rel=rel, curve=1.25, bright=(1200, 7500), seed=seed, width=.9), n); y = around(y, lambda z: eq(hp(z, 110, 2), (240, -2.5, .8), (2500, 1.5, .8))) * gain; y = space(y, wet, 'bedroom', lo=200); return space(y, hall, 'hall', lo=300)


# ------------------------------------------------------------------ synthetic toys
def tine(f, d, v, r, kind='box'):
    """One struck or plucked thing as a handful of dying partials. box: music box comb. glass: light bulb touched with a fingernail. celesta: steel plate over wood."""
    P = {'box': [(1, 1, 2.2), (2.002, .16, 1.2), (3.01, .07, .7), (6.27, .30, .20), (10.9, .05, .10), (17.55, .10, .05)],
         'glass': [(1, 1, .9), (2.31, .5, .45), (4.24, .32, .25), (6.6, .2, .14), (9.4, .10, .08)],
         'celesta': [(1, 1, 2.6), (2.0, .10, 1.3), (3.98, .16, .5), (5.4, .06, .2), (9.2, .05, .08)],
         'bulb': [(1, 1, 1.8), (1.004, .6, 1.5), (2.74, .42, .7), (5.2, .24, .35), (8.1, .12, .18), (11.8, .06, .09)]}[kind]
    T60 = max(k[2] for k in P) * (700 / f) ** .45; L = N(min(d, T60 * 1.05)); t = np.arange(L) / SR; y = np.zeros(L)
    for ra, a, dec in P:
        fr = f * ra * (1 + r.normal(0, .0006 if ra > 1 else 0))
        if fr > 17500: continue
        dd = dec * (700 / f) ** .45; b = a * v ** (.0 if ra == 1 else .55 + .12 * np.log2(ra)); y += b * np.sin(2 * np.pi * fr * t + r.uniform(0, .7)) * np.exp(-6.91 * t / dd)
    k = N(.012); c = r.standard_normal(k) * np.exp(-np.arange(k) / SR / .0016); c = signal.sosfilt(signal.butter(2, [2500, 11000], 'band', fs=SR, output='sos'), c); y[:min(k, L)] += c[:min(k, L)] * .10 * v; a = N(.0007); y[:a] *= np.linspace(0, 1, a); e = min(L, 400); y[-e:] *= np.linspace(1, 0, e); return y


def toys(notes, n, seed=0, kind='box', ring=4.0, curve=1.1, scatter=5.0, spread=.35):
    """Notes played by `tine`. Every tooth of the comb has its own fixed tuning error."""
    out = np.zeros((n + N(6), 2)); r = rng('toys', kind, seed)
    for q in notes:
        err = rng('tooth', kind, int(round(q.m))).normal(0, scatter); y = tine(float(hz(q.m)) * 2 ** (err / 1200), ring if q.x.get('ring') is None else q.x['ring'], q.v, r, kind) * q.v ** curve * .1; p = float(np.clip(q.pan + spread * np.sin(q.m * 1.7), -1, 1)); i = int(q.t * SR)
        if i < 0: i += n
        out[i:i + len(y)] += y[:, None] * [np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142]
    return fold(out, n)


def bells(notes, n, seed=0, late=.003, box=.8, celesta=1.0, glock=.2, wet=.2, hall=.2, ring=3.0, gain=1.0, twin=.16):
    """Celesta with a music box inside it: the two are a few cents apart, that is where the shimmer comes from."""
    q = feel(notes, 'bells', late=late, jitter=.006, vj=.06, roll=.022, seed=seed); out = np.zeros((n, 2))
    if celesta: out += 1.5 * celesta * fold(font('mus', 8).play([x.copy(d=max(x.d, .25)) for x in q], n, detune=-1, curve=1.0, vlo=30, vhi=105, seed=seed, drift=.4), n)
    if box: out += box * toys([x.copy(t=x.t + .004) for x in q], n, seed, 'box', ring, scatter=1.6)
    if glock: out += glock * fold(s_glock().play([x.copy(v=x.v * .6, d=x.d + .3) for x in q if x.m > 78], n, rel=.8, curve=1.3, bright=(3000, 12000), seed=seed), n) if any(x.m > 78 for x in q) else 0
    if twin: out += twin * toys([x.copy(t=x.t + .011, m=x.m + .07, pan=-x.pan, v=x.v * .8) for x in q], n, seed + 5, 'celesta', ring)
    y = around(out, lambda z: eq(hp(z, 320, 2), (500, -2, .8), (3200, .5, .8), ('hi', 9000, -1))) * gain; y = space(y, wet, 'bedroom', lo=500); return space(y, hall, 'hall', lo=500)


def epiano(notes, n, seed=0, late=.006, trem=4.6, depth=.22, wet=.12, tine_=.5, gain=1.0):
    """A soft electric piano that has lived in a wardrobe: two-operator bark, slow stereo tremolo."""
    out = np.zeros((n + N(5), 2)); r = rng('ep', seed)
    for q in feel(notes, 'ep', late=late, jitter=.006, vj=.05, roll=.014, seed=seed):
        f = float(hz(q.m)) * 2 ** (r.normal(0, 1.5) / 1200); L = N(q.d + .35); t = np.arange(L) / SR; dec = np.exp(-t / (1.9 * (220 / f) ** .4)); ix = (.35 + 1.5 * q.v ** 2) * np.exp(-t / .22) + .12; y = np.sin(2 * np.pi * f * t + ix * np.sin(2 * np.pi * f * t + .3)) * dec + tine_ * .13 * q.v * np.sin(2 * np.pi * f * 7.02 * t) * np.exp(-t / .07) + .18 * np.sin(2 * np.pi * f * 1.0025 * t) * dec
        a = N(.003); y[:a] *= np.linspace(0, 1, a); k = N(q.d)
        if k < L: y[k:] *= np.exp(-np.arange(L - k) / SR / .07)
        i = int(q.t * SR); i += n if i < 0 else 0; out[i:i + L] += (y * q.v ** 1.3 * .1)[:, None]
    y = fold(out, n); y = sat(y * 3, 1.0, .25) / 3; y = around(y, lambda z: eq(hp(z, 110, 2), (260, -1.5, .8), (500, -2.5, .8), (1800, 2, .8), ('hi', 5000, -5))); k = max(1, round(trem * n / SR)); m = np.sin(np.arange(n) / n * 2 * np.pi * k); y = y * np.stack([1 + depth * m, 1 - depth * m], 1) * gain; return space(y, wet, 'bedroom', lo=250)


# ------------------------------------------------------------------ long notes
def legato(notes, over=.12): return [q.copy(d=q.d + over) for q in notes]


def strings(notes, n, seed=0, who='violins', attack=.28, rel=.55, wet=.35, lo=200, hi=9000, curve=1.0, kind='hall', det=5, bend=None, bright=(1800, 9000), width_=1.1, late=-.04):
    """A small string section, two takes a few cents apart."""
    s = {'violins': s_violins, 'violas': s_violas, 'celli': s_celli, 'trem': s_violins_trem, 'solotrem': s_violin_trem, 'bowed': s_bowpsaltery, 'glass': s_glass, 'bowvibes': s_bowvibes, 'basssus': s_bass_sus}[who](); q = feel(notes, 'str' + who, late=late, jitter=.018, vj=.03, drift=.008, seed=seed); out = np.zeros((n, 2))
    for k, d in ((0, det), (1, -det)): out += .7 * fold(s.play([x.copy(t=x.t + .012 * k, pan=x.pan + (.3 if k else -.3)) for x in q], n, attack=attack, rel=rel, curve=curve, bright=bright, detune=d, seed=seed + k, offset=.02 + .09 * k, width=width_, bend=bend), n)
    return space(around(out, lambda z: lp(hp(z, lo, 2), hi, 1)), wet, kind, lo=250)


def reed(notes, n, seed=0, who='clarinet', attack=.07, rel=.12, wet=.3, vib=.0, curve=1.0, kind='hall', scoop=.0):
    """A single wind player: legato notes slide into each other."""
    s = {'clarinet': s_clarinet, 'bassoon': s_bassoon_sus, 'harmon': s_harmon, 'clarstac': s_clar_stac, 'basstac': s_bassoon}[who](); q = feel(notes, 'reed' + who, late=.01, jitter=.012, vj=.03, seed=seed)
    def b(x, t):
        y = np.zeros(len(t))
        if vib: y += vib * np.sin(2 * np.pi * 5.1 * t + 1) * np.clip((t - .35) / .5, 0, 1)
        if scoop: y -= scoop * np.exp(-t / .05)
        return y
    return space(around(fold(s.play(early(q, s, .5), n, attack=attack, rel=rel, curve=curve, bright=(900, 6500), seed=seed, width=.5, bend=b if vib or scoop else None), n), lambda z: hp(z, 110, 2)), wet, kind, lo=200)


def buzz(notes, n, seed=0, wet=.1, bright=1.0, flick=.15):
    """Light bulbs. Each one hums at a note: a mains tone with a rattling filament, breathing a little."""
    out = np.zeros((n + SR, 2)); r = rng('buzz', seed)
    for q in notes:
        f = float(hz(q.m)); L = N(q.d + .25); t = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .0006 * np.sin(2 * np.pi * r.uniform(.2, .6) * t + r.uniform(0, 6)))) / SR; y = np.zeros(L)
        for k, a in ((1, .5), (2, 1), (3, .32), (4, .55), (5, .16), (6, .3), (8, .2), (10, .12), (12, .1), (14, .06), (18, .05), (22, .03)): y += a * bright ** (k > 3) * np.sin(ph * k + r.uniform(0, 6.28)) * (1 + .25 * np.sin(2 * np.pi * r.uniform(.3, 2.2) * t + r.uniform(0, 6)))
        y = np.tanh(y * .7); e = np.minimum(1, np.minimum(t / .12, np.maximum(0, (L / SR - t) / .25))); fl = 1 - flick * (np.convolve(r.standard_normal(L // 600 + 2), np.ones(3) / 3, 'same').repeat(600)[:L] > .9); i = int(q.t * SR); i += n if i < 0 else 0; p = q.pan; out[i:i + L] += (y * e * np.convolve(fl, np.ones(300) / 300, 'same') * q.v ** 1.3 * .05)[:, None] * [np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142]
    return space(around(fold(out, n), lambda z: lp(hp(z, 90, 2), 6500, 1)), wet, 'bedroom', lo=200)


# ------------------------------------------------------------------ drums
def kit():
    """Bedroom percussion: brushes on a small snare, a pillow for a kick, light bulbs for cymbals, knuckles on the table, cards."""
    if 'kit' in C._cache: return C._cache['kit']
    s = Shots(); P = f'{W}/Membranophones/Struck Membranophones'; I = f'{W}/Idiophones/Struck Idiophones'; r = rng('kit')
    def gm(which, prog, key, v, d): return [font(which, prog, 128).play([Note(.002, .2, key, x)], N(d), tail=.05) for x in v]
    k = gm('flu', 40, 36, (.55, .62), .5); fr = Shots().add('f', f'{P}/Frame Drum/HDrumL_Hand*.wav', hi=900, dur=.35).g['f']; ks = []
    for j in range(3):
        L = N(.42); t = np.arange(L) / SR; f = 55 + 78 * np.exp(-t / .017); body = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.75 * np.exp(-t / .052) + .25 * np.exp(-t / .11)) * np.minimum(1, t / .0015); x = np.zeros((L, 2)); x += (body * .85)[:, None]; a = k[j % len(k)][:L]; x[:len(a)] += hp(lp(a / np.abs(a).max(), 3400), 90) * .40; b = fr[j % len(fr)][:L]; x[:len(b)] += hp(b, 90) * .34; x = lp(sat(x * 1.4, 1.0, .1) / 1.4, 6500, 1); ks.append(x / np.abs(x).max() * .55 * (1 - .06 * j))
    s.put('K', ks)
    sn = []                                                   # brush tap: wires and air
    for j, v in enumerate((.6, .7, .8, .66)):
        a = gm('mus', 40, 38, (v,), .4)[0]; a = a / np.abs(a).max(); L = N(.3); t = np.arange(L) / SR; w = r.standard_normal((L, 2)); w = signal.sosfilt(signal.butter(2, [1700, 8200], 'band', fs=SR, output='sos'), w, axis=0) * (np.exp(-t / .055) * (1 - np.exp(-t / .004)))[:, None]; a = a[:L]; y = np.zeros((L, 2)); y[:len(a)] += a * .75; y += w * .30; y += (np.sin(2 * np.pi * 188 * t) * np.exp(-t / .045) * .22)[:, None]; y = lp(hp(sat(y * 1.8, 1, .1) / 1.8, 130), 9500, 1); y[-600:] *= np.linspace(1, 0, 600)[:, None]; sn.append(y / np.abs(y).max() * .42)
    s.put('S', sn); s.put('s', [lp(x, 5200, 1) * .9 for x in sn])                               # ghost
    s.add('x', f'{P}/Snare Drum, Modern 2/Snare3M_Xstick*.wav', .3, 250, 8000, .25)              # side stick
    sw = []                                                   # brush circles: one swish per beat, louder in the middle
    for j in range(5):
        L = N(.62 + .05 * r.uniform(-1, 1)); t = np.arange(L) / L; w = r.standard_normal((L, 2)) * .7 + r.standard_normal((L, 1)) * .7; e = np.sin(np.pi * t ** (.72 + .1 * r.uniform())) ** 1.6; w = signal.sosfilt(signal.butter(2, [2000, 8000], 'band', fs=SR, output='sos'), w, axis=0); gr = 1 + .25 * np.sin(2 * np.pi * np.cumsum(28 + 20 * e) / SR + r.uniform(0, 6)); sw.append(w * (e * gr)[:, None] * .06)
    s.put('~', sw)
    s.add('h', f'{I}/Hi-Hat Cymbal/HiHat_HitC_v[12]*.wav', .15, 4800, 15000, .09).add('o', f'{I}/Hi-Hat Cymbal/HiHat_HitLoose*.wav', .13, 4000, 14000, .32)
    s.put('t', [np.repeat(tine(f, .5, .7, r, 'glass')[:, None], 2, 1) * .085 for f in (3520, 3330, 3730, 3420)])     # a nail against a bulb
    s.put('T', [np.repeat(tine(f, .9, .9, r, 'glass')[:, None], 2, 1) * .13 for f in (2637, 2793)])
    s.add('c', f'{I}/Shaker, Small/Mid_ShakerLowFaster*.wav', .15, 2500, 11000, .16).add('C', f'{I}/Shaker, Small/Mid_ShakerDouble*.wav', .17, 2200, 11000, .3)
    s.add('w', f'{I}/Woodblock/wood_click_pp*.wav', .3, 300, 7000, .2).add('W', f'{I}/Woodblock/wood_click_mp*.wav', .34, 250, 8000, .25).add('v', f'{I}/Claves/Claves2_Hit_v1*.wav', .22, 500, 9000, .2)
    s.add('l', f'{I}/Slit Drum/LogDrumLo*.wav', .4, 90, 4000, .5).add('L', f'{I}/Slit Drum/LogDrumHi*.wav', .36, 120, 5000, .5)
    s.add('r', f'{I}/Triangles/Triangle6_Hit_v1*.wav', .12, 2500, 12000, .9).add('R', f'{I}/Triangles/Triangle6_HitM_v1*.wav', .10, 2500, 12000, .12)
    s.add('b', f'{I}/Tambourine 1/Tamb1_Shake*.wav', .13, 3000, 11000, .3).add('B', f'{I}/Tambourine 1/Tamb1_Hit_v1*.wav', .16, 2500, 11000, .3)
    s.add('p', f'{P}/Tom 1/Mallet/TomH_HitM_v[23]*.wav', .42, 70, 3500, .5, pitch=-2).add('P', f'{P}/Tom 1/Mallet/TomH_HitM_v[23]*.wav', .45, 55, 3000, .6, pitch=-7)
    s.add('g', f'{I}/Guiro/guiro_short*.wav', .2, 600, 8000, .3) if glob.glob(str(SMP / I / 'Guiro/guiro_short*.wav')) else None
    s.add('f', f'{I}/Flexatone/flexatone1.wav', .1, 600, 9000, .8).add('Z', f'{I}/Vibraslap/*.wav', .12, 500, 9000, 1.2) if glob.glob(str(SMP / I / 'Vibraslap/*.wav')) else s.add('f', f'{I}/Flexatone/flexatone1.wav', .1, 600, 9000, .8)
    s.add('q', f'{I}/Ratchet/Ratchet1_Slow*.wav', .16, 700, 9000, .35)
    s.add('y', f'{I}/Suspended Cymbal 1/susCymb1_hit_stick_[pm]p1.wav', 1, None, 11000, 1.25).add('Y', f'{I}/Suspended Cymbal 1/susCymb1_cresc_1.5s.wav', 1, None, 9000, 2.4)
    for q, f, g in (('y', 2600, .11), ('Y', 1500, .15)): s.put(q, [z / np.abs(z).max() * g for z in (hp(x, f, 6) for x in s.g[q])])       # a cymbal is also a gong: only the air of it is wanted, the gong would hum in a key of its own
    s.add('u', f'{P}/Bass Drum 1/BDrumNew_hit_v2*.wav', .5, 35, 700, 1.2)                        # far, big, soft
    cl = Shots().add('a', f'{I}/Claps/Clap_rr*.wav', .25, 700, 7000, .2).add('b', f'{I}/Claps/SoloClap_vl[12]*.wav', .25, 900, 7500, .12).g; s.put('a', cl['a'])
    fi = []                                                   # finger snap: two clicks of flesh and a short whistle of air
    for j in range(4):
        L = N(.12); t = np.arange(L) / SR; f = 1850 + 140 * r.uniform(-1, 1); y = np.sin(2 * np.pi * f * t) * np.exp(-t / .0085) + .55 * np.sin(2 * np.pi * f * 1.62 * t + 1) * np.exp(-t / .005) + .5 * signal.sosfilt(signal.butter(2, [1200, 6500], 'band', fs=SR, output='sos'), r.standard_normal(L)) * np.exp(-t / .006); i = N(.011 + .003 * r.uniform()); z = np.zeros(L + i); z[i:] += y; z[:N(.006)] += .22 * signal.sosfilt(signal.butter(2, [900, 4000], 'band', fs=SR, output='sos'), r.standard_normal(N(.006))); fi.append(np.repeat(z[:, None], 2, 1) * .17)
    s.put('n', fi)
    kn = []                                                   # knuckle on a wooden table
    for j in range(4):
        L = N(.16); t = np.arange(L) / SR; y = sum(a * np.sin(2 * np.pi * f * (1 + .02 * r.uniform(-1, 1)) * t + r.uniform(0, .5)) * np.exp(-t / d) for f, a, d in ((182, 1, .030), (331, .8, .022), (547, .5, .014), (910, .35, .009), (1630, .22, .005))); y[:N(.003)] += r.standard_normal(N(.003)) * .3; kn.append(np.repeat(y[:, None], 2, 1) * .22)
    s.put('k', kn)
    ca = []                                                   # a card snapped on the table
    for j in range(3):
        L = N(.07); t = np.arange(L) / SR; y = signal.sosfilt(signal.butter(2, [1400, 9000], 'band', fs=SR, output='sos'), r.standard_normal(L)) * (np.exp(-t / .004) + .25 * np.exp(-((t - .012) / .003) ** 2)); ca.append(np.repeat(y[:, None], 2, 1) * .3)
    s.put('d', ca)
    fl = []                                                   # wings: soft beats of air, getting quicker
    for j in range(3):
        L = N(.55); t = np.arange(L) / SR; rate = 15 + 14 * t / .55; e = np.clip(np.sin(2 * np.pi * np.cumsum(rate) / SR), 0, 1) ** 1.8 * np.sin(np.pi * np.clip(t / .55, 0, 1)) ** .8; y = signal.sosfilt(signal.butter(2, [260, 2600], 'band', fs=SR, output='sos'), r.standard_normal((L, 2)), axis=0) * e[:, None] * .3; fl.append(y)
    s.put('m', fl)
    C._cache['kit'] = s; return s


DPAN = {'h': -.32, 'o': -.32, 't': .38, 'T': .3, 'c': -.5, 'C': -.5, 'w': .45, 'W': .45, 'v': .5, 'l': -.4, 'L': -.25, 'r': .55, 'R': .55, 'b': -.45, 'B': -.4, 'S': .06, 's': .1, 'x': .1, '~': .0, 'n': .22, 'k': -.18, 'd': .3, 'm': 0, 'y': -.35, 'p': -.3, 'P': .25, 'a': .1}


def drums(notes, n, seed=0, late=None, wet=.16, crush=.35, gain=1.0, tone=12500, dusty=1.0):
    """The kit through a cheap sampler and a small room. Snare lies back, hats sit on top."""
    L = {'K': .002, 'S': .012, 's': .008, 'h': -.004, 't': -.002, 'n': .008, '~': -.05, 'c': -.004}; L.update(late or {}); q = []
    for nm in sorted({x.m for x in notes}): q += feel([x for x in notes if x.m == nm], 'dr' + nm, late=L.get(nm, .003), jitter=.0035 if nm in 'KS' else .005, vj=.05, drift=.002, seed=seed)
    k = kit(); lowq = [x for x in q if x.m in ('K', 'u')]; hiq = [x for x in q if x.m not in ('K', 'u')]; a = fold(k.play(lowq, n, seed=seed, pan=DPAN), n) if lowq else np.zeros((n, 2)); b = fold(k.play(hiq, n, seed=seed + 1, pan=DPAN), n) if hiq else np.zeros((n, 2))
    if crush:                                                  # 26 kHz, 11 bit, blended in
        c = joined(b, lambda z: signal.resample_poly(signal.resample_poly(z, 26, 44, axis=0), 44, 26, axis=0)); c = np.round(c * 1500) / 1500; b = b * (1 - crush) + c * crush
    b = around(b, lambda z: comp(z, -20, 2.5, .005, .08)); b = space(sat(b * 2, 1, .06) / 2, wet, 'bedroom', lo=300); a = space(a, .05, 'bedroom', lo=60, hi=1200); y = around(a + b, lambda z: lp(hp(z, 32, 2), tone, 1)) * gain
    if dusty: y = y + dust(n, seed + 3, .9 * dusty, .8 * dusty, 4)
    return lowmono(y)


def tension(grid, pulse, line, held, thumps, ticks, seed=0, rub='', waves=4):
    """The last two cards: a heart (plucked bass, felt drum), a clock, one held string that trembles, one low clarinet creeping. pulse, line, held, rub: note text. thumps, ticks: [Note]."""
    n = grid.n; a = upright([q.copy(d=.13) for q in bars(grid, pulse, vel=.6)], n, seed=seed, slap=.2, late=0, sus=.35, growl=.7) + drums(thumps + ticks, n, seed=seed + 1, dusty=.8, wet=.3)
    s = strings(bars(grid, held, vel=.5), n, seed + 2, 'solotrem', attack=.5, rel=.6, lo=400, hi=6500, bright=(1500, 4500), wet=.6, width_=.8); f = strings(bars(grid, rub, vel=.42), n, seed + 3, 'solotrem', attack=.7, rel=.6, lo=400, hi=6500, bright=(1500, 4500), wet=.6, width_=.8) if rub else 0
    sw = .72 + .28 * np.sin(np.arange(n) / n * 2 * np.pi * waves - 1.2); c = reed(bars(grid, line, vel=.55), n, seed + 4, 'clarinet', attack=.09, rel=.16, wet=.35, vib=.10); return a + (s * .30 + f * .26) * sw[:, None] + c * .50
