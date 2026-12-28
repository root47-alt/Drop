"""The sound of a film: the real sound of its shots, the game's music, single effects, and the right loudness."""

import json
import subprocess
from pathlib import Path

import numpy as np

from cutter.film import Film, Track
from cutter.shots import Shots

RATE = 48000
AUDIO = Path(__file__).resolve().parents[3] / "public/audio"
LOUDNESS = -15.5
"""LUFS, like other trailers in the shop."""
CEILING = 0.89
"""No sample is louder than this. 1 would be the loudest that a file can hold."""


def soundtrack(film: Film, shots: Shots) -> np.ndarray:
    """Everything that is heard in the film: one row for every sample, left and right."""
    return in_shape(sum(layers(film, shots)))


def layers(film: Film, shots: Shots) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """The game itself, the single effects, and the band."""
    game, effects, band = (np.zeros((int(film.length * RATE), 2), np.float32) for _ in range(3))
    for piece in film.shot_sounds:
        lay(
            game, soften(read_sound(shots.sound(piece.shot), piece.start, piece.length)), piece.at, piece.gain
        )
    for effect in film.effects:
        lay(effects, read_sound(_effect_file(effect.name)), effect.at, effect.gain)
    for track in film.tracks:
        lay(band, played(track), track.at, track.gain)
    return game, effects, band


def _effect_file(name: str) -> Path:
    return AUDIO / f"{name if '/' in name else f'sfx/{name}'}.mp3"


def read_sound(path: Path, start: float = 0, length: float | None = None) -> np.ndarray:
    order = ["ffmpeg", "-v", "error", "-ss", f"{start:.4f}", "-i", str(path)]
    order += ["-t", f"{length:.4f}"] if length else []
    order += ["-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"]
    return (
        np.frombuffer(subprocess.run(order, capture_output=True, check=True).stdout, np.float32)
        .reshape(-1, 2)
        .copy()
    )


def played(track: Track) -> np.ndarray:
    """All instruments of a piece of music together."""
    about = json.loads((AUDIO / f"{track.name}.json").read_text())
    stems = [
        read_sound(AUDIO / file, about["pre"] + track.start, track.length) for file in about["stems"].values()
    ]
    shortest = min(map(len, stems))
    whole = sum((stem[:shortest] for stem in stems[1:]), stems[0][:shortest])
    if track.dies:
        whole = run_down(whole, track.dies)
    begin, end = track.fade
    return soften(whole, max(0.004, begin), max(0.004, end))


# ---------------------------------------------------------------- how pieces are put together
def lay(mix: np.ndarray, piece: np.ndarray, at: float, gain: float) -> None:
    begin = round(at * RATE)
    if begin < 0:
        piece, begin = piece[-begin:], 0
    many = min(len(piece), len(mix) - begin)
    if many > 0:
        mix[begin : begin + many] += piece[:many] * gain


def soften(piece: np.ndarray, begin: float = 0.004, end: float = 0.02) -> np.ndarray:
    """Without a short fade every cut would click."""
    a, b = (min(len(piece) // 2, int(seconds * RATE)) for seconds in (begin, end))
    if a:
        piece[:a] *= np.linspace(0, 1, a)[:, None]
    if b:
        piece[-b:] *= np.linspace(1, 0, b)[:, None]
    return piece


def run_down(piece: np.ndarray, seconds: float) -> np.ndarray:
    """The last seconds become slower and lower until they stand still."""
    many = min(len(piece), int(seconds * RATE))
    t = np.arange(many) / many
    where = len(piece) - many + (t - t * t / 2) * many
    every = np.arange(len(piece))
    slower = np.stack([np.interp(where, every, piece[:, side]) for side in (0, 1)], 1) * (1 - t[:, None] ** 3)
    return np.concatenate([piece[:-many], slower.astype(np.float32)])


# ---------------------------------------------------------------- how loud it is
def in_shape(mix: np.ndarray) -> np.ndarray:
    before = how_loud(mix)
    mix = mix * 10 ** ((LOUDNESS - before) / 20)
    loudest = np.abs(mix).max()
    mix = np.clip(limited(mix), -1, 1)
    print(
        f"   sound: {before:.1f} LUFS before, loudest {loudest:.2f} before the limiter, {how_loud(mix):.1f} LUFS now"
    )
    return mix


def how_loud(mix: np.ndarray) -> float:
    """The loudness of the whole film, as ears judge it."""
    order = ["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-"]
    order += ["-af", "ebur128", "-f", "null", "-"]
    told = subprocess.run(order, input=mix.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    # It prints a line for every tenth of a second. Only the summary at the end is wanted.
    return float(told.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])


def limited(mix: np.ndarray) -> np.ndarray:
    """A gentle limiter: whatever is too loud pulls the level down for a moment, and then it comes back slowly."""
    step = 240
    many = len(mix) // step
    peaks = np.abs(mix).max(1)[: many * step].reshape(-1, step).max(1)
    wanted = np.minimum(1, CEILING / np.maximum(peaks, 1e-6))
    level = np.array([wanted[max(0, nth - 2) : nth + 9].min() for nth in range(many)])
    for nth in range(1, many):
        level[nth] = min(level[nth], level[nth - 1] + 0.012)
    mix[: many * step] *= np.repeat(level, step)[:, None]
    return mix
