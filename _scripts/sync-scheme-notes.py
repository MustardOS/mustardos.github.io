#!/usr/bin/env python3
# Builds assets/data/theme-scheme.json, the setting descriptions and choices the Theme Lab shows, from themes/scheme.md.

import json
import os
import re

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def scheme_notes():
    notes = {}
    section = None
    for line in open(os.path.join(SITE, "themes", "scheme.md"), encoding="utf-8"):
        heading = re.match(r"### Section \[(\w+)\]", line)
        if heading:
            section = notes.setdefault(heading.group(1), {})
            continue

        row = re.match(r"\|\s*([A-Z0-9_]+)=", line)
        if section is None or not row:
            continue

        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        parts = re.split(r"<br\s*/?>", cells[-1])
        options = []
        for part in parts[1:]:
            option = re.match(r"\s*(-?\d+)\s*=\s*(.+)", part)
            if option:
                options.append([int(option.group(1)), re.sub(r"<[^>]+>", "", option.group(2)).strip()])
            elif "=" in part:
                options = []
                break

        note = {"d": re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", parts[0])).strip()}
        if len(options) > 1:
            note["o"] = options
        section[row.group(1)] = note
    return notes


if __name__ == "__main__":
    target = os.path.join(SITE, "assets", "data", "theme-scheme.json")
    notes = scheme_notes()
    with open(target, "w", encoding="utf-8") as output:
        json.dump(notes, output, separators=(",", ":"), ensure_ascii=False)
        output.write("\n")
    print(f"Wrote {sum(len(keys) for keys in notes.values())} settings in {len(notes)} sections to {target}")
