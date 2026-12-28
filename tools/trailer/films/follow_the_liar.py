"""A, follow the liar: her mouth hangs its tag on a card, the pointer takes exactly that card, and it is a harmless
picture. Then her eyes, then her antennae."""

from cutter.comicpage import Page
from cutter.shots import Shots
from films import Words

START, END = 0.5, 8.9


def make(shots: Shots, words: Words) -> Page:
    page = Page()
    # Above: her face, her fan, your cards. Below: the notebook and the number.
    page.panel(
        "night", START, END, 0, [(0, 0), (1080, 0), (1080, 1270), (0, 1230)], (960, 610, 690), (960, 640, 640)
    )
    page.panel("night", START, END, 0, [(0, 1230), (560, 1250), (520, 1920), (0, 1920)], (205, 890, 380))
    page.panel(
        "night", START, END, 0, [(560, 1250), (1080, 1270), (1080, 1920), (520, 1920)], (1715, 700, 392)
    )
    # Every "Caught!" gets a panel of its own for as long as it stands there.
    for at in (3.36, 6.56):
        page.panel(
            "night",
            at,
            0.8,
            at - START,
            [(650, 455), (1080, 408), (1080, 735), (672, 772)],
            (1331, 612, 408),
            pops=True,
        )
    page.hear("night", START, END, 0)
    page.play("late", 39.18, END, 0, gain=0.5, fade=(0.02, 0.5))
    page.length = END
    return page
