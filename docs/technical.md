---
layout: default
title: Technical
permalink: /docs/technical
description: Build MustardOS, set up a device of your own and change settings from the command line.
---

# **Technical**

- [Roux Builder](/docs/roux) builds MustardOS from source.
- [Adding a Device](/docs/technical/adding-a-device) lists the files and settings a new device needs.
- [Device Configuration](/docs/technical/device) lists every hardware setting.
- [Global Configuration](/docs/technical/global) lists every setting behind the menus.

## Where settings are

Each setting is a text file with one value in it. `screen/width` is the file `width` in the folder `screen`.

<div class="guide-paths" markdown="0">
    <div><code>/opt/muos/device/config</code><span><code>device</code>: the hardware of this device.</span></div>
    <div><code>/opt/muos/config</code><span><code>config</code>: choices made in the menus.</span></div>
    <div><code>/opt/muos/config/system</code><span><code>system</code>: the version and the state of the system.</span></div>
    <div><code>/opt/muos/kiosk</code><span><code>kiosk</code>: what Kiosk Mode hides. <code>1</code> hides an item.</span></div>
    <div><code>/opt/muos/capability</code><span>Features of this edition. A file holding <code>0</code> turns one off, such as <code>network</code> in Low Fat Mustard.</span></div>
</div>

## Open a command line

Use the [Virtual Terminal](/web/terminal), [Secure Shell](/web/ssh) or `adb shell`, with **USB Function** in Advanced
Settings set to **Android Debug Bridge**. Then load the settings functions:

```sh
. /opt/muos/script/var/config.sh
```

## Read a setting

```sh
GET_VAR "device" "screen/width"
GET_VAR "config" "visual/clock"
```

- `GET_VAR` prints the value, with nothing for a setting that is empty or missing.
- `READ_VAR WIDTH "device" "screen/width"` puts the value in `$WIDTH`, which is faster in scripts.
- Both read the first line only. Use `cat` for a list, which has one value on each line.

Show a whole group with its values, leaving out empty settings:

```sh
grep -r "" /opt/muos/config/visual
grep -r "" /opt/muos/device/config/battery
```

## Change a setting

```sh
SET_VAR "config" "visual/clock" 0
SET_VAR "device" "audio/max" 90
```

- `SET_VAR_DURABLE` takes the same words and waits until the value is on the card.
- `DEL_VAR "config" "visual/clock"` removes the setting. The menus then use their own default.
- `SET_VAR` holds one line. Write a list straight to its file:

```sh
cd /opt/muos/device/config/audio
printf '%s\n' "Left Speaker" "Right Speaker" >outputs
```

{: .warning }
Values are not checked when you set them. Note the old value first, so you can put it back.

## When a change takes effect

- Scripts read a setting each time they need it.
- The menus read settings when they start. Restart the device to be sure of a change:

```sh
/opt/muos/script/mux/quit.sh reboot frontend
```

- Brightness and volume have commands that also change the hardware:

```sh
/opt/muos/script/device/bright.sh 100
/opt/muos/script/device/audio.sh 40
```

- Changes to `device` settings are lost when you write a new image. Put lasting ones in the device's `settings.json` in
  [Roux](/docs/roux).

## Many settings at once

A profile is a text file with a `setting=value` line for each setting. Make one with the
[Profile Builder](/tools/profile-builder), or on the command line:

```sh
# Save the current settings
/opt/muos/script/system/profile.sh save /mnt/mmc/mine.conf "My Settings"

# Apply only the settings in the file
/opt/muos/script/system/profile.sh apply /mnt/mmc/mine.conf merge

# Go back to the settings from before
/opt/muos/script/system/profile.sh undo
```

`replace` in place of `merge` also returns every other setting to its default.
