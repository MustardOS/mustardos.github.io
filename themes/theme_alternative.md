---
title: Theme Alternatives
layout: default
permalink: /themes/alternative
parent: Themes
nav_order: 5
---

# **Theme Alternatives**

Alternatives let one theme offer several looks, such as a light and a dark version, without making separate theme
packages. Users choose one in **Configuration > Customisation > Alternative Theme**.

<div class="guide" markdown="0">
    <h2 class="guide-heading">Two kinds of alternative</h2>

    <div class="guide-grid">
        <div class="guide-card">
            <img src="/tour/assets/glyphs/muxconfig/colour.svg" alt="" width="48" height="48">
            <span class="guide-title">Scheme alternative</span>
            <span class="guide-text">A JSON file in <code>alternate</code>, such as <code>alternate/Dark.json</code>,
                laid out like <code>theme.json</code>. An INI file such as <code>alternate/Dark.ini</code> also works.
                The file name is the name users see. It can change any scheme setting and is applied after the theme's own
                schemes, which suits colours, transparency and spacing.</span>
        </div>
        <div class="guide-card">
            <img src="/tour/assets/glyphs/muxarchive/archive.svg" alt="" width="48" height="48">
            <span class="guide-title">Packaged alternative</span>
            <span class="guide-text">A <code>.muxalt</code> archive in <code>alternate</code>, for variations that need
                different images, fonts, glyphs or several scheme files. It is unpacked into the theme when selected,
                so its paths start from the theme folder it replaces.</span>
        </div>
    </div>
</div>

## Alternative folders

An alternative can also have a folder with the same name as its INI. The folder is laid out like a small theme, and
MustardOS reads it without unpacking anything.

```
alternate
├── White Dwarf.json
└── White Dwarf
    ├── theme.json
    ├── 1920x1080
    │   ├── theme.json
    │   └── layout
    │       └── muxlaunch.json
    └── image
        ├── background.mp4
        └── wall
            └── muxlaunch.mp4
```

<div class="guide-paths" markdown="0">
    <div><code>theme.json</code><span>A scheme applied after the alternative's own JSON, with
        <code>modules.{module}.scheme</code> for one screen only, such as giving the Main Menu its own label colour. A
        <code>scheme</code> folder of INI files also works.</span></div>
    <div><code>image/wall/{module}.mp4</code><span>A video wallpaper used only while this alternative is active.</span></div>
    <div><code>image/background.mp4</code><span>A video for every screen without its own, for this alternative.</span></div>
    <div><code>layout</code><span>Layout files used only while this alternative is active, so an alternative can change
        the navigation style. <a href="/themes/layout">Theme Layouts</a></span></div>
</div>

Resolution folders inside an alternative folder are checked before its root, in the same way as the theme itself. The
alternative appears in the list when `alternate` holds a `{name}.json`, `{name}.ini` or `{name}.muxalt` file, so a JSON
file is enough.

Older versions of MustardOS ignore alternative folders. To keep a light alternative readable everywhere, keep any
setting older versions need, such as a header bar behind dark text, in the INI. Then switch it off again in the folder's
<code>default.ini</code>.
{: .note }

## Making alternatives in the Theme Lab

The **Variants** page of the [Theme Lab](/lab) creates, uses and removes alternatives, and sets their lighting and
splash colours. A new alternative gets an empty INI, or a copy of the one in use, and Advanced Settings on the Look page
then save into the alternative in use.

## Alternatives and custom colours

Users can also set their own colours in [Custom Colours]({{site.baseurl}}/tour/modules/muxcolour). The two work
together rather than replacing each other:

<div class="guide-paths" markdown="0">
    <div><code>Alternative</code><span>Made by you, the theme maker, and shipped with the theme. It can change any
        scheme setting, and a packaged alternative can also swap images, fonts and glyphs. Users pick one per
        theme.</span></div>
    <div><code>Custom Colours</code><span>Made by the user on the device. They only change colours, such as the
        highlight, text, shadows, backgrounds, header, footer, dialogues and keyboard, and they are applied on top of
        the theme and its active alternative. They stay when the user changes theme or alternative.</span></div>
</div>

Any part the user leaves on Theme keeps the colour from your theme and alternative, so design each alternative to
look complete on its own.
{: .note }

## Extras

<div class="guide-paths" markdown="0">
    <div><code>active.txt</code><span>Holds the name of the alternative to use when the theme is first selected. It must
        match a <code>.json</code>, <code>.ini</code> or <code>.muxalt</code> name in <code>alternate</code>.</span></div>
    <div><code>alternate/rgb/{name}/rgbconf.sh</code><span>A matching lighting setup, applied with that alternative on
        devices with lighting controls.</span></div>
</div>

Give every alternative a unique name, test each one at every resolution your theme supports, and keep a
`.muxalt` to only the files it actually replaces.
{: .note }
