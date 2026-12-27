---
layout: default
title: Friendly Names and Tags
permalink: /installation/names
nav_order: 11
parent: Installation
---

# **Friendly Names and Tags**

MustardOS can replace technical folder and file names with friendlier labels without renaming the original content.
The files live under `MUOS/info/name` on user storage. MustardOS checks USB storage, SD2 and SD1 in that order, then
uses its bundled information when no user file is available.

[Open the Name Lookup Editor]({{site.baseurl}}/tools/name-lookup-editor){: .btn .btn-primary }

The editor runs entirely in your browser. It can create or update the JSON formats on this page and downloads the
finished file to your computer.

## Friendly folders

`folder.json` maps the real folder name to the label shown in Explore. Keys are lowercase.

```json
{
  "nintendo entertainment system": "Nintendo Entertainment System",
  "sfc": "Super Nintendo Entertainment System"
}
```

Friendly folder display must also be enabled in the frontend settings.

## Global game names

`global.json` renames content in every folder.

- Each key is the content file name without its final extension.
- Each value is the name shown in the content list.
- Write every key in lowercase.
- `SMSmemtest.sms` uses the key `smsmemtest`.
- Entries in this file override the internal lookup table.

```json
{
  "f-zero - maximum velocity (usa, europe)": "F-Zero: Maximum Velocity",
  "smsmemtest": "Sega Master System Memory Test"
}
```

## Names for one content folder

A folder file renames content in one folder only.

- Name the file after the content folder.
- Content in `ROMS/GBA` uses `GBA.json`.
- Content in `ROMS/Karashi Test` uses `Karashi Test.json`.
- Match the folder name exactly, including capitals and spaces.
- Keep the file in `MUOS/info/name` next to `global.json`.
- Keys follow the same lowercase format as `global.json`.

A folder file replaces `global.json` for that folder.

- MustardOS ignores `global.json` in any folder that has its own file.
- Copy any global names you still want into the folder file.
- Content without an entry falls back to the internal lookup table.
- Content without any match shows its original file name.

## Which name is shown

MustardOS checks these sources in order for each piece of content.

1. The folder file, such as `GBA.json`.
2. `global.json`, when no folder file exists.
3. The internal lookup table.
4. The original file name.

## Tags

`tag.txt` is a plain-text list with one tag on each line. Tags are available when organising content collections.
This format does not require JSON, so it is best edited with an ordinary text editor.

## Safe editing

- Keep each JSON file as one flat object containing string keys and string values.
- Avoid duplicate keys; the final duplicate silently wins in many JSON readers.
- Save files as UTF-8.
- Keep a copy of your working file before replacing it on storage.
- Restart the frontend after changing lookup files so every list is rebuilt consistently.
