---
layout: default
title: Where Things Live
parent: How MustardOS Works
permalink: /docs/infrastructure/storage
nav_order: 6
---

# **Where Things Live**

## On the device

<div class="guide-paths" markdown="0">
    <div><code>/opt/muos/config</code><span>Persistent system and frontend settings.</span></div>
    <div><code>/opt/muos/share/info/content</code><span>Folder and content core assignments.</span></div>
    <div><code>/opt/muos/share/info/config</code><span>RetroArch global, core, folder and content configuration.</span></div>
    <div><code>/opt/muos/share</code><span>Bundled manifests, assets, web files and other shared resources.</span></div>
    <div><code>/run/muos</code><span>Temporary state shared by the frontend, services and launch process.</span></div>
</div>

## On your card

<div class="guide-paths" markdown="0">
    <div><code>MUOS/bios</code><span>System BIOS files.</span></div>
    <div><code>MUOS/info/manifest</code><span>Optional system files of your own in <code>core</code>, plus the generated assignment index.</span></div>
    <div><code>MUOS/info/name</code><span>Friendly folder names, game name lookups and tags.</span></div>
    <div><code>MUOS/info/launch</code><span>The file each folder launches, set with <strong>Set Launch File</strong> in Explore.</span></div>
    <div><code>MUOS/info/layout</code><span>Content layouts, with the Explore, Collections and History layouts in <code>global.json</code> and each folder's own layout and colour preset from <strong>Customise</strong> in Explore in <code>folder</code>.</span></div>
    <div><code>MUOS/info/catalogue</code><span>Artwork, including animated box and preview media, descriptions, manuals and catalogue configuration.</span></div>
    <div><code>MUOS/pickles</code><span>Pickles save data, save states, thumbnails and related details.</span></div>
    <div><code>MUOS/wasabi</code><span>Wasabi content and folder settings, history, bookmarks, screenshots and downloaded filters, shaders and overlays.</span></div>
    <div><code>MUOS/chutney</code><span>Chutney reading positions, bookmarks and settings.</span></div>
    <div><code>MUOS/hook</code><span>Your own <a href="/docs/infrastructure/hooks">User Hook Scripts</a>, in a folder for each moment they run.</span></div>
    <div><code>MUOS/theme</code><span>Installed themes, active theme data and local theme overrides.</span></div>
    <div><code>MUOS/colour</code><span>Your own Custom Colours schemes, as single files or in folders.</span></div>
    <div><code>MUOS/lab</code><span>Pictures and videos for the <a href="/lab">Theme Lab</a>, ready to use as wallpapers in your own themes, with glyph pictures in <code>MUOS/lab/glyph</code> box art in <code>MUOS/lab/art</code>, fonts in <code>MUOS/lab/font</code>, music and sounds in <code>MUOS/lab/media</code> and theme packages to share in <code>MUOS/lab/share</code>.</span></div>
    <div><code>MUOS/package</code><span>Installable catalogue and configuration packages.</span></div>
    <div><code>MUOS/cache/archive</code><span>The game last started from a <a href="/docs/infrastructure/launching#archived-content">system archive</a>.</span></div>
    <div><code>MUOS/screenshot</code><span>Screenshots taken with the screenshot hotkey.</span></div>
</div>

The storage configuration decides which mounted storage holds `MUOS`. Use the on-device menus or the Web Dashboard
for routine management, so caches and generated files stay in step.

## Connecting to a computer

Choose what the device offers over its USB port with **Configuration > General > Advanced > USB Function**. The
computer sees the device as MustardOS followed by the device model.

<div class="guide-paths" markdown="0">
    <div><code>MTP</code><span>Browse, copy and remove files from the file manager on your computer, with no app
        to install.</span></div>
    <div><code>ADB</code><span>The Android Debug Bridge, a developer connection for <code>adb shell</code>,
        <code>adb push</code> and <code>adb pull</code>.</span></div>
    <div><code>Disabled</code><span>The USB port only charges and offers nothing to the computer.</span></div>
</div>

MTP shows the same folders as [Secure File Transfer](/web/sftp): Primary Storage, Secondary Storage, External
Storage, Internal, Boot, History, Collections and Catalogue. Storage that is not mounted is left out, and the top
level is read only, so new files and folders belong inside one of these folders.

An interactive `adb shell` opens with the same welcome, prompt and MustardOS commands as Secure Shell, so functions
such as `GET_VAR` work straight away. Commands passed directly, as in `adb shell "<command>"`, run without them.

Internal and Boot hold MustardOS itself. Changes there can stop the device from starting.
{: .warning }
