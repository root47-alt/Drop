"""D, her mouth: the lipstick draws a crooked line, she gets a photo of it, looks into a spoon, and has an opinion."""

from cutter.comicpage import Page
from cutter.shots import Shots
from films import Words

A, B, C, D = 2.8, 4.6, 6.6, 9.6
"""Seconds of this film at which the page is turned."""


def make(shots: Shots, words: Words) -> Page:
    page = Page()
    page.panel("draw", 0, A, 0, [(0, 0), (1080, 0), (1080, 1500), (0, 1470)], (935, 425, 610))
    page.panel("draw", 0, A, 0, [(0, 1470), (1080, 1500), (1080, 1920), (0, 1920)], (935, 935, 660))
    page.panel("draw", 3.15, B - A, A, [(0, 0), (1080, 0), (1080, 1150), (0, 1110)], (1532, 468, 740))
    page.panel("draw", 3.15, B - A, A, [(0, 1110), (1080, 1150), (1080, 1920), (0, 1920)], (928, 400, 520))
    page.panel("draw", 7.45, C - B, B, [(0, 0), (1080, 0), (1080, 1080), (0, 1130)], (360, 405, 560))
    page.panel(
        "draw",
        7.45,
        C - B,
        B,
        [(0, 1130), (1080, 1080), (1080, 1920), (0, 1920)],
        (960, 450, 560),
        (960, 450, 500),
    )
    page.panel("draw", 10.4, D - C, C, [(0, 0), (1080, 0), (1080, 560), (0, 600)], (345, 475, 690))
    page.panel("draw", 10.4, D - C, C, [(0, 600), (1080, 560), (1080, 1420), (0, 1390)], (960, 450, 560))
    page.panel("draw", 10.4, D - C, C, [(0, 1390), (1080, 1420), (1080, 1920), (0, 1920)], (1560, 500, 640))
    page.hear("draw", 0, A, 0)
    page.hear("draw", 3.15, B - A, A)
    page.hear("draw", 7.45, C - B, B)
    page.hear("draw", 10.4, D - C, C)
    page.length = D
    return page
