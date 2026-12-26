"""Common cooking for all tracks: render stems, keep them, weigh them, tape them, encode them, measure them."""
import sys, time
import numpy as np
from music_core import *


class Track:
    """stems: {name: (function returning a periodic stereo array, target LUFS)}. tape: (wow cents, flutter cents)."""
    def __init__(self, name_, grid, stems, tape=(3.5, .8), full=None, total=-18.0, chords=None, key='A minor', quality=3, mono=(), folder='music', info=None, frm=None, alone=('hum', 'tension'), ceil=-2.6):
        self.name, self.grid, self.stems, self.tape, self.total, self.chords, self.key, self.quality, self.mono, self.folder, self.info, self.frm, self.alone, self.ceil = name_, grid, stems, tape, total, chords, key, quality, mono, folder, info or {}, frm, alone, ceil; self.full = full or [s for s in stems if s != 'tension']

    def path(self, s): return TMP / f'{self.name}_{s}.npy'

    def render(self, which=None):
        for s, (fn, _) in self.stems.items():
            if which and s not in which: continue
            if not which and self.path(s).exists(): continue
            t = time.time(); x = np.asarray(fn()); assert x.shape == (self.grid.n, 2), (s, x.shape, self.grid.n); assert np.isfinite(x).all(), s; np.save(self.path(s), x.astype(np.float32)); print(f'  {self.name}/{s}: {time.time() - t:.1f} s, raw {lufs(x):.1f} LUFS, peak {truepeak(x):.1f}', flush=True)

    def mix(self, say=True):
        """Bring every stem to its loudness, put all on the same tape, scale so that the full mix hits the target."""
        n = self.grid.n; sh = wobble(n, sum(map(ord, self.name)), *self.tape) if self.tape else None; out = {}
        for s, (_, lv) in self.stems.items():
            x = np.load(self.path(s)).astype(float); x = x - x.mean(0); x = x * db(lv - lufs(x)); out[s] = warp(x, sh) if sh is not None else x
        f = sum(out[s] for s in self.full); g = db(self.total - lufs(f)); out = {s: x * g for s, x in out.items()}
        # One bus compressor for the band: every stem gets the same gain curve, so layers still add up exactly. The voice and the tension stay out of it, they also play alone.
        band = [s for s in self.full if s not in self.alone] or self.full
        for _ in range(2):
            f = sum(out[s] for s in band); gc = comp(np.concatenate([f[-SR * 3:], f]), -17, 1.8, .012, .2, 8, ret=True)[SR * 3:]; y = f * gc[:, None] + sum(out[s] for s in self.full if s not in band); y2 = limit(y, self.ceil); m = np.abs(y).max(1); lim = np.where(m > 1e-5, np.abs(y2).max(1) / np.maximum(m, 1e-5), 1.0); k = db(self.total - lufs(y2))
            self.gr = (float(20 * np.log10(gc.min())), float(20 * np.log10(np.median(gc))), float(20 * np.log10(lim.min())))
            if abs(20 * np.log10(k)) < .15: break
            out = {s: x * k for s, x in out.items()}
        out = {s: x * lim[:, None] * (gc[:, None] if s in band else 1) if s in self.full else limit(x, self.ceil) for s, x in out.items()}
        self.out = out; self.sum = sum(out[s] for s in self.full)
        if say: self.report()
        return out

    def report(self):
        print(f'{self.name}: {self.grid.bpm} BPM, {self.grid.bars} bars, {self.grid.len:.6f} s | full mix {lufs(self.sum):.1f} LUFS, true peak {truepeak(self.sum):.1f} dB | bus gain min {self.gr[0]:.1f}, median {self.gr[1]:.1f}, limiter {self.gr[2]:.1f} dB')
        for s, x in self.out.items(): print(f'    {s:8s} {lufs(x):6.1f} LUFS  tp {truepeak(x):6.1f}  {bands(x)}')

    def export(self):
        for s, x in self.out.items():
            m = s in self.mono; n = encode(x, OUT / self.folder / f'{self.name}_{s}.mp3', self.quality, m)
        k = n / self.grid.n                                       # encode() makes the loop a whole number of mp3 frames long
        d = dict(len=n / SR, pre=PRE, stems={s: f'{self.folder}/{self.name}_{s}.mp3' for s in self.stems}, bpm=self.grid.bpm, meter=f'{self.grid.meter}/4', bars=self.grid.bars, key=self.key, **{a: round(b * k, 3) if a.endswith('_at') else b for a, b in self.info.items()})
        if self.frm is not None: d['from'] = round(self.frm * k, 6)
        sidecar(self.folder, self.name, d); size = sum((OUT / f).stat().st_size for f in d['stems'].values()); print(f'    written {len(d["stems"])} stems, {size / 1e6:.2f} MB')


def bands(x):
    m = x.mean(1); f = np.fft.rfftfreq(len(m), 1 / SR); P = np.abs(np.fft.rfft(m)) ** 2; t = P.sum() + 1e-20
    return ' '.join(f'{lo}:{10 * np.log10(P[(f >= lo) & (f < hi)].sum() / t + 1e-9):.0f}' for lo, hi in ((20, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 20000)))


def main(track):
    """python music_x.py            render what is missing, mix, encode
    python music_x.py bass keys  render these again, mix, encode
    python music_x.py all        render everything again"""
    a = sys.argv[1:]; track.render(list(track.stems) if 'all' in a else [x for x in a if x in track.stems] or None); track.mix(); track.export()
