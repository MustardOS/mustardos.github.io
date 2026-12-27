#!/usr/bin/env python3

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GLYPHS = ROOT / "tour/assets/glyphs"
OUTPUT = ROOT / "assets/data/glyph-library.json"


def main():
    library = {}
    for path in sorted(GLYPHS.rglob("*.svg")):
        entry = library.setdefault(hashlib.sha256(path.read_bytes()).digest(), [path, set()])
        entry[1].update((path.stem.lower(), path.parent.name.removeprefix("mux")))

    lines = [json.dumps([path.relative_to(GLYPHS).as_posix(), " ".join(sorted(words))], separators=(",", ":"))
             for path, words in library.values()]
    OUTPUT.write_text("[\n" + ",\n".join(lines) + "\n]\n")
    print(f"{len(lines)} glyphs written to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
