#!/usr/bin/env python3
"""Builds _data/technical/settings.json, the tables on the Device Configuration and Global Configuration pages, from
the settings in Roux, Internal and the frontend and the descriptions in _data/technical. It stops when a setting has no
description, or when a description names a setting that no longer exists."""

import fnmatch
import html
import json
import os
import pathlib
import re
import sys

import yaml

SITE = pathlib.Path(__file__).resolve().parent.parent
ROUX, INTERNAL, FRONTEND = [
    pathlib.Path(sys.argv[place]) if len(sys.argv) > place else SITE.parent / name
    for place, name in enumerate(("roux", "internal", "frontend"), 1)
]
DATA = SITE / "_data/technical"
TARGET = DATA / "settings.json"
LISTED = 25
SHORT_LIST = 12
LONGEST = 120
FREE = 32767
UNITS = {"%": "per cent", "s": "seconds", "ms": "milliseconds", "MB": "MB", "Second": "seconds", "Seconds": "seconds"}
USUAL = 0.85
EXAMPLE = "Anbernic RG35XX H"

problems = []


def rich(text):
    text = re.sub(r"\s+", " ", str(text)).strip()
    return re.sub(r"`([^`]*)`", r"<code>\1</code>", html.escape(text, quote=False))


def code(value):
    lines = [line for line in str(value).splitlines() if line]
    return ", ".join(f"<code>{html.escape(line, quote=False)}</code>" for line in lines)


def flat(values, prefix=""):
    for key, value in values.items():
        if isinstance(value, dict):
            yield from flat(value, f"{prefix}{key}/")
        else:
            yield prefix + key, "\n".join(map(str, value)) if isinstance(value, list) else str(value)


def layer(path):
    return dict(flat(json.loads(path.read_text(encoding="utf-8")))) if path.exists() else {}


def groups(name):
    described = yaml.safe_load((DATA / name).read_text(encoding="utf-8"))
    unused = [key for group in described for key in group.get("unused", [])]
    return [group for group in described if "folder" in group], unused


def entry(value):
    return dict(value) if isinstance(value, dict) else {"what": value}


def finish(name, known, used, unused):
    for key in sorted(known - used - set(unused)):
        problems.append(f"{name}: {key} has no description")
    for key in sorted(set(unused) - known):
        problems.append(f"{name}: {key} is listed as unused but no longer exists")
    for key in sorted(set(unused) & used):
        problems.append(f"{name}: {key} is described and listed as unused")


def device_tables():
    common = layer(ROUX / "device/common/settings.json")
    devices = {}
    for conf in sorted((ROUX / "device").glob("*/device.conf")):
        text = conf.read_text(encoding="utf-8")
        platform = re.search(r"^DEVICE_PLATFORM=[\"']?([\w-]+)", text, re.M)
        title = re.search(r"^DEVICE_TITLE=[\"']?([^\"'\n]+)", text, re.M)
        if not platform:
            continue
        settings = layer(ROUX / f"device/platform/{platform[1]}/settings.json")
        settings.update(layer(conf.parent / "settings.json"))
        devices[title[1] if title else conf.parent.name] = settings
    if not devices:
        sys.exit(f"No devices found in {ROUX}")

    known = set(common).union(*devices.values())
    described, unused = groups("device.yml")
    used = set()
    tables = []
    for group in described:
        rows = []
        for name, value in group["keys"].items():
            key = f"{group['folder']}/{name}"
            if key not in known:
                problems.append(f"device.yml: {key} does not exist")
                continue
            used.add(key)
            about = entry(value)
            default = common.get(key, "")
            own = {
                title: settings[key]
                for title, settings in devices.items()
                if settings.get(key, "") not in ("", default)
            }
            row = {"key": name, "what": rich(about["what"]), "default": code(default)}
            if about.get("state"):
                row["state"] = True
            elif key not in common:
                share = sum(key in settings for settings in devices.values()) / len(devices)
                if share == 1:
                    row["needed"] = "always"
                elif share >= USUAL:
                    row["needed"] = "usually"
            flag = set(own.values()) <= {"0", "1"}
            if flag and "needed" in row:
                own = {}
            if own and not about.get("state"):
                row["device"] = EXAMPLE if EXAMPLE in own else next(iter(own))
                if len(own[row["device"]]) <= LONGEST:
                    row["example"] = code(own[row["device"]])
            rows.append(row)
        tables.append({"name": group["name"], "folder": group["folder"], "note": rich(group.get("note", "")), "rows": rows})
    finish("device.yml", known, used, unused)
    return tables


def span(low, high):
    if (low, high) == (0, 1):
        return ["`0` off, `1` on"]
    return [f"`{low}` to `{high}`"] if -FREE < low < high != FREE else []


def run(numbers, unit):
    numbers = [int(number) for number in numbers]
    steps = {after - before for before, after in zip(numbers, numbers[1:])}
    unit = f" {unit}" if unit else ""
    if len(numbers) < 3 or len(steps) > 1 and len(numbers) <= SHORT_LIST:
        return ", ".join(f"`{number}`" for number in numbers) + unit
    step = steps.pop() if len(steps) == 1 else 1
    return f"`{numbers[0]}` to `{numbers[-1]}`{unit}" + (f", in steps of {step}" if step > 1 else "")


def choices(setting):
    pairs = [(option["value"], option["label"]) for option in setting.get("options", [])]
    low, high = setting.get("min"), setting.get("max")
    if [label for _, label in pairs] == ["Disabled", "Enabled"]:
        return ["`0` off, `1` on"]
    if setting["type"] != "int":
        return [f"`{value}` {label}" if value else f"empty {label}" for value, label in pairs if len(pairs) <= LISTED]
    if not pairs:
        return span(low, high)

    pairs.sort(key=lambda pair: int(pair[0]))
    if len(pairs) == 1:
        return [f"`{pairs[0][0]}` {pairs[0][1]}", *span(1, high)]
    numbers = {}
    for value, label in pairs:
        amount = re.fullmatch(r"(-?[\d.]+)\s*(.*)", label)
        if amount and (amount[1] == value or len(pairs) > LISTED):
            numbers[value] = amount[2] if amount[1] == value else ""
    if any(label[:1].isdigit() for value, label in pairs if value not in numbers):
        return [f"`{value}` {label}" for value, label in pairs]
    units = {UNITS.get(unit, "") for unit in numbers.values()}
    shown = []
    for value, label in pairs:
        if value not in numbers:
            shown.append(f"`{value}` {label}")
        elif value == next(iter(numbers)):
            shown.append(run(numbers, units.pop() if len(units) == 1 else ""))
    return shown


def written(values):
    values = re.sub(r"\s+", " ", values).strip()
    return [values] if values == "`0` off, `1` on" else re.split(r", (?=`)", values)


def limits():
    text = (FRONTEND / "common/config/config.c").read_text(encoding="utf-8")
    found = {}
    for folder, name, low, high in re.findall(
        r'\{CONF_CONFIG_PATH "([^"]+)", "([^"]+)", CFG_OFF\([^)]*\), 0, \{\.i = -?\d+\}, 1, (-?\d+), (-?\d+)\}', text
    ):
        found[f"{folder}/{name}"] = span(int(low), int(high))
    return found


def global_tables():
    folder = INTERNAL / "config"
    defaults = {
        str(path.relative_to(folder)): next(iter(path.read_text(encoding="utf-8").splitlines()), "")
        for path in sorted(folder.rglob("*"))
        if path.is_file()
    }
    if not defaults:
        sys.exit(f"No settings found in {folder}")
    schema = json.loads((FRONTEND / "common/generated/profile_schema.json").read_text(encoding="utf-8"))
    menu = {setting["key"]: setting for setting in schema["settings"]}
    ranges = limits()

    described, unused = groups("global.yml")
    folders = sorted((group["folder"] for group in described), key=len, reverse=True)
    used = set()
    tables = []
    for group in described:
        base = group["folder"] + "/"
        mine = [
            key
            for key in defaults
            if key not in unused and next((name for name in folders if key.startswith(name + "/")), "") + "/" == base
        ]
        notes = {name: entry(value) for name, value in (group.get("keys") or {}).items()}
        rows = {}
        for key in mine:
            name = key[len(base):]
            pattern = name if name in notes else next(
                (one for one in notes if "*" in one and key not in menu and fnmatch.fnmatchcase(name, one)), None
            )
            about = notes.get(pattern, {})
            if key not in menu and "what" not in about:
                continue
            used.add(key)
            row = {
                "keys": [name],
                "what": rich(about.get("what") or menu[key]["label"]),
                "values": [rich(value) for value in (written(about["values"]) if about.get("values")
                                                    else choices(menu[key]) if key in menu else ranges.get(key, []))],
                "default": code(defaults[key]),
            }
            if about.get("state"):
                row["state"] = True
            place = (pattern, row["default"], *row["values"]) if pattern and "*" in pattern else (name, None)
            if place in rows:
                rows[place]["keys"].append(name)
            else:
                rows[place] = row
        for name in notes:
            if not any(fnmatch.fnmatchcase(key[len(base):], name) for key in mine):
                problems.append(f"global.yml: {base}{name} does not exist")
        order = {name: place for place, name in enumerate(notes)}
        ordered = sorted(rows.items(), key=lambda item: order.get(item[0][0], -1))
        tables.append({
            "name": group["name"],
            "folder": group["folder"],
            "note": rich(group.get("note", "")),
            "rows": [row for _, row in ordered],
        })
    finish("global.yml", set(defaults), used, unused)
    return tables


tables = {"device": device_tables(), "global": global_tables()}
if problems:
    sys.exit("\n".join(problems))
tables = {"_note": "Generated by _scripts/sync-settings.py, do not edit by hand", **tables}
part = TARGET.with_suffix(".part")
part.write_text(json.dumps(tables, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
os.replace(part, TARGET)
print(f"Wrote {sum(len(group['rows']) for group in tables['device'])} device rows and "
      f"{sum(len(group['rows']) for group in tables['global'])} global rows to {TARGET}")
