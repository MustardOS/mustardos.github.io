---
layout: default
title: Fixing Problems
permalink: /installation/problems
nav_order: 3
parent: Installation
description: What to try when a device will not start, content is missing, a game will not run or Wi-Fi will not connect.
---

# **Fixing Problems**

Find what is happening below and try the steps in order. If nothing helps, [ask for help](#asking-for-help) and the
crew will take a look with you.

## Starting up

### The device will not start from a new card

- Check that you downloaded the image for your exact device from [Supported Devices](/devices).
- Flash the card again with Raspberry Pi Imager, Rufus or USBImager. Balena Etcher has caused repeated bad flashes.
- Try another card. A quality card of 8GB or larger avoids most problems, and Samsung and SanDisk both work well.

The [Install Guide](/installation/install) goes through flashing step by step.

### The RGB30 screen stays blank

This can happen the first time you turn it on. The backlight is on, but nothing appears. Leave it for a minute, then
press the hard reset button.

### It is stuck on Factory Reset

Leave it for 5 to 10 minutes before pressing reset, because preparing a large card takes a while. Please tell us on the
[Community Forum](https://community.muos.dev) if it never finishes.

### It started in safe mode

MustardOS does this after the frontend fails to start twice in a row. Optional services are skipped and your last game
is not opened, so you can undo the setting you changed last. The next reboot goes back to normal.

### The screen is frozen

| What to do                   | Buttons                |
|:-----------------------------|:-----------------------|
| Close the game or app        | **R2 + SELECT + B**    |
| Reboot safely                | **L2 + R2 + START**    |
| Shut down safely             | **L2 + R2 + SELECT**   |

You can also reboot from **System Information** in the [Web Dashboard](/web/dashboard).

## Games and content

### Content is missing from Explore

- Press **SELECT** in Explore to refresh the list.
- Check that it is inside `ROMS` on SD1, SD2 or USB storage.
- Discs and tracks named in a playlist are hidden, so only the playlist shows. Turn on **Show Hidden Content** in
  Customisation to see everything.

### A folder opens with the wrong core, or no core

Folders with a recognised name are set up for you, and [System Finder](/tools/system-finder) lists every name. For any
other folder, highlight it, press **X** and choose **Core**. Run **Refresh Core Definitions** in the
[Task Toolkit](/tasks) if a core you expect is not offered.

### A game shows a black screen or closes straight away

- Many systems need BIOS files. The [BIOS Checker](/tools/bios-checker) tells you which are missing or are the wrong
  version.
- Try another core from **Content Options > Core**. Press **Left** or **Right** there to swap between Pickles,
  RetroArch and external emulators.
- Run [Library Check](/tools/library-check) to find broken disc sheets and playlists.

### A game runs slowly

- In Pickles, look for the Fast Forward or Slow Motion symbol on the screen. **MENU + R1** and **MENU + L1** turn them
  on, and they stay on until you press the same buttons again. Fast Forward mutes the sound and aims for four times the
  speed, so games for demanding systems look choppy.
- If you keep turning them on by accident, turn them off, then set **Fast Forward** and **Slow Motion** to **Disabled**
  or **Hold** in **Pickles Menu > Settings > Input > Hotkeys**.
- Try another core, because some are much lighter than others. The [Systems](/systems) pages list the choices for each
  one.
- Turn off shaders and overlays while you compare, because they also take some work.

### A port will not run

Look in `log.txt` inside the port's folder in `ports`. TrimUI devices cannot run `armhf` ports. The
[PortMaster](/installation/portmaster) page has more, including how to install ports without Wi-Fi.

### My RetroArch saves are not in Pickles

The two players keep saves in different places. **Import RetroArch Saves to Pickles** in the Task Toolkit copies them
across, and [Moving from RetroArch](/installation/retroarch-to-pickles) covers what it can and cannot bring.

## Wi-Fi and the Web Dashboard

### There is no Wi-Fi

Some devices have no Wi-Fi built in and need a USB adapter. [Device Notes](/devices/notes) lists them and shows how to
switch networking on.

### Wi-Fi will not connect

- Type the password again, taking care with capital letters.
- Run **Restore Network Configuration** in the Task Toolkit, then reboot.
- Run **Network Report** to see which part of the connection fails.

### The Web Dashboard will not open

Open **Configuration > Connectivity > Web Dashboard Code** to see its address. The device has to be awake and on the
same network as your phone or computer. If the `.local` address does not work, use the number address instead.

## Buttons

### A button or stick does the wrong thing

Open the [Input Tester](/tour/modules/muxtester) to see what the device receives. If the tester is right and a game is
wrong, look at **Button Mapping** in the Pickles Menu. **Restore Hotkeys** in the Task Toolkit brings back the shortcuts
MustardOS came with.

## Asking for help

Ask in the [Discord server](https://discord.gg/mustardos-1152022492001603615) or on the
[Community Forum](https://community.muos.dev). Tell us your device, your MustardOS version and the steps that cause the
problem, and attach a problem report.

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>From a browser</strong>Open <b>System Information</b> in the
        <a href="/web/dashboard">Web Dashboard</a> and press <b>Problem Report</b>. It downloads when it is
        ready.</div>
    <div class="guide-step"><strong>From the device</strong>Run <b>System Diagnostics</b> in the
        <a href="/tasks">Task Toolkit</a>. The ZIP file is saved to SD1.</div>
</div>

The report holds logs, settings and details of the hardware. Your passwords, Wi-Fi name and serial number are left out.
Logs can still mention the names of your games, so look through the file first if that matters to you.
{: .note }
