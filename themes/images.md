---
title: Images and Video
layout: default
permalink: /themes/images
parent: Themes
nav_order: 2
---

# **Images and Video**

Use vector artwork in your theme where you can, and export everything else at the size of the screen it is for.

## Supported files

<div class="guide-paths" markdown="0">
    <div><code>Boot logo</code><span>24-bit true colour <code>.bmp</code></span></div>
    <div><code>Wallpapers</code><span><code>.png</code> or <code>.svg</code></span></div>
    <div><code>Overlays</code><span><code>.png</code>, <code>.webp</code>, <code>.qoi</code> or <code>.tga</code>, all
        with transparency</span></div>
    <div><code>Video wallpaper</code><span><code>.mp4</code></span></div>
    <div><code>Main Menu pictures</code><span><code>.png</code> for item artwork and mascots, <code>.svg</code> or
        <code>.png</code> for grid pictures</span></div>
    <div><code>Glyphs</code><span><code>.svg</code>, <code>.png</code>, <code>.jpg</code>, <code>.jpeg</code>,
        <code>.webp</code>, <code>.qoi</code>, <code>.tga</code>, <code>.gif</code>, <code>.bmp</code> or <code>.pcx</code></span></div>
    <div><code>Static and catalogue artwork</code><span>The same formats as glyphs, where the image loader supports
        them.</span></div>
</div>

If several glyph files share a name, MustardOS uses the first format in the order above. SVG keeps glyphs sharp at every
resolution.
{: .note }

<div class="guide" markdown="0">
    <h2 class="guide-heading">Wallpapers</h2>

    <div class="guide-grid">
        <div class="guide-card">
            <img src="/tour/assets/glyphs/muxcustom/backgroundscale.svg" alt="" width="48" height="48">
            <span class="guide-title">Static wallpaper</span>
            <span class="guide-text">Put <code>default.png</code> or <code>default.svg</code> in <code>image/wall</code>
                for every screen, and <code>{module}.png</code> or <code>{module}.svg</code> for a single screen.
                Artwork for one resolution goes in <code>{resolution}/image/wall</code>.</span>
        </div>
        <div class="guide-card">
            <img src="/tour/assets/glyphs/muxcustom/videowallpaper.svg" alt="" width="48" height="48">
            <span class="guide-title">Video wallpaper</span>
            <span class="guide-text">Use <code>image/wall/{module}.mp4</code> for a screen, and
                <code>image/background.mp4</code> for every other screen. Users turn it on with Video Wallpaper in
                Configuration &gt; Customisation.</span>
        </div>
    </div>
</div>

Keep a static wallpaper even when you supply video. It is shown when video is turned off, cannot play, or a screen has
no video of its own.

While Video Wallpaper is on, which is the default, a screen's video is always used before its PNG or SVG wallpaper.
Wallpapers for single Main Menu items, such as `image/wall/muxlaunch/explore.png`, only appear with video turned off.

A video keeps its own colours whichever alternative is selected. Give an alternative its own video in its
[alternative folder]({{site.baseurl}}/themes/alternative). Transparent PNG wallpapers follow every alternative without
extra files, because they are drawn over the scheme's background gradient.

## Main Menu pictures

Every picture on the Main Menu can be swapped for your own. The items are named `explore`, `collection`, `history`,
`apps`, `info`, `config`, `reboot` and `shutdown`. Each path below sits in the theme root, or in a resolution folder such
as `640x480/` to use it only at that resolution.

| Picture | Where it goes | Files | Used by |
|---|---|---|---|
| Item glyph | `glyph/muxlaunch/{item}` | `.svg` or `.png` | List, and every style when there is no grid picture |
| Grid picture | `image/grid/muxlaunch/{item}`, plus `{item}_focused` for the selected look | `.svg` or `.png` | Original grids and the grid-based styles. Tall or wide card pictures are swapped for the item glyph in other styles |
| Item artwork | `image/menu/muxlaunch/{item}`, plus `{item}_focused` | `.png` | Slices, cropped to fill each slice, and Mascot at its own size |
| Mascot | `image/menu/muxlaunch/mascot`, or frames `mascot/1`, `mascot/2` and so on | `.png` | Mascot, and any layout file with a `mascot` size |
| Mascot walking | `image/menu/muxlaunch/walk_left/1`, `walk_right/1` and so on | `.png` | Mascot, while it moves between items |
| Screen wallpaper | `image/wall/muxlaunch` | `.png`, `.svg`, or `.mp4` for video | The Main Menu background |
| Item wallpaper | `image/wall/muxlaunch/{item}` | `.png` | The background while that item is selected, with video turned off |
| Item overlay | `image/static/muxlaunch/{item}` | `.png` | Artwork drawn over the menu for that item |

### Main Menu styles

Every theme can be shown in any of these styles from Main Menu in Theme Adjustments, here with the No Frills theme. Themes that draw their
own Main Menu artwork keep their own design.

<div class="style-gallery" markdown="0">
    <figure><img src="/assets/images/menu-style/list.png" alt="List Main Menu Style" width="640" height="480"><figcaption>List</figcaption></figure>
    <figure><img src="/assets/images/menu-style/grid.png" alt="Grid Main Menu Style" width="640" height="480"><figcaption>Grid</figcaption></figure>
    <figure><img src="/assets/images/menu-style/carousel.png" alt="Carousel Main Menu Style" width="640" height="480"><figcaption>Carousel</figcaption></figure>
    <figure><img src="/assets/images/menu-style/coverflow.png" alt="Coverflow Main Menu Style" width="640" height="480"><figcaption>Coverflow</figcaption></figure>
    <figure><img src="/assets/images/menu-style/bubbles.png" alt="Bubbles Main Menu Style" width="640" height="480"><figcaption>Bubbles</figcaption></figure>
    <figure><img src="/assets/images/menu-style/orbit.png" alt="Orbit Main Menu Style" width="640" height="480"><figcaption>Orbit</figcaption></figure>
    <figure><img src="/assets/images/menu-style/dial.png" alt="Dial Main Menu Style" width="640" height="480"><figcaption>Dial</figcaption></figure>
    <figure><img src="/assets/images/menu-style/stack.png" alt="Card Stack Main Menu Style" width="640" height="480"><figcaption>Card Stack</figcaption></figure>
    <figure><img src="/assets/images/menu-style/clock.png" alt="Clock Main Menu Style" width="640" height="480"><figcaption>Clock</figcaption></figure>
    <figure><img src="/assets/images/menu-style/rolodex.png" alt="Rolodex Main Menu Style" width="640" height="480"><figcaption>Rolodex</figcaption></figure>
    <figure><img src="/assets/images/menu-style/dock.png" alt="Dock Main Menu Style" width="640" height="480"><figcaption>Dock</figcaption></figure>
    <figure><img src="/assets/images/menu-style/fan.png" alt="Fan Main Menu Style" width="640" height="480"><figcaption>Fan</figcaption></figure>
    <figure><img src="/assets/images/menu-style/honeycomb.png" alt="Honeycomb Main Menu Style" width="640" height="480"><figcaption>Honeycomb</figcaption></figure>
    <figure><img src="/assets/images/menu-style/tiles.png" alt="Tiles Main Menu Style" width="640" height="480"><figcaption>Tiles</figcaption></figure>
    <figure><img src="/assets/images/menu-style/sidebar.png" alt="Sidebar Main Menu Style" width="640" height="480"><figcaption>Sidebar</figcaption></figure>
    <figure><img src="/assets/images/menu-style/fluent.png" alt="Fluent Main Menu Style" width="640" height="480"><figcaption>Fluent</figcaption></figure>
    <figure><img src="/assets/images/menu-style/spotlight.png" alt="Spotlight Main Menu Style" width="640" height="480"><figcaption>Spotlight</figcaption></figure>
    <figure><img src="/assets/images/menu-style/banners.png" alt="Banners Main Menu Style" width="640" height="480"><figcaption>Banners</figcaption></figure>
    <figure><img src="/assets/images/menu-style/crossbar.png" alt="Cross Bar Main Menu Style" width="640" height="480"><figcaption>Cross Bar</figcaption></figure>
    <figure><img src="/assets/images/menu-style/desktop.png" alt="Desktop Main Menu Style" width="640" height="480"><figcaption>Desktop</figcaption></figure>
    <figure><img src="/assets/images/menu-style/tabbar.png" alt="Tab Bar Main Menu Style" width="640" height="480"><figcaption>Tab Bar</figcaption></figure>
    <figure><img src="/assets/images/menu-style/paged.png" alt="Paged Row Main Menu Style" width="640" height="480"><figcaption>Paged Row</figcaption></figure>
    <figure><img src="/assets/images/menu-style/slices.png" alt="Slices Main Menu Style" width="640" height="480"><figcaption>Slices</figcaption></figure>
    <figure><img src="/assets/images/menu-style/mascot.png" alt="Mascot Main Menu Style" width="640" height="480"><figcaption>Mascot</figcaption></figure>
</div>

Slices also uses the item wallpaper when there is no item artwork, but only in themes that pick their own Main Menu
Style with `MENU_STYLE_NAME`, because older themes often paint the whole menu into their wallpapers. Without either
picture a slice is filled with the cell colour and shows the item glyph.

Users can swap the wallpaper on their own device without changing the theme. `MUOS/theme/override/muxlaunch.png`
(`.svg`, or `.mp4` with Video Wallpaper on) replaces the Main Menu background, and `MUOS/theme/override/muxlaunch/explore.png`
replaces it while Explore is selected. Both also work inside a resolution folder, such as
`MUOS/theme/override/640x480/`, and are used before anything in the theme.

## Static artwork

Static artwork is drawn over a screen from `image/static/{module}`. A screen can also show artwork for one item, such as
`image/static/muxlaunch/explore.png`. The scheme decides where it sits and how transparent it is, alongside the lists,
header and panels.

[Theme Structure]({{site.baseurl}}/themes/structure) explains how resolution folders fall back to the theme root, and
[Scheme Files]({{site.baseurl}}/themes/scheme) covers placement, alignment, transparency and layout.
