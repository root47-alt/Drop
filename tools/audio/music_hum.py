"""Lumi sings the lead. Takes notes, writes the curves of a hum (voice.py does the throat and the nose), and puts her close to you or into the stairwell."""
import numpy as np
from music_core import *
from music_band import space
import voice

A3 = 57
STYLE = {   # firmness (Rd), air in dB, level, vibrato cents, how much the notes slide, doubles
    'lead': dict(rd=1.28, asp=-39, lev=0, vib=26, glide=.085, dip=5.0, late=.024),
    'soft': dict(rd=1.75, asp=-32, lev=-4, vib=20, glide=.10, dip=4.0, late=.034),
    'dark': dict(rd=2.05, asp=-27, lev=-5, vib=15, glide=.12, dip=3.4, late=.05),
    'sly':  dict(rd=1.12, asp=-42, lev=0, vib=14, glide=.07, dip=6.0, late=.03),
    'open': dict(rd=1.12, asp=-40, lev=1.5, vib=34, glide=.10, dip=3.6, late=.02),
}


def phrases(notes, gap=.34, most=7.6, sip=.40):
    """Split a line into breaths: at rests, after notes marked br=1, and where a line is still too long for one breath, after a long note."""
    out = []; notes = sorted(notes, key=lambda q: q.t); notes = [q.copy(d=max(.2, min(q.d, w.t - q.t - sip)), end=q.x.get('end', 'keep')) if q.x.get('br') and w is not None else q for q, w in zip(notes, notes[1:] + [None])]
    for q in notes:
        if out and not out[-1][-1].x.get('br') and q.t - (out[-1][-1].t + out[-1][-1].d) < gap: out[-1].append(q)
        else: out.append([q])
    done = []
    while out:
        p = out.pop(0)
        if p[-1].t + p[-1].d - p[0].t <= most or len(p) < 4: done.append(p); continue
        best = max(range(1, len(p) - 1), key=lambda i: min(p[i].d, 1.6) * 1.2 - .33 * abs(p[i].t + p[i].d - p[0].t - 5.0) - (9 if p[i].d < sip + .22 or p[i].t + p[i].d - p[0].t < 2.0 else 0)); e = p[best]; done.append(p[:best] + [e.copy(d=min(e.d, p[best + 1].t - e.t - sip), end=e.x.get('end', 'keep'))]); out.insert(0, p[best + 1:])
    return done


def hum_phrase(p, style='lead', seed=0, breath=True, free=9.0):
    """One breath. free: silence before it, in seconds. Returns (mono signal, time of its first sample)."""
    S = STYLE[style]; r = rng('hum', style, seed, round(p[0].t * 1000)); t0 = p[0].t; end = p[-1].t + p[-1].d - t0; T = np.arange(-.02, end + .30, .005); st = np.zeros(len(T)); amp = np.zeros(len(T)); rd = np.full(len(T), S['rd']); prev = None
    tm = [0.0]
    for i, q in enumerate(p[1:]): tm.append(q.t - t0 + S['late'] * (1 if q.d > .5 else .35) + r.normal(0, .006))       # long notes arrive late
    for i, q in enumerate(p):
        a = tm[i]; b = tm[i + 1] if i + 1 < len(p) else end; m = q.m - A3; k = T >= a - 1e-9; sl = q.x.get('slide'); dur = b - a
        if prev is None:
            sc = 1.1 if sl is None else sl; st[:] = m - sc * np.exp(-np.maximum(T - a, 0) / .042)
        else:
            iv = m - prev; g = S['glide'] * (.55 + .13 * min(abs(iv), 7)) * (1.5 if sl else 1) * r.uniform(.85, 1.2); g = min(g, dur * .8); x = np.clip((T - (a - g * .55)) / g, 0, 1); w = x * x * (3 - 2 * x); over = .10 * np.sign(iv) * np.exp(-((T - a - g * .7) / .04) ** 2) * min(abs(iv), 4) / 4; st = np.where(T >= a - g * .55, prev + iv * w + over, st)
            if q.d > .5: st += np.where(k, -.28 * np.exp(-np.maximum(T - a - g * .5, 0) / .07), 0)                       # small lean into long notes
        if dur > .42 and S['vib'] and q.x.get('vib', 1):                                                                 # late vibrato, wider towards the end
            on = a + min(.34, dur * .42); z = np.clip((T - on) / .5, 0, 1); z = z * z * (3 - 2 * z) * (T < b + .02); rate = 5.35 + r.normal(0, .12); st = st + z * S['vib'] / 100 * (q.x.get('vib', 1)) * (.8 + .35 * np.clip((T - on) / 1.2, 0, 1)) * np.sin(2 * np.pi * rate * (T - on) + .25 * np.sin(2 * np.pi * .7 * T))
        lv = 20 * np.log10(max(q.v, .05) / .7) * 1.15; body = lv + 1.0 * np.exp(-np.maximum(T - a - .05, 0) / .12) - 1.8 * np.clip((T - a) / 1.6, 0, 1.5); amp = np.where(k, body, amp)
        if prev is not None: amp = amp - S['dip'] * (1.0 if q.d < .4 else .8) * np.exp(-((T - (a - .022)) / .024) ** 2)
        if dur > 1.0: sw = np.sin(np.pi * np.clip((T - a) / dur, 0, 1)) ** 1.5; amp = amp + 1.5 * sw * k * (T < b)
        prev = m
    e = p[-1]; how = e.x.get('end', 'fade'); st = st + np.where(T > end - .12, {'fade': -.9, 'lift': 1.1, 'fall': -3.2, 'keep': -.1}[how] * np.clip((T - end + .12) / .26, 0, 1) ** 1.6, 0)
    att = np.interp(T, [-.02, 0, .018, .05, .10], [-45, -30, -9, -2.2, 0]); rel_ = np.interp(T, [end - .09, end, end + .10, end + .20], [0, -5, -22, -48]); amp = amp + att + rel_ + S['lev']
    rd = rd + .55 * np.exp(-np.maximum(T, 0) / .05) + np.interp(T, [end - .25, end + .12], [0, .95]) + .10 * np.sin(2 * np.pi * .31 * (T + t0)); asp = np.interp(T, [0, .06, end - .2, end + .1], [S['asp'] + 7, S['asp'], S['asp'], S['asp'] + 8])
    ton = [(float(tm[i]), float(np.clip(.16 + .16 * np.sin(q.m * 2.1 + i) + (.10 if q.d < .4 else 0), .02, .5))) for i, q in enumerate(p)]
    br = []
    if breath and end > .7: L = min(free - .11, float(np.clip(.22 + .05 * end, .26, .5)) * r.uniform(.9, 1.1)); br.append((-(L + .07), L, -31 + S['lev'] * .5 + r.normal(0, 1), 'in'))
    if breath and end > 1.4 and how == 'fade' and style in ('dark', 'soft'): br.append((end + .06, .34, -37, 'out'))
    pts = lambda y: [(float(a), float(b)) for a, b in zip(T, y)]
    h = voice.Hum(st=pts(st), amp=pts(amp), rd=pts(np.clip(rd, .8, 3.2)), asp=pts(asp), tongue=ton if len(ton) > 1 else [(0, ton[0][1])], vib=(9, 0, 5.5), breath=br, drift=7.0, round=.022, end=float(end + .2))
    y, lead = voice.sing(h, r); return y, t0 - lead


def hum(notes, n, style='lead', seed=0, double=.32, wet=.16, hall=.24, breath=True, gain=1.0, pan_=0.0, octave=0.0, kind='hall', room_='bedroom'):
    """The whole line on a loop of n samples. Notes may carry style=... to change her mood for a breath."""
    ph = phrases(notes); T = n / SR; tk = [(0, 0.0, 1.0)] + ([(1, -.55, double), (2, .55, double)] if double else [])
    out = np.zeros((n + N(max(p[-1].t + p[-1].d - p[0].t for p in ph) + 3), 2))             # a phrase on the first beat starts with a breath before the loop point, so it is sung from the end of the loop: all of it needs room there
    for take, pn, g in tk:
        for i, p in enumerate(ph):
            last = ph[i - 1][-1]; free = (p[0].t - last.t - last.d) % T if len(ph) > 1 else 9.0
            sty = p[0].x.get('style', style); pp = [q.copy(m=q.m + (0 if take == 0 else (.05, -.06)[take - 1]), t=q.t + (0 if take == 0 else rng('dbl', seed, take, i).normal(.012, .008))) for q in p]; y, t = hum_phrase(pp, sty, seed + 31 * take + i, breath and take == 0, free); at = N(t); at += n if at < 0 else 0; p_ = float(np.clip(pan_ + pn, -1, 1)); z = y[:, None] * [np.cos((p_ + 1) * np.pi / 4) * 1.4142, np.sin((p_ + 1) * np.pi / 4) * 1.4142] * g; k = min(len(z), len(out) - at); out[at:at + k] += z[:k]
    if octave: out[:n] += octave * hum([q.copy(m=q.m - 12) for q in notes], n, 'soft', seed + 77, 0, 0, 0, False)
    y = fold(out, n) * gain * .075; y = around(y, lambda z: eq(hp(z, 120, 2), (260, -1.5, .7), (700, 1.5, .8), (1900, 2.5, .8), ('hi', 6500, -2))); y = around(y, lambda z: comp(z, -24, 2.4, .012, .16)); y = sat(y * 2.0, 1.0, .12) / 2.0
    y = space(y, wet, room_, lo=200, hi=7000) if wet else y; return space(y, hall, kind, lo=250, hi=6500, predip=-2) if hall else y
