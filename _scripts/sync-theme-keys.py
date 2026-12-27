#!/usr/bin/env python3
# Builds _data/theme_scheme.json and _data/theme_defaults.json from the frontend theme loader for the Theme Validator and
# the Theme Lab, and assets/schema/theme.json for code editors

import json
import pathlib
import re
import sys

frontend = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "../frontend")
source = (frontend / "common/display/theme.c").read_text()
fields = re.findall(r'\{"([a-z_0-9]+)", "([A-Z0-9_]+)", THEME_OFF\(([^)]*)\), theme_(\w+)', source)
if not fields:
    sys.exit("No scheme keys found in common/display/theme.c")
entries = [(section, key, kind) for section, key, _, kind in fields]

for kind, section, key in re.findall(r'get_ini_(int|hex|string)\(\s*\w+,\s*"([a-z_0-9]+)",\s*"([A-Z0-9_]+)"', source):
    entries.append((section, key, "str" if kind == "string" else kind))

scheme = {}
for section, key, kind in entries:
    scheme.setdefault(section, {})[key] = kind

# Hidden screens stay off the website
hidden = {"muxarc"}
modules = sorted(({path.stem for path in (frontend / "module").glob("mux*.c")} - hidden) | {"muxretro", "muxmedia", "muxterm"})

target = pathlib.Path(__file__).resolve().parent.parent / "_data/theme_scheme.json"
target.write_text(json.dumps({"scheme": scheme, "modules": modules}, indent=1, sort_keys=True) + "\n")
print(f"Wrote {len(entries)} keys in {len(scheme)} sections and {len(modules)} modules to {target}")

CONSTANTS = {
    "MUX_AT_BOTTOM": 5, "MUX_FIT_WRAP": 0, "MUX_FIT_LOOP": 3, "MUX_TEXT_CENTRE": 2, "MUX_CELL_CENTRE": 1,
    "MUX_EDGE_LEFT": 4,
}
SAMPLES = (0, 0), (1000, 0), (0, 1000)


def starting_values():
    body = re.search(r"^void init_theme_config\(.*?^\}", source, re.S | re.M).group(0)
    values = dict(re.findall(r'snprintf\(theme->([\w.]+), MAX_BUFFER_SIZE, "%s", "([^"]*)"\)', body))
    known = [{"width": width, "height": height} for width, height in SAMPLES]
    for name, text in re.findall(r"theme->([\w.]+) = ([^;]+);", body):
        text = re.sub(r"\(u?int16_t\)", "", text)
        text = re.sub(r"(\d\.\d+)f", r"\1", text)
        text = re.sub(r"device->mux\.(width|height)", r"\1", text)
        text = re.sub(r"theme->([\w.]+)", lambda match: match.group(1).replace(".", "__"), text)
        numbers = [eval(text, {"__builtins__": {}}, {**CONSTANTS, **scope}) for scope in known]
        for scope, number in zip(known, numbers):
            scope[name.replace(".", "__")] = number
        still, wide, tall = numbers
        values[name] = still if still == wide == tall else [(wide - still) / 1000, (tall - still) / 1000, still]
    return values


starting = starting_values()
defaults = {}
missing = []
for section, key, member, kind in fields:
    if member not in starting:
        missing.append(f"{section}.{key}")
        continue
    value = starting[member]
    if kind == "hex":
        value = f"#{value:06X}"
    defaults.setdefault(section, {})[key] = value
target = target.with_name("theme_defaults.json")
target.write_text(json.dumps(defaults, indent=1, sort_keys=True) + "\n")
print(f"Wrote the starting values to {target}" + (f", without {', '.join(missing)}" if missing else ""))

sys.path.insert(0, str(frontend / "tooling"))
sys.dont_write_bytecode = True
from theme_ini_to_json import canonical_paths, stripped_name

HOLDS = {
    "hex": {"type": "string", "format": "color-hex", "pattern": "^#?[0-9A-Fa-f]{6}$"},
    "str": {"type": "string"},
    "float": {"type": "number"},
}


def describe(section, key, kind):
    entry = {"description": f"{key} in [{section}]", **HOLDS.get(kind, {"type": "integer"})}
    value = defaults.get(section, {}).get(key)
    if value is not None and not isinstance(value, list):
        entry["default"] = value
    return entry


def group(leaves):
    children = {}
    spellings = set()
    for path, words, entry in leaves:
        children.setdefault(path[0], []).append((path[1:], words[path[0].count("_") + 1:], entry))
        spellings.update("_".join(words[:length]) for length in range(1, len(words) + 1))
    properties = {name: inside[0][2] if not inside[0][0] else group(inside) for name, inside in sorted(children.items())}
    result = {"type": "object", "properties": properties, "additionalProperties": False}
    spellings -= set(properties)
    if spellings:
        result["patternProperties"] = {f"^({'|'.join(sorted(spellings))})$": {}}
    return result


kinds = {(section, key): kind for section, key, kind in entries}
paths = canonical_paths(kinds)
sections = {}
for (section, key), kind in kinds.items():
    words = tuple(stripped_name(section, key).split("_"))
    sections.setdefault(section, []).append((paths[(section, key)][1:], words, describe(section, key, kind)))

groups = {}
for section, leaves in sorted(sections.items()):
    groups[section] = group(leaves)
    groups[section].setdefault("patternProperties", {})["^[A-Z][A-Z0-9_]*$"] = {}

groups["meta"] = {"type": "object"}
scheme_link = {"$ref": "#/definitions/scheme"}
schema = {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "$id": "https://muos.dev/assets/schema/theme.json",
    "title": "MustardOS theme.json",
    "type": "object",
    "properties": {
        "$schema": {"type": "string"},
        "scheme": {"description": "Applies to every screen", **scheme_link},
        "modules": {
            "description": "Applies to one screen at a time",
            "type": "object",
            "properties": {module: {"$ref": "#/definitions/module"} for module in modules},
            "additionalProperties": False,
        },
    },
    "definitions": {
        "module": {
            "type": "object",
            "properties": {"scheme": scheme_link, "layout": {"type": "object"}, "styles": {"type": "object"}},
        },
        "scheme": {"type": "object", "properties": groups, "additionalProperties": False},
    },
}
target = target.parent.parent / "assets/schema/theme.json"
target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps(schema, separators=(",", ":")) + "\n")
print(f"Wrote the editor schema to {target}")
