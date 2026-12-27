---
layout: default
title: Folder Launch Files
permalink: /installation/launch-files
nav_order: 12
parent: Installation
---

# **Folder Launch Files**

Some content is more than one file. A PICO-8 game can span many carts, a DOS game sits in a folder full of data, and a
ScummVM game needs every file beside it. Browsing into the folder and picking the right file each time is tedious, and
renaming things to suit the frontend can break the game.

A folder launch file solves this. You choose which file in a folder starts the game, and from then on Explore
shows the whole folder as a single item that launches that file directly.

<div class="guide-grid" markdown="0">
    <div class="guide-card">
        <span class="guide-title">Before</span>
        <span class="guide-text">Explore shows <code>Poom</code> as a folder. Opening it lists every cart,
            and you have to remember which one starts the game.</span>
        <div class="guide-tags"><span>poom_0.p8</span><span>poom_1.p8</span><span>poom_2.p8</span><span>poom_3.p8</span></div>
    </div>
    <div class="guide-card">
        <span class="guide-title">After</span>
        <span class="guide-text">Explore shows <code>Poom</code> as one game. Pressing <strong>A</strong> on it
            starts <code>poom_0.p8</code>, and the other carts stay in the folder for the game to load.</span>
        <div class="guide-tags"><span>Poom</span></div>
    </div>
</div>

## Why use it

- The folder keeps its original name and layout.
- The folder appears as one tidy item in your lists, named after the folder.
- History, collections, play time and core assignment all follow the real file, so they behave exactly as they do for
  any other content.
- Nothing is written into your `ROMS` folders.
- The setting is stored with your other personal data, so it is included in backups and can live on SD2.

## Setting a launch file

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Open</strong>Open the game's folder in <strong>Explore</strong>.</div>
    <div class="guide-step"><strong>Highlight</strong>Highlight the file that starts the game.</div>
    <div class="guide-step"><strong>Set</strong>Press <strong>MENU</strong> and choose <strong>Set Launch
        File</strong>.</div>
</div>

Explore returns to the folder above, with the new item highlighted. Press **A** on it to launch the game.

### Which file to choose

Choose the file you would normally pick to start the game yourself:

| Content          | Usual launch file                                                     |
|:-----------------|:----------------------------------------------------------------------|
| PICO-8 multicart | The first cart, often ending in `_0.p8` or named after the game       |
| DOS game         | The game's `.exe` or `.bat` file, such as `DOOM.EXE`                  |
| Multi-disc game  | The `.m3u` playlist when the folder has one, otherwise the first disc |

{: .note }
> **Set Launch File** is offered for files inside any folder below `ROMS`. It is not offered for files sitting directly
> in the `ROMS` folder itself, as that would turn your whole content list into a single item.

## Opening the folder again

When you want to add, update or remove files inside the folder, highlight the item, press **MENU** and choose
**Open Folder**. Press **B** from inside the folder to return to the item.

**Open Folder** also works for folders that already open as a single game through the naming rules described below.

## Clearing a launch file

Highlight the item, or the chosen file inside the folder, press **MENU** and choose **Clear Launch File**. The folder
goes back to opening as an ordinary folder.

When kiosk mode locks **Content Options**, both **Set Launch File** and **Clear Launch File** are hidden. **Open
Folder** remains available.

## Where the setting is stored

Each launch file is a small text file under `MUOS/info/launch`, named after the folder's path below `ROMS` with `.cfg`
added. It contains one line, which is the name of the file to launch.

| Content folder        | Launch setting                     | Contents     |
|:----------------------|:-----------------------------------|:-------------|
| `ROMS/PICO-8/Poom`    | `MUOS/info/launch/PICO-8/Poom.cfg` | `poom_0.p8`  |
| `ROMS/DOS/Doom`       | `MUOS/info/launch/DOS/Doom.cfg`    | `DOOM.EXE`   |

The folder is identified by its path below `ROMS`, so it is recognised on either card. You can
also create these files yourself on a computer, as long as the file named inside is in that folder.

- **Storage** lists the location as **Folder Launch Files**, so it can be moved to SD2 with your other personal data.
- **Backup** includes **Folder Launch Files** in its **Content** section.

## Naming

The item shows the folder's name, so name the folder the way you want the game to appear in your lists.

## Folders that already launch as one game

MustardOS already treats a folder as a single game in these cases, without any launch file:

- The folder holds a file with the same name as the folder, such as `Game.zip/Game.zip`.
- The folder holds a `.m3u`, `.cue`, `.gdi` or `.scummvm` file with the same name as the folder.
- The folder's own name ends in `.scummvm`, `.doom` or `.wolf`, such as `Monkey Island.scummvm`. MustardOS places an
  empty file with the same name inside the folder to mark it.

These rules continue to work as before. A launch file gives the same result without renaming anything, and it takes
priority when both apply.
