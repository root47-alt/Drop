"""What a film consists of: a list of pieces on one line of time.

All times are seconds of the film, all places are pixels of the stage of the game (1920 x 1080). The files in films/
fill such a list. pictures.py and sound.py make a film out of it.
"""

from dataclasses import dataclass, field
from pathlib import Path

STAGE = (1920, 1080)

Look = tuple[float, float, float]
"""How we look at the stage: which point (x, y) is in the middle, and how near we are. 1 shows the whole stage."""
WHOLE: Look = (960, 540, 1)

NEXT_WORD = 0.09
"""A line can have more words in one language than in the other. The words that nobody has planned follow this quickly."""


@dataclass
class Piece:
    """A piece of a filmed shot. While it runs, the view moves from `look` to `to`."""

    shot: str
    start: float
    length: float
    at: float
    look: Look = WHOLE
    to: Look = WHOLE


@dataclass
class Still:
    """A picture that is no film, for example one of the endings."""

    path: Path
    at: float
    length: float
    look: Look = WHOLE
    to: Look = WHOLE


@dataclass
class Painted:
    """Words that are painted over the film: a card covers the whole picture, a label is one stroke of ink on it."""

    text: str
    at: float
    length: float
    lands: list[float]
    is_label: bool
    how: dict = field(default_factory=dict)
    only: str = ""
    """In which version of the film they are. Empty: in all of them."""


@dataclass
class ShotSound:
    """What the game itself sounds like while a piece of a shot runs."""

    shot: str
    start: float
    length: float
    at: float
    gain: float


@dataclass
class Track:
    """A piece of the game's music, or of the air in one of its rooms."""

    name: str
    start: float
    length: float
    at: float
    gain: float
    fade: tuple[float, float]
    dies: float = 0.0


@dataclass
class Effect:
    """One short sound of the game."""

    name: str
    at: float
    gain: float


class Film:
    """An empty line of time. Every method lays one thing on it."""

    def __init__(self) -> None:
        self.length = 0.0
        self.pieces: list[Piece] = []
        self.stills: list[Still] = []
        self.painted: list[Painted] = []
        self.shot_sounds: list[ShotSound] = []
        self.tracks: list[Track] = []
        self.effects: list[Effect] = []

    # ------------------------------------------------------------ pictures
    def show(
        self,
        shot: str,
        start: float,
        length: float,
        at: float,
        look: Look = WHOLE,
        to: Look | None = None,
        gain: float = 1.0,
    ) -> None:
        """A piece of a filmed shot, with its real sound."""
        self.pieces.append(Piece(shot, start, length, at, look, to or look))
        self.hear(shot, start, length, at, gain)

    def still(self, path: Path, at: float, length: float, look: Look = WHOLE, to: Look | None = None) -> None:
        self.stills.append(Still(path, at, length, look, to or look))

    def card(self, text: str, at: float, length: float, lands: list[list[float]], **how) -> list[float]:
        """Words on the pink wall. `lands`: for every line, when its words land. Returns the moments of the film at which they do."""
        landing = landing_times(text, lands)
        self.painted.append(Painted(text, at, length, landing, is_label=False, how=how))
        return [at + land for land in landing]

    def label(
        self,
        text: str,
        at: float,
        length: float,
        lands: list[list[float]],
        middle: tuple[float, float],
        only: str = "",
        **how,
    ) -> None:
        """A few words on one stroke of ink, over the running game."""
        how = dict(how, middle=middle, leaves=length - 0.10)
        self.painted.append(
            Painted(text, at, length, landing_times(text, lands), is_label=True, how=how, only=only)
        )

    # ------------------------------------------------------------ sound
    def hear(self, shot: str, start: float, length: float, at: float, gain: float = 1.0) -> None:
        self.shot_sounds.append(ShotSound(shot, start, length, at, gain))

    def play(
        self,
        music: str,
        start: float,
        length: float,
        at: float,
        gain: float = 1.0,
        fade: tuple[float, float] = (0, 0),
        dies: float = 0.0,
    ) -> None:
        """dies: in its last seconds it runs down like a tape when somebody pulls the plug."""
        self.tracks.append(Track(f"music/{music}", start, length, at, gain, fade, dies))

    def air(
        self, room: str, length: float, at: float, gain: float = 1.0, fade: tuple[float, float] = (0.3, 0.3)
    ) -> None:
        """What a room sounds like when nobody does anything. In the real game it is never quite silent."""
        self.tracks.append(Track(f"amb/{room}", 0, length, at, gain, fade))

    def sound(self, name: str, at: float, gain: float = 1.0) -> None:
        self.effects.append(Effect(name, at, gain))


def landing_times(text: str, lands: list[list[float]]) -> list[float]:
    """One moment for every word. Every line begins when it was planned, however many words the line before it has."""
    times = []
    for line, planned in zip(text.split("|"), lands, strict=True):
        for nth in range(len(line.split())):
            times.append(planned[nth] if nth < len(planned) else times[-1] + NEXT_WORD)
    return times
