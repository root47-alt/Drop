"""The pictures of a film, one after the other: pieces of shots and stills, and the painted words over them."""

from collections.abc import Iterator

import cv2
import numpy as np
from PIL import Image

from cutter.film import STAGE, Film, Look, Painted, Piece, Still
from cutter.shots import Reel, Shots
from cutter.words import Card, Label, Painting

EPS = 1e-6
CARD_COVERS = 0.4
"""Seconds until the wall of a card covers everything. So long the last picture of the film stands still behind it."""
COMES_NEARER = 0.02
"""A card grows by this much while it is there."""


class Projector:
    """Knows what is to be seen at every moment of a film. Time only runs forward."""

    def __init__(self, film: Film, shots: Shots, size: tuple[int, int], fps: int) -> None:
        self.film, self.shots, self.size, self.fps = film, shots, size, fps
        self.reels: dict[int, Reel] = {}
        self.paintings: dict[int, Card | Label] = {}
        self.behind = self._black()

    def pictures(self, first: float, last: float) -> Iterator[tuple[float, np.ndarray]]:
        for nth in range(round(first * self.fps), round(last * self.fps)):
            t = nth / self.fps
            yield t, self.at(t)

    def at(self, t: float) -> np.ndarray:
        """The film with everything that belongs to all its versions."""
        picture = self._game(t)
        for words in self.film.painted:
            if not words.only:
                picture = self.with_words(picture, words, t)
        return picture

    def in_version(self, version: str, picture: np.ndarray, t: float) -> np.ndarray:
        """The same picture with the words that only this version of the film has."""
        for words in self.film.painted:
            if words.only == version:
                picture = self.with_words(picture, words, t)
        return picture

    # ------------------------------------------------------------ the game
    def _game(self, t: float) -> np.ndarray:
        picture = self.behind if self._card_is_coming(t) else self._black()
        for nth, piece in enumerate(self.film.pieces):
            if _runs(piece, t):
                picture = look_at(self._reel(nth, piece, t), _view(piece, t), self.size)
            elif nth in self.reels and t > piece.at + piece.length:
                self.reels.pop(nth).close()
        for still in self.film.stills:
            if _runs(still, t):
                picture = look_at(
                    np.asarray(Image.open(still.path).convert("RGB")), _view(still, t), self.size
                )
        self.behind = picture
        return picture

    def _card_is_coming(self, t: float) -> bool:
        return any(
            not words.is_label and words.at - EPS <= t < words.at + CARD_COVERS for words in self.film.painted
        )

    def _reel(self, nth: int, piece: Piece, t: float) -> np.ndarray:
        if nth not in self.reels:
            self.reels[nth] = Reel(
                self.shots, piece.shot, piece.start + max(0, t - piece.at), piece.length, since=t
            )
        return self.reels[nth].at(t)

    def _black(self) -> np.ndarray:
        wide, high = self.size
        return np.zeros((high, wide, 3), np.uint8)

    # ------------------------------------------------------------ the words
    def with_words(self, picture: np.ndarray, words: Painted, t: float) -> np.ndarray:
        if not _runs(words, t):
            return picture
        since = t - words.at
        return lay_over(picture, self._painting(words).at(since), 1 + COMES_NEARER * since / words.length)

    def _painting(self, words: Painted) -> Card | Label:
        key = id(words)
        if key not in self.paintings:
            self.paintings[key] = (Label if words.is_label else Card)(words.text, words.lands, **words.how)
        return self.paintings[key]


def _runs(piece: Piece | Still | Painted, t: float) -> bool:
    return piece.at - EPS <= t < piece.at + piece.length - EPS


def _view(piece: Piece | Still, t: float) -> Look:
    return between(piece.look, piece.to, (t - piece.at) / piece.length)


def between(start: Look, end: Look, k: float) -> Look:
    """A movement that begins and ends softly."""
    k = k * k * (3 - 2 * k)
    return tuple(a + (b - a) * k for a, b in zip(start, end))


def look_at(picture: np.ndarray, look: Look, size: tuple[int, int]) -> np.ndarray:
    """A part of the picture, as large as the film. It never looks beyond the edge of the stage."""
    x, y, zoom = look
    wide, high = size
    from_high, from_wide = picture.shape[:2]
    if abs(zoom - 1) < 1e-4 and from_wide == wide:
        return picture
    scale = wide / from_wide * zoom
    sharp = from_wide / STAGE[0]
    half_wide, half_high = wide / 2 / scale, high / 2 / scale
    x = min(max(x * sharp, half_wide), from_wide - half_wide)
    y = min(max(y * sharp, half_high), from_high - half_high)
    return scaled(picture, scale, x, y, size)


def scaled(picture: np.ndarray, scale: float, x: float, y: float, size: tuple[int, int]) -> np.ndarray:
    """A picture of this size. The point (x, y) of the old picture lies in its middle."""
    wide, high = size
    place = np.float32([[scale, 0, wide / 2 - x * scale], [0, scale, high / 2 - y * scale]])
    how = cv2.INTER_AREA if scale < 0.9 else cv2.INTER_CUBIC
    return cv2.warpAffine(picture, place, size, flags=how, borderMode=cv2.BORDER_REPLICATE)


def lay_over(picture: np.ndarray, painting: Painting, nearer: float) -> np.ndarray:
    """Words are painted in the size of the stage and laid over the picture in the size of the film."""
    colour, cover = painting
    high, wide = picture.shape[:2]
    x, y = STAGE[0] / 2, STAGE[1] / 2
    kx, ky = nearer * wide / STAGE[0], nearer * high / STAGE[1]
    place = np.float32([[kx, 0, wide / 2 - x * kx], [0, ky, high / 2 - y * ky]])
    layer = np.dstack([colour * cover[..., None], cover * 255])
    layer = cv2.warpAffine(layer, place, (wide, high), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    return np.clip(picture * (1 - layer[..., 3:] / 255) + layer[..., :3], 0, 255).astype(np.uint8)
