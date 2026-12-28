"""Painted words in the pink, black and cream of the cover. They land on the beat, one after the other.

A Card covers the whole picture with a pink wall. A Label is one stroke of ink over the running game: labels stand
beside her face. Both are functions of time: at(t) gives the colour and how much it covers (0 to 1), so that they can
be laid over any film.

How the words are written: "SHE PLAYS CARDS|FOR YOUR _LAMPS._"
    |        begins a new line
    _word_   is yellow
    *word*   is pink
    +        keeps two words together: they land as one
"""

import math
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from cutter.brush import Point, Stroke
from cutter.film import STAGE

WIDTH, HEIGHT = STAGE
PINK, ROSE = (255, 61, 139), (237, 32, 110)
BLACK, CREAM = (7, 5, 11), (255, 243, 220)
YELLOW, HOT = (255, 210, 61), (255, 79, 150)

ROOT = Path(__file__).resolve().parents[3]
FONT = ROOT / "node_modules/@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff2"
"""The font of the numbers in the game, in its heaviest cut."""

BETWEEN_WORDS = 0.27
"""The space between two words, in heights of a letter."""
WORD_SETTLES, THING_SETTLES = 0.085, 0.10
"""Seconds. Everything lands a little too big."""

Colour = tuple[int, int, int]
Painting = tuple[np.ndarray, np.ndarray]


def read(text: str) -> list[list[tuple[str, Colour]]]:
    """Every line as a list of words with their colours."""
    return [
        [(word.strip("*_").replace("+", " "), _colour_of(word)) for word in line.split()]
        for line in text.split("|")
    ]


def _colour_of(word: str) -> Colour:
    return HOT if word.startswith("*") else YELLOW if word.startswith("_") else CREAM


def ease(k: float) -> float:
    return 1 - (1 - min(1, max(0, k))) ** 2.2


class Word:
    """One word as a picture."""

    def __init__(self, text: str, size: int, colour: Colour) -> None:
        font = ImageFont.truetype(str(FONT), size)
        left, _, right, _ = font.getbbox(text)
        self.wide = right - left
        self.advance = font.getlength(text)
        self.room = int(size * 0.25)
        image = Image.new("RGBA", (self.wide + 2 * self.room, int(size * 1.35) + 2 * self.room), (*colour, 0))
        ImageDraw.Draw(image).text((self.room - left, self.room), text, font=font, fill=(*colour, 255))
        self.picture = np.asarray(image).astype(np.float32)
        self.base = self.room + font.getmetrics()[0]

    def put(self, painting: Painting, x: float, y: float, turn: float, scale: float) -> None:
        """x, y: the left end of the line on which the word stands."""
        colour, cover = painting
        middle = self.room + self.wide / 2, self.base - 0.33 * (self.base - self.room)
        rise = middle[1] - self.base
        goal = (
            x + math.cos(turn) * (self.wide / 2) - math.sin(turn) * rise,
            y + math.sin(turn) * (self.wide / 2) + math.cos(turn) * rise,
        )
        how = cv2.INTER_LINEAR if scale > 0.9 else cv2.INTER_AREA
        word = cv2.warpAffine(
            self.picture, _turned(middle, goal, turn, scale), STAGE, flags=how, borderValue=(0, 0, 0, 0)
        )
        k = word[..., 3:] / 255
        colour[:] = colour * (1 - k) + word[..., :3] * k
        cover[:] = np.maximum(cover, k[..., 0])


@dataclass
class Thing:
    """A cut-out picture that is slapped onto a card, for example one of the playing cards."""

    path: Path
    middle: Point
    high: float
    turn: float
    lands: float

    AIR = 24
    """Empty pixels around it, or its edge would show steps when it is turned."""
    SHADOW = 0.35

    def __post_init__(self) -> None:
        image = np.asarray(Image.open(self.path).convert("RGBA")).astype(np.float32)
        self.scale = self.high / image.shape[0]
        self.picture = cv2.copyMakeBorder(image, *[self.AIR] * 4, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
        self.picture[..., :3] *= self.picture[..., 3:] / 255

    def put(self, painting: Painting, t: float) -> None:
        if t < self.lands:
            return
        k = min(1, (t - self.lands) / THING_SETTLES)
        scale = 1 + 0.30 * (1 - k) ** 2
        shadow = self._laid(scale, 16, 20)[..., 3:] / 255 * self.SHADOW * k
        _mix(painting, np.array(BLACK, np.float32) * shadow, shadow)
        picture = self._laid(scale, 0, 0)
        _mix(painting, np.clip(picture[..., :3], 0, 255), np.clip(picture[..., 3:] / 255, 0, 1))

    def _laid(self, scale: float, dx: float, dy: float) -> np.ndarray:
        high, wide = self.picture.shape[:2]
        k = self.scale * scale
        place = _turned(
            (wide / 2, high / 2), (self.middle[0] + dx, self.middle[1] + dy), math.radians(self.turn), k
        )
        how = cv2.INTER_AREA if k < 0.9 else cv2.INTER_CUBIC
        return cv2.warpAffine(self.picture, place, STAGE, flags=how, borderValue=(0, 0, 0, 0))


class Lines:
    """The words of a card or a label, one line below the other around a middle, all turned a little."""

    def __init__(
        self, text: str, lands: list[float], size: int, leading: float, middle: Point, turn: float
    ) -> None:
        lines = [[Word(word, size, colour) for word, colour in line] for line in read(text)]
        widths = [
            sum(word.advance for word in line) + BETWEEN_WORDS * size * (len(line) - 1) for line in lines
        ]
        self.wide, self.high = max(widths), size * leading * len(lines)
        self.turn, self.places = turn, []
        landing = iter(lands)
        for nth, (line, wide) in enumerate(zip(lines, widths)):
            x, base = -wide / 2, -self.high / 2 + size * leading * (nth + 0.80)
            for word in line:
                self.places.append((word, *_around(middle, x, base, turn), next(landing)))
                x += word.advance + BETWEEN_WORDS * size

    def put(self, painting: Painting, t: float) -> None:
        for word, x, y, lands in self.places:
            if t >= lands:
                k = min(1, (t - lands) / WORD_SETTLES)
                word.put(painting, x, y, self.turn, 1 + 0.22 * (1 - k) ** 2)


class Wall:
    """Three strokes cover the picture with hot pink. Thinner ones in a darker pink lie on it."""

    TAKES, APART = 0.13, 0.035

    def __init__(self, seed: int) -> None:
        self.strokes = [self._wide_stroke(nth, seed) for nth in range(3)]
        dark = np.zeros((HEIGHT, WIDTH), np.float32)
        chance = np.random.default_rng(seed + 40)
        for nth in range(7):
            dark = np.maximum(dark, self._dark_stroke(nth, seed, chance).paint * 0.85)
        pink, rose = np.array(PINK, np.float32), np.array(ROSE, np.float32)
        self.colour = pink + dark[..., None] * (rose - pink)

    @staticmethod
    def _wide_stroke(nth: int, seed: int) -> Stroke:
        third = HEIGHT / 3
        y = third * (nth + 0.5)
        ends = (-260, y + 40), (WIDTH + 330, y - 40)
        return Stroke(*(reversed(ends) if nth % 2 else ends), third * 1.42, seed + nth, 0, (0.03, 0.03), 0.04)

    @staticmethod
    def _dark_stroke(nth: int, seed: int, chance: np.random.Generator) -> Stroke:
        y = -0.2 * HEIGHT + 1.45 * HEIGHT * (nth + 0.5) / 7
        start = WIDTH * (-0.05 + 0.5 * chance.random()), y + 0.10 * HEIGHT
        end = WIDTH * (0.6 + 0.5 * chance.random()), y - 0.16 * HEIGHT
        ends = (end, start) if nth % 2 else (start, end)
        return Stroke(
            *ends, HEIGHT * (0.09 + 0.07 * chance.random()), seed + 50 + nth, 0.85, (0.04, 0.2), 0.35
        )

    def at(self, t: float) -> Painting:
        cover = np.zeros((HEIGHT, WIDTH), np.float32)
        for nth, stroke in enumerate(self.strokes):
            cover = np.maximum(cover, stroke.at(ease((t - nth * self.APART) / self.TAKES)))
        return self.colour.copy(), cover


class Settling:
    """Something that is painted in the first moments and then stands still: the finished picture is painted only once."""

    settled: float
    """From this moment on nothing moves any more."""

    def __init__(self) -> None:
        self._finished: Painting | None = None

    def at(self, t: float) -> Painting:
        if t < self.settled:
            return self.paint(t)
        self._finished = self._finished or self.paint(t)
        return self._finished

    def paint(self, t: float) -> Painting:
        raise NotImplementedError


class Card(Settling):
    """Words on the pink wall. off: how far they stand from the middle; things: pictures beside them."""

    TILT = math.radians(-4)

    def __init__(
        self,
        text: str,
        lands: list[float],
        size: int,
        seed: int,
        off: Point = (0, 0),
        things: tuple[dict, ...] = (),
    ) -> None:
        super().__init__()
        self.wall = Wall(seed)
        self.things = [Thing(**thing) for thing in things]
        middle = WIDTH / 2 + off[0], HEIGHT / 2 + off[1]
        self.lines = Lines(text, lands, size, 0.98, middle, self.TILT)
        reach = min(self.lines.wide / 2 + 190, 1150)
        start, end = _around(middle, -reach, 0, self.TILT), _around(middle, reach + 90, 0, self.TILT)
        self.ink = Stroke(start, end, self.lines.high * 1.22, seed + 90, 0.30, (0.02, 0.06), 0.09)
        self.settled = max(
            0.5, *(land + 0.2 for land in lands), *(thing.lands + 0.2 for thing in self.things)
        )

    def paint(self, t: float) -> Painting:
        colour, cover = self.wall.at(t)
        ink = self.ink.at(ease((t - 0.10) / 0.13))[..., None]
        colour = colour * (1 - ink) + np.array(BLACK, np.float32) * ink
        self.lines.put((colour, cover), t)
        for thing in self.things:
            thing.put((colour, cover), t)
        return colour, cover


class Label(Settling):
    """A few words on one stroke of ink with a pink edge.

    middle: where the stroke lies; leaves: when it is wiped away again; from_right: the brush comes from the right.
    """

    def __init__(
        self,
        text: str,
        lands: list[float],
        middle: Point,
        size: int,
        tilt: float,
        seed: int,
        leaves: float,
        from_right: bool = False,
    ) -> None:
        super().__init__()
        turn = math.radians(tilt)
        self.leaves = leaves
        self.lines = Lines(text, lands, size, 0.96, middle, turn)
        reach = self.lines.wide / 2 + 0.42 * size
        ends = [_around(middle, -reach, 0, turn), _around(middle, reach, 0, turn)]
        if from_right:
            ends.reverse()
        wide, down = self.lines.high * 1.16, 0.055 * self.lines.high + 5
        self.ink = Stroke(*ends, wide, seed + 90, 0.22, (0.02, 0.07), 0.07)
        below = [(x + down * 0.5, y + down) for x, y in ends]
        self.edge = Stroke(*below, wide, seed + 70, 0.25, (0.02, 0.05), 0.08)
        self.settled = max(0.2, *(land + 0.2 for land in lands))

    def at(self, t: float) -> Painting:
        return self.paint(t) if t > self.leaves else super().at(t)

    def paint(self, t: float) -> Painting:
        colour, cover = np.zeros((HEIGHT, WIDTH, 3), np.float32), np.zeros((HEIGHT, WIDTH), np.float32)
        gone = ease((t - self.leaves) / 0.10)
        for stroke, paint, late in ((self.edge, PINK, 0.03), (self.ink, BLACK, 0)):
            k = stroke.at(ease((t - late) / 0.10))
            if gone > 0:
                k = np.clip(k - stroke.at(gone), 0, 1)
            colour = colour * (1 - k[..., None]) + np.array(paint, np.float32) * k[..., None]
            cover = np.maximum(cover, k)
        if gone < 0.5:
            self.lines.put((colour, cover), t)
        return colour, cover


# ---------------------------------------------------------------- geometry
def _around(middle: Point, x: float, y: float, turn: float) -> Point:
    """A point beside the middle of something that is turned."""
    return middle[0] + x * math.cos(turn) - y * math.sin(turn), middle[1] + x * math.sin(turn) + y * math.cos(
        turn
    )


def _turned(middle: Point, goal: Point, turn: float, scale: float) -> np.ndarray:
    """What cv2 needs to turn and scale a picture around its `middle`, which comes to lie on `goal`."""
    c, s = math.cos(turn) * scale, math.sin(turn) * scale
    (x, y), (gx, gy) = middle, goal
    return np.float32([[c, -s, gx - c * x + s * y], [s, c, gy - s * x - c * y]])


def _mix(painting: Painting, paint: np.ndarray, k: np.ndarray) -> None:
    """`paint` is already multiplied by k."""
    colour, cover = painting
    colour[:] = colour * (1 - k) + paint
    cover[:] = np.maximum(cover, k[..., 0])
