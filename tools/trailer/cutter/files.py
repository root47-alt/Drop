"""Writes films and pictures."""

import subprocess
from pathlib import Path

import numpy as np

from cutter.sound import RATE

HD = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
"""What the colours mean. Without it some players show the pink of the cover as orange."""


class FilmFile:
    """A film file that is written picture by picture. The sound is there from the beginning."""

    def __init__(
        self, path: Path, size: tuple[int, int], fps: int, quality: list[str], sound: Path | None = None
    ) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        self.path, self.unfinished = path, path.with_name(f"unfinished_{path.name}")
        wide, high = size
        order = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{wide}x{high}"]
        order += ["-r", str(fps), "-i", "-"]
        order += ["-i", str(sound), "-c:a", "aac", "-b:a", "256k"] if sound else ["-an"]
        order += ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", *HD]
        order += ["-c:v", "libx264", *quality, "-movflags", "+faststart", str(self.unfinished)]
        self.pipe = subprocess.Popen(order, stdin=subprocess.PIPE)

    def write(self, picture: np.ndarray) -> None:
        self.pipe.stdin.write(picture.tobytes())

    def close(self) -> None:
        """Only a film that is complete gets its name."""
        self.pipe.stdin.close()
        if self.pipe.wait() != 0:
            raise RuntimeError(f"ffmpeg could not write {self.path}")
        self.unfinished.replace(self.path)


def write_sound(path: Path, mix: np.ndarray) -> None:
    order = ["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-"]
    subprocess.run(
        [*order, "-c:a", "pcm_s16le", str(path)], input=mix.astype(np.float32).tobytes(), check=True
    )
