---
title: Theme Layouts
layout: default
permalink: /themes/layout
parent: Themes
nav_order: 5.5
---

# **Theme Layouts**

A layout file places grid cells anywhere on the screen, at any size and angle, and can turn them in true 3D. It turns a carousel into coverflow or an
orbit, or spreads the Main Menu out as floating bubbles, without changing how the screen is navigated.

## Where layout files go

Name the file after the screen's module, such as `muxlaunch.json` for the Main Menu. MustardOS looks in these places and
uses the first file it finds:

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Alternative folder</strong><code>alternate/{name}/{resolution}/layout</code>, then
        <code>alternate/{name}/layout</code>, for the active alternative.</div>
    <div class="guide-step"><strong>Resolution folder</strong><code>{resolution}/layout</code> in the theme.</div>
    <div class="guide-step"><strong>Theme root</strong><code>layout</code> in the theme.</div>
</div>

Screens without a layout file keep their normal grid. A file with invalid JSON is noted in the log and ignored.

Users can pick a **Main Menu Style** in [Main Menu]({{site.baseurl}}/tour/modules/muxmenuadjust). Any style other
than Original replaces the theme's Main Menu grid and layout file with one generated for the screen, so a theme
works in every style without its own layout file. Main Menu glyphs stand in for grid images the theme does not have.
{: .note }

Users can also choose **List**, **Grid** or **Carousel** for Explore, Collections and History in
[Theme Adjustments]({{site.baseurl}}/tour/modules/muxadjust). A chosen layout replaces the theme's grid on that screen,
uses the theme's list colours when the theme has no grid of its own, and shows list glyphs where grid images are
missing. Theme Default keeps the theme's own layout.
{: .note }

## Two modes

<div class="guide" markdown="0">
    <div class="guide-grid">
        <div class="guide-card">
            <img src="/tour/assets/glyphs/muxconfig/colour.svg" alt="" width="48" height="48">
            <span class="guide-title">Slots</span>
            <span class="guide-text">Positions each carousel slot, from left to right. The focused item always sits in
                the middle slot and the other items move through the slots around it. Use it for coverflow and other
                carousel shapes.</span>
        </div>
        <div class="guide-card">
            <img src="/tour/assets/glyphs/muxcustom/backgroundscale.svg" alt="" width="48" height="48">
            <span class="guide-title">Items</span>
            <span class="guide-text">Positions each item by its glyph name. Use it for freeform screens such as Vita
                style bubbles. Navigation still follows the grid order, so set <code>COLUMN_COUNT</code> and
                <code>ROW_COUNT</code> to fit every item.</span>
        </div>
    </div>
</div>

## Entry settings

Every slot or item entry can use these settings. Any setting left out keeps the theme's own value.

| Setting | Description |
|---------|-------------|
| x | Horizontal position in pixels, measured from the grid's `LOCATION_X`. |
| y | Vertical position in pixels, measured from the grid's `LOCATION_Y`. |
| w | Cell width in pixels. The glyph is sized to match. |
| h | Cell height in pixels. |
| radius | Corner radius in pixels, in place of `CELL_RADIUS`. Half the cell size gives a circle. |
| opacity | Cell opacity from `0` to `255`, combined with the cell's own transparency. |
| angle | Flat tilt in degrees, like turning a picture on a wall. Positive values turn clockwise. |
| rotate_y | Turns the cell in 3D around its vertical axis, in degrees. Positive values move the right edge away. |
| rotate_x | Tilts the cell in 3D around its horizontal axis, in degrees. Positive values move the top edge away. |
| depth | Pushes the cell further away in pixels, making it smaller in perspective. |
| perspective | Camera distance in pixels. Smaller values give a stronger 3D effect. 0 uses twice the cell size. |
| reflect | Opacity from `0` to `255` of a fading reflection under the cell, as if it stood on a glossy floor. |
| label | Set to `below` to show the item name under the cell instead of inside it, or `none` to hide it for this cell. Either way the glyph moves to the middle of the cell. Set it to `beside` for a wide cell with the glyph on the left and the name to its right. |
| label_width | Width in pixels of a label shown below the cell. Defaults to one and three quarter times the cell width. |
| label_gap | Space in pixels between the cell and a label shown below it. Defaults to one twelfth of the cell height. |
| glyph | Glyph size in pixels for this cell or slot. Used when Grid Glyph Size in Customisation is left on Default. |
| shape | Set to `hexagon` to draw the cell as a pointed-top hexagon in the cell's colours, `round` to round its corners fully into a circle or pill, or `square` for sharp corners, instead of a rounded rectangle. Can also be set once at the top of the file. |
| art | Set to `cover` to fill the cell with the item's picture instead of its glyph. The picture is scaled to fill the cell and cropped. Set to `native` to draw the picture at its own size instead, resizing the cell to fit, which keeps pixel art crisp; `{item}_focused.png` is used while the cell is selected. Can also be set once at the top of the file. |
| shadow | Set to `false` to draw this cell or slot without the theme's cell shadow. Can also be set once at the top of the file. |
| border | Set to `false` to draw this cell or slot without the theme's cell border, focused or not. Can also be set once at the top of the file. |
| slant | Leans the cell's sides by this many pixels, cutting it into a parallelogram. A positive value leans the top to the right. Works with or without `art`. |
| text | With `art`, draws the item name on the cell in the theme font. The name only shows on the focused cell. `across` places it near the bottom, following the slant. `upwards` turns it to read upwards along the slant. Use `text_x`, `text_y` and `text_angle` to place it yourself. Can also be set once at the top of the file. |
| text_x | Moves the item name left or right from the middle of the cell, in pixels. |
| text_y | Puts the middle of the item name this many pixels from the top of the cell. |
| text_angle | Turns the item name by this many degrees. A positive value turns it to read upwards. |
| text_bg | Opacity of the panel behind the item name, from 0 to 255. Defaults to 120. |

`perspective`, `reflect`, `label`, `label_width` and `label_gap` can also be set once at the top of the file, beside
`mode`, to apply to every entry. `motion` is only set at the top of the file. Set it to `orbit` for a ring, as shown under
[Orbit](#orbit), or to `swing` so cells move in straight lines but swing slightly past their places and settle back. A turned cell is drawn in true perspective and never grows past its own area, so it will not cover its neighbours.

### Pictures and mascots

With `art` set to `cover`, MustardOS looks for `image/menu/{module}/{item}.png`. Themes that set `MENU_STYLE_NAME` then
fall back to the screen's wallpaper for that item, `image/wall/{module}/{item}.png`. Items without a picture show their
glyph on a panel in the cell's colours. [Images and Video]({{site.baseurl}}/themes/images) lists every Main Menu picture
that can be swapped.

These are only set at the top of the file:

| Key | What it does |
|---|---|
| mascot | Size in pixels of a character that follows the focused cell. It stands under cells in the top half of the screen and above cells in the bottom half. |

The mascot uses `image/menu/{module}/mascot.png`, or numbered frames `mascot/1.png`, `mascot/2.png` and so on for an
idle animation. `walk_left/` and `walk_right/` frames play while it moves. Without any of these a shape in the focus
colour is drawn instead.

`focus_zoom` is also only set at the top of the file. In an `items` layout it makes the focused cell grow to that
percentage of its size with a springy bounce, and shrink back when the focus moves on. `118` gives a gentle swell.

## Coverflow

A coverflow carousel uses five slots. The middle cover faces the screen, and the covers on either side turn in 3D
with `rotate_y`. Positive angles on the left and negative angles on the right face the covers in towards the centre.
Reverse the signs to face them outwards. Space the side covers by their turned width, which is roughly the cell width
multiplied by the cosine of the angle.

```json
{
  "mode": "slots",
  "reflect": 70,
  "slots": [
    { "x": 298, "y": 67, "w": 241, "h": 241, "radius": 53, "rotate_y": 50 },
    { "x": 460, "y": 45, "w": 286, "h": 286, "radius": 62, "rotate_y": 50 },
    { "x": 711, "y": 0, "w": 377, "h": 377, "radius": 82 },
    { "x": 1053, "y": 45, "w": 286, "h": 286, "radius": 62, "rotate_y": -50 },
    { "x": 1260, "y": 67, "w": 241, "h": 241, "radius": 53, "rotate_y": -50 }
  ]
}
```

Use these grid settings with a coverflow layout:

<div class="guide-paths" markdown="0">
    <div><code>ROW_COUNT=1</code><span>One row, with <code>COLUMN_COUNT</code> matching the number of slots.</span></div>
    <div><code>LAYOUT_SLOT_GAP</code><span>Extra space between covers, added for every step away from the focused
        cover.</span></div>
    <div><code>CAROUSEL_FADE</code><span>Fades the covers further from the focused one.</span></div>
    <div><code>CELL_FOCUS_GLOW_WIDTH</code><span>A glow behind the focused cover, with
        <code>CELL_FOCUS_GLOW_PULSE</code> to make it breathe.</span></div>
</div>

## Orbit

An orbit places the slots on a ring around the middle of the screen. The focused item sits at the front of the ring
and the others go round the back, so pressing left or right turns the whole ring. This example is for a 1920x1080
screen and the eight items of the Main Menu. Each slot is smaller the further it is from the front, and the side slots
turn with `rotate_y` to follow the curve of the ring.

```json
{
  "mode": "slots",
  "motion": "orbit",
  "slots": [
    { "x": 900, "y": 167, "w": 120, "h": 120, "radius": 36 },
    { "x": 343, "y": 223, "w": 147, "h": 147, "radius": 44, "rotate_y": 25 },
    { "x": 86, "y": 359, "w": 211, "h": 211, "radius": 63, "rotate_y": 35 },
    { "x": 279, "y": 495, "w": 275, "h": 275, "radius": 82, "rotate_y": 25 },
    { "x": 809, "y": 551, "w": 302, "h": 302, "radius": 90 },
    { "x": 1366, "y": 495, "w": 275, "h": 275, "radius": 82, "rotate_y": -25 },
    { "x": 1622, "y": 359, "w": 211, "h": 211, "radius": 63, "rotate_y": -35 },
    { "x": 1430, "y": 223, "w": 147, "h": 147, "radius": 44, "rotate_y": -25 },
    { "x": 900, "y": 167, "w": 120, "h": 120, "radius": 36 }
  ]
}
```

A carousel needs an odd number of slots so that one sits in the middle, but eight items need eight places on the
ring. The example uses nine slots for eight places, and the first and last slots share the same place at the back of
the ring. With eight items those two slots always hold the same item, so every item stays on the ring and the item at
the back is drawn once. For a different number of items, use one more slot than there are items.

Setting `motion` to `orbit` at the top of the file makes the slots travel around the ring when it turns, instead of
moving in straight lines from one slot to the next. They also swing slightly past their places and settle back. The
turn takes `CELL_ANIMATION_TIME` milliseconds, and 400 to 450 suits a ring.

The ring's middle and size are worked out from the slots themselves, which suits a full ring. For part of a ring, such
as an arc of slots along the bottom of the screen, set `centre_x`, `centre_y`, `radius_x` and `radius_y` beside
`motion` to give the middle of the ring and how far it reaches across and down, in pixels from the same corner as the
slots. Give the slots at each end an `opacity` of `0` so items fade in and out as they travel on and off the arc.

To work out a ring of your own, give each place an angle around the ring, with the focused slot at `0` and the others
spread evenly either side. For a slot at angle `a`, with the ring centred at `cx` and `cy` and measuring `rx` across and
`ry` down from the centre:

<div class="guide-paths" markdown="0">
    <div><code>Centre</code><span><code>cx + rx &times; sin(a)</code> across and <code>cy + ry &times; cos(a)</code> down.
        Subtract half the slot size from each to get <code>x</code> and <code>y</code>.</span></div>
    <div><code>Angle</code><span>A full turn divided by the number of places. With eight places each step is 45
        degrees, so the slots sit at -180, -135 and so on up to 180, and -180 and 180 are the same place at the
        back.</span></div>
    <div><code>Size</code><span>Largest at the front and smallest at the back. The example scales each slot between
        40% and 100% of the front size by how near it is to the front.</span></div>
    <div><code>rotate_y</code><span>About <code>-35 &times; sin(a)</code>, so slots on the left turn one way and slots on
        the right turn the other.</span></div>
</div>

Use these grid settings with an orbit layout:

<div class="guide-paths" markdown="0">
    <div><code>COLUMN_COUNT</code><span>The number of slots, with <code>ROW_COUNT=1</code>.</span></div>
    <div><code>LOCATION_X=0</code><span>With <code>LOCATION_Y=0</code>, positions are measured from the corner of the
        screen.</span></div>
    <div><code>LAYOUT_SLOT_GAP=0</code><span>Keeps the slots exactly where the layout puts them.</span></div>
    <div><code>CAROUSEL_FADE</code><span>Fades the slots towards the back of the ring. Around 20 keeps the item at the
        back visible.</span></div>
    <div><code>CELL_ANIMATION_TIME</code><span>How long one turn of the ring takes in milliseconds. 0 moves the ring
        without animation.</span></div>
</div>

When there are more items than places, the extra items wait out of view and come round as the ring turns. The focused
slot is always drawn on top, but the other slots are drawn in order, so keep them from overlapping one another.

## Bubbles

Bubble layouts place every Main Menu item by name. Giving every item the same size and a radius of half that size
gives a row of round bubbles, and `"label": "below"` puts each name underneath, as on the PS Vita home screen.

```json
{
  "mode": "items",
  "label": "below",
  "label_width": 373,
  "label_gap": 14,
  "items": {
    "explore": { "x": 158, "y": 211, "w": 226, "h": 226, "radius": 113 },
    "collection": { "x": 551, "y": 211, "w": 226, "h": 226, "radius": 113 },
    "history": { "x": 945, "y": 211, "w": 226, "h": 226, "radius": 113 },
    "apps": { "x": 1339, "y": 211, "w": 226, "h": 226, "radius": 113 },
    "info": { "x": 355, "y": 599, "w": 226, "h": 226, "radius": 113 },
    "config": { "x": 748, "y": 599, "w": 226, "h": 226, "radius": 113 },
    "reboot": { "x": 1142, "y": 599, "w": 226, "h": 226, "radius": 113 },
    "shutdown": { "x": 1535, "y": 599, "w": 226, "h": 226, "radius": 113 }
  }
}
```

This example is for 1920x1080. The second row sits half a step to the right of the first, so the bubbles nest
together like a honeycomb. With `COLUMN_COUNT=4` and `ROW_COUNT=2`, pressing up or down moves to the nearest bubble
on the other row.

The names only show when the cell text is visible, so set `CELL_DEFAULT_TEXT_ALPHA` and `CELL_FOCUS_TEXT_ALPHA` above
`0`. Choose `CELL_FOCUS_TEXT` for the selected name to read clearly against the wallpaper, and set
`CURRENT_ITEM_LABEL_TEXT_ALPHA=0` so the name is not shown twice. A light `CELL_DEFAULT_BORDER` with a vertical
background gradient gives each bubble a glossy rim.

Set `LOCATION_X=0` and `LOCATION_Y=0` in the same screen's scheme to measure positions from the corner of the screen.

## 3D lists

Lists can turn into the screen as well. They use scheme settings rather than a layout file, so add these to the
`[list]` section of `default.ini`, a single screen's scheme or an alternative:

```ini
[list]
LIST_ROTATE_Y=36
LIST_FADE=12
LIST_FOCUS_BACKGROUND_ALPHA=0
LIST_FOCUS_TEXT=FFB347
```

<div class="guide-paths" markdown="0">
    <div><code>LIST_ROTATE_Y</code><span>Turns the list in degrees. Positive values keep the left edge in place and let
        the right side recede.</span></div>
    <div><code>LIST_ROTATE_X</code><span>Tilts the list in degrees, with the bottom edge staying in place.</span></div>
    <div><code>LIST_PERSPECTIVE</code><span>Camera distance in pixels. Smaller values give a stronger effect. 0 picks a
        natural distance for the screen width.</span></div>
    <div><code>LIST_FADE</code><span>Fades rows further from the selection, by this percentage for every row.</span></div>
</div>

MustardOS adjusts the turn to suit each kind of screen:

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Plain lists</strong>Names start full size on the left and recede to the
        right.</div>
    <div class="guide-step"><strong>Screens with values</strong>Each row folds down the middle. Labels and values both
        start full size at the edges, and each side fades out before the fold.</div>
    <div class="guide-step"><strong>Section selectors</strong>Headers such as Options 1 / 2 stay flat, and fade with
        the rows around them.</div>
</div>

Turns between 15 and 36 degrees keep long names readable. A selection shown by text colour alone, as in the example
above, suits a turned list better than a highlight bar, because the bar dips into the fold on screens with values.
{: .note }

## Tips

<div class="guide-tags" markdown="0">
    <span>Make a layout for each resolution</span><span>Keep the label clear of the cells</span>
    <span>Leave room for the glow</span><span>Test every alternative</span>
</div>

An alternative can carry its own layout in its [alternative folder]({{site.baseurl}}/themes/alternative). Selecting
that alternative then changes the navigation style as well as the colours.
{: .note }
