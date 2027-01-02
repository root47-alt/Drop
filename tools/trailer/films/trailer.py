"""The trailer, 95 seconds.

One real night carries the first half, and it explains the game in five sentences. The second half shows how much
there is. Every cut lies on the music.

The film has three versions. They are the same up to the title at the end:
    steam      says nothing there: the button for the wishlist is beside it, and it stays right after the release
    social     says "Wishlist it now.", for every other place
    released   says "Out now.", instead of `social` from the day of the release on
"""

from pathlib import Path

from cutter.film import WHOLE, Film, Look
from cutter.shots import Shots
from films import Words

ENDINGS = Path(__file__).resolve().parents[3] / "public/art/end"
BLACKOUT_CARD = Path(__file__).with_name("blackout_card.webp")

LATE_BAR, GLARE_BAR = 60 / 98 * 4, 60 / 125 * 4
"""One bar of the two songs, in seconds: "late" at the table, "glare" for everything that shines."""

# How loud everything is. A click, a caught lie or a stamp should stand 4 to 10 dB above the band (cut.py --loudness).
GAME, WORDS, BAND = 1.4, 1.6, 0.6

FACE: Look = (960, 610, 1.62)
FACE_NEARER: Look = (960, 600, 1.72)

BEFORE_THE_ANSWER = 2.3
"""Seconds after the word has been said, until everything is light again."""


def make(shots: Shots, words: Words) -> Film:
    return Trailer(shots, words).cut()


class Trailer:
    """`t` is where the next piece begins. Every chapter lays its pieces and moves on."""

    def __init__(self, shots: Shots, words: Words) -> None:
        self.film, self.shots, self.words = Film(), shots, words
        self.t = 0.0

    def cut(self) -> Film:
        self.something_taps_on_the_glass()
        song = self.t
        self.what_this_is()
        self.four_liars()
        self.the_switch()
        lights_out = self.the_truth()
        beat = LATE_BAR / 4
        self.film.play(
            "late",
            16 * LATE_BAR - beat,
            lights_out - song + beat,
            song - beat,
            BAND,
            fade=(0.01, 0),
            dies=0.75,
        )

        song = self.t
        self.how_much_there_is()
        self.draw_her_mouth()
        self.fourteen_endings()
        out_cold = self.the_greatest_number()
        self.film.play("glare", 24 * GLARE_BAR, out_cold - song, song, BAND, fade=(0.005, 0), dies=0.6)

        self.asleep(out_cold)
        self.the_title()
        self.film.length = self.t
        return self.film

    # ------------------------------------------------------------ what the chapters are made of
    def game(
        self, shot: str, start: float, length: float, look: Look = WHOLE, to: Look | None = None
    ) -> None:
        self.film.show(shot, start, length, self.t, look, to, gain=GAME)
        self.t += length

    def card(
        self, name: str, length: float, lands: list[list[float]], seed: int, loud: float = 0.5, **how
    ) -> None:
        """Words on the pink wall. A whip for the brush, a thud for every word."""
        landed = self.film.card(
            self.words[name], self.t, length, lands, size=self.words.size(name), seed=seed, **how
        )
        self.film.sound("whip_2", self.t, 0.55 * loud * WORDS)
        for nth, at in enumerate(landed):
            self.film.sound(f"land_{1 + nth % 6}", at, loud * WORDS)
        for thing in how.get("things", []):
            self.film.sound("card_place_1", self.t + thing["lands"], 1.2)
        self.t += length

    def beside(self, name: str, at: float, length: float, beat: float, seed: int) -> None:
        """Words left and right of her face. The right one comes one beat later."""
        left, right = self.words[name]
        lines = left.split("|")
        self.film.label(
            left,
            at,
            length,
            _one_after_the_other(left, 0.05, beat * 0.25),
            (380, 330),
            size=140 if len(lines) > 1 else 158,
            tilt=-5,
            seed=seed,
        )
        size = min(230, int(1250 / max(5, len(right.strip("*_")))))
        self.film.label(
            right,
            at + beat,
            length - beat,
            [[0.05]],
            (1590, 330),
            size=size,
            tilt=-5,
            seed=seed + 6,
            from_right=True,
        )
        self.film.sound("whip_1", at, 0.3 * WORDS)
        self.film.sound("stamp_1", at + beat + 0.03, 0.5 * WORDS)

    # ------------------------------------------------------------ the chapters
    def something_taps_on_the_glass(self) -> None:
        """No music."""
        length = 2 * LATE_BAR
        self.film.air("night", length, self.t, gain=1.3, fade=(0.5, 0.05))
        self.game("window", 1.55, length, to=(960, 500, 1.06))

    def what_this_is(self) -> None:
        beat = LATE_BAR / 4
        night = self.shots.marks("night")
        self.card(
            "she plays cards",
            LATE_BAR,
            [[0.04, beat * 0.5, beat], [beat * 2, beat * 2.25, beat * 2.5]],
            seed=1,
        )
        # The deal of the second round, only her hands.
        deal = self.shots.heard("night", "deal", after=night["flipped"])
        self.game("night", deal - 0.15, LATE_BAR, look=(960, 765, 2.05), to=(960, 755, 2.3))
        blackout = dict(path=BLACKOUT_CARD, middle=(1520, 560), high=860, turn=9, lands=beat * 2)
        self.card(
            "one card",
            LATE_BAR,
            [[0.04, beat * 0.5], [beat, beat * 1.5], [beat * 2]],
            seed=21,
            off=(-330, 0),
            things=(blackout,),
        )
        self.beside("which one", self.t, LATE_BAR - 0.05, beat, seed=14)
        self.game("night", 0, LATE_BAR, look=FACE, to=FACE_NEARER)

    def four_liars(self) -> None:
        """One after the other. The word on the right lands when the card is taken."""
        beat = LATE_BAR / 4
        for nth, part in enumerate(("mouth", "eyes", "antennae", "wings")):
            caught = self.shots.marks("night")[f"{part} taken"] + 0.62
            self.beside(part, self.t, beat * 2.15, beat, seed=3 + nth)
            self.game("night", caught - beat * 2.6, LATE_BAR, look=FACE, to=FACE_NEARER)

    def the_switch(self) -> None:
        beat = LATE_BAR / 4
        night = self.shots.marks("night")
        self.card("the switch", LATE_BAR / 2, [[0.03, 0.12], [beat, beat * 1.25]], seed=5)
        self.game("night", night["flipped"] - 0.25, 2 * LATE_BAR, to=(960, 500, 1.08))
        self.game("night", night["second round"] - 2.2, LATE_BAR, look=(860, 470, 1.45), to=(860, 460, 1.52))

    def the_truth(self) -> float:
        """The one time she tells it. Returns when the lights and the band are gone."""
        beat = LATE_BAR / 4
        night = self.shots.marks("night")
        self.card("the truth", LATE_BAR, [[0.04], [beat, beat * 1.25], [beat * 2, beat * 2.5]], seed=8)
        self.game("night", night["blackout"] - 3 * beat, 3 * beat, look=(960, 640, 1.5), to=(960, 640, 1.62))
        lights_out = self.t + 1.05
        self.game(
            "night",
            night["blackout"],
            night["said"] + BEFORE_THE_ANSWER - night["blackout"],
            look=(960, 600, 1.12),
            to=(960, 580, 1.18),
        )
        self.film.air("dark", self.t - lights_out + 0.75, lights_out - 0.75, gain=1.4, fade=(0.5, 0.03))
        return lights_out

    def how_much_there_is(self) -> None:
        beat = GLARE_BAR / 4
        self.card("buy more lamps", GLARE_BAR, [[0.03, beat], [2 * beat]], seed=11)
        shop = self.shots.marks("shop")
        self.game("shop", shop["buy 3"] - 0.62, GLARE_BAR, look=(1050, 420, 1.3), to=(900, 330, 1.42))
        self.game("shop", shop["buy 2"] - 0.62, GLARE_BAR, look=(900, 420, 1.3), to=(860, 330, 1.42))
        for boom in ("boom1", "boom2", "boom3"):
            # The sum stands on the third beat.
            self.game(
                boom,
                self.shots.marks(boom)["flipped"] + 0.147,
                GLARE_BAR,
                look=(960, 600, 1),
                to=(960, 640, 1.12),
            )
        self.many_lamps(beat)
        self.many_rules(beat)
        self.beside("one moth", self.t, GLARE_BAR - 0.03, beat, seed=37)
        self.game("title", 0, GLARE_BAR, look=(1290, 420, 1.9), to=(1290, 400, 2.05))

    def many_lamps(self, beat: float) -> None:
        name = "how many lamps"
        self.film.label(
            self.words[name],
            self.t,
            GLARE_BAR - 0.03,
            [[0.05, 0.05 + beat * 0.5]],
            (1500, 880),
            size=self.words.size(name),
            tilt=-5,
            seed=31,
            from_right=True,
        )
        self.film.sound("stamp_2", self.t + 0.05, 0.5 * WORDS)
        self.game("wall", 0, GLARE_BAR, look=(480, 260, 2.1), to=(960, 540, 1))

    def many_rules(self, beat: float) -> None:
        """Four nights with a rule of their own, one on every beat."""
        name = "how many rules"
        lands = [[0.05, 0.05 + beat, 0.05 + beat * 1.25, 0.05 + beat * 1.5, 0.05 + beat * 2]]
        self.film.label(
            self.words[name],
            self.t,
            GLARE_BAR - 0.03,
            lands,
            (960, 900),
            size=self.words.size(name),
            tilt=-4,
            seed=33,
        )
        for shot, middle in (
            ("snow", (960, 520)),
            ("moon", (960, 520)),
            ("guard", (1150, 640)),
            ("shut", (960, 560)),
        ):
            self.film.sound("turn_1", self.t, 0.8 * WORDS)
            self.game(shot, 0.5, beat, look=(*middle, 1.25))

    def draw_her_mouth(self) -> None:
        """The band takes a breath."""
        beat = GLARE_BAR / 4
        draw = self.shots.marks("draw")
        self.card("her mouth", GLARE_BAR, [[0.03], [beat, beat * 1.5]], seed=13, loud=0.4)
        self.game("draw", draw["line"] + 0.1, 2.2 * GLARE_BAR, to=(960, 560, 1.12))
        self.game("draw", draw["has an opinion"] - 1.6, 1.8 * GLARE_BAR, look=(960, 520, 1.1), to=(960, 500, 1.2))

    def fourteen_endings(self) -> None:
        """The drums come back: an ending on every beat."""
        beat = GLARE_BAR / 4
        name = "how many endings"
        self.film.label(
            self.words[name],
            self.t,
            2 * GLARE_BAR - 0.03,
            [[0.05, 0.05 + beat * 0.5]],
            (960, 900),
            size=self.words.size(name),
            tilt=-4,
            seed=35,
        )
        for ending in (
            "specimen",
            "moonrise",
            "stairs",
            "threadbare",
            "onemore",
            "knock",
            "wrapped",
            "winner",
        ):
            self.film.still(ENDINGS / f"{ending}.webp", self.t, beat, to=(960, 540, 1.05))
            self.film.sound("t_photo", self.t, 0.35 * WORDS)
            self.t += beat

    def the_greatest_number(self) -> float:
        """And she is out in the middle of a word. Returns when the band has run down."""
        out_cold = self.t + 8.3
        self.game("boom4", self.shots.marks("boom4")["flipped"] - 0.12, 8.55, to=(960, 520, 1.10))
        return out_cold

    def asleep(self, out_cold: float) -> None:
        self.film.air("asleep", 2.9 + 0.85, out_cold - 0.6, fade=(0.5, 0.08))
        self.card(
            "she falls asleep", 2.9, [[0.1, 0.35, 0.6], [1.1, 1.3, 1.5], [1.9, 2.1, 2.3]], seed=17, loud=0.35
        )

    def the_title(self) -> None:
        """She sits there, somebody pulls the cord, and it goes on in the dark."""
        pull = self.shots.marks("title")["pull"]
        self.film.play("title", 0, pull + 0.1, self.t - 0.1, BAND * 1.1, fade=(0.05, 0.02))
        self.film.air("dark", 6.4, self.t + pull, gain=1.4, fade=(0.05, 1.2))
        self.film.sound("hum/sing_1", self.t + pull + 1.2, 0.9)
        for version, name in (("social", "wishlist"), ("released", "out now")):
            lands = _one_after_the_other(self.words[name], 0.05, 0.25)
            self.film.label(
                self.words[name],
                self.t + 0.25,
                pull + 0.17,
                lands,
                (420, 790),
                only=version,
                size=self.words.size(name),
                tilt=-5,
                seed=41,
            )
        self.game("title", 0, pull + 6.4)


def _one_after_the_other(text: str, first: float, apart: float) -> list[list[float]]:
    """Every word lands a little later than the one before it, over all lines."""
    lands, nth = [], 0
    for line in text.split("|"):
        many = len(line.split())
        lands.append([first + apart * (nth + i) for i in range(many)])
        nth += many
    return lands
