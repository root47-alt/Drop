"""A small synthesizer that has had too much light: two saws or squares, a sub, a ladder filter, and a power supply that is not quite steady.

    synth(notes, n, 'sparks', seed)      notes as in music_core, back comes a periodic stereo stem of n samples
    light: how far the filter is open over the whole loop, one factor per sample (see `breathing`)
"""
from dataclasses import dataclass

from music_core import *


@dataclass(frozen=True)
class Patch:
    square: float = 0.0           # 0 saw, 1 square
    detune: tuple = (-5.0, 5.0)   # cents, one oscillator each, spread from left to right
    sub: float = 0.0              # a sine one octave lower
    cutoff: float = 900.0         # Hz, where the filter rests
    open: float = 2.0             # octaves the filter opens on every note
    fall: float = .16             # seconds until it is closed again
    ring: float = .25             # resonance, 1 whistles
    attack: float = .003
    decay: float = .4             # seconds, towards `sustain`
    sustain: float = .5
    release: float = .08
    vibrato: float = 0.0          # cents, comes late
    glide: float = 0.0            # seconds from one tied note to the next
    width: float = .6
    follow: float = .4            # how much of the pitch the filter follows


PATCHES = {
    'sparks': Patch(square=.35, cutoff=620, open=2.3, fall=.11, ring=.42, decay=.20, sustain=.12, release=.12, width=.75),
    'rubber': Patch(square=.2, detune=(-3.0, 3.0), sub=.9, cutoff=170, open=2.2, fall=.12, ring=.30, attack=.004, decay=.5, sustain=.6, release=.05, width=.0),
    'glow': Patch(square=.0, detune=(-9.0, -4.0, 0.0, 4.5, 8.5), cutoff=520, open=.6, fall=1.4, ring=.12, attack=.45, decay=2.0, sustain=.85, release=.9, width=1.0),
    'moth': Patch(square=.75, detune=(-4.0, 4.0), cutoff=900, open=1.2, fall=.5, ring=.22, attack=.03, decay=.8, sustain=.8, release=.14, vibrato=16, glide=.09, width=.4),
}


@njit(cache=True, fastmath=True)
def _corner(p, dt):
    """Rounds the jump of a saw, so that it does not whistle back from above the sampling rate."""
    if p < dt:
        x = p / dt
        return x + x - x * x - 1
    if p > 1 - dt:
        x = (p - 1) / dt
        return x * x + x + x + 1
    return 0.0


@njit(cache=True, fastmath=True)
def _oscillator(freq, square, phase):
    out = np.zeros(len(freq))
    p = phase
    for i in range(len(freq)):
        dt = freq[i] / 44100.0
        p += dt
        p -= int(p)
        q = p + .5 - int(p + .5)
        saw = 2 * p - 1 - _corner(p, dt)
        other = 2 * q - 1 - _corner(q, dt)
        out[i] = saw - square * other
    return out


@njit(cache=True, fastmath=True)
def _ladder(x, cutoff, ring):
    """Four low-passes in a row with feedback, each stage a little overdriven."""
    out = np.zeros(len(x))
    a = b = c = d = 0.0
    for i in range(len(x)):
        g = 1 - np.exp(-6.2832 * cutoff[i] / 44100.0)
        y = np.tanh(x[i] * (1 + ring) - 3.9 * ring * d)
        a += g * (y - a)
        b += g * (np.tanh(a) - b)
        c += g * (b - c)
        d += g * (c - d)
        out[i] = d
    return out


def _loudness(t, held, patch):
    """Attack, decay to sustain, release."""
    level = np.minimum(1, t / patch.attack) * (patch.sustain + (1 - patch.sustain) * np.exp(-t / patch.decay))
    gone = np.maximum(0, t - held)
    return level * np.exp(-gone / patch.release * 2.3)


def _pitch(t, q, before, patch, r):
    """Hz over the time of the note: it slides in from the note before, and the vibrato comes when the note is already there."""
    cents = np.zeros(len(t)) + r.normal(0, 1.5)
    if before is not None and patch.glide:
        cents += (before - q.m) * 100 * np.exp(-t / patch.glide * 2.5)
    if patch.vibrato and q.d > .35:
        cents += patch.vibrato * np.clip((t - .25) / .4, 0, 1) * np.sin(2 * np.pi * 5.2 * t + r.uniform(0, 1))
    return hz(q.m) * 2 ** (cents / 1200)


def _note(q, before, patch, light, r):
    """One note, (samples, 2)."""
    t = np.arange(N(q.d + patch.release * 2.2)) / SR
    freq = _pitch(t, q, before, patch, r)
    cutoff = patch.cutoff * light * (hz(q.m) / 261.6) ** patch.follow * 2 ** (patch.open * (q.v ** .8) * np.exp(-t / patch.fall))
    cutoff = np.minimum(cutoff, 9000)
    out = np.zeros((len(t), 2))
    for i, cents in enumerate(patch.detune):
        y = _ladder(_oscillator(freq * 2 ** (cents / 1200), patch.square, r.uniform()), cutoff, patch.ring)
        place_ = patch.width * (2 * i / (len(patch.detune) - 1) - 1) if len(patch.detune) > 1 else 0
        out += pan(np.repeat(y[:, None], 2, 1), place_) / len(patch.detune)
    if patch.sub:
        out += (patch.sub * .5 * np.sin(np.pi * np.cumsum(freq) / SR * 1.0))[:, None]
    out *= _loudness(t, q.d, patch)[:, None] * q.v ** 1.2
    out[-200:] *= np.linspace(1, 0, 200)[:, None]
    return out


def synth(notes, n, patch, seed=0, light=None, late=0.0):
    """Plays the notes on one of the PATCHES. Tied notes (no rest between them) glide, if the patch does."""
    patch = PATCHES[patch] if isinstance(patch, str) else patch
    r, out, before = rng('synth', seed), np.zeros((n + N(8), 2)), None
    light = np.ones(n) if light is None else light
    for q in feel(notes, 'synth', late=late, jitter=.0025, vj=.04, drift=.002, seed=seed):
        at = N(q.t) % n
        tied = before is not None and q.t - (before.t + before.d) < .06
        y = _note(q, before.m if tied else None, patch, float(light[at]), r)
        y = pan(y, q.pan) if q.pan else y
        out[at:at + len(y)] += y[:len(out) - at]
        before = q
    return fold(out, n) * .2


def breathing(grid, points):
    """The light that comes and goes: [(bar, factor)], smooth in between and round the loop."""
    x = np.array([p[0] for p in points], float)
    y = np.log(np.array([p[1] for p in points], float))
    at = np.arange(grid.n) / grid.n * grid.bars + 1
    x = np.concatenate([[x[-1] - grid.bars], x, [x[0] + grid.bars]])
    y = np.concatenate([[y[-1]], y, [y[0]]])
    i = np.clip(np.searchsorted(x, at, 'right') - 1, 0, len(x) - 2)
    u = (at - x[i]) / np.maximum(x[i + 1] - x[i], 1e-9)
    u = u * u * (3 - 2 * u)
    return np.exp(y[i] + (y[i + 1] - y[i]) * u)


def chorus(x, seed=0, depth=.0022, wet=.5):
    """Two slow copies of the sound that lean out of the window to the left and to the right. Periodic."""
    n, k = len(x), max(1, round(.55 * len(x) / SR))
    turn = np.arange(n) / n * 2 * np.pi * k + rng('chorus', seed).uniform(0, 6)
    left = warp(x, -(.009 + depth * np.sin(turn)) * SR)
    right = warp(x, -(.012 + depth * np.sin(turn + 2.1)) * SR)
    return x * (1 - wet * .4) + wet * (pan(left, -.7) + pan(right, .7)) * .6
