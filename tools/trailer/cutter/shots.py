"""What tools/trailer/record has filmed: for every shot <name>.mp4 (its pictures), <name>.wav (the real sound of the
game) and <name>.json (its length, the marks that the shot has set, and when each sound was heard)."""

import json
import subprocess
from functools import cache
from pathlib import Path

import numpy as np


class Shots:
    def __init__(self, folder: Path) -> None:
        self.folder = folder

    @cache
    def about(self, name: str) -> dict:
        return json.loads((self.folder / f"{name}.json").read_text())

    def marks(self, name: str) -> dict[str, float]:
        """The moments that the shot itself has marked: when the switch goes down, when a card is taken."""
        return self.about(name)["marks"]

    def heard(self, name: str, sound: str, after: float) -> float:
        """When this sound of the game begins for the first time after a moment of the shot."""
        return next(at for at, what in self.about(name)["heard"] if what == sound and at > after)

    def pictures(self, name: str) -> Path:
        return self.folder / f"{name}.mp4"

    def sound(self, name: str) -> Path:
        return self.folder / f"{name}.wav"


class Reel:
    """The pictures of a filmed shot, one after the other. At the moment `since` of the film it begins at its second `start`."""

    def __init__(self, shots: Shots, name: str, start: float, seconds: float, since: float) -> None:
        self.since = since
        self.fps = shots.about(name)["fps"]
        self.grain = shots.about(name).get("grain", 0)
        path = shots.pictures(name)
        self.wide, self.high = _size(path)
        order = [
            "ffmpeg",
            "-v",
            "error",
            "-ss",
            f"{start:.4f}",
            "-i",
            str(path),
            "-t",
            f"{seconds + 0.2:.4f}",
        ]
        order += ["-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
        self.pipe = subprocess.Popen(order, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.nth = -1
        self.picture = np.zeros((self.high, self.wide, 3), np.uint8)

    def at(self, t: float) -> np.ndarray:
        """The picture at this moment of the film. Time only runs forward. After the last picture the last one stays."""
        wanted = int((t - self.since) * self.fps + 1e-6)
        size = self.wide * self.high * 3
        while self.nth < wanted:
            raw = self.pipe.stdout.read(size)
            if len(raw) < size:
                break
            self.picture = np.frombuffer(raw, np.uint8).reshape(self.high, self.wide, 3)
            self.nth += 1
        return self.picture

    def close(self) -> None:
        self.pipe.stdout.close()
        self.pipe.kill()


def _size(path: Path) -> tuple[int, int]:
    order = ["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height"]
    order += ["-of", "csv=p=0"]
    told = subprocess.run([*order, str(path)], capture_output=True, text=True, check=True).stdout
    wide, high = told.strip().split(",")[:2]
    return int(wide), int(high)
