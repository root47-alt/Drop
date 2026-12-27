"""Renders every sound effect of the brief into public/audio/sfx.

  python sfx.py                  everything
  python sfx.py card_pair bell   some of them
  python sfx.py list             what exists, checked against docs/AUDIO.md
"""
import importlib
import re
import sys
import time

from sfx_core import OUT, ROOT, master, rng, save

FAMILIES = ['sfx_cards', 'sfx_bulbs', 'sfx_lumi', 'sfx_world', 'sfx_phone', 'sfx_results', 'sfx_table', 'sfx_lamps', 'sfx_lampwords', 'sfx_counter', 'sfx_frame']


def registry():
    reg = {}
    for f in FAMILIES:
        try:
            m = importlib.import_module(f)
        except ModuleNotFoundError as e:
            if e.name != f:
                raise
            continue
        reg.update(m.FX)
    return reg


def wanted():
    """Names and counts from the Effects chapter of the brief."""
    text = (ROOT / 'docs' / 'AUDIO.md').read_text().split('## Effects')[1].split('## Her voice')[0]
    return {a: int(b or 1) for a, b in re.findall(r'`([a-z_]+)`(?: (\d+))?', text)}


def render(reg, names):
    for name in names:
        e = reg[name]
        t = time.time()
        for v in range(1, e['count'] + 1):
            x = e['f'](v, rng(name, v))
            x = master(x, e['peak'], e['loud'], fin=e.get('fin', .0008), fout=e.get('fout', .012), floor=e.get('floor', -58), low=e.get('low', 32), firm=e.get('firm', 1.25))
            save(x, f'sfx/{name}' + (f'_{v}' if e['count'] > 1 else ''))
        print(f'{name} x{e["count"]}  {time.time() - t:.1f}s', flush=True)


if __name__ == '__main__':
    reg, want = registry(), wanted()
    if sys.argv[1:] == ['list']:
        for k, n in want.items():
            print(f'{k:16}{n}  {"MISSING" if k not in reg else "ok" if reg[k]["count"] == n else ("more: " if reg[k]["count"] > n else "FEWER: ") + str(reg[k]["count"])}')
        print('extra:', [k for k in reg if k not in want])
    else:
        render(reg, sys.argv[1:] or list(reg))
