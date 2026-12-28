"""Makes the sound for filmed shots: python tools/mix.py edit.json out.wav

edit.json: { "secs": 51.4, "film": "folder with the shots of tools/film.mjs",
  "clips": [ { "shot": "window", "in": 0.0, "out": 3.2, "at": 0.0, "gain": 1 } ... ],        sounds of a clip start only between in and out, their tails may ring on
  "music": [ [0, "music", "late", {"drums": 0}, 0.01], [8.5, "layer", "drums", 1, 0.1], [30, "music", null, null, 0.3], [30, "sfx", "power_down", {}] ... ] }
The events are the ones that film.mjs writes, with the meaning they have in src/engine/audio.ts. Needs numpy, scipy and ffmpeg."""
import json, math, os, random, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'audio'); MAN = json.load(open(os.path.join(ROOT, 'manifest.json'))); VOL = dict(master=.9, music=.7, sfx=.85, voice=.9, amb=.7); rnd = random.Random(4); cache = {}; last = {}
def load(f):
    if f not in cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; cache[f] = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return cache[f]
def pick(key, files):
    l = [f for f in files if f != last.get(key)] or files; f = rnd.choice(l); last[key] = f; return f
def main(edit, out):
    E = json.load(open(edit)); N = int(E['secs'] * SR); bus = {b: np.zeros((N, 2), np.float32) for b in ('music', 'sfx', 'voice', 'amb')}; ev = [tuple(x) + (1,) for x in ([[e[0], e[1:]] for e in E.get('music', [])])]
    for c in E['clips']:
        s = json.load(open(os.path.join(E['film'], c['shot'], 'sound.json')))
        for e in s:
            if c['in'] - 1e-6 <= e[0] < c['out'] and (e[1] in ('sfx', 'hum', 'note') or c.get('music')) and e[2] not in c.get('mute', []): ev.append((c['at'] + e[0] - c['in'], e[1:], c.get('gain', 1)))
    ev.sort(key=lambda x: x[0])
    def shot(t, f, o, b, k):
        a = load(f); r = (o.get('rate') or 1) * (1 + (rnd.random() * 2 - 1) * (o.get('vary', .03))); n = int(len(a) / r); x = np.arange(n) * r; i = x.astype(int); i = np.minimum(i, len(a) - 2); w = (x - i)[:, None].astype(np.float32); y = (a[i] * (1 - w) + a[i + 1] * w) * (o.get('vol', 1) * k)
        p = o.get('pan') or 0
        if p: y = y * np.array([math.cos((p + 1) * math.pi / 4), math.sin((p + 1) * math.pi / 4)], np.float32) * 1.2
        s = int((t + (o.get('delay') or 0) / 1000) * SR); m = min(len(y), N - s)
        if m > 0 and s >= 0: bus[b][s:s + m] += y[:m]
    runs = []                                                     # music and ambience: who plays when, with the level of every layer over time
    for t, e, k in ev:
        kind = e[0]
        if kind == 'sfx':
            f = MAN['sfx'].get(e[1]);  o = e[2] or {}
            if f: shot(t, pick(e[1], f), o, o.get('bus', 'sfx'), k)
            else: print('no such effect', e[1])
        elif kind == 'hum': shot(t, pick('h' + e[1], MAN['hum'].get(e[1]) or MAN['hum']['happy']), {'vary': .05, **(e[2] or {})}, 'voice', k)
        elif kind == 'note': f = MAN['hum'].get('note') or []; f and shot(t, f[min(len(f) - 1, max(0, e[1]))], {'vol': .55 * e[2], 'vary': 0}, 'voice', k)
        elif kind in ('music', 'amb'):
            cur = next((r for r in reversed(runs) if r['slot'] == kind and r['end'] is None), None); name, lay, fade = e[1], e[2] or {}, e[3]
            if cur and cur['name'] == name: cur['ev'] += [(t, a, v, fade) for a, v in lay.items()]; continue
            if cur: cur['end'] = (t, fade)
            if name: runs.append(dict(slot=kind, name=name, t=t, fade=fade, lay=dict(lay), ev=[], end=None, muf=[]))
        elif kind == 'layer':
            cur = next((r for r in reversed(runs) if r['slot'] == e[4] and r['end'] is None), None) if len(e) > 4 else next((r for r in reversed(runs) if r['slot'] == 'music' and r['end'] is None), None); cur and cur['ev'].append((t, e[1], e[2], e[3]))
        elif kind == 'muffle':
            for r in runs: r['muf'].append((t, e[1], e[2]))
    H = 480; T = np.arange(0, N, H) / SR                           # control rate: 100 values a second
    def curve(v0, steps):
        v = np.empty(len(T)); cur = v0; tgt = v0; tc = 1; j = 0; st = sorted(steps)
        for i, t in enumerate(T):
            while j < len(st) and st[j][0] <= t: tgt, tc = st[j][1], max(.004, st[j][2] / 3); j += 1
            cur += (tgt - cur) * (1 - math.exp(-(H / SR) / tc)); v[i] = cur
        return v
    for r in runs:
        tr = MAN[r['slot']].get(r['name'])
        if not tr: print('no such track', r['name']); continue
        s = int(r['t'] * SR); stop = N if r['end'] is None else min(N, int((r['end'][0] + r['end'][1] * 2.2) * SR)); n = stop - s; env = np.clip((T - r['t']) / max(.01, r['fade']), 0, 1)
        if r['end']: env = env * np.where(T < r['end'][0], 1, np.exp(-(T - r['end'][0]) / max(.004, r['end'][1] / 3)))
        mix = np.zeros((n, 2), np.float32); pre, ln = int(tr['pre'] * SR), int(tr['len'] * SR)
        for name, f in tr['stems'].items():
            a = load(f); idx = pre + (np.arange(n) % min(ln, len(a) - pre)); lev = curve(r['lay'].get(name, 1), [(t, v, q) for t, k2, v, q in r['ev'] if k2 == name]); mix += a[idx] * np.interp(np.arange(s, stop) / SR, T, lev)[:, None].astype(np.float32)
        mix *= np.interp(np.arange(s, stop) / SR, T, env)[:, None].astype(np.float32)
        if any(k > 0 for _, k, _ in r['muf']):
            k = curve(0, r['muf']); low = sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), mix, axis=0).astype(np.float32); w = np.interp(np.arange(s, stop) / SR, T, np.clip(k * 1.2, 0, 1))[:, None].astype(np.float32); mix = mix * (1 - w) + low * w
        bus[r['slot']][s:stop] += mix
    y = sum(bus[b] * (VOL[b] ** 2 * 1.2) for b in bus) * (VOL['master'] ** 2 * 1.2); a = np.abs(y).max(1); g = np.ones(len(a) // 240 + 1)
    for i in range(len(g)): p = a[i * 240:(i + 1) * 240]; g[i] = min(1, .89 / p.max()) if len(p) and p.max() > .89 else 1
    g = np.minimum.accumulate(np.lib.stride_tricks.sliding_window_view(np.pad(g, (3, 3), constant_values=1), 7), axis=1)[:, -1]; y *= np.interp(np.arange(len(a)), np.arange(len(g)) * 240, g)[:, None].astype(np.float32)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', out], stdin=subprocess.PIPE); p.communicate(np.clip(y, -1, 1).astype(np.float32).tobytes()); print(out, f'{len(y) / SR:.1f} s, peak {np.abs(y).max():.2f}, {len(ev)} events')
main(*sys.argv[1:3])
