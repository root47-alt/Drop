"""B, one word: she warned you. The Blackout, the dark, two words. It ends before the answer, and the notebook knows it."""

from cutter.comicpage import Page
from cutter.shots import Shots
from films import Words

START, OUT, ASK, CLICK = 28.9, 31.6, 33.75, 36.0


def make(shots: Shots, words: Words) -> Page:
    page = Page()
    out, ask = OUT - START, ASK - START
    page.length = CLICK - START + 0.55
    page.panel("night", START, out, 0, [(0, 0), (1080, 0), (1080, 1240), (0, 1200)], (845, 540, 920))
    page.panel("night", START, out, 0, [(0, 1200), (600, 1222), (560, 1920), (0, 1920)], (205, 890, 380))
    page.panel(
        "night", START, out, 0, [(600, 1222), (1080, 1240), (1080, 1920), (560, 1920)], (1700, 690, 440)
    )
    page.lights_out(out, page.length)
    page.panel(
        "night",
        OUT,
        ask - out,
        out,
        [(0, 236), (1080, 206), (1080, 1690), (0, 1714)],
        (960, 540, 786),
        (960, 540, 660),
    )
    rest = CLICK - ASK
    page.panel(
        "night", ASK, rest, ask, [(0, 0), (1080, 0), (1080, 520), (0, 480)], (960, 478, 560), (960, 470, 470)
    )
    page.panel("night", ASK, rest, ask, [(0, 480), (520, 498), (560, 1180), (0, 1160)], (600, 615, 400))
    page.panel(
        "night", ASK, rest, ask, [(520, 498), (1080, 520), (1080, 1200), (560, 1180)], (1318, 615, 420)
    )
    page.panel("night", ASK, rest, ask, [(0, 1160), (1080, 1200), (1080, 1920), (0, 1920)], (240, 893, 480))
    page.hear("night", START, CLICK - START, 0)
    return page
