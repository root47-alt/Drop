"""Short upright films for phones. The page is 1080 x 1920 and looks like a page of a comic: every panel is a window
into a filmed shot, and all of them run at once."""

from collections.abc import Iterator
from dataclasses import dataclass

import cv2
import numpy as np

from cutter.film import STAGE, Film
from cutter.pictures import EPS, between, scaled
from cutter.shots import Reel, Shots

PAGE = (1080, 1920)
PAPER, INK, INK_IN_THE_DARK = (255, 243, 220), (7, 5, 11), (75, 42, 134)
GUTTER, LINE = 17, 9
"""Half of the paper between two panels, and the ink around each of them."""
MARGIN = 24
"""A panel is painted with some room around it, for its ink and for the moment when it lands."""
POP = 0.13
"""Seconds until a panel that pops up lies still."""

Corners = list[tuple[float, float]]
Window = tuple[float, float, float]
"""Which point (x, y) of the stage is in the middle of a panel, and how many pixels of the stage fit into its width."""


@dataclass
class Panel:
    shot: str
    start: float
    length: float
    at: float
    corners: Corners
    window: Window
    to: Window
    pops: bool


class Page(Film):
    """Its panels are given by four corners on the page, clockwise from the upper left."""

    def __init__(self) -> None:
        super().__init__()
        self.panels: list[Panel] = []
        self.nights: list[tuple[float, float]] = []

    def panel(
        self,
        shot: str,
        start: float,
        length: float,
        at: float,
        corners: Corners,
        window: Window,
        to: Window | None = None,
        pops: bool = False,
    ) -> None:
        """pops: it slaps onto the page instead of being there."""
        self.panels.append(Panel(shot, start, length, at, corners, window, to or window, pops))

    def lights_out(self, start: float, end: float) -> None:
        """So long the paper between the panels is black."""
        self.nights.append((start, end))


class PageProjector:
    """Knows what is to be seen on a page at every moment. Time only runs forward."""

    def __init__(self, page: Page, shots: Shots, size: tuple[int, int], fps: int) -> None:
        self.page, self.shots, self.size, self.fps = page, shots, size, fps
        self.scale = size[0] / PAGE[0]
        self.frames = [Frame(panel, nth + 1, self.scale) for nth, panel in enumerate(page.panels)]
        self.reels: dict[tuple[str, float], Reel] = {}
        wide, high = size
        fibres = np.random.default_rng(5).normal(0, 1, (high, wide)).astype(np.float32)
        fibres = cv2.GaussianBlur(fibres, (0, 0), 1.1)[..., None] * 7
        self.paper = np.clip(np.float32(PAPER) + fibres, 0, 255)
        self.dark_paper = np.clip(np.float32(INK) + fibres * 0.5, 0, 255)

    def pictures(self, first: float, last: float) -> Iterator[tuple[float, np.ndarray]]:
        for nth in range(round(first * self.fps), round(last * self.fps)):
            t = nth / self.fps
            yield t, self.at(t)

    def at(self, t: float) -> np.ndarray:
        dark = any(start <= t < end for start, end in self.page.nights)
        picture = (self.dark_paper if dark else self.paper).copy()
        self._close_reels(t)
        for frame in self.frames:
            if frame.is_there(t):
                self._put(
                    picture, frame, frame.at(self._shot(frame.panel, t), t, INK_IN_THE_DARK if dark else INK)
                )
        return np.clip(picture, 0, 255).astype(np.uint8)

    def in_version(self, _version: str, picture: np.ndarray, _t: float) -> np.ndarray:
        """A page looks the same in all its versions: there are no words on it."""
        return picture

    def _shot(self, panel: Panel, t: float) -> np.ndarray:
        """Most panels of a page look at the same moment of the same shot: it is read only once."""
        key = _reel_of(panel)
        if key not in self.reels:
            seconds = max(other.at + other.length for other in self.page.panels if _reel_of(other) == key) - t
            self.reels[key] = Reel(self.shots, panel.shot, panel.start + t - panel.at, seconds, since=t)
        return self.reels[key].at(t)

    def _close_reels(self, t: float) -> None:
        needed = {_reel_of(panel) for panel in self.page.panels if panel.at + panel.length > t}
        for key in [key for key in self.reels if key not in needed]:
            self.reels.pop(key).close()

    @staticmethod
    def _put(picture: np.ndarray, frame: "Frame", painted: tuple[np.ndarray, np.ndarray]) -> None:
        colour, cover = painted
        high, wide = cover.shape
        x, y = frame.corner
        top, bottom = max(0, y), min(picture.shape[0], y + high)
        left, right = max(0, x), min(picture.shape[1], x + wide)
        if top >= bottom or left >= right:
            return
        inside = slice(top - y, bottom - y), slice(left - x, right - x)
        k = cover[inside][..., None]
        picture[top:bottom, left:right] = picture[top:bottom, left:right] * (1 - k) + colour[inside] * k


def _reel_of(panel: Panel) -> tuple[str, float]:
    return panel.shot, round(panel.start - panel.at, 4)


class Frame:
    """The outline of a panel, drawn by hand, and what is to be seen in it."""

    def __init__(self, panel: Panel, seed: int, scale: float) -> None:
        self.panel, self.scale = panel, scale
        corners = np.float32(panel.corners)
        # Half of the paper between two panels belongs to each of them.
        inner = corners + np.sign(corners.mean(0) - corners) * GUTTER
        x0, y0 = np.floor(inner.min(0) - MARGIN).astype(int)
        x1, y1 = np.ceil(inner.max(0) + MARGIN).astype(int)
        self.corner = round(x0 * scale), round(y0 * scale)
        self.wide = float(inner[:, 0].max() - inner[:, 0].min()) * scale
        shape = round((y1 - y0) * scale), round((x1 - x0) * scale)
        self.inside = _filled(shape, (_by_hand(inner, seed) - (x0, y0)) * scale)
        self.with_line = _filled(shape, (_by_hand(inner, seed, LINE) - (x0, y0)) * scale)

    def is_there(self, t: float) -> bool:
        return self.panel.at - EPS <= t < self.panel.at + self.panel.length - EPS

    def at(self, shot: np.ndarray, t: float, line: tuple[int, int, int]) -> tuple[np.ndarray, np.ndarray]:
        """Its colours and how much they cover."""
        since = t - self.panel.at
        seen = self._seen(shot, between(self.panel.window, self.panel.to, min(1, since / self.panel.length)))
        inside = self.inside[..., None]
        colour = seen * inside + np.float32(line) * (1 - inside)
        if self.panel.pops and since < POP:
            return _landing(colour, self.with_line, since / POP)
        return colour, self.with_line

    def _seen(self, shot: np.ndarray, window: Window) -> np.ndarray:
        x, y, stage_wide = window
        from_high, from_wide = shot.shape[:2]
        high, wide = self.inside.shape
        sharp = from_wide / STAGE[0]
        scale = self.wide / (stage_wide * sharp)
        x = _within(x * sharp, wide / 2 / scale, from_wide)
        y = _within(y * sharp, high / 2 / scale, from_high)
        return scaled(shot, scale, x, y, (wide, high)).astype(np.float32)


def _within(place: float, half: float, whole: int) -> float:
    """No panel looks beyond the edge of the stage. One that is larger than the stage shows its middle."""
    return float(np.clip(place, min(half, whole / 2), max(whole - half, whole / 2)))


def _by_hand(corners: np.ndarray, seed: int, grow: float = 0.0) -> np.ndarray:
    """An outline that is nearly straight, never quite."""
    chance = np.random.default_rng(seed)
    middle = corners.mean(0)
    line = []
    for start, end in zip(corners, np.roll(corners, -1, axis=0)):
        length = np.linalg.norm(end - start)
        aside = np.float32([end[1] - start[1], start[0] - end[0]]) / max(1, length)
        for k in np.linspace(0, 1, max(3, int(length / 90)), endpoint=False):
            point = start + (end - start) * k + aside * chance.normal(0, 1.5)
            line.append(point + (point - middle) / np.linalg.norm(point - middle) * grow)
    return np.float32(line)


def _filled(shape: tuple[int, int], outline: np.ndarray) -> np.ndarray:
    """1 inside, 0 outside, soft at the edge."""
    twice = np.zeros((shape[0] * 2, shape[1] * 2), np.uint8)
    cv2.fillPoly(twice, [np.int32(outline * 2 * 16)], 255, cv2.LINE_AA, shift=4)
    return cv2.resize(twice, (shape[1], shape[0]), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def _landing(colour: np.ndarray, cover: np.ndarray, k: float) -> tuple[np.ndarray, np.ndarray]:
    """For a moment a panel is a little too big and crooked."""
    high, wide = cover.shape
    place = cv2.getRotationMatrix2D((wide / 2, high / 2), 2.2 * (1 - k) ** 2, 1 + 0.16 * (1 - k) ** 2)
    turned = cv2.warpAffine(colour, place, (wide, high), borderMode=cv2.BORDER_REPLICATE)
    return turned, cv2.warpAffine(cover, place, (wide, high))
