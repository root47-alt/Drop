"""C, the switch: eight lamps flare, the number grows, she hides her face, and falls asleep in the middle of a word."""

from cutter.comicpage import Page
from cutter.shots import Shots
from films import Words

A, B, C, D = 1.75, 4.15, 6.15, 8.45
"""Seconds of this film at which the page is turned."""
FLIP, RUSH, HOLD_MY_CARDS, ASLEEP = -0.48, 1.27, 3.77, 7.47
"""Where the four pages begin in the shot, counted from the moment when the switch goes down."""


def make(shots: Shots, words: Words) -> Page:
    flipped = shots.marks("boom4")["flipped"]
    flip, rush, hold, asleep = (flipped + after for after in (FLIP, RUSH, HOLD_MY_CARDS, ASLEEP))
    page = Page()
    # Lamps, the number, the switch, her eyes.
    page.panel("boom4", flip, A, 0, [(0, 0), (1080, 0), (1080, 440), (0, 470)], (430, 190, 560))
    page.panel("boom4", flip, A, 0, [(0, 470), (1080, 440), (1080, 905), (0, 880)], (1455, 190, 560))
    page.panel("boom4", flip, A, 0, [(0, 880), (1080, 905), (1080, 1270), (0, 1290)], (960, 990, 640))
    page.panel("boom4", flip, A, 0, [(0, 1290), (560, 1280), (600, 1920), (0, 1920)], (1610, 895, 290))
    page.panel("boom4", flip, A, 0, [(560, 1280), (1080, 1270), (1080, 1920), (600, 1920)], (960, 470, 330))
    # All of it goes to her head.
    page.panel("boom4", rush, B - A, A, [(0, 0), (1080, 0), (1080, 300), (0, 330)], (915, 72, 470))
    page.panel(
        "boom4",
        rush,
        B - A,
        A,
        [(0, 330), (1080, 300), (1080, 1920), (0, 1920)],
        (960, 604, 645),
        (960, 604, 590),
    )
    # "Hold my cards for a second. And don't CHEA…"
    page.panel("boom4", hold, C - B, B, [(0, 0), (1080, 0), (1080, 960), (0, 1000)], (860, 430, 880))
    page.panel(
        "boom4",
        hold,
        C - B,
        B,
        [(0, 1000), (1080, 960), (1080, 1920), (0, 1920)],
        (970, 510, 470),
        (970, 500, 430),
    )
    # Asleep.
    page.panel("boom4", asleep, D - C, C, [(0, 0), (1080, 0), (1080, 520), (0, 480)], (960, 215, 1210))
    page.panel(
        "boom4",
        asleep,
        D - C,
        C,
        [(0, 480), (1080, 520), (1080, 1920), (0, 1920)],
        (975, 705, 572),
        (975, 690, 535),
    )
    page.hear("boom4", flip, B, 0)
    page.hear("boom4", hold, C - B, B)
    page.hear("boom4", asleep, D - C, C)
    page.length = D
    return page
