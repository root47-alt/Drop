"""What a cut looks like in numbers: when what happens, and whether the game can be heard above the band."""

import numpy as np

from cutter.film import Film
from cutter.shots import Shots
from cutter.sound import RATE, lay, layers


def tell_plan(film: Film) -> None:
    rows = [(piece.at, piece.length, f"game   {piece.shot} from {piece.start:.2f}") for piece in film.pieces]
    rows += [(still.at, still.length, f"still  {still.path.stem}") for still in film.stills]
    for words in film.painted:
        rows.append(
            (
                words.at,
                words.length,
                f"{'  label' if words.is_label else 'CARD '}  {words.text}  {words.only}",
            )
        )
    rows += [(track.at, track.length, f"sound  {track.name} from {track.start:.2f}") for track in film.tracks]
    for at, length, what in sorted(rows):
        print(f"{at:6.2f} +{length:5.2f}  {what}")
    print(f"{film.length:6.2f}  the end")


def tell_loudness(film: Film, shots: Shots) -> None:
    """A click, a caught lie or a stamp should stand 4 to 10 dB above the band."""
    game, words, band = layers(film, shots)
    print("   at   what" + 34 * " " + "game all/hits   words all/hits   band   hits above the band")
    rows = [(piece.at, piece.length, f"game {piece.shot}") for piece in film.pieces]
    rows += [
        (words_.at, words_.length, f"CARD {words_.text}") for words_ in film.painted if not words_.is_label
    ]
    for at, length, what in sorted(rows):
        part = slice(int(at * RATE), int((at + length) * RATE))
        above = max(_hits(game[part]), _hits(words[part])) - _all(band[part])
        numbers = f"{_all(game[part]):5.0f} {_hits(game[part]):5.0f}      {_all(words[part]):5.0f} {_hits(words[part]):5.0f}"
        print(f"{at:6.2f} {what[:36]:38s} {numbers}      {_all(band[part]):5.0f}      {above:+5.0f}")


def _all(sound: np.ndarray) -> float:
    return _decibels(np.sqrt((sound**2).mean()))


def _hits(sound: np.ndarray) -> float:
    """The loudest twentieth of it, in steps of 50 milliseconds."""
    step = int(0.05 * RATE)
    power = (sound**2).mean(1)[: len(sound) // step * step].reshape(-1, step).mean(1)
    return _decibels(np.sqrt(np.sort(power)[-max(1, len(power) // 20) :].mean())) if len(power) else -100


def _decibels(level: float) -> float:
    return 20 * np.log10(max(1e-5, level))
