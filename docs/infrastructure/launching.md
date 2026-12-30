---
layout: default
title: Frontend and Launching
parent: How MustardOS Works
permalink: /docs/infrastructure/launching
nav_order: 4
---

# **Frontend and Launching**

## Frontend modules

The frontend is a collection of small programs that share display, input, configuration and storage libraries. Each
screen is a module whose name starts with `mux`:

<div class="guide-paths" markdown="0">
    <div><code>muxlaunch</code><span>The Main Menu.</span></div>
    <div><code>muxplore</code><span>Explore.</span></div>
    <div><code>muxconfig</code><span>Configuration.</span></div>
</div>

Themes use the active module name to pick a screen specific scheme, wallpaper, static image, font and glyph set. The
[Grand Tour]({{site.baseurl}}/tour) documents every visible module and its controls, and
[Theme Structure]({{site.baseurl}}/themes/structure) explains how module names map to theme assets.

## Content and core assignment

Explore finds content on mounted storage. Core Assignment connects a file or folder to a system and a way to
launch it. The system manifests provide the available Pickles, RetroArch and external choices, along with the
catalogue name, folder aliases, BIOS records and optional performance or control settings.

## Archived content

A whole system can live in one archive in the `ROMS` folder, such as `ROMS/gba.zip`. Explore shows it as a folder with
the system's friendly name, and you can browse the folders and games inside and launch them like any other.

<div class="guide-paths" markdown="0">
    <div><code>ROMS/gba.zip</code><span>Shown as Nintendo Game Boy Advance, with everything inside it listed.</span></div>
    <div><code>ROMS/gba/Advance Wars.zip</code><span>An archive inside a system folder is a single game. Name it after
        the game inside, and add any patches with the same name.</span></div>
    <div><code>ROMS/Advance Wars.zip</code><span>An archive in <code>ROMS</code> with any other name is a single game
        too.</span></div>
</div>

- Name a system archive the way you would name its folder, such as `gba`, `Game Boy Advance` or
  `Nintendo - Game Boy Advance`. Explore only opens it as a folder when it recognises the system.
- System archives can be `.zip` or `.7z`. Formats that compress everything as one stream, such as `.tar.xz`, aren't
  shown as folders, because reaching a game near the end means decompressing everything before it.
- Make `.7z` archives with solid compression off (`7z a -ms=off`). A solid `.7z` still works, but each launch is slower.
- Launching a game takes it and any files named after it, such as patches or a `.cue` and its tracks, out to
  `MUOS/cache/archive` on the same SD card. Launching the same game again uses that copy, and launching another
  replaces it.
- Some standalone emulators keep their saves beside the game. Those saves would land in the cache and be lost on the
  next launch, so keep games for those emulators out of system archives.

## What happens when you launch

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Resolve settings</strong>Content and folder specific settings are worked out.</div>
    <div class="guide-step"><strong>Prepare</strong>The short-lived runtime state is written.</div>
    <div class="guide-step"><strong>Choose the player</strong>The assigned launcher is selected.</div>
    <div class="guide-step"><strong>Track</strong>Activity tracking starts when it is enabled.</div>
    <div class="guide-step"><strong>Play</strong>The content is handed to the selected player.</div>
    <div class="guide-step"><strong>Clean up</strong>The performance level, controls, display mode, audio route and LEDs are restored.</div>
</div>

[Core Assignment]({{site.baseurl}}/systems/cores) covers this from the user side, and the
[Core Assign Reference]({{site.baseurl}}/systems/manifests) covers the developer schema and how launches are resolved.
