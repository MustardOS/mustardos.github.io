#!/usr/bin/env python3
"""Builds _data/bios_known.json, the known good copies of each BIOS file, from the core information files, the public
libretro checksum list and _data/bios_extra.json. Run sync-manifests.py first. A saved copy of System.dat can be given instead of downloading it."""

import collections
import json
import pathlib
import re
import sys
import urllib.request

SITE = pathlib.Path(__file__).resolve().parent.parent
INFO = SITE.parent / "internal/share/emulator/retroarch/info"
SYSTEMS = SITE / "_data/core_manifest/core.json"
EXTRA = json.loads((SITE / "_data/bios_extra.json").read_text(encoding="utf-8"))
KNOWN = SITE / "_data/bios_known.json"
LIST = "https://raw.githubusercontent.com/libretro/libretro-database/master/dat/System.dat"

if len(sys.argv) > 1:
    listing = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8", errors="replace")
else:
    with urllib.request.urlopen(LIST, timeout=30) as reply:
        listing = reply.read().decode("utf-8", errors="replace")

copies = collections.defaultdict(lambda: {"md5": set(), "size": set()})
for quoted, plain, size, md5 in re.findall(r'rom \( name (?:"([^"]+)"|(\S+)) size (\d+) crc \w+ md5 (\w{32})', listing):
    copies[(quoted or plain).lower()]["md5"].add(md5.lower())
    copies[(quoted or plain).lower()]["size"].add(int(size))
if not copies:
    sys.exit("No checksums found in the libretro list")

for path in INFO.glob("*_libretro.info"):
    notes = re.search(r'^notes\s*=\s*"(.*)"', path.read_text(encoding="utf-8", errors="replace"), re.M)
    for note in notes[1].split("|") if notes else []:
        found = re.search(r"(?:\(!\)\s*)?(\S.*?)\s*\(md5\)\s*:?\s*([0-9a-fA-F]{32})", note)
        if found:
            copies[found[1].lower()]["md5"].add(found[2].lower())

known = {}
for system in json.loads(SYSTEMS.read_text(encoding="utf-8")).values():
    for entry in system.get("bios", []):
        name = entry["file"].lower()
        if name in EXTRA["personal"]:
            continue
        match = copies.get(name) or copies.get(name.rsplit("/", 1)[-1], {"md5": (), "size": ()})
        md5 = {*match["md5"], *EXTRA["copies"].get(name, []), entry["hash"].lower()} - {""}
        if md5:
            known[name] = {"md5": sorted(md5), "size": sorted(match["size"])}

KNOWN.write_text(json.dumps(dict(sorted(known.items())), indent=2) + "\n", encoding="utf-8")
print(f"Wrote {len(known)} BIOS files to {KNOWN}")
