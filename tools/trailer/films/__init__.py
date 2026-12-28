"""Every file here is one film: make() lays its pieces on the line of time."""

import json
from pathlib import Path


class Words:
    """The painted words of one language, from words.json."""

    def __init__(self, language: str) -> None:
        self.language = language
        self.all = json.loads(Path(__file__).with_name("words.json").read_text())

    def __getitem__(self, name: str) -> str | list[str]:
        return self.all[name][self.language]

    def size(self, name: str) -> int:
        size = self.all[name]["size"]
        return size[self.language] if isinstance(size, dict) else size
