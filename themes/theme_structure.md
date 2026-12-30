---
title: Theme Structure
layout: default
permalink: /themes/structure
parent: Themes
nav_order: 1
---

# **Theme Structure**

A theme is a folder of files. Shared files live in its root, and you only add a resolution folder when a particular
screen size needs something different. A small theme can be as little as one scheme, a wallpaper and a few glyphs.

## How MustardOS finds a file

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Resolution folder</strong>It looks in the folder for the device's resolution first,
        such as <code>1920x1080</code>.</div>
    <div class="guide-step"><strong>Theme root</strong>If the file is not there, it uses the copy in the theme root.</div>
    <div class="guide-step"><strong>Bundled theme</strong>Anything your theme leaves out comes from the bundled MustardOS
        theme.</div>
</div>

Resolution folders can be named:

<div class="guide-tags" markdown="0">
    <span>320x240</span><span>480x320</span><span>640x480</span><span>720x480</span><span>720x576</span>
    <span>720x720</span><span>1024x768</span><span>1280x720</span><span>1366x768</span><span>1920x1080</span>
</div>

## What goes in a theme

<div class="guide-paths" markdown="0">
    <div><code>scheme</code><span>Colours, sizes and layout, globally, by default and for each screen.
        <a href="/themes/scheme">Scheme Files</a></span></div>
    <div><code>font</code><span>TrueType fonts for the whole theme, a screen, a language or an area of the screen.
        <a href="/themes/fonts">Custom Fonts</a></span></div>
    <div><code>language</code><span>Changes to the words shown on screen, for one or more languages.
        <a href="/themes/language">Theme Wording</a></span></div>
    <div><code>glyph</code><span>Icons for lists, the header, the footer, status and navigation.
        <a href="/themes/glyphs">Glyph Gallery</a></span></div>
    <div><code>image/wall</code><span>Wallpapers, shared or for a single screen.
        <a href="/themes/images">Images and Video</a></span></div>
    <div><code>image/static</code><span>Artwork drawn over a screen, or shown for one list item.</span></div>
    <div><code>alternate</code><span>Selectable variations of the theme.
        <a href="/themes/alternative">Theme Alternatives</a></span></div>
    <div><code>layout</code><span>JSON files that place grid cells freely, such as coverflow or bubbles.
        <a href="/themes/layout">Theme Layouts</a></span></div>
    <div><code>sound</code><span>Interface sounds supplied by the theme.</span></div>
</div>

A theme root can also hold these files:

<div class="guide-paths" markdown="0">
    <div><code>name.txt</code><span>The theme's name.</span></div>
    <div><code>version.txt</code><span>The MustardOS release the theme was made for, such as <code>2612</code>.
        MustardOS ignores a theme whose version it does not recognise and uses the bundled theme instead.</span></div>
    <div><code>credits.txt</code><span>Who made it.</span></div>
    <div><code>active.txt</code><span>Which alternative is selected when the theme is first used.</span></div>
    <div><code>assets.muxzip</code><span>Extra files, such as matching catalogue artwork, installed when the theme is
        selected. <a href="/themes/assets">Theme Assets</a></span></div>
</div>

Here is a fuller example. Only include the folders and files your theme needs.

```
.
├── name.txt
├── version.txt
├── credits.txt
├── active.txt
├── assets.muxzip
├── theme.json
├── alternate
│   ├── Dark.json
│   ├── Light.muxalt
│   └── rgb
│       └── Dark
│           └── rgbconf.sh
├── layout
│   └── muxlaunch.json
├── font
│   ├── default.ttf
│   ├── header
│   │   └── default.ttf
│   ├── footer
│   │   └── default.ttf
│   └── panel
│       └── default.ttf
├── glyph
│   └── muxlaunch
│       ├── explore.svg
│       └── config.svg
├── image
│   ├── background.mp4
│   ├── static
│   │   └── muxlaunch
│   │       └── explore.png
│   └── wall
│       ├── default.png
│       └── muxlaunch.png
├── sound
└── 1920x1080
    ├── theme.json
    ├── font
    ├── glyph
    └── image
```

## Files for one screen

Each screen has a module name, shown in its [Grand Tour]({{site.baseurl}}/tour) page address. Name a file after the
module to use it only on that screen, and use `default` for everything without its own file.

<div class="guide-paths" markdown="0">
    <div><code>muxlaunch</code><span>Main Menu</span></div>
    <div><code>muxplore</code><span>Explore</span></div>
    <div><code>muxconfig</code><span>Configuration</span></div>
    <div><code>muxcustom</code><span>Customisation</span></div>
    <div><code>muxretro</code><span>Pickles</span></div>
</div>

Use the same name everywhere:

```
modules.muxlaunch in theme.json
font/muxlaunch.ttf
glyph/muxlaunch/explore.svg
image/wall/muxlaunch.png
image/static/muxlaunch/explore.png
```

Files for a single list item use that item's internal glyph or content name.

## How schemes are layered

Each layer is applied in order, and later layers win:

<div class="guide-steps four" markdown="0">
    <div class="guide-step"><strong>Theme</strong><code>theme.json</code>, from the resolution folder when it has one,
        otherwise the root, with <code>scheme</code> for every screen and <code>modules.{module}.scheme</code> for one
        screen.</div>
    <div class="guide-step"><strong>Alternative</strong>The alternative the user selected, from
        <code>alternate/{name}.json</code>, then its alternative folder.</div>
    <div class="guide-step"><strong>User override</strong>The user's own
        <code>MUOS/theme/override/{module}.json</code>.</div>
    <div class="guide-step"><strong>Custom Colours</strong>The colours the user picked on the device.</div>
</div>

INI scheme files in `scheme` folders, `alternate/{name}.ini` and `MUOS/theme/override/{module}.ini` keep working, and
load just before the JSON at the same layer. MustardOS is slowly moving to `theme.json`, so new themes should use it.
The [Theme Lab](/lab) moves a theme for you when you open it, and [Theme JSON](/themes/json) explains the format.
{: .note }

[Scheme Files]({{site.baseurl}}/themes/scheme) lists every supported setting.

The override folder can also hold the user's own wallpapers, which are used before anything in the theme:

- `MUOS/theme/override/{module}.png` sets the wallpaper for a whole screen, such as `muxlaunch.png` for the Main
  Menu. A `.svg` works too, and a `.mp4` plays as a video wallpaper when video wallpapers are turned on.
- `MUOS/theme/override/{module}/{item}.png` sets the wallpaper for one item, such as `muxlaunch/explore.png` while
  Explore is selected.
- Put either inside a resolution folder, such as `MUOS/theme/override/640x480/muxlaunch.png`, to use it only at that
  resolution.

Use the bundled MustardOS theme as the reference for glyph names. Missing glyphs fall back to the bundled theme, so set
a glyph's alpha to zero in the scheme when it should stay hidden.
{: .note }
