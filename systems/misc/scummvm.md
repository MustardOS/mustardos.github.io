---
layout: default
title: ScummVM
permalink: /systems/misc/scummvm
parent: Miscellaneous
grand_parent: Systems
manifest: "ScummVM"
---

# **ScummVM**

![](../assets/images/scummvm__modern_remastered__logo.png)

{% include emulator_table.html system=page.manifest %}

## ScummVM (standalone) keys

| Button                        | Action             |
|:------------------------------|:-------------------|
| Left Stick                    | Move virtual mouse |
| D-pad (Stickless devices only) | Move virtual mouse |
| R1                            | Slow Virtual Mouse |
| A                             | Interact           |
| Y                             | Skip Cutscene      |
| Select                        | Virtual Keyboard   |
| Start                         | Menu               |

## Where should I put my games?

ScummVM game files should all be in their own folder inside your main ScummVM folder inside your MustardOS `ROMS`
folder.  
For example:
```roms/ScummVM/.Day of the Tentacle```

## Creation of files to run ScummVM content

ScummVM determines which game it is launching by using a special text file named after the folder the game files
exist in.  
Assume you have your game files for **Day of the Tentacle** in the following folder.

```
.
└─ roms
   └── SCUMMVM
       └── .Day of the Tentacle
```

You would now need to create a file named `Day of the Tentacle.scummvm`  
From MustardOS Pixie onwards this file should be an empty file.  
ScummVM works out which game is in the folder by itself.  

For MustardOS versions prior to Pixie this text file needs to contain the **Full Game ID** for the game you are trying to add.  
In our example the file would contain `scumm:tentacle`  
For a list of all possible Game IDs please see [ScummVM Game IDs](https://www.scummvm.org/compatibility)

## How can I hide the game files folder?

OK, so now that you have set that up, you no longer want to see the Day of the Tentacle folder in the games list. That is
easy. MustardOS hides any folder with a name starting with `.` or `_`. So simply rename that folder
to `.Day of the Tentacle` or `_Day of the Tentacle`.

## Example layout of a ScummVM game

```
.
└─ roms
   └── SCUMMVM
       ├── .Day of the Tentacle
       │   └── <game files here>
       └── Day of the Tentacle.scummvm
```

## Known issues with standalone ScummVM

- Native mouse movement for the D-pad is not working. On devices without sticks, MustardOS swaps the
  D-pad and stick instead.
- Menu cursor in games that require OpenGL (Grim Fandango, Thimbleweed Park) is invisible. This can be fixed by forcing
  the Software renderer, but performance is much worse.
