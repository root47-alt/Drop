"""Strokes of a wide, dry brush, as masks: 0 is no paint, 1 is covered.

A stroke has hairs. Along the stroke they change slowly, across it quickly. Where the brush runs dry, some of the
hairs leave no paint.
"""

import math

import cv2
import numpy as np

from cutter.film import STAGE

WIDTH, HEIGHT = STAGE
HAIR = 3.2
"""How many pixels wide one hair is."""
SOFT = 0.10
"""How softly the paint ends where a hair runs out of it."""

_Y, _X = np.mgrid[0:HEIGHT, 0:WIDTH].astype(np.float32) + 0.5

Point = tuple[float, float]


class Stroke:
    """A stroke from `start` to `end` that can be seen while it is painted.

    seed: the same number, the same hairs. dry: 0 is a wet brush, with 1 nearly no paint is left at the end.
    ends: how far the brush needs to start and to run out. edge: how ragged the sides are.
    """

    def __init__(
        self, start: Point, end: Point, wide: float, seed: int, dry: float, ends: Point, edge: float
    ) -> None:
        dx, dy = end[0] - start[0], end[1] - start[1]
        length = math.hypot(dx, dy)
        ux, uy = dx / length, dy / length
        self.along = ((_X - start[0]) * ux + (_Y - start[1]) * uy) / length
        across = (-(_X - start[0]) * uy + (_Y - start[1]) * ux) / wide + 0.5
        how_many = wide / HAIR
        self.paint = _paint(self.along, across, seed, how_many, dry, ends, edge)
        self.front_hairs = _hairs(self.along, across, seed + 11, how_many) * 0.16

    def at(self, k: float) -> np.ndarray:
        """k: 0 = the brush has not touched the wall yet, 1 = done."""
        if k <= 0:
            return np.zeros_like(self.paint)
        if k >= 1:
            return self.paint
        front = k * 1.2 - self.front_hairs
        return self.paint * np.clip((front - self.along) * 60, 0, 1)


def _hairs(along: np.ndarray, across: np.ndarray, seed: int, how_many: float) -> np.ndarray:
    """Noise that is stretched along the stroke."""
    rows, columns = max(8, int(how_many)), 24
    noise = np.random.default_rng(seed).random((rows + 1, columns + 1)).astype(np.float32)
    noise = cv2.GaussianBlur(noise, (0, 0), sigmaX=1.6, sigmaY=0.45)
    noise = (noise - noise.min()) / (noise.max() - noise.min())
    x = np.clip(along * columns, 0, columns - 0.01).astype(np.float32)
    y = np.clip(across * rows, 0, rows - 0.01).astype(np.float32)
    return cv2.remap(noise, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def _paint(
    along: np.ndarray, across: np.ndarray, seed: int, how_many: float, dry: float, ends: Point, edge: float
) -> np.ndarray:
    coarse = _hairs(along, across, seed, how_many)
    fine = _hairs(along, across, seed + 7, how_many * 2.7)
    hair = 0.62 * coarse + 0.38 * fine

    runs_out = np.clip((along - (1 - dry)) / max(dry, 1e-3), 0, 1) ** 1.6 if dry > 0 else 0 * along
    side = np.abs(across - 0.5) * 2  # 0 in the middle, 1 at the edge
    lack = 0.78 * runs_out + 0.55 * np.clip((side - (1 - edge)) / edge, 0, 1) ** 2
    mask = np.where(lack <= 0, 1, np.clip((hair - lack) / SOFT + 0.5, 0, 1))

    begins = ends[0] * _hairs(along, across, seed + 3, how_many * 1.7)
    stops = 1 - ends[1] * fine
    pixel_along, pixel_across = _pixel(along), _pixel(across)
    mask = mask * _inside(along - begins, pixel_along) * _inside(stops - along, pixel_along)
    return (mask * _inside(across, pixel_across) * _inside(1 - across, pixel_across)).astype(np.float32)


def _pixel(place: np.ndarray) -> float:
    """How much `place` changes from one pixel to the next, so that every edge is as soft as one pixel."""
    down, right = np.median(np.abs(np.diff(place, axis=0))), np.median(np.abs(np.diff(place, axis=1)))
    return max(1e-6, float(down) + float(right))


def _inside(distance: np.ndarray, pixel: float) -> np.ndarray:
    return np.clip(distance / pixel + 0.5, 0, 1)
