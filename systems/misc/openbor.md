---
layout: default
title: OpenBOR
permalink: /systems/misc/openbor
parent: Miscellaneous
grand_parent: Systems
manifest: "OpenBOR"
---

# **OpenBOR**

OpenBOR games are `.pak` files, and the AnyBOR core plays them. It comes with the Full Release on every device
except the A30, RG300X and RG35XX OG.

{% include emulator_table.html system=page.manifest %}

## Where should I put my games?

Put your `.pak` files in a folder named `OpenBOR` inside your `ROMS` folder, and MustardOS assigns the system for you.

## When a game does not work properly

OpenBOR changed a lot over the years, and each game was made for the version of its time. AnyBOR picks a version
for you. If a game looks or plays wrong, turn off the automatic choice in the **Core Options** and choose a
version yourself.

## Saves from older releases

Earlier releases played these games in standalone OpenBOR emulators. AnyBOR does not use their saves. They stay on your
SD card in `MUOS/save/file/OpenBOR-Ext`.
