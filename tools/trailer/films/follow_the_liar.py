"""A, follow the liar: her mouth hangs its tag on a card, the pointer takes exactly that card, and it is a harmless
picture. Then her eyes, then her antennae."""

from cutter.comicpage import Page
from cutter.shots import Shots
from films import Words

LENGTH = 8.9
BEFORE_THE_FIRST_LIE = 2.1
"""So many seconds before her mouth is caught the film begins: her tag must not hang there yet."""
CAUGHT = 0.77
"""From the click on a card until "Caught!" stands beside it."""


def make(shots: Shots, words: Words) -> Page:
    night = shots.marks("night")
    start = night["mouth taken"] - BEFORE_THE_FIRST_LIE
    page = Page()
    # Above: her face, her fan, your cards. Below: the notebook and the number.
    page.panel(
        "night",
        start,
        LENGTH,
        0,
        [(0, 0), (1080, 0), (1080, 1270), (0, 1230)],
        (960, 610, 690),
        (960, 640, 640),
    )
    page.panel("night", start, LENGTH, 0, [(0, 1230), (560, 1250), (520, 1920), (0, 1920)], (205, 890, 380))
    page.panel(
        "night", start, LENGTH, 0, [(560, 1250), (1080, 1270), (1080, 1920), (520, 1920)], (1715, 700, 392)
    )
    # Every "Caught!" gets a panel of its own for as long as it stands there.
    for part in ("mouth", "eyes"):
        caught = night[f"{part} taken"] + CAUGHT
        page.panel(
            "night",
            caught,
            0.8,
            caught - start,
            [(650, 455), (1080, 408), (1080, 735), (672, 772)],
            (1331, 612, 408),
            pops=True,
        )
    page.hear("night", start, LENGTH, 0)
    page.play("late", 39.18, LENGTH, 0, gain=0.5, fade=(0.02, 0.5))
    page.length = LENGTH
    return page
