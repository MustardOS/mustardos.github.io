---
layout: default
title: Adding a Device
parent: Technical
permalink: /docs/technical/adding-a-device
nav_order: 2
description: The files and settings a new device needs in Roux, Internal and the frontend.
---

# **Adding a Device**

MustardOS runs on Linux handhelds that start from an SD card. You need the stock card and [Roux](/docs/roux).

## Create it in Roux

Run `./roux devices` to find a device with the same chip, and use its platform in place of `a133` below.

```sh
# Read the stock card into a base kit
./roux base rip MY-HANDHELD /dev/sdX

# Create the device, and list what it still needs
./roux device add MY-HANDHELD a133

# Show every setting it ends up with
./roux device settings MY-HANDHELD

# Build an image, then write it to a spare card
./roux image MY-HANDHELD
./roux flash MY-HANDHELD /dev/sdX
```

{: .warning }
`flash` replaces everything on the card. Keep the stock card as it is.

## Files to fill in

In Roux, under `device/my-handheld`:

<div class="guide-paths" markdown="0">
    <div><code>device.conf</code><span>The platform, the name and how the image is made.</span></div>
    <div><code>settings.json</code><span>The hardware settings that differ from other devices.</span></div>
    <div><code>files</code><span>The kernel, modules and other files to copy onto the device.</span></div>
    <div><code>boot</code><span>Sources for the kernel and boot parts.</span></div>
    <div><code>base</code><span>The stock partitions, written by <code>base rip</code>.</span></div>
</div>

In Internal:

<div class="guide-paths" markdown="0">
    <div><code>device/my-handheld/control</code><span>Button maps for the emulators.</span></div>
    <div><code>share/hotkey/volume.json</code><span>The device list. The volume buttons do nothing without it.</span></div>
    <div><code>script/device/my-handheld</code><span>Optional scripts: <code>module_hook.sh</code> while modules load,
        <code>suspend_hook.sh</code> around sleep and <code>bootlogo.sh</code> to change the boot logo.</span></div>
</div>

In the frontend:

<div class="guide-paths" markdown="0">
    <div><code>common/platform/board.c</code><span><code>board_table</code>: the device name and its button devices.</span></div>
    <div><code>input/devices/evdev/portable.c</code><span><code>portable_profiles</code>: the button layout, with <code>board/muinput</code> set to <code>1</code>.</span></div>
</div>

A new chip also needs a folder in `device/platform` with a `platform.conf`, and its graphics files in
`packages/files/vendor`. A new screen size needs a theme layout and boot logo of that size. The
[Roux guides](https://github.com/MustardOS/roux#guides) cover both.

## Write settings.json

```json
{
  "board": {
    "name": "my-handheld",
    "network": 1,
    "stick": 2
  },
  "screen": {
    "width": 640,
    "height": 480
  },
  "audio": {
    "outputs": ["Left Speaker", "Right Speaker"]
  }
}
```

- Values are whole numbers, text or lists.
- Roux reads `device/common`, then the platform, then the device. The last one to set something wins.
- `""` clears a setting from an earlier file.
- `./roux check-devices` finds mistakes in every device.

## Settings every device needs

These have no default.

{% include needed_settings.html needed="always" %}

## Settings most devices need

Leave out the ones for hardware the device does not have.

{% include needed_settings.html needed="usually" %}

[Device Configuration](/docs/technical/device) has the rest, with an example from a finished device for each.

## Lines in device.conf

Only `DEVICE_PLATFORM` is required.

| Line | What it sets |
|---|---|
| `DEVICE_PLATFORM` | Folder in `device/platform` to use |
| `DEVICE_TITLE` | Maker and model, for the file name of a release |
| `DEVICE_BOOT_PARTITION` | Boot partition, by label or number |
| `DEVICE_BOOT_FILES` | Files to copy there from `files/package`, as `NAME` or `NAME:PATH` |
| `DEVICE_BOOT_REQUIRED` | `yes` stops the build when one is missing |
| `DEVICE_BOOT_LOGO` | Where to write the boot logo in that partition |
| `DEVICE_BOOT_CHARGE` | Where to write the charging logo |
| `DEVICE_RESOURCE_DTB` | Device trees for a Rockchip `resource` partition |
| `PLATFORM_VULKAN` | `yes` or `no`, when it differs from the platform |
