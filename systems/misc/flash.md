---
layout: default
title: Adobe Flash
permalink: /systems/misc/flash
parent: Miscellaneous
grand_parent: Systems
manifest: "Adobe Flash"
---

# **Adobe Flash**

Flash games and movies are `.swf` files, and Feather is our own core for playing them. It runs on
[Ruffle](https://ruffle.rs/) and comes with the Full Release on every device except the A30,
RG300X and RG35XX OG.

{% include emulator_table.html system=page.manifest %}

## Where should I put my games?

Put your `.swf` files in a folder named `Flash` inside your `ROMS` folder, and MustardOS assigns the system for you.

Some games load pictures, sounds or levels from other files. Keep those beside the `.swf`, with the same names and
folders they had on the website they came from. Feather never uses the internet, so a game that needs a server will not
work.

```
.
└─ roms
   └── Flash
       ├── Game.swf
       ├── Game.swf.json
       └── levels
           └── level1.swf
```

## Games that check their website

Some games only start on the website they were made for, or expect settings from the page around them. You can give them
both in a text file named after the game with `.json` on the end, so `Game.swf` uses `Game.swf.json`:

```json
{
  "url": "https://example.com/games/game.swf",
  "parameters": {"level": "1"}
}
```

Leave out either line if the game does not need it. MustardOS keeps this file out of the content list.

## Controls

| Button               | Sends                                                 |
|:---------------------|:------------------------------------------------------|
| D-pad                | Arrow keys                                            |
| Left and Right Stick | Move the pointer                                      |
| A                    | X                                                     |
| B                    | Space                                                 |
| X                    | C                                                     |
| Y                    | Z                                                     |
| L1                   | Shift                                                 |
| R1                   | Left click                                            |
| L2                   | Escape                                                |
| R2                   | Right click                                           |
| L3                   | Left click                                            |
| Select               | Switches the D-pad between arrow keys and the pointer |
| Start                | Enter                                                 |

On a device without sticks, press **Select** to move the pointer with the D-pad. You can change every button, the D-pad
and both sticks in the **Core Options**. A touch screen, mouse or keyboard works too.

## Saving

Games that save by themselves keep their progress. Save states are not supported.

## When a game runs slowly

Flash games were made for computers, and demanding ones run well below full speed on a handheld. These two **Core
Options** can help:

| Option                 | Choices                 | Default  | What to try                                     |
|:-----------------------|:------------------------|:---------|:------------------------------------------------|
| Largest picture        | 320x240 to 1920x1080    | 640x480  | A smaller size, then start the game again       |
| Skip drawing when slow | Enabled, Disabled       | Disabled | Enabled keeps the sound and game speed steadier |
