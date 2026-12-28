"""Cuts one film. make.mjs calls it, and by hand it helps to look at a cut without waiting for the whole film:

    python3 tools/trailer/cut.py trailer en --shots <folder> --look 12.5 13 88      these moments, side by side
    python3 tools/trailer/cut.py trailer en --shots <folder> --plan                 what happens when
    python3 tools/trailer/cut.py trailer en --shots <folder> --loudness             the game's sounds against the band
    python3 tools/trailer/cut.py trailer en --shots <folder> --out steam=trailer.mp4 --out social=other.mp4

The folder is where make.mjs puts what it films: out/store/<en|es>/shots. The films are in films/, one file for each.
"""

import argparse
import importlib
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

from cutter.comicpage import PAGE, Page, PageProjector
from cutter.files import FilmFile, write_sound
from cutter.film import STAGE, Film
from cutter.pictures import Projector
from cutter.shots import Shots
from cutter.sound import soundtrack
from cutter.tell import tell_loudness, tell_plan
from films import Words


def options() -> argparse.Namespace:
    told = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    told.add_argument("film", help="the name of a file in films/")
    told.add_argument("language", choices=["en", "es"])
    told.add_argument("--shots", type=Path, required=True)
    told.add_argument("--out", action="append", default=[], help="version=file.mp4, once for every version")
    told.add_argument("--quick", action="store_true", help="half the size and 30 pictures a second")
    told.add_argument("--look", type=float, nargs="+", help="only these seconds, as one picture: look.jpg")
    told.add_argument("--plan", action="store_true")
    told.add_argument("--loudness", action="store_true")
    return told.parse_args()


def main() -> None:
    told = options()
    shots = Shots(told.shots)
    film: Film = importlib.import_module(f"films.{told.film}").make(shots, Words(told.language))
    if told.plan:
        return tell_plan(film)
    if told.loudness:
        return tell_loudness(film, shots)
    projector, size, fps = project(film, shots, told.quick)
    if told.look:
        return look(projector, told.look, fps)
    render(film, shots, projector, size, fps, dict(out.split("=", 1) for out in told.out), told.quick)


def project(film: Film, shots: Shots, quick: bool) -> tuple[Projector | PageProjector, tuple[int, int], int]:
    is_page = isinstance(film, Page)
    wide, high = PAGE if is_page else STAGE
    size, fps = ((wide // 2, high // 2), 30) if quick else ((wide, high), 60)
    return (PageProjector if is_page else Projector)(film, shots, size, fps), size, fps


def look(projector: Projector | PageProjector, moments: list[float], fps: int) -> None:
    seen = [projector.at(round(moment * fps) / fps) for moment in sorted(moments)]
    Image.fromarray(np.hstack(seen)).save("look.jpg", quality=90)
    print("look.jpg")


def render(
    film: Film,
    shots: Shots,
    projector: Projector | PageProjector,
    size: tuple[int, int],
    fps: int,
    out: dict[str, str],
    quick: bool,
) -> None:
    """All versions of a film in one go: they differ only in a few painted words."""
    quality = ["-preset", "veryfast", "-crf", "20"] if quick else GOOD
    with tempfile.TemporaryDirectory() as folder:
        sound = Path(folder) / "sound.wav"
        write_sound(sound, soundtrack(film, shots))
        files = {version: FilmFile(Path(path), size, fps, quality, sound) for version, path in out.items()}
        for t, picture in projector.pictures(0, film.length):
            for version, file in files.items():
                file.write(projector.in_version(version, picture, t))
        for file in files.values():
            file.close()


GOOD = "-preset slow -profile:v high -b:v 17M -maxrate 20M -bufsize 30M -g 120".split()
"""Valve wants at least 5,000 kbps for its shop and makes smaller copies itself: so it gets a lot more."""


if __name__ == "__main__":
    main()
