#!/usr/bin/env python3
"""FAKE. "WINNER": credits written in lipstick, and a variety show that nobody ordered. A major, 140 BPM, 16 bars, 27 seconds.

The hook with the lie turned round: in here everything is sweet, and the one wrong note is the true one. The second long note is a C natural, the
note she really hums, and the band covers it with a big fat smile of a chord (F nine). Then the oldest trick of the trade: everything half a step up.
Toy trumpet, xylophone, claps, a bassoon that says oom, a drum roll, tape applause. It never gets to the end: the game cuts it off in the middle of a bar.
"""
from music_kitchen import *
from music_band import *

G = Grid(140, 16, 4, .60); n = G.n
CHORDS = """A6 A6 A6 A6|E7 E7 E7 E7|A6 A6 A6 A6|F9 F9 Bm7 E7|A6/C# A6/C# F#7 F#7|Bm7 Bm7 E7 E7|A6 A6 A6 A6|F9 F9 Bm7 E7
D6 D6 D#dim7 D#dim7|A6/E A6/E F#7 F#7|B9 B9 B9 B9|E7 E7 F7 F7|Bb6 Bb6 Bb6 Bb6|F#9 F#9 Cm7 F7|Bb6/D Bb6/D G7 G7|E7 E7 E7 E7"""
TRUMPET = """
1 E5 1/3 !, 1t2 E5 1/3, 1t3 E5 1/3, 2 E5 .8 !, 3 C#5 .8, 4 E5 .8
1 B4 1/3, 1t2 D5 1/3, 1t3 E5 1/3, 2 G#5 2.4 !!
1 E5 .45 !, 1& A4 .45, 2 C#5 1.7 !, 4 E5 .45 !, 4& A4 .45
1 C5 1.7 !! s1.6, 3 D5 .8, 4 B4 .8
.
3 B4 1/3, 3t2 D5 1/3, 3t3 F#5 1/3, 4 G#5 .8 !
1 E5 .45 !, 1& A4 .45, 2 C#5 1.7 !, 4 E5 .45 !, 4& A4 .45
1 C5 1.7 !! s1.6, 3 D5 .8, 4 B4 .8
1 F#5 1.4 !, 2& E5 .45, 3 F#5 .8, 4 A5 .8
1 E5 1.4 !, 2& C#5 .45, 3 A#4 .8, 4 C#5 .8
1 D#5 .45, 1& F#5 .45, 2 A5 1.3 !, 3& F#5 .45, 4 D#5 .8
1 E5 .45, 1& G#5 .45, 2 B5 .8 !, 3 C6 1.7 !!
1 F5 .45 !, 1& Bb4 .45, 2 D5 1.7 !, 4 F5 .45 !, 4& Bb4 .45
1 Db5 1.7 !! s1.6, 3 Eb5 .8, 4 C5 .8
1 D5 .8, 2 F5 .8, 3 G5 1.6 !
1 E5 .9 ! s1, 2 D5 .9 s1, 3 C5 .9 s1, 4 B4 .7 s1
"""
XYLO = """
2 C#5+E5 .3, 2& C#5+E5 .3 ?, 3 A4+C#5 .3, 4 C#5+E5 .3
2 E4+G#4 .3, 2t2 B4 .3, 2t3 D5 .3, 3 E5 .3, 3t2 G#5 .3, 3t3 B5 .3, 4 D6 .3 !
1 E5 .3 ?, 1& A4 .3 ?, 2 C#5 .3 ?, 2t2 C#5 .3 ??, 2t3 C#5 .3 ??, 3 C#5 .3 ?, 4 E5 .3 ?, 4& A4 .3 ?
1 C5 .3, 1t2 C5 .3 ??, 1t3 C5 .3 ?, 2 C5 .3, 3 D5 .3 ?, 4 B4 .3 ?
1 C#6 .3 !, 1& A5 .3, 2 E5 .3, 2& A5 .3, 3 C#6 .3, 3& A#5 .3, 4 F#5 .3, 4& C#5 .3
1 D5 .3, 1& F#5 .3, 2 B5 .3 !, 2& D6 .3
1 E6 .3 ?, 1& A5 .3 ?, 2 C#6 .3 ?, 2t2 C#6 .3 ??, 2t3 C#6 .3 ??, 3 C#6 .3 ?, 4 E6 .3 ?, 4& A5 .3 ?
1 C6 .3, 1t2 C6 .3 ??, 1t3 C6 .3 ?, 2 C6 .3, 3 D6 .3 ?, 4 B5 .3 ?
1& A4+D5 .3 ?, 2 F#5 .3 ?, 2& A5 .3, 3 C6 .3 !, 3& A5 .3, 4 F#5 .3, 4& D#5 .3
1& A4+C#5 .3 ?, 2 E5 .3 ?, 2& A5 .3, 3 C#6 .3 !, 3& A#5 .3, 4 E5 .3, 4& C#5 .3
1 D#5+A5 .3 ?, 2 D#5+A5 .3 ?, 3 C#6 .3, 3t2 B5 .3, 3t3 A5 .3, 4 F#5 .3, 4t2 D#5 .3, 4t3 B4 .3
1 E5 .3, 1& G#5 .3, 2 B5 .3 !, 3 F5+C6 .3 !, 3t2 F5+C6 .3 ?, 3t3 F5+C6 .3, 4 F5+C6 .3 !, 4t2 A5 .3, 4t3 C6 .3
1 F6 .3 !, 1& Bb5 .3, 2 D6 .3 !, 2t2 D6 .3 ??, 2t3 D6 .3 ?, 3 D6 .3 ?, 4 F6 .3 !, 4& Bb5 .3
1 Db6 .3 !, 1t2 Db6 .3 ??, 1t3 Db6 .3 ?, 2 Db6 .3, 3 Eb6 .3, 4 C6 .3
1 D6 .3, 1& Bb5 .3, 2 F5 .3, 2& Bb5 .3, 3 B5 .3 !, 3& D6 .3, 4 G6 .3 !
.
"""
OOM = """
1 A2 .4 !, 2 E2 .4, 3 A2 .4 !, 4 C#3 .4
1 E2 .4 !, 4 E3 .3 ?, 4t2 D3 .3 ?, 4t3 B2 .3
1 A2 .4 !, 3 E2 .4, 4& G#2 .3 ?
1 F2 .4 !, 2 C3 .4 ?, 3 B2 .4, 4 E2 .4
1 C#3 .4 !, 3 F#2 .4, 4 A#2 .4 ?
1 B2 .4 !, 2 F#2 .4 ?, 3 E2 .4, 4 G#2 .4
1 A2 .4 !, 3 E2 .4, 4& G#2 .3 ?
1 F2 .4 !, 2 C3 .4 ?, 3 B2 .4, 4 E2 .4
1 D3 .4 !, 2 A2 .4 ?, 3 D#3 .4, 4 C3 .4 ?
1 E3 .4 !, 2 A2 .4 ?, 3 F#2 .4, 4 A#2 .4 ?
1 B2 .4 !, 2 F#2 .4, 3 D#2 .4, 4 F#2 .4
1 E2 .4 !, 2 G#2 .4, 3 F2 .4 !, 3& F2 .3 ?, 4 F2 .4 !
1 Bb2 .4 !, 3 F2 .4, 4& A2 .3 ?
1 F#2 .4 !, 2 C#3 .4 ?, 3 C3 .4, 4 F2 .4
1 D3 .4 !, 2 Bb2 .4 ?, 3 G2 .4 !, 4 B2 .4 ?
1 E2 .4 !, 2 F2 .4, 3 F#2 .4, 4 G#2 .4
"""
PAH = """
. | 2 G#3+D4+E4 .3 !, 3 G#3+D4+E4 .3 ?
2 C#4+E4+F#4 .3, 2& C#4+E4 .2 ??, 4 C#4+E4+F#4 .3 | 1& C4+Eb4+G4 .3 !, 2& C4+Eb4+G4 .3 !, 3& D4+F#4 .2, 4& D4+G#4 .2 | 2 C#4+E4+A4 .3, 4 C#4+E4+A#4 .3 | 2 D4+F#4+A4 .3, 4 D4+E4+G#4 .3 | 2 C#4+E4+F#4 .3, 2& C#4+E4 .2 ??, 4 C#4+E4+F#4 .3 | 1& C4+Eb4+G4 .3 !, 2& C4+Eb4+G4 .3 !, 3& D4+F#4 .2, 4& D4+G#4 .2
1& D4+F#4 .2, 2& D4+F#4+B4 .3, 3& C4+F#4 .2, 4& C4+F#4+A4 .3 | 1& C#4+E4 .2, 2& C#4+E4+A4 .3, 3& C#4+E4 .2, 4& A#3+C#4+E4 .3 | 2 C#4+D#4+A4 .3, 3& C#4+D#4+A4 .2 ?, 4 C#4+D#4+A4 .3 | 2 D4+E4+G#4 .3 !, 3 Eb4+F4+A4 .3 !, 3& Eb4+F4+A4 .2, 4 Eb4+F4+A4 .3 !
2 D4+F4+G4 .3, 2& D4+F4 .2 ??, 4 D4+F4+G4 .3 | 1& C#4+E4+G#4 .3 !, 2& C#4+E4+G#4 .3 !, 3& Eb4+G4 .2, 4& Eb4+A4 .2 | 2 D4+F4+Bb4 .3, 4 D4+F4+B4 .3 | .
"""
BEAT = "1 K 1, 3 K 1, 2 S 1 ?, 4 S 1 ?, 2& s 1 ??, 4& s 1 ?, 1 h 1 ?, 1& h 1 ??, 2 h 1, 2& h 1 ??, 3 h 1 ?, 3& h 1 ??, 4 h 1, 4& h 1 ?"
STOP = "1 K 1 !, 1& S 1, 2 K 1 ?, 2& S 1, 3 K 1, 4 K 1 ?, 4 S 1 ?, 4& s 1 ?, 1 B 1 ?, 3& B 1 ??"
DR = "|".join(["1 K 1 !, 1 y 1, 1t2 S 1 ?, 1t3 S 1 ?, 2 S 1 !, 3 K 1, 4 S 1, 1 B 1", "1 K 1, 1 S 1, 2 K 1 !, 2 B 1"] + [BEAT, STOP, BEAT + ", 3& W 1 ?, 4& w 1 ?", BEAT, BEAT, STOP] + [BEAT + ", 2 B 1 ?, 4 B 1 ?"] * 2 + ["1 K 1, 2 S 1, 3 K 1, 4 S 1, 1& W 1 ?, 2& w 1 ?, 3& W 1, 4& w 1 ?, 2 B 1 ?, 4 B 1 ?", "1 K 1 !, 2 S 1, 3 K 1 !, 3t2 S 1 ?, 3t3 S 1 ?, 4 S 1 !, 4t2 s 1, 4t3 S 1"] + [BEAT + ", 1 y 1, 2 B 1 ?, 4 B 1 ?", STOP, BEAT + ", 2 B 1 ?, 4 B 1 ?", "1 K 1, 2 K 1, 3 K 1, 4 K 1 !"])
CLAPS = "|".join(["2 a 1, 4 a 1", "2 a 1 !", "2 a 1, 4 a 1", ".", "1 a 1 ?, 1& a 1 !, 2& a 1 !, 4 a 1", "2 a 1, 4 a 1", "2 a 1, 4 a 1", ".", "2 a 1, 4 a 1", "2 a 1, 4 a 1", "2 a 1, 3& a 1 ?, 4 a 1", "2 a 1, 3 a 1 !, 4 a 1 !", "2 a 1, 4 a 1", ".", "2 a 1, 4 a 1", "."])


def toytrumpet(notes, seed=0):
    """A plastic trumpet with eight coloured keys: a little reed in a tube. Loud, nasal, every key out of tune in its own way."""
    out = np.zeros((n + SR, 2)); r = rng('toytrumpet', seed)
    for q in feel(notes, 'toy', late=.004, jitter=.007, vj=.04, seed=seed):
        err = rng('toykey', int(round(q.m))).normal(0, 9) + r.normal(0, 3); L = N(q.d + .09); t = np.arange(L) / SR; sl = q.x.get('slide', .45); st = -sl * np.exp(-t / (.030 if sl < 1 else .075)) + .16 * np.clip((t - .16) / .25, 0, 1) * np.sin(2 * np.pi * 6.1 * t + r.uniform(0, 6)); st -= .9 * np.clip((t - q.d) / .09, 0, 1) ** 2
        f = float(hz(q.m)) * 2 ** ((st + err / 100) / 12); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(L); K = int(11000 / f.max()); form = lambda x: .30 + 1.0 * np.exp(-((x - 1250) / 420) ** 2) + .85 * np.exp(-((x - 2550) / 520) ** 2) + .35 * np.exp(-((x - 4100) / 700) ** 2)
        br = np.clip(t / .035, 0, 1) ** .6
        for k in range(1, K + 1): y += form(k * f.mean()) * k ** -.72 * np.sin(k * ph + .4 * k) * br ** (1 + k * .12)
        e = np.minimum(1, t / .011) * (.82 + .18 * np.exp(-t / .07)); g = N(q.d); e[g:] *= np.exp(-np.arange(L - g) / SR / .016); y = np.tanh(y * .9) * e; nz = signal.sosfilt(signal.butter(2, [1800, 7500], 'band', fs=SR, output='sos'), r.standard_normal(L)) * e * .06 * (1 + 2 * np.exp(-t / .02)); i = int(q.t * SR); i += n if i < 0 else 0; out[i:i + L] += ((y + nz) * q.v ** 1.2 * .12)[:, None]
    y = fold(out, n); return space(around(y, lambda z: eq(hp(z, 420, 2), (900, 2, 1), (3000, 1.5, 1), ('hi', 6500, -5))), .28, 'bedroom', lo=400)


def whistle(items, seed=0):
    """Slide whistle: (start, length, from, to)."""
    out = np.zeros((n + SR, 2)); r = rng('whistle', seed)
    for t0, d, a, b in items:
        L = N(d); t = np.arange(L) / SR; x = t / d; m = a + (b - a) * (x ** (1.5 if b > a else .8)) + .22 * np.sin(2 * np.pi * 7 * t) * x; f = hz(m); ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, t / .03) * np.minimum(1, (d - t) / .04); y = (np.sin(ph) + .10 * np.sin(2 * ph) + .05 * np.sin(3 * ph)) * e; nz = signal.sosfilt(signal.butter(2, [900, 5200], 'band', fs=SR, output='sos'), r.standard_normal(L)) * e * .16; i = N(t0) % n; out[i:i + L] += ((y + nz) * .09)[:, None]
    return space(fold(out, n), .35, 'bedroom', lo=300)


def crowd(seed=0):
    """Applause off a tape: a few hundred pairs of hands that start and stop when somebody turns a knob."""
    k = kit().g['a']; r = rng('crowd', seed); q = []; solo = Shots().add('b', f'{W}/Idiophones/Struck Idiophones/Claps/SoloClap_vl*.wav', 1.0, 500, 6500, .10).g['b']; out = np.zeros((n + SR, 2)); t0, t1 = G.at(15, 3), n / SR + G.at(3, 1)
    for hand in range(70):
        rate = r.uniform(3.6, 5.6); t = t0 + r.uniform(0, .5); stop = t1 - r.uniform(0, .5); p = r.uniform(-.95, .95); g = 10 ** (r.uniform(-14, 0) / 20); y = solo[int(r.integers(len(solo)))]; ra = 2 ** (r.uniform(-4, 4) / 12); y = signal.resample(y, max(64, int(len(y) / ra))) * g * [np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]
        while t < stop:
            x = (t - t0) / (t1 - t0); i = N(t) % n; out[i:i + len(y)] += y * np.sin(np.pi * np.clip(x, 0, 1)) ** .5 * r.uniform(.6, 1); t += r.normal(1 / rate, .02)
    y = fold(out, n); y = around(y, lambda z: lp(hp(z, 500, 2), 4800, 1)); return space(y, .6, 'hall', lo=500)


def roll(bar, beat, beats, a, b, rate=17):
    k = int(beats * G.beat * rate); return [Note(G.at(bar, beat) + i / rate, .05, 's', a + (b - a) * (i / k) ** 1.4 + (.05 if i % 2 else 0)) for i in range(k)]


def all_():
    L = lambda x, v: x * db(v - lufs(x)); tq = bars(G, TRUMPET, vel=.72, gate=.9); xq = bars(G, XYLO, vel=.68); oq = bars(G, OOM, vel=.70); pq = bars(G, PAH, vel=.66)
    t = L(toytrumpet(tq, 1), -23) + L(reed(tq, n, 2, 'harmon', attack=.012, rel=.05, wet=.2, scoop=.5, kind='bedroom'), -31)
    x = space(around(fold(s_xylo().play(feel(xq, 'xylo', late=-.002, jitter=.006, vj=.06, roll=.012, seed=3), n, rel=.25, curve=1.2, bright=(2500, 12000), seed=3, width=.7), n), lambda z: hp(z, 300, 2)), .25, 'bedroom', lo=400)
    b = upright([q.copy(m=q.m - 12 if q.m > 43 else q.m) for q in oq], n, 4, late=.0, sus=.6, slap=.8, growl=1.2) ; f = reed(oq, n, 5, 'basstac', attack=.004, rel=.06, wet=.18, kind='bedroom')
    p = piano(pq, n, 6, wet=.22, bright=1.25, rel=.12) ; h = reed(pq, n, 7, 'clarstac', attack=.004, rel=.05, wet=.2, kind='bedroom')
    c = bars(G, CLAPS, vel=.78); r = rng('fakeclaps'); c = [q.copy(t=q.t + d + r.normal(0, .006), v=q.v * g, pan=pn) for q in c for d, g, pn in ((.0, 1, -.35), (.011, .8, .4), (.019, .6, .0))]
    d = drums(bars(G, DR, vel=.72) + roll(2, 2, 3, .22, .75) + roll(16, 1, 4, .25, .85), n, 8, dusty=.6, crush=.5, late={'S': .002, 'K': 0}); a = drums(c, n, 9, dusty=0, wet=.35, crush=.2, late={'a': 0})
    w = whistle([(G.at(2, 2), 2.9 * G.beat, midi('E5'), midi('E6')), (G.at(16, 1) + .02, 3.7 * G.beat, midi('E6'), midi('E5'))], 10); z = around(fold(kit().play([Note(G.at(1, 1) + .004, 1, 'y', .95), Note(G.at(13, 1) + .004, 1, 'y', .9), Note(G.at(12, 4.67), .5, 'f', .55), Note(G.at(5, 4), .4, 'R', .5)], n), n), lambda v: hp(v, 600, 2))
    y = t + L(x, -26.5) + L(b, -24.5) + L(f, -27.5) + L(p, -28) + L(h, -31) + L(d, -25) + L(a, -26) + L(w, -33) + L(crowd(11), -33) + z * .5
    return around(sat(y * 3.0, 1.0, .10) / 3.0, lambda v: eq(hp(v, 45, 2), (350, -1.5, .8), (2600, 1.5, .8)))


T = Track('fake', G, {'all': (all_, -18.0)}, tape=(5.0, 1.4), chords=CHORDS, key='A major, half a step up at bar 13', quality=3, info={'swing': .60})
if __name__ == '__main__': main(T)
