"""B, one word: she warned you. The Blackout, the dark, two words. It ends before the answer, and the notebook knows it."""

from cutter.comicpage import Page
from cutter.shots import Shots
from films import Words

WARNING = 2.63
"""So long she warns you before you take the card."""
THINKING = 2.28
"""So long the two words hang there before somebody chooses one of them."""


def make(shots: Shots, words: Words) -> Page:
    night = shots.marks("night")
    start, out = night["blackout"] - WARNING, night["blackout"] + 0.07
    ask, click = night["said"] - THINKING, night["said"]
    page = Page()
    page.length = click - start + 0.5
    _she_warns_you(page, start, out - start)
    page.lights_out(out - start, page.length)
    page.panel(
        "night",
        out,
        ask - out,
        out - start,
        [(0, 236), (1080, 206), (1080, 1690), (0, 1714)],
        (960, 540, 786),
        (960, 540, 660),
    )
    _mine_or_yours(page, ask, click - ask, ask - start)
    page.hear("night", start, click - start, 0)
    return page


def _she_warns_you(page: Page, start: float, length: float) -> None:
    page.panel("night", start, length, 0, [(0, 0), (1080, 0), (1080, 1240), (0, 1200)], (845, 540, 920))
    page.panel("night", start, length, 0, [(0, 1200), (600, 1222), (560, 1920), (0, 1920)], (205, 890, 380))
    page.panel(
        "night", start, length, 0, [(600, 1222), (1080, 1240), (1080, 1920), (560, 1920)], (1700, 690, 440)
    )


def _mine_or_yours(page: Page, start: float, length: float, at: float) -> None:
    """Her eyes, the two words, and the notebook that knows the answer."""
    page.panel(
        "night", start, length, at, [(0, 0), (1080, 0), (1080, 520), (0, 480)], (960, 478, 560), (960, 470, 470)
    )
    page.panel("night", start, length, at, [(0, 480), (520, 498), (560, 1180), (0, 1160)], (600, 615, 400))
    page.panel(
        "night", start, length, at, [(520, 498), (1080, 520), (1080, 1200), (560, 1180)], (1318, 615, 420)
    )
    page.panel("night", start, length, at, [(0, 1160), (1080, 1200), (1080, 1920), (0, 1920)], (240, 893, 480))
