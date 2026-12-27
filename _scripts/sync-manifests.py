#!/usr/bin/env python3
"""Builds the systems, cores and core versions shown on the systems and BIOS pages from Roux and the internal repository."""

import json
import pathlib
import re
import sys

SITE = pathlib.Path(__file__).resolve().parent.parent
ROUX = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else SITE.parent / "roux"
INTERNAL = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else SITE.parent / "internal"

FILES = ROUX / "packages/files"
EMULATORS = INTERNAL / "share/emulator"
INFO = EMULATORS / "retroarch/info"
CORES = SITE / "_data/core_manifest/core.json"
VERSIONS = SITE / "_data/core_versions.json"

for folder in (FILES / "libretro", EMULATORS, INFO):
    if not folder.is_dir():
        sys.exit(f"Folder not found: {folder}")


def write(path, data, indent):
    path.write_text(json.dumps(data, indent=indent, ensure_ascii=False) + "\n", encoding="utf-8")


definitions, entries = {}, {}
manifests = [*FILES.glob("libretro/*/manifest.json"), *FILES.glob("*/manifest*.json"), *EMULATORS.glob("*/manifest*.json")]
for path in sorted(manifests):
    for namespace, members in json.loads(path.read_text(encoding="utf-8")).get("systems", {}).items():
        for system, block in members.items():
            groups = entries.setdefault(system, {"libretro": {}, "external": {}})
            for group, found in groups.items():
                found.update(block.get(group, {}))
            if "catalogue" not in block:
                continue
            if system in definitions:
                sys.exit(f"{system} is defined twice, the second time in {path}")
            definitions[system] = {**block, "namespace": namespace}

missing = sorted(set(entries) - set(definitions))
if missing:
    sys.exit(f"Systems without a definition: {', '.join(missing)}")

systems = {}
for system in sorted(definitions):
    data = {key: value for key, value in definitions[system].items() if key not in ("libretro", "external", "namespace")}
    for group, found in entries[system].items():
        if found:
            data[group] = dict(sorted(found.items(), key=lambda item: (item[1].get("name", item[0]).lower(), item[0])))
    if not any(data.get("default") in data.get(group, {}) for group in ("libretro", "external")):
        sys.exit(f"{system} has no core called {data.get('default')}")
    systems[system] = {**data, "namespace": definitions[system]["namespace"]}

versions = {}
for path in sorted(INFO.glob("*_libretro.info")):
    match = re.search(r'^display_version\s*=\s*"(.*)"\s*$', path.read_text(encoding="utf-8", errors="replace"), re.M)
    version = re.sub(r"^[Vv]", "", match[1]) if match else ""
    if version and version.lower() not in ("git", "svn"):
        versions[path.stem] = version

write(CORES, systems, 4)
write(VERSIONS, versions, 2)
print(f"Wrote {len(systems)} systems to {CORES} and {len(versions)} core versions to {VERSIONS}")
