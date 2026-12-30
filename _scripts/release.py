#!/usr/bin/env python3
import argparse
import json
import pathlib
import re
import sys
import textwrap
import urllib.error
import urllib.request

SITE = pathlib.Path(__file__).resolve().parent.parent
RELEASES = SITE / "_data/releases"
DEVICES = SITE / "_data/devices"
PAGES = SITE / "release"
API = "https://api.github.com"
EDITIONS = json.loads((SITE / "_data/editions.json").read_text())
TITLES = {"current": "Current", "archive": "Archive"}


def value(text, key):
    match = re.search(rf"^\s*{key}:[ \t]*(\S.*)?$", text, re.M)
    return (match.group(1) or "").strip().strip('"') if match else ""


def block(text, key):
    match = re.search(rf"^{key}:.*\n((?:[ \t]+.*\n|\n)*)", text, re.M)
    return match.group(1) if match else ""


def releases(kind):
    found = [path for path in RELEASES.glob("*.yml") if value(path.read_text(), "type") == kind]
    if len(found) > 1:
        sys.exit(f"More than one release is marked {kind}: {', '.join(path.stem for path in sorted(found))}")
    return found[0] if found else None


def tag(release, edition=None):
    text = release.read_text()
    name = f"{value(text, 'ver')}_{value(text, 'code').upper()}"
    if edition:
        return value(block(text, "tags"), edition["id"]) or name + edition["suffix"]
    return name


def titles():
    found = {}
    for path in DEVICES.glob("*.yml"):
        text = path.read_text()
        maker, name = value(text, "manufacturer"), value(text, "name")
        title = name if maker == "Generic" else f"{maker} {name}"
        found[title.replace(" ", "-").lower()] = path.stem
    return found


def device(name, edition, release, known):
    version = re.escape(value(release.read_text(), "ver"))
    match = re.fullmatch(rf"{edition['prefix']}_([^_]+)_{version}(?:_[0-9a-f]+)?\.img\.xz", name)
    if match:
        return known.get(match.group(1).lower(), match.group(1).lower())
    match = re.fullmatch(rf"{edition['prefix']}_([^_]+)_{re.escape(tag(release))}-.+\.img\.xz", name)
    return match.group(1).lower() if match else ""


def images(roux, release):
    compress = roux / "workspace/compress"
    found, known = {}, titles()
    for sums in [*compress.glob("SHA256SUMS"), *sorted(compress.glob("*/SHA256SUMS"))]:
        for line in sums.read_text().splitlines():
            checksum, name = line.split(maxsplit=1)
            name = name.lstrip("*")
            for edition in EDITIONS:
                match = device(name, edition, release, known)
                if match and (sums.parent / name).is_file():
                    found.setdefault(match, {})[edition["id"]] = (checksum, sums.parent / name)
    return found


def uploads(release):
    repo = value((SITE / "_config.yml").read_text(), "release_url").removeprefix("https://github.com/").removesuffix("/releases")
    found, notes, known = {}, [], titles()
    for edition in EDITIONS:
        name = tag(release, edition)
        try:
            with urllib.request.urlopen(f"{API}/repos/{repo}/releases/tags/{name}", timeout=20) as reply:
                page = json.load(reply)
        except urllib.error.HTTPError as error:
            if error.code != 404:
                sys.exit(f"GitHub did not answer: {error}")
            notes.append(f"{name} does not exist")
            continue
        except OSError as error:
            sys.exit(f"GitHub did not answer: {error}")
        if page["prerelease"]:
            notes.append(f"{name} is still a pre-release")
        for asset in sorted(page["assets"], key=lambda item: item["created_at"]):
            match = device(asset["name"], edition, release, known)
            checksum = (asset.get("digest") or "").removeprefix("sha256:")
            if match and checksum:
                found.setdefault(match, {})[edition["id"]] = (asset["name"], asset["size"], checksum)
    return found, notes


def show(title, items):
    if items:
        print(f"\n{title}")
        print(textwrap.fill(", ".join(items), 78, initial_indent="  ", subsequent_indent="  ", break_on_hyphens=False))
    return len(items)


def check(roux):
    release = releases("progress") or releases("current")
    text = release.read_text()
    waiting = value(text, "type") == "progress"
    print(f"{value(text, 'ver')} {value(text, 'code')} is {'in progress' if waiting else 'the current release'}")

    page = [f"no {key}" for key in ("summary", "highlights", "contributors", "changes") if not block(text, key).strip()]
    song = block((SITE / "_data/release_songs.yml").read_text(), f'"{release.stem}"')
    page += [f"no song {key}" for key in ("song", "artist", "youtube") if not value(song, key)]
    missing = show("Release page", page)

    devices = sorted(path for path in DEVICES.glob("*.yml") if not value(path.read_text(), "secret"))
    ready, (online, notes) = images(roux, release), uploads(release)
    for edition in EDITIONS:
        key = edition["id"]
        built = {name: items[key] for name, items in ready.items() if key in items}
        sent = {name: items[key] for name, items in online.items() if key in items}
        missing += show(f"{edition['name']}: to build", [path.stem for path in devices if path.stem not in built and path.stem not in sent])
        missing += show(f"{edition['name']}: to upload", [name for name in built if name not in sent])
        missing += show(f"{edition['name']}: upload differs from Roux", [
            name for name, (checksum, _) in built.items() if name in sent and sent[name][2] != checksum
        ])
    missing += show("On GitHub", notes)
    if not waiting:
        missing += show("Devices to update with the downloads command", [
            path.stem for path in devices if entry(online.get(path.stem, {})) != block(path.read_text(), "downloads")
        ])

    if not missing:
        print("\nNothing is missing")


def entry(items):
    return "".join(
        f"  - edition: {edition['id']}\n    file: {items[edition['id']][0]}\n    size: {items[edition['id']][1]}\n    hash: {items[edition['id']][2]}\n"
        for edition in EDITIONS if edition["id"] in items
    )


def write(path, items):
    text = re.sub(r"^downloads:.*\n(?:[ \t]+.*(?:\n|$)|\n)*", "", path.read_text(), flags=re.M).rstrip("\n") + "\n"
    path.write_text(text + (f"downloads:\n{entry(items)}" if items else ""))


def redirect(name, title, old, new):
    (PAGES / "moved" / name).write_text(
        f"---\nlayout: redirect\ntitle: {title}\npermalink: {old}\nredirect_to: {new}\n"
        "nav_exclude: true\nsitemap: false\nsearch_exclude: true\n---\n"
    )


def move(release, old, new):
    text = release.read_text()
    release.write_text(re.sub(r"^type: .*$", f"type: {new}", text, count=1, flags=re.M))
    source = PAGES / old / f"{release.stem}.md"
    page = source.read_text().replace(f"/release/{old}/", f"/release/{new}/")
    page = re.sub(r"^parent: .*$", f"parent: {TITLES[new]}", page, count=1, flags=re.M)
    (PAGES / new / source.name).write_text(page)
    source.unlink()

    target = f"/release/{new}/{release.stem}"
    for path in (PAGES / "moved").glob("*.md"):
        text = path.read_text()
        if value(text, "redirect_to") == f"/release/{old}/{release.stem}":
            path.write_text(re.sub(r"^redirect_to: .*$", f"redirect_to: {target}", text, flags=re.M))
    redirect(f"{release.stem}_{old}.md", value(page, "title"), f"/release/{old}/{release.stem}", target)


def publish():
    release = releases("progress")
    if not release:
        sys.exit("No release is in progress")
    current = releases("current")
    if current:
        move(current, "current", "archive")
    move(release, "progress", "current")
    for path in DEVICES.glob("*.yml"):
        write(path, {})


def downloads():
    release = releases("current")
    online, _ = uploads(release)
    show("Files with no device on the website", [name for name in sorted(online) if not (DEVICES / f"{name}.yml").is_file()])
    for path in DEVICES.glob("*.yml"):
        write(path, online.get(path.stem, {}))


parser = argparse.ArgumentParser(description="Check or publish a MustardOS release on the website")
parser.add_argument("action", nargs="?", choices=("check", "publish", "downloads"), default="check")
parser.add_argument("--roux", type=pathlib.Path, default=SITE.parent / "roux", help="the Roux folder that built the images")
options = parser.parse_args()
if options.action == "publish":
    publish()
elif options.action == "downloads":
    downloads()
check(options.roux)
