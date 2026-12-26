"""Measures rendered effects and draws contact sheets, because nobody here can listen.

  python sfx_check.py table  <files or folders...>            numbers for every file
  python sfx_check.py sheet  <out.png> <files or folders...>  waveform + spectrogram of up to 24 files
  python sfx_check.py pitch  <out.png> <files...>             pitch curve, loudness curve and long-term spectrum (voice)
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal

SR = 44100


def load(path):
    """Decode any file with ffmpeg to float64 frames x channels at 44.1 kHz, the way a player hears it."""
    ch = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', str(path)], capture_output=True, text=True).stdout.strip().split(',')[0] or 1)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, ch).astype(np.float64)


def expand(args):
    out = []
    for a in args:
        p = Path(a)
        out += sorted(x for x in p.rglob('*') if x.suffix in ('.mp3', '.wav', '.ogg')) if p.is_dir() else [p]
    return out


def k_weight(x):
    """ITU-R BS.1770 K weighting at 44.1 kHz."""
    b1, a1 = [1.5308412300498355, -2.6509799951536985, 1.1690790799210682], [1.0, -1.6636551132560204, 0.7125954280732254]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.9891696736297957, 0.9891990357870394]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)


def loud(x, win):
    """Highest loudness of any window of the given length (seconds), LUFS."""
    y = (k_weight(x) ** 2).sum(axis=1)
    if x.shape[1] == 1:
        y = y * 2  # a mono file is played by both speakers
    n = min(len(y), int(win * SR))
    c = np.concatenate([[0], np.cumsum(y)])
    m = (c[n:] - c[:-n]) / max(1, int(win * SR))
    return -0.691 + 10 * np.log10(max(m.max(), 1e-12))


def phone(x):
    """What a small phone speaker leaves over: nothing under 400 Hz, a bump at 2 kHz."""
    y = signal.sosfilt(signal.butter(3, 480, 'high', fs=SR, output='sos'), x, axis=0)
    return signal.sosfilt(signal.butter(1, 9000, 'low', fs=SR, output='sos'), y, axis=0)


def stats(path):
    x = load(path)
    m = x.mean(axis=1)
    pk = np.abs(x).max() + 1e-12
    up = signal.resample_poly(x, 4, 1, axis=0)
    a = np.abs(x).max(axis=1)
    att = np.argmax(a > pk * 10 ** (-40 / 20)) / SR
    end = (len(a) - np.argmax(a[::-1] > pk * 10 ** (-50 / 20))) / SR
    f, p = signal.welch(m, SR, nperseg=min(4096, len(m)))
    cen = (f * p).sum() / (p.sum() + 1e-20)
    lo = p[(f >= 20) & (f < 300)].sum() / (p.sum() + 1e-20)
    hi = p[f >= 5000].sum() / (p.sum() + 1e-20)
    ph = loud(phone(x), 0.1)
    e = signal.sosfiltfilt(signal.butter(2, 60, 'low', fs=SR, output='sos'), np.abs(m)) if len(m) > 40 else np.abs(m)
    db = lambda v: 20 * np.log10(max(v, 1e-9))
    return dict(file=Path(path).stem, sec=len(x) / SR, ch=x.shape[1], peak=db(pk), tp=db(np.abs(up).max()), loud=loud(x, 0.4), short=loud(x, 0.1), att=att * 1000, tail=(len(x) / SR - end) * 1000, first=db(a[:44].max()), last=db(a[-220:].max()), dc=abs(x.mean()), cen=cen, lo=lo * 100, hi=hi * 100, phone=ph, top=np.argmax(e) / SR * 1000)


def table(files):
    print(f"{'file':<22}{'sec':>6}{'ch':>3}{'peak':>7}{'tpeak':>7}{'L400':>7}{'L100':>7}{'start':>7}{'loudest':>8}{'first':>7}{'last':>7}{'DC':>9}{'centre':>8}{'<300':>6}{'>5k':>6}{'phone':>7}")
    for f in files:
        s = stats(f)
        print(f"{s['file']:<22}{s['sec']:>6.2f}{s['ch']:>3}{s['peak']:>7.1f}{s['tp']:>7.1f}{s['loud']:>7.1f}{s['short']:>7.1f}{s['att']:>7.1f}{s['top']:>8.0f}{s['first']:>7.0f}{s['last']:>7.0f}{s['dc']:>9.5f}{s['cen']:>8.0f}{s['lo']:>5.0f}%{s['hi']:>5.0f}%{s['phone']:>7.1f}")


def spec(ax, m, fmax=16000, win=0.012, floor=-80, logf=True):
    n = int(win * SR)
    nfft = max(1024, 2 ** int(np.ceil(np.log2(n * 2))))
    hop = max(16, min(n // 4, max(1, len(m) // 900)))
    m = np.pad(m, (n // 2, n // 2))
    f, t, z = signal.stft(m, SR, nperseg=n, noverlap=n - hop, nfft=nfft, boundary=None, padded=False)
    d = 20 * np.log10(np.abs(z) + 1e-9)
    d -= d.max()
    ax.pcolormesh(t - n / 2 / SR, f, d, vmin=floor, vmax=0, cmap='magma', shading='nearest', rasterized=True)
    if logf:
        ax.set_yscale('log')
        ax.set_ylim(60, fmax)
        ax.set_yticks([100, 300, 1000, 3000, 10000])
        ax.set_yticklabels(['.1', '.3', '1k', '3k', '10k'], fontsize=6)
    else:
        ax.set_ylim(0, fmax)
        ax.tick_params(labelsize=6)


def sheet(out, files, cols=4):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    files = files[:24]
    rows = int(np.ceil(len(files) / cols))
    fig = plt.figure(figsize=(4.6 * cols, 3.3 * rows))
    gs = fig.add_gridspec(rows * 3, cols, height_ratios=[1, 2.1, 0.55] * rows, hspace=0.12, wspace=0.16, left=0.03, right=0.995, top=0.985, bottom=0.01)
    for i, f in enumerate(files):
        r, c = divmod(i, cols)
        x = load(f)
        m = x.mean(axis=1)
        t = np.arange(len(m)) / SR
        a = fig.add_subplot(gs[r * 3, c])
        a.plot(t, x[:, 0], lw=0.35, color='#4b2a86')
        if x.shape[1] > 1:
            a.plot(t, x[:, 1], lw=0.25, color='#ff3d8b', alpha=0.6)
        a.set_xlim(0, t[-1])
        lim = np.abs(x).max() * 1.05 + 1e-6
        a.set_ylim(-lim, lim)
        a.set_xticks([])
        a.set_yticks([])
        a.text(0.01, 0.95, f"{Path(f).stem}  {t[-1]:.2f}s  {20*np.log10(lim/1.05):.0f}dB  {loud(x, .4):.0f}LU", transform=a.transAxes, fontsize=8, va='top', bbox=dict(fc='white', ec='none', alpha=0.7, pad=0.5))
        b = fig.add_subplot(gs[r * 3 + 1, c])
        spec(b, m)
        b.set_xlim(0, t[-1])
        b.tick_params(axis='x', labelsize=6)
    fig.savefig(out, dpi=75)
    plt.close(fig)


def f0_track(m, lo=70, hi=900, hop=0.005, win=0.03):
    """Autocorrelation pitch with parabolic peak and a voicing score. Returns times, Hz (nan when unvoiced), score, rms dB."""
    n, h = int(win * SR), int(hop * SR)
    m = np.pad(m, (n // 2, n // 2))
    ts, fs, sc, rm = [], [], [], []
    w = np.hanning(n)
    size = 2 ** int(np.ceil(np.log2(2 * n)))
    wa = np.fft.irfft(np.abs(np.fft.rfft(w, size)) ** 2)[:n]
    for i in range(0, len(m) - n, h):
        s = m[i:i + n]
        s = (s - s.mean()) * w
        r = np.fft.irfft(np.abs(np.fft.rfft(s, size)) ** 2)[:n]
        rm.append(10 * np.log10((s ** 2).mean() + 1e-12))
        ts.append(i / SR)
        if r[0] < 1e-9:
            fs.append(np.nan)
            sc.append(0)
            continue
        r = r / r[0] / (wa / wa[0] + 1e-3)
        a, b = int(SR / hi), min(n - 2, int(SR / lo))
        seg = r[a:b]
        pk = signal.argrelmax(seg)[0]
        if not len(pk):
            fs.append(np.nan)
            sc.append(0)
            continue
        best = pk[np.argmax(seg[pk] - 0.02 * np.log2((pk + a) / a))]
        j = best + a
        y0, y1, y2 = r[j - 1], r[j], r[j + 1]
        d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12)
        sc.append(y1)
        fs.append(SR / (j + d) if y1 > 0.45 else np.nan)
    rm = np.array(rm)
    fs = np.array(fs)
    fs[rm < rm.max() - 42] = np.nan
    return np.array(ts), fs, np.array(sc), rm


def ltas(m, n=4096):
    f, p = signal.welch(m, SR, nperseg=min(n, len(m)), noverlap=min(n, len(m)) * 3 // 4)
    d = 10 * np.log10(p + 1e-14)
    return f, d - d.max()


def pitch(out, files, cols=4):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    files = files[:16]
    rows = int(np.ceil(len(files) / cols))
    fig = plt.figure(figsize=(4.8 * cols, 4.9 * rows))
    gs = fig.add_gridspec(rows * 4, cols, height_ratios=[1.5, 1.7, 1.0, 0.35] * rows, hspace=0.22, wspace=0.18, left=0.035, right=0.995, top=0.985, bottom=0.01)
    for i, f in enumerate(files):
        r, c = divmod(i, cols)
        x = load(f)
        m = x.mean(axis=1)
        t, hz, sc, rm = f0_track(m)
        a = fig.add_subplot(gs[r * 4, c])
        a.plot(t, hz, '.', ms=2.5, color='#ff2f6e')
        a.set_yscale('log')
        a.set_ylim(90, 700)
        a.set_yticks([110, 165, 220, 262, 330, 440, 587])
        a.set_yticklabels(['110', '165', '220', '262', '330', '440', '587'], fontsize=6)
        a.minorticks_off()
        a.grid(alpha=0.3)
        a.set_xlim(0, len(m) / SR)
        a.tick_params(axis='x', labelsize=6)
        a2 = a.twinx()
        a2.plot(t, rm - rm.max(), lw=0.7, color='#4b2a86', alpha=0.8)
        a2.set_ylim(-50, 45)
        a2.set_yticks([])
        a.text(0.01, 0.97, f"{Path(f).stem}  {len(m)/SR:.2f}s  {loud(x, .4):.0f}LU", transform=a.transAxes, fontsize=8, va='top')
        b = fig.add_subplot(gs[r * 4 + 1, c])
        spec(b, m, fmax=5000, win=0.035, floor=-75, logf=False)
        b.set_xlim(0, len(m) / SR)
        d = fig.add_subplot(gs[r * 4 + 2, c])
        ff, dd = ltas(m)
        d.plot(ff, dd, lw=0.7, color='#1a1033')
        d.set_xlim(0, 5000)
        d.set_ylim(-80, 3)
        d.grid(alpha=0.3)
        d.tick_params(labelsize=6)
    fig.savefig(out, dpi=75)
    plt.close(fig)


if __name__ == '__main__':
    cmd, rest = sys.argv[1], sys.argv[2:]
    if cmd == 'table':
        table(expand(rest))
    elif cmd == 'sheet':
        sheet(rest[0], expand(rest[1:]))
    elif cmd == 'pitch':
        pitch(rest[0], expand(rest[1:]))
