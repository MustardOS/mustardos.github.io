---
layout: default
title: Sega Saturn
parent: Home Console
grand_parent: Systems
permalink: /systems/homeconsole/saturn
manifest: "Sega Saturn"
---

# **Sega Saturn**

{% include emulator_table.html system=page.manifest %}

## Yabadabadoo

Yabadabadoo is the default Sega Saturn core and runs in Pickles. It needs a real Saturn BIOS in `MUOS/bios`, named
`saturn_bios.bin`, `sega_101.bin` (Japan) or `mpr-17933.bin` (USA and Europe). Without one, Pickles stops at launch
and lists the files it needs. It uses the Extreme performance level by default, as Saturn emulation is demanding on these
devices.

Some games, such as The Legend of Oasis, only show their sprites when the **VDP1 Frame Change** core option is set to
**VBlank End**. Others, such as Doom, need the default of **VBlank Start**. Games known to need the change are set
automatically by [Optimised Profiles](/systems/optimised), and any other game can be changed in the Pickles core options.
