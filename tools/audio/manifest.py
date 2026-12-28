#!/usr/bin/env python3
"""Builds public/audio/manifest.json from what is in the folders. Plain Python, no packages, run it as often as you like:

    python3 tools/audio/manifest.py

  sfx/ and hum/    name.mp3, or name_1.mp3 name_2.mp3 ... for variations (sorted as numbers: hum/note_1 to note_8 stay in order)
  music/ and amb/  one small <track>.json next to the files: { "len": seconds, "pre": 0.5, "stems": { "bass": "music/late_bass.mp3" } }
                   other fields are copied when the game can use them (bpm, meter, bars, from, pan, doors)
Files that belong to nothing and stems that are missing are reported. Exit code 1 if something is wrong.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2] / 'public' / 'audio'
LIMIT = 45e6
EXTRA = ('bpm', 'meter', 'bars', 'from', 'pan', 'doors')


def shots(kind):
    out = {}
    for p in sorted((ROOT / kind).glob('*.mp3')):
        m = re.fullmatch(r'(.+?)(?:_(\d+))?', p.stem)
        out.setdefault(m[1], []).append((int(m[2] or 0), f'{kind}/{p.name}'))
    return {k: [f for _, f in sorted(v)] for k, v in sorted(out.items())}


def loops(kind, bad):
    out, used = {}, set()
    for p in sorted((ROOT / kind).glob('*.json')):
        d = json.loads(p.read_text())
        miss = [f for f in d['stems'].values() if not (ROOT / f).is_file()]
        if miss:
            bad.append(f'{kind}/{p.name}: missing {", ".join(miss)}')
        used |= set(d['stems'].values())
        out[p.stem] = {'len': d['len'], 'pre': d.get('pre', 0.5), 'stems': {s: f for s, f in d['stems'].items() if f not in miss}, **{k: d[k] for k in EXTRA if k in d}}
    for p in sorted((ROOT / kind).glob('*.mp3')):
        if f'{kind}/{p.name}' not in used:
            bad.append(f'{kind}/{p.name}: no sidecar json mentions it')
    return out


def main():
    bad = []
    man = {'sfx': shots('sfx'), 'music': loops('music', bad), 'amb': loops('amb', bad), 'hum': shots('hum')}
    (ROOT / 'manifest.json').write_text(json.dumps(man, separators=(',', ':')) + '\n')
    files = [f for k in ('sfx', 'hum') for v in man[k].values() for f in v] + [f for k in ('music', 'amb') for t in man[k].values() for f in t['stems'].values()]
    size = {k: sum((ROOT / f).stat().st_size for f in files if f.startswith(k + '/')) for k in man}
    total = sum(p.stat().st_size for p in ROOT.rglob('*') if p.is_file())
    print(f'{len(man["sfx"])} effects, {len(man["hum"])} hums, {len(man["music"])} tracks, {len(man["amb"])} ambiences, {len(files)} files')
    print(', '.join(f'{k} {v / 1e6:.2f} MB' for k, v in size.items()) + f', folder {total / 1e6:.2f} MB of {LIMIT / 1e6:.0f}')
    if total > LIMIT:
        bad.append('folder is too big')
    for b in bad:
        print('  !', b)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
