#!/usr/bin/env python3
"""MOONRISE. About a minute and a half, 68 BPM, breathing. A minor, and at the very end A major.

She hums the hook with nothing under it (1-3), again with one cello walking down below her (4-7), then the window opens: harp, strings, the long
melody of the duel's middle part (8-15). It rises to one held chord (16-17). The hook a last time, every wrong note at home in its chord (18-19),
and the ninth note, A, lands (20). What follows is only breath: two waves on the last chord.

The file loops as a whole (it ends in near silence, she starts again), or, if the player understands "from", only the last two waves repeat.
"""
from music_kitchen import *
from music_band import *
from music_hum import hum

G = Flex(68, 26, 4, .56, [(1, .94), (3, .90), (4, .98), (7, .96), (8, 1.02), (12, 1.05), (15, 1.0), (17, .80), (17.9, .74), (18.2, .92), (19.3, .84), (19.95, .60), (20.4, .84), (22, .94), (26, .94)]); n = G.n
CHORDS = """N N N N|N N N N|N N N N|Am Am Am Am|A7/G A7/G Dm/F E7|Fmaj7 Fmaj7 Fmaj7 Fmaj7|E7sus E7sus E7 E7
Dm9 Dm9 Dm9 Dm9|G13 G13 G13 G13|Cmaj9 Cmaj9 Cmaj9 Cmaj9|Fmaj9 Fmaj9 Fmaj9 Fmaj9|Bbmaj7 Bbmaj7 Bbmaj7 Bbmaj7|E7b9 E7b9 E7b9 E7b9|Am9 Am9 Am9 Am9|D9/F# D9/F# D9/F# D9/F#
Fmaj9 Fmaj9 Fmaj9 Fmaj9|E7sus E7sus E7sus E7sus|Fmaj7 Fmaj7 Fmaj7 Fmaj7|A/E A/E Bm7 E7sus|Aadd9 Aadd9 Aadd9 Aadd9|Aadd9 Aadd9 Aadd9 Aadd9|Dmaj7/A Dmaj7/A Dmaj7/A Dmaj7/A|Aadd9 Aadd9 Aadd9 Aadd9|Aadd9 Aadd9 Aadd9 Aadd9|Aadd9 Aadd9 Aadd9 Aadd9|Aadd9 Aadd9 Aadd9 Aadd9"""
HUM = """
1 E4 .5 style=dark, 1& A3 .5, 2 C4 1.95 !, 4 E4 .5, 4& A3 .5
1 C#4 1.95 !, 3 D4 .97, 4 B3 2.4 end=lift
.
1 E4 .5 style=soft, 1& A3 .5, 2 C4 1.95, 4 E4 .5, 4& A3 .5
1 C#4 1.95, 3 D4 .97, 4 B3 1.6 br=1
2 A3 .5 ?, 2& B3 .5 ?, 3 C4 1.9
1 B3 1.9, 3 D4 1.5 br=1
1 F4 2.95 !, 4 E4 .5, 4& D4 .5
1 B3 2.5 br=1, 4 C4 .5, 4& D4 .5
1 E4 2.95 !, 4 D4 .5, 4& C4 .5
1 A3 2.5 br=1, 4 Bb3 .5, 4& C4 .5
1 D4 2.95 !, 4 C4 .5, 4& Bb3 .5
1 G#3 2.5 br=1, 4 B3 .5, 4& D4 .5
1 C4 1.95 !, 3 B3 .5, 3& C4 .5, 4 D4 .5, 4& E4 .5
1 F#4 2.6 ! style=lead br=1, 4 E4 .5, 4& F#4 .5
1 G4 1.95 ! style=open, 3 E4 .97, 4 C4 .97
1 E4 3.0 end=keep
1 E4 .5 style=soft, 1& A3 .5, 2 C4 1.95 !, 4 E4 .5, 4& A3 .5
1 C#4 1.95 !, 3 D4 .97, 4 B3 .98
1 A3 5.4 ! end=keep
.|.|.|.|.|.
"""
CELLO = "|".join(["."] * 3) + "| 1 A2 4 _ | 1 G2 2 _, 3 F2 1 _, 4 E2 1 _ | 1 F2 4 _ | 1 E2 2 _, 3 E3 1 _, 4 D3 1 _" + "| 1 D2+A2 4 _ | 1 G2+F3 4 _ | 1 C2+G2 4 _ | 1 F2+C3 4 _ | 1 Bb1+F2 4 _ | 1 E2+B2 4 _ | 1 A2+E3 4 _ | 1 F#2+C3 4 _ | 1 F2+C3 4 _ | 1 E2+B2 4 _ | 1 F2+C3 4 _ | 1 E2+C#3 2 _, 3 B1+F#2 1 _, 4 E2+B2 1 _ | 1 A1+E2 8 _ | . | 1 A1+E2 3.6 _ | 2 A1+E2 6 _ ? | . | . | ."
MID = "|".join(["."] * 7) + "| 1 F3+C4 4 _ | 1 F3+B3 4 _ | 1 E3+B3 4 _ | 1 E3+A3 4 _ | 1 D3+A3 4 _ | 1 D3+G#3 4 _ | 1 E3+C4 4 _ | 1 F#3+C4 4 _ | 1 G3+C4 4 _ | 1 A3+D4 4 _ | 1 F3+A3 4 _ | 1 E3+A3 2 _, 3 F#3+A3 1 _, 4 E3+A3 1 _ | 1 E3+B3+C#4 8 _ | . | 1 F#3+A3+C#4 3.6 _ | 2 E3+B3+C#4 6 _ ? | . | . | ."
HIGH = "|".join(["."] * 5) + "| 1 A5 4 _ ?? | 1 A5 2 _ ??, 3 G#5 2 _ ?? | 1 A5+E5 4 _ ? | 1 B5+E5 4 _ ? | 1 D6+G5 4 _ ? | 1 C6+G5 4 _ ? | 1 D6+A5 4 _ | 1 D6+B5 4 _ | 1 E6+C6 4 _ | 1 E6+C6 4 _ | 1 E6+G5 4 _ ! | 1 E6+A5 3.4 _ | 1 E5+C6 4 _ ? | 1 E5+C#6 2 _ ?, 3 D6+A5 1 _ ?, 4 B5+A5 1 _ ? | 1 E5+A5+C#6 8 _ | . | 1 F#5+A5 3.6 _ ? | 2 E5+A5 6 _ ?? | . | . | ."
HARP = "|".join(["."] * 7) + """|
1 D3 .5, 1& A3 .5 ?, 2 E4 .5 ?, 2& A4 .5 ?, 3 F4 .5, 3& C5 .5 ?, 4 A4 .5 ?, 4& E4 .5 ??
1 G2 .5, 1& F3 .5 ?, 2 B3 .5 ?, 2& E4 .5 ?, 3 F4 .5, 3& B4 .5 ?, 4 E4 .5 ?, 4& B3 .5 ??
1 C3 .5, 1& G3 .5 ?, 2 B3 .5 ?, 2& E4 .5 ?, 3 G4 .5, 3& D5 .5 ?, 4 B4 .5 ?, 4& G4 .5 ??
1 F2 .5, 1& C3 .5 ?, 2 A3 .5 ?, 2& E4 .5 ?, 3 G4 .5, 3& C5 .5 ?, 4 A4 .5 ?, 4& E4 .5 ??
1 Bb2 .5, 1& F3 .5 ?, 2 A3 .5 ?, 2& D4 .5 ?, 3 F4 .5, 3& C5 .5 ?, 4 A4 .5 ?, 4& F4 .5 ??
1 E2 .5, 1& D3 .5 ?, 2 G#3 .5 ?, 2& B3 .5 ?, 3 F4 .5, 3& B4 .5 ?, 4 G#4 .5 ?, 4& D4 .5 ??
1 A2 .5, 1& E3 .5 ?, 2 C4 .5 ?, 2& G4 .5 ?, 3 B4 .5, 3& E5 .5 ?, 4 C5 .5 ?, 4& G4 .5 ?
1 F#2 .5, 1& C3 .5 ?, 2 A3 .5 ?, 2& E4 .5 ?, 3 A4 .5, 3& D5 .5 ?, 4 E5 .5 ?, 4& C5 .5 ?
1 F2 .5 !, 1& C3 .5, 2 G3 .5, 2& C4 .5, 3 E4 .5, 3& A4 .5, 4 C5 .5, 4& E5 .5
1 E2+B2+E3+A3+D4+A4 3 /
1 F2+C3+A3 3 / ??
1 E2+C#3+A3 1.9 / ??, 3 B2+F#3+D4 .9 / ??
1 A2+E3+A3+C#4+E4+B4+C#5+E5 4 / slow=1
2 E5 1 ??, 3 A4 1 ??, 4 C#5 2 ??
1 A2+F#3+C#4+F#4+A4 3 / ??
2 A2+E3+B3+C#4+E4 4 / ??
3 A4 1 ??, 4 B4 1 ??
1 C#5 2 ??
.
"""
CEL = "|".join(["."] * 3) + """|
. | . | 1& C6 .5 ??, 2 B5 .5 ??, 2& C6 .5 ??, 3 E6 1.4 ? | 1 D6 1.9 ??, 3 B5 1.4 ??
3 E6 .5 ??, 3& C6 .5 ??, 4 A5 .9 ?? | 3 E6 .5 ??, 3& B5 .5 ??, 4 G5 .9 ?? | 3 G6 .5 ??, 3& D6 .5 ??, 4 B5 .9 ?? | 3 G6 .5 ??, 3& E6 .5 ??, 4 C6 .9 ?? | 3 F6 .5 ?, 3& D6 .5 ??, 4 A5 .9 ?? | 3 F6 .5 ?, 3& D6 .5 ??, 4 B5 .9 ?? | 3 G6 .5 ?, 3& E6 .5 ?, 4 B5 .9 ? | 3 A6 .5 ?, 3& E6 .5 ?, 4 C6 .9 ? | 1 G6 .5, 1& E6 .5 ?, 2 C6 .5 ?, 2& G5 .5 ??, 3 E6 .5, 3& C6 .5 ?, 4 A5 .9 ? | . | . | .
2 E6 1 ??, 2& A6 1 ??, 3 C#7 2 ?? | 2 E6 .5 ?, 2& A5 .5 ?, 3 C#6 2 ? | . | 3 E6 .5 ??, 3& A5 .5 ??, 4 C#6 2 ?? | . | 3& B6 1 ??, 4 E6 2 ?? | .
"""


def swell(a, b, depth_a=0.0, depth_b=0.0, shape=1.0):
    """Gain curve that opens from bar a and is fully open at bar b."""
    t = np.arange(n) / SR; x = np.clip((t - G.at(1, 1) - G.at(int(a), 1 + (a % 1) * 4)) / max(.1, G.at(int(b), 1 + (b % 1) * 4) - G.at(int(a), 1 + (a % 1) * 4)), 0, 1); return depth_a + (1 - depth_a) * (x * x * (3 - 2 * x)) ** shape


def curve(pts):
    """Automation: [(bar, dB)...]."""
    t = np.arange(n) / SR; x = [G.at(int(b), 1 + (b % 1) * 4) for b, _ in pts]; return db(np.interp(t, x, [v for _, v in pts]))[:, None]


def all_():
    L = lambda x, v: x * db(v - lufs(x))
    h = L(hum(bars(G, HUM, vel=.68, gate=.99), n, 'soft', seed=1, double=0, wet=.16, hall=.34), -21.5) + L(hum([q.copy(m=q.m - 12 if q.m > 60 else q.m, v=q.v * .8) for q in bars(G, HUM, vel=.55) if q.x['bar'] in (15, 16, 17, 20)], n, 'soft', seed=9, double=.8, wet=.2, hall=.6, breath=False), -34)
    c = strings(bars(G, CELLO, vel=.55), n, 2, 'celli', attack=.35, rel=.9, lo=45, hi=5000, bright=(700, 3500), wet=.45); m = strings(bars(G, MID, vel=.5), n, 3, 'violas', attack=.45, rel=.9, lo=120, hi=6000, bright=(900, 4500), wet=.5); v = strings(bars(G, HIGH, vel=.52), n, 4, 'violins', attack=.55, rel=1.1, lo=350, hi=10000, bright=(1600, 8000), wet=.65)
    b = strings([q for q in bars(G, CELLO, vel=.5) if q.x.get('idx', 0) == 0 and q.x['bar'] >= 8 and q.m < 48], n, 5, 'basssus', attack=.4, rel=.8, lo=32, hi=900, bright=(300, 900), wet=.2)
    a = around(fold(s_harp().play(feel(bars(G, HARP, vel=.62), 'harp', late=.01, jitter=.009, vj=.05, roll=.05, seed=6), n, rel=1.6, curve=1.25, bright=(1200, 7000), seed=6, width=.9), n), lambda z: eq(hp(z, 60, 2), (240, -2, .8), (2500, 1.5, .8))); a = space(space(a, .2, 'bedroom', lo=200), .35, 'hall', lo=250); e = bells(bars(G, CEL, vel=.62), n, 7, late=.015, hall=.55, ring=5.0, glock=.05)
    g = strings([Note(G.at(3, 1), G.at(5, 1) - G.at(3, 1), midi('E5'), .4), Note(G.at(20, 1), G.at(22, 3) - G.at(20, 1), midi('E5'), .45), Note(G.at(23, 1), G.at(26, 2) - G.at(23, 1), midi('A4'), .4), Note(G.at(23, 2), G.at(26, 2) - G.at(23, 2), midi('E5'), .4)], n, 8, 'glass', attack=1.6, rel=2.0, lo=300, hi=6000, wet=.9, bright=(1500, 6000), det=3)
    cy = space(fold(kit().play([Note(G.at(19, 4) - .9, 2, 'Y', .42, -.2)], n), n), .5, 'hall', lo=600); lowdrum = space(fold(kit().play([Note(G.at(20, 1) + .01, 1, 'u', .55)], n), n), .3, 'hall', lo=60)
    wave = curve([(1, 0), (20, 0), (20.6, 0), (22, -3), (22.8, -13), (23.0, -24), (23.6, -9), (24.2, -5), (24.9, -10), (25.1, -13), (25.5, -9), (26.0, -13), (26.6, -26), (26.95, -44)])
    s = L(c, -23) * curve([(4, -2), (8, 0), (16, 2), (18, -6), (20, 0)]) + L(m, -26) * curve([(8, -3), (12, 0), (16, 3), (17.5, 0), (18, -8), (20, 0)]) + L(v, -27) * curve([(6, -6), (8, -3), (12, 0), (16, 3), (17.6, 0), (18, -9), (20, 1)]) + L(b, -27)
    body = s + L(a, -25.5) + L(e, -30) + L(g, -31) + cy * .30 + lowdrum * .5
    air = around(np.stack([noise(n, rng('night', k), [(20, -40), (90, -12), (300, -8), (900, -6), (2500, -14), (7000, -30), (16000, -60)]) for k in range(2)], 1), lambda z: z) * .0016
    return h + body * wave + air + dust(n, 9, .6, .5, 2)


FROM = G.at(23, 1)
T = Track('moonrise', G, {'all': (all_, -19.0)}, tape=(4.0, .7), chords=CHORDS, key='A minor, ends in A major', kbps=160, total=-19.0, frm=round(FROM, 6), info={'swing': .56, 'ninth_note_at': round(G.at(20, 1), 3)})
if __name__ == '__main__': main(T)
