---
layout: default
title: Device Notes
description: Hardware features that are switched off by default on some devices, and how to switch them back on.
permalink: /devices/notes
nav_order: 2
---

# **Device Notes**

Some hardware features are switched off by default on certain devices, usually because they caused more problems
than they were worth. Here is what has been switched off, which devices it applies to, and how to switch it back on
if you would like to use it anyway.

## Network

These devices have no Wi-Fi built in and can only get online with a supported USB Wi-Fi dongle. Network support is
off by default, so MustardOS does not spend time at startup looking for a connection that is not there.

<div class="device-tags" markdown="0"><span>RG28XX H</span><span>RG35XX 2024</span><span>G350</span><span>L35</span><span>Pixel 2</span></div>

## HDMI output

The RG Vita Pro has an HDMI port, but we have switched its output off for now until it works reliably.

<div class="device-tags" markdown="0"><span>RG Vita Pro</span></div>

## Not available yet

HDMI, USB file transfer and USB Wi-Fi dongles do not work on the original RG35XX yet, and the settings below cannot
switch them on. Copy your content to the SD card with a card reader instead.

<div class="device-tags" markdown="0"><span>RG35XX OG</span></div>

USB file transfer does not work on the A30 yet, and the settings below cannot switch it on. Copy your content over
Wi-Fi with the Web Dashboard, or put the SD card in a card reader.

<div class="device-tags" markdown="0"><span>A30</span></div>

The A30 and the original RG35XX have an older 32-bit processor, so their Full Release leaves out Dreamcast,
Atomiswave and Naomi, Saturn, PlayStation Portable, Java, Game Tank and Adobe Flash.

<div class="device-tags" markdown="0"><span>A30</span><span>RG35XX OG</span></div>

HDMI and Bluetooth do not work on the RGB20 Pro and RGB30 yet, and the settings below cannot switch them on.

<div class="device-tags" markdown="0"><span>RGB20 Pro</span><span>RGB30</span></div>

HDMI does not work on the Flip, RG ARC-D and X55 yet, and the settings below cannot switch it on.

<div class="device-tags" markdown="0"><span>Flip</span><span>RG ARC-D</span><span>X55</span></div>

## Switching a feature back on

The network and HDMI features above can be switched back on from the device settings, which are tucked away in
Device Details.

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Open Device Details</strong>Head to Information, then Device Details.</div>
    <div class="guide-step"><strong>Press START on Device</strong>Highlight Device at the top of the list, press
        START and confirm the warning to open the <a href="/tour/modules/muxdevice">device settings</a>.</div>
    <div class="guide-step"><strong>Switch it on</strong>Set Network Integration or HDMI Integration to
        Enabled, then reboot your device.</div>
</div>

These settings change how MustardOS works with your hardware. Only switch on a feature your device can actually
use, and switch it back off if anything starts acting up.
{: .warning }
