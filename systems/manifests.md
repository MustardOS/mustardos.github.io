---
layout: default
title: Core Assign Reference
permalink: /systems/manifests
parent: Systems
nav_order: 2
---

# **Core Assign Reference**

MustardOS describes each system and the cores that can run it in a file of its own, named after the system key and
kept in a folder named after its namespace, such as `Atari/Atari 2600.json` or `Nintendo/Nintendo Game Boy.json`,
under `/opt/muos/share/info/manifest/core`. The namespace is the group shown before the system picker, such as
`Nintendo` or `Early Consoles`. Each system lists its Libretro cores, which run through Pickles or RetroArch, and its
External emulators, which include standalone emulators, engines, readers, media players and other launchers.

## User files

Custom system files belong in namespace folders under `MUOS/info/manifest/core` on user storage. MustardOS binds this
folder to `/run/muos/storage/info/manifest/core` while the system is running.

1. A readable user file containing a JSON object replaces the bundled file with the same name, whichever namespace
   folder it is in. The system then appears in the namespace of the user file's folder.
2. A user file with a new name adds a system.
3. A missing or invalid user file falls back to the bundled file, and every other system keeps using its bundled file.

Only the systems you change need a file of their own, so the rest keep following updates. A bundled system cannot be
removed this way. A single `core.json` of your own from an older release is split into system files at the next boot,
keeping only the systems that differ from the bundled ones, and the old file is renamed to `core.json.old`. System
files sitting directly in `MUOS/info/manifest/core` are moved into the namespace folder their `namespace` field names
in the same way. Files named
`libretro.json` or `external.json` from older releases are no longer read. MustardOS also generates `assign.json` in
`MUOS/info/manifest` to match folder names to systems; do not edit that generated file by hand.

[Open the Core Assign Editor]({{site.baseurl}}/tools/core-assign-editor){: .btn .btn-primary }

The editor runs locally, preserves fields it does not recognise, validates the common schema and downloads each
system as its own file without sending anything to a server. Open the standard systems to begin from the current
definitions.

## Restoring the bundled definitions

When a system stops working after a change of your own, or cores you expect are missing, run **Refresh Core
Definitions** from the [Task Toolkit]({{site.baseurl}}/tasks). It moves your own system files to a dated folder in
`MUOS/info/manifest-backup` and rebuilds the assignments from the bundled files. Copy a file back into
`MUOS/info/manifest/core` when you want to use it again.

## Contributing a system

[Roux]({{site.baseurl}}/docs/roux) builds MustardOS and holds the definitions that come with it. Each core has
a `manifest.json` in `packages/files/libretro/<core>`, which lists the systems it plays:

```json
{
  "outputs": ["mgba_libretro.so"],
  "systems": {
    "Nintendo": {
      "Nintendo Game Boy Color": {
        "libretro": {
          "mgba": {"name": "mGBA", "core": "mgba_libretro.so", "config": "mGBA"}
        }
      }
    }
  }
}
```

- The first level under `systems` is the namespace, and the second is the system key.
- The full definition of a system, with its `catalogue`, `friendly` and other keys below, belongs in the manifest of
  its default core. Every other core adds only its own entry, as above.
- Systems that only run in a standalone emulator are defined in the
  [internal repository](https://github.com/MustardOS/internal), under `share/emulator`.
- `./roux add-core` creates the recipe and manifest from the GitHub address of a core and the system it plays, and
  `./roux check-cores` checks every definition.

Roux joins these into one file for each system when it builds an image. Renaming a system key renames the system, and
existing assignments keep using the old key.

## System object

This is `Game Engine/ScummVM.json`:

```json
{
  "catalogue": "ScummVM",
  "lookup": 0,
  "default": "scummvm",
  "runtime": "external",
  "friendly": ["scummvm", "scumm"],
  "bios": [],
  "libretro": {
    "scummvm": {"name": "ScummVM", "core": "scummvm_libretro.so", "launcher": "scummvm.sh"}
  },
  "external": {
    "scummvm": {"name": "ScummVM", "core": "ext-scummvm", "launcher": "scummvm.sh"}
  }
}
```

| Key | Required | Meaning |
|---|:---:|---|
| `catalogue` | Yes | Name shown in the system picker, and the folder under `MUOS/info/catalogue` used for artwork and metadata. Falls back to the system key when empty. Keep it first in the file. |
| `lookup` | Yes | `1` enables friendly content-name lookup for the assignment, `0` keeps filenames. |
| `default` | Yes | Core key used by automatic assignment. It is read from `external` when `runtime` is `external`, and from `libretro` otherwise. |
| `runtime` | No | Runtime that automatic assignment tries first: `pickles`, `retroarch` or `external`. Without it, Pickles is tried first, then RetroArch, then External. If the default core is not available on a device, the next runtime is used. |
| `friendly` | Yes | Normalised folder aliases used to build automatic assignments. |
| `bios` | Yes | BIOS filename and MD5 hash records. Use an empty array when no BIOS is listed. |
| `libretro` | One of | Libretro cores for Pickles and RetroArch, keyed by core key. |
| `external` | One of | External emulators, keyed by core key. |
| `governor` | No | System-level performance level used when a core does not set one: `automatic`, `powersave`, `efficient`, `balanced`, `responsive`, `turbo` or `extreme`. |
| `control` | No | System-level control profile used when a core does not set one. |

A system needs at least one core in `libretro` or `external`. The same core key may appear in both groups, as
`scummvm` does above, because the stored assignment prefix says which group it belongs to.

Friendly aliases must be unique after normalisation. Existing entries in the generated assignment index are kept
when a later alias collides.

## Libretro core object

Entries in the `libretro` group.

```json
"mgba": {
  "name": "mGBA",
  "core": "mgba_libretro.so",
  "bios_required": 0,
  "governor": "extreme"
}
```

| Key | Required | Meaning |
|---|:---:|---|
| `name` | Yes | Name shown in Core Assignment. Falls back to the core key when empty. |
| `core` | Yes | Shared object filename installed in the Libretro core folder. |
| `bios_required` | No | `1` marks BIOS as required, `0` or an omitted key does not. |
| `launcher` | No | Special launch script. Libretro entries use `general.sh` when this is omitted. |
| `governor` | No | Core-level performance level. This takes priority over the system value. Older governor names still work: `performance` runs as Extreme and any other governor apart from `powersave` runs as Automatic. |
| `control` | No | Core-level control profile. This takes priority over the system value. |
| `config` | No | Name of the folder RetroArch keeps this core's overrides and remaps in, which is the core's own name inside RetroArch. When another system file already sets it for the same core, that value is used. Otherwise it falls back to the `core` filename without `_libretro.so`. |
| `prep` | No | Executable preparation step run before the launcher. |
| `done` | No | Executable cleanup step run after a successful launch. |

Stored Pickles assignments are prefixed with `mu-`. RetroArch assignments keep the core key without a prefix. The
prefix selects the player and is not part of the core key in the JSON file.

## External emulator object

Entries in the `external` group.

```json
"azahar - standalone": {
  "name": "Azahar - Standalone",
  "core": "ext-azahar",
  "launcher": "azahar.sh",
  "require": {
    "device": ["rg-vita-pro"]
  }
}
```

External entries require `name`, `core` and `launcher`. They also accept `bios_required`, `extra`, `governor`,
`control`, `prep` and `done`.

The optional `require` object limits visibility. Supported facts are:

| Fact | Values |
|---|---|
| `device` | One or more internal board names. |
| `arch` | One or more of `aarch64`, `armhf`, `x86_64`, `x86` or `riscv64`. The older names `arm32` and `x64` still match `armhf` and `x86_64`. |

Each fact is an array. A core is shown when the current device matches one of the values for every recognised fact.
External stored assignments use the `ext-` prefix.

## Launcher resolution

Launch scripts are searched in `/opt/muos/script/launch` first, followed by the shared launch folder. Runtime
prefixes are added automatically: `mu-` for Pickles, `lr-` for RetroArch and `ext-` for external launchers.

Content can override the selected launcher. Override priority is content, core, folder, then the system file
launcher. The launch process also applies performance, control, display, audio and visual runtime files before starting
content, then restores the device state when the launcher returns.

## Safe editing checklist

- Keep system keys and core keys stable after release. Assignments store these identifiers.
- Keep `default` pointed at a core in the group that `runtime` selects.
- Use exact BIOS filenames and 32-character MD5 hashes.
- Give every external entry a resolvable launcher.
- Regenerate the assignment index and catalogue folders after changing system aliases or catalogue names.
- Install each finished system file in `MUOS/info/manifest/core`, then reboot the device.
- Test automatic assignment, manual assignment, Pickles, RetroArch and external launch cleanup on a device.
