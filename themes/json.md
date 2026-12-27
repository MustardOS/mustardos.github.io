---
title: Theme JSON
layout: default
permalink: /themes/json
parent: Themes
nav_order: 5.6
---

# **Theme JSON**

A theme describes its whole scheme, for every screen, in one `theme.json` file. The same file can also hold each screen's
layout. This is the preferred format from MustardOS 2612 Supernova, and every bundled theme uses it.

INI scheme files keep working and load just before `theme.json`, so older themes still look right and a theme can move
over gradually. MustardOS is slowly moving to JSON, so new themes should use it. The [Theme Lab](/lab) moves a theme's
INI files to JSON when you open it, on a device or in your browser, and removes them from the package.
{: .note }

## Where theme.json goes

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Resolution folder</strong><code>{resolution}/theme.json</code> is used when it
        exists.</div>
    <div class="guide-step"><strong>Theme root</strong><code>theme.json</code> is used otherwise.</div>
    <div class="guide-step"><strong>Alternative</strong><code>alternate/{name}.json</code> or
        <code>alternate/{name}/theme.json</code> recolours the theme like an alternative INI.</div>
</div>

Settings are applied in this order, with later ones winning: the theme's INI files, the theme's `theme.json`, the
alternative's INI, the alternative's JSON, the personal override INI, then the personal override
`MUOS/theme/override/{module}.json`, which uses the same layout as `theme.json`.

## Structure

```json
{
  "scheme": {
    "header": { "height": 40, "background": "#100808", "background_alpha": 255 },
    "list": {
      "default": { "text": "#E8E8E8", "text_alpha": 255 },
      "focus": { "background": "#E8E8E8", "text": "#003087" }
    }
  },
  "modules": {
    "muxlaunch": {
      "scheme": { "grid": { "cell": { "focus": { "background": "#CBAA0F" } } } },
      "layout": { "mode": "items", "items": { "explore": { "x": 40, "y": 60, "w": 120, "h": 120 } } }
    }
  }
}
```

- `scheme` applies to every screen, like `global.ini` and `default.ini`.
- `modules.{module}.scheme` applies to one screen, like `{module}.ini`.
- `modules.{module}.layout` is that screen's [layout](/themes/layout), used when there is no `layout/{module}.json`.
- `modules.muxlaunch.styles.{style}` holds the theme's tuning for each Main Menu Style, such as `banners` or
  `carousel`. Save to **Package** in Main Menu Layout to write it, so it ships with the theme and is used unless
  someone has made their own Override for that style.

## Naming

Each INI section becomes an object. Keys are lower case, lose their section prefix (`LIST_`, `NAV_`, `OSK_`, `MSG_`,
`CHARGER_` and `DATETIME_`), and keys that share a first word are grouped under it. `LIST_FOCUS_TEXT_ALPHA` in
`[list]` becomes `list.focus.text_alpha`. You can also write a key flat (`"focus_text_alpha"`) or keep the original INI
name (`"LIST_FOCUS_TEXT_ALPHA"`); all three are read the same way.

Colours are strings such as `"#E8E8E8"`. Everything else is a number, except text settings.

## Help from your code editor

Add this line at the top of `theme.json` and editors such as Visual Studio Code suggest setting names as you type, show
starting values and mark spelling mistakes. MustardOS ignores the line.

```json
{
  "$schema": "https://muos.dev/assets/schema/theme.json",
  "scheme": {}
}
```

## Editing in the Theme Lab

Advanced Settings on the Look page of the [Theme Lab](/lab) writes settings into
`theme.json` using their INI names, such as `"HEADER_HEIGHT"` inside `scheme.header`, which win over the other two
spellings. When a colour variant is in use, it writes to `alternate/{name}.json` or `alternate/{name}/theme.json`
instead, because the variant loads last.

## Converting a theme

The frontend repository includes a converter that writes `theme.json` next to the INI files and leaves them in place:

```
python3 tooling/theme_ini_to_json.py --check /path/to/theme
```

`--check` confirms every INI value can be read back from the new file.

## Key reference

| INI section | INI key | theme.json path |
|---|---|---|
| animation | ANIMATION_ALPHA | `animation.alpha` |
| animation | ANIMATION_DELAY | `animation.delay` |
| animation | ANIMATION_FOREGROUND | `animation.foreground` |
| animation | ANIMATION_POSITION | `animation.position` |
| animation | ANIMATION_REPEAT | `animation.repeat` |
| background | BACKGROUND | `background.background` |
| background | BACKGROUND_ALPHA | `background.alpha` |
| background | BACKGROUND_GRADIENT_BLUR | `background.gradient.blur` |
| background | BACKGROUND_GRADIENT_COLOR | `background.gradient.color` |
| background | BACKGROUND_GRADIENT_DIRECTION | `background.gradient.direction` |
| background | BACKGROUND_GRADIENT_DITHER | `background.gradient.dither` |
| background | BACKGROUND_GRADIENT_START | `background.gradient.start` |
| background | BACKGROUND_GRADIENT_STOP | `background.gradient.stop` |
| bar | BAR_BACKGROUND | `bar.background` |
| bar | BAR_BACKGROUND_ALPHA | `bar.background_alpha` |
| bar | BAR_BORDER | `bar.border` |
| bar | BAR_BORDER_ALPHA | `bar.border_alpha` |
| bar | BAR_HEIGHT | `bar.height` |
| bar | BAR_ICON | `bar.icon` |
| bar | BAR_ICON_ALPHA | `bar.icon_alpha` |
| bar | BAR_PROGRESS_ACTIVE_BACKGROUND | `bar.progress.active.background` |
| bar | BAR_PROGRESS_ACTIVE_BACKGROUND_ALPHA | `bar.progress.active.background_alpha` |
| bar | BAR_PROGRESS_BACKGROUND | `bar.progress.background` |
| bar | BAR_PROGRESS_BACKGROUND_ALPHA | `bar.progress.background_alpha` |
| bar | BAR_PROGRESS_HEIGHT | `bar.progress.height` |
| bar | BAR_PROGRESS_RADIUS | `bar.progress.radius` |
| bar | BAR_PROGRESS_WIDTH | `bar.progress.width` |
| bar | BAR_RADIUS | `bar.radius` |
| bar | BAR_WIDTH | `bar.width` |
| bar | BAR_Y_POS | `bar.y_pos` |
| battery | BATTERY_ACTIVE | `battery.active` |
| battery | BATTERY_ACTIVE_ALPHA | `battery.active_alpha` |
| battery | BATTERY_LOW | `battery.low` |
| battery | BATTERY_LOW_ALPHA | `battery.low_alpha` |
| battery | BATTERY_NORMAL | `battery.normal` |
| battery | BATTERY_NORMAL_ALPHA | `battery.normal_alpha` |
| battery | BATTERY_PERCENTAGE_ALPHA | `battery.percentage_alpha` |
| bluetooth | BLUETOOTH_ACTIVE | `bluetooth.active` |
| bluetooth | BLUETOOTH_ACTIVE_ALPHA | `bluetooth.active_alpha` |
| bluetooth | BLUETOOTH_NORMAL | `bluetooth.normal` |
| bluetooth | BLUETOOTH_NORMAL_ALPHA | `bluetooth.normal_alpha` |
| charging | CHARGER_BACKGROUND | `charging.background` |
| charging | CHARGER_BACKGROUND_ALPHA | `charging.background_alpha` |
| charging | CHARGER_TEXT | `charging.text` |
| charging | CHARGER_TEXT_ALPHA | `charging.text_alpha` |
| charging | CHARGER_Y_POS | `charging.y_pos` |
| counter | COUNTER_ALIGNMENT | `counter.alignment` |
| counter | COUNTER_BACKGROUND | `counter.background` |
| counter | COUNTER_BACKGROUND_ALPHA | `counter.background_alpha` |
| counter | COUNTER_BORDER_ALPHA | `counter.border.alpha` |
| counter | COUNTER_BORDER_COLOUR | `counter.border.colour` |
| counter | COUNTER_BORDER_WIDTH | `counter.border.width` |
| counter | COUNTER_PADDING_AROUND | `counter.padding.around` |
| counter | COUNTER_PADDING_SIDE | `counter.padding.side` |
| counter | COUNTER_PADDING_TOP | `counter.padding.top` |
| counter | COUNTER_RADIUS | `counter.radius` |
| counter | COUNTER_TEXT | `counter.text` |
| counter | COUNTER_TEXT_ALPHA | `counter.text_alpha` |
| counter | COUNTER_TEXT_FADE_TIME | `counter.text_fade_time` |
| counter | COUNTER_TEXT_SEPARATOR | `counter.text_separator` |
| date | DATETIME_ALIGN | `date.align` |
| date | DATETIME_ALPHA | `date.alpha` |
| date | DATETIME_STATUS_POSITION | `date.status_position` |
| date | DATETIME_TEXT | `date.text` |
| date | PADDING_LEFT | `date.padding.left` |
| date | PADDING_RIGHT | `date.padding.right` |
| dialogue | DIALOGUE_BACKGROUND | `dialogue.background` |
| dialogue | DIALOGUE_BACKGROUND_ALPHA | `dialogue.background_alpha` |
| dialogue | DIALOGUE_BORDER | `dialogue.border` |
| dialogue | DIALOGUE_BORDER_ALPHA | `dialogue.border_alpha` |
| dialogue | DIALOGUE_CONTENT | `dialogue.content` |
| dialogue | DIALOGUE_DIM_ALPHA | `dialogue.dim_alpha` |
| dialogue | DIALOGUE_OPTION | `dialogue.option` |
| dialogue | DIALOGUE_RADIUS_MAIN | `dialogue.radius.main` |
| dialogue | DIALOGUE_RADIUS_SELECTED | `dialogue.radius.selected` |
| dialogue | DIALOGUE_SELECTION | `dialogue.selection` |
| dialogue | DIALOGUE_SELECTION_ALPHA | `dialogue.selection_alpha` |
| dialogue | DIALOGUE_SHADOW_ALPHA | `dialogue.shadow.alpha` |
| dialogue | DIALOGUE_SHADOW_ALPHA_FOCUS | `dialogue.shadow.alpha_focus` |
| dialogue | DIALOGUE_SHADOW_COLOUR | `dialogue.shadow.colour` |
| dialogue | DIALOGUE_SHADOW_COLOUR_FOCUS | `dialogue.shadow.colour_focus` |
| dialogue | DIALOGUE_SHADOW_X_OFFSET | `dialogue.shadow.x.offset` |
| dialogue | DIALOGUE_SHADOW_X_OFFSET_FOCUS | `dialogue.shadow.x.offset_focus` |
| dialogue | DIALOGUE_SHADOW_Y_OFFSET | `dialogue.shadow.y.offset` |
| dialogue | DIALOGUE_SHADOW_Y_OFFSET_FOCUS | `dialogue.shadow.y.offset_focus` |
| dialogue | DIALOGUE_TITLE | `dialogue.title` |
| font | FONT_FOOTER_ICON_PAD_BOTTOM | `font.footer.icon.pad.bottom` |
| font | FONT_FOOTER_ICON_PAD_TOP | `font.footer.icon.pad.top` |
| font | FONT_FOOTER_PAD_BOTTOM | `font.footer.pad.bottom` |
| font | FONT_FOOTER_PAD_TOP | `font.footer.pad.top` |
| font | FONT_FOOTER_SIZE | `font.footer.size` |
| font | FONT_HEADER_ICON_PAD_BOTTOM | `font.header.icon.pad.bottom` |
| font | FONT_HEADER_ICON_PAD_TOP | `font.header.icon.pad.top` |
| font | FONT_HEADER_PAD_BOTTOM | `font.header.pad.bottom` |
| font | FONT_HEADER_PAD_TOP | `font.header.pad.top` |
| font | FONT_HEADER_SIZE | `font.header.size` |
| font | FONT_LIST_ICON_PAD_BOTTOM | `font.list.icon.pad.bottom` |
| font | FONT_LIST_ICON_PAD_TOP | `font.list.icon.pad.top` |
| font | FONT_LIST_PAD_BOTTOM | `font.list.pad.bottom` |
| font | FONT_LIST_PAD_LEFT | `font.list.pad.left` |
| font | FONT_LIST_PAD_RIGHT | `font.list.pad.right` |
| font | FONT_LIST_PAD_TOP | `font.list.pad.top` |
| font | FONT_LIST_SIZE | `font.list.size` |
| font | FONT_MESSAGE_ICON_PAD_BOTTOM | `font.message.icon.pad.bottom` |
| font | FONT_MESSAGE_ICON_PAD_TOP | `font.message.icon.pad.top` |
| font | FONT_MESSAGE_PAD_BOTTOM | `font.message.pad.bottom` |
| font | FONT_MESSAGE_PAD_TOP | `font.message.pad.top` |
| font | FONT_PANEL_SIZE | `font.panel_size` |
| footer | FOOTER_BACKGROUND | `footer.background` |
| footer | FOOTER_BACKGROUND_ALPHA | `footer.background_alpha` |
| footer | FOOTER_HEIGHT | `footer.height` |
| footer | FOOTER_TEXT | `footer.text` |
| footer | FOOTER_TEXT_ALPHA | `footer.text_alpha` |
| glyph | FOOTER | `glyph.footer` |
| glyph | GRID | `glyph.grid` |
| glyph | HEADER | `glyph.header` |
| glyph | LIST | `glyph.list` |
| grid | ALIGNMENT | `grid.alignment` |
| grid | ALIGNMENT_X_OFFSET | `grid.alignment_x_offset` |
| grid | ALIGNMENT_Y_OFFSET | `grid.alignment_y_offset` |
| grid | BACKGROUND | `grid.background` |
| grid | BACKGROUND_ALPHA | `grid.background_alpha` |
| grid | CAROUSEL_FADE | `grid.carousel_fade` |
| grid | CELL_ANIMATION_TIME | `grid.cell.animation_time` |
| grid | CELL_BORDER_WIDTH | `grid.cell.border_width` |
| grid | CELL_CLIP_CORNER | `grid.cell.clip_corner` |
| grid | CELL_COLUMN_ALIGN | `grid.cell.column_align` |
| grid | CELL_DEFAULT_BACKGROUND | `grid.cell.default.background` |
| grid | CELL_DEFAULT_BACKGROUND_ALPHA | `grid.cell.default.background_alpha` |
| grid | CELL_DEFAULT_BACKGROUND_GRADIENT_COLOR | `grid.cell.default.background_gradient_color` |
| grid | CELL_DEFAULT_BACKGROUND_GRADIENT_DIRECTION | `grid.cell.default.background_gradient_direction` |
| grid | CELL_DEFAULT_BACKGROUND_GRADIENT_START | `grid.cell.default.background_gradient_start` |
| grid | CELL_DEFAULT_BACKGROUND_GRADIENT_STOP | `grid.cell.default.background_gradient_stop` |
| grid | CELL_DEFAULT_BORDER | `grid.cell.default.border` |
| grid | CELL_DEFAULT_BORDER_ALPHA | `grid.cell.default.border_alpha` |
| grid | CELL_DEFAULT_IMAGE_ALPHA | `grid.cell.default.image.alpha` |
| grid | CELL_DEFAULT_IMAGE_RECOLOUR | `grid.cell.default.image.recolour` |
| grid | CELL_DEFAULT_IMAGE_RECOLOUR_ALPHA | `grid.cell.default.image.recolour_alpha` |
| grid | CELL_DEFAULT_TEXT | `grid.cell.default.text` |
| grid | CELL_DEFAULT_TEXT_ALPHA | `grid.cell.default.text_alpha` |
| grid | CELL_FOCUS_BACKGROUND | `grid.cell.focus.background` |
| grid | CELL_FOCUS_BACKGROUND_ALPHA | `grid.cell.focus.background_alpha` |
| grid | CELL_FOCUS_BACKGROUND_GRADIENT_COLOR | `grid.cell.focus.background_gradient_color` |
| grid | CELL_FOCUS_BACKGROUND_GRADIENT_DIRECTION | `grid.cell.focus.background_gradient_direction` |
| grid | CELL_FOCUS_BACKGROUND_GRADIENT_START | `grid.cell.focus.background_gradient_start` |
| grid | CELL_FOCUS_BACKGROUND_GRADIENT_STOP | `grid.cell.focus.background_gradient_stop` |
| grid | CELL_FOCUS_BORDER | `grid.cell.focus.border` |
| grid | CELL_FOCUS_BORDER_ALPHA | `grid.cell.focus.border_alpha` |
| grid | CELL_FOCUS_GLOW | `grid.cell.focus.glow` |
| grid | CELL_FOCUS_GLOW_PULSE | `grid.cell.focus.glow_pulse` |
| grid | CELL_FOCUS_GLOW_WIDTH | `grid.cell.focus.glow_width` |
| grid | CELL_FOCUS_IMAGE_ALPHA | `grid.cell.focus.image.alpha` |
| grid | CELL_FOCUS_IMAGE_RECOLOUR | `grid.cell.focus.image.recolour` |
| grid | CELL_FOCUS_IMAGE_RECOLOUR_ALPHA | `grid.cell.focus.image.recolour_alpha` |
| grid | CELL_FOCUS_TEXT | `grid.cell.focus.text` |
| grid | CELL_FOCUS_TEXT_ALPHA | `grid.cell.focus.text_alpha` |
| grid | CELL_HEIGHT | `grid.cell.height` |
| grid | CELL_IMAGE_PADDING_TOP | `grid.cell.image_padding_top` |
| grid | CELL_LABEL_LONG_MODE | `grid.cell.label_long_mode` |
| grid | CELL_RADIUS | `grid.cell.radius` |
| grid | CELL_ROW_ALIGN | `grid.cell.row_align` |
| grid | CELL_SHADOW | `grid.cell.shadow` |
| grid | CELL_SHADOW_WIDTH | `grid.cell.shadow_width` |
| grid | CELL_SHADOW_X_OFFSET | `grid.cell.shadow_x_offset` |
| grid | CELL_SHADOW_Y_OFFSET | `grid.cell.shadow_y_offset` |
| grid | CELL_TEXT_LINE_SPACING | `grid.cell.text.line_spacing` |
| grid | CELL_TEXT_PADDING_BOTTOM | `grid.cell.text.padding.bottom` |
| grid | CELL_TEXT_PADDING_SIDE | `grid.cell.text.padding.side` |
| grid | CELL_WIDTH | `grid.cell.width` |
| grid | COLUMN_COUNT | `grid.column.count` |
| grid | COLUMN_PADDING | `grid.column.padding` |
| grid | COLUMN_WIDTH | `grid.column.width` |
| grid | CURRENT_ITEM_LABEL_ALIGNMENT | `grid.current.item.label.alignment` |
| grid | CURRENT_ITEM_LABEL_BACKGROUND | `grid.current.item.label.background` |
| grid | CURRENT_ITEM_LABEL_BACKGROUND_ALPHA | `grid.current.item.label.background_alpha` |
| grid | CURRENT_ITEM_LABEL_BACKGROUND_GRADIENT_COLOR | `grid.current.item.label.background_gradient_color` |
| grid | CURRENT_ITEM_LABEL_BACKGROUND_GRADIENT_DIRECTION | `grid.current.item.label.background_gradient_direction` |
| grid | CURRENT_ITEM_LABEL_BACKGROUND_GRADIENT_START | `grid.current.item.label.background_gradient_start` |
| grid | CURRENT_ITEM_LABEL_BACKGROUND_GRADIENT_STOP | `grid.current.item.label.background_gradient_stop` |
| grid | CURRENT_ITEM_LABEL_BORDER | `grid.current.item.label.border` |
| grid | CURRENT_ITEM_LABEL_BORDER_ALPHA | `grid.current.item.label.border_alpha` |
| grid | CURRENT_ITEM_LABEL_BORDER_WIDTH | `grid.current.item.label.border_width` |
| grid | CURRENT_ITEM_LABEL_HEIGHT | `grid.current.item.label.height` |
| grid | CURRENT_ITEM_LABEL_LABEL_LONG_MODE | `grid.current.item.label.label_long_mode` |
| grid | CURRENT_ITEM_LABEL_OFFSET_X | `grid.current.item.label.offset.x` |
| grid | CURRENT_ITEM_LABEL_OFFSET_Y | `grid.current.item.label.offset.y` |
| grid | CURRENT_ITEM_LABEL_RADIUS | `grid.current.item.label.radius` |
| grid | CURRENT_ITEM_LABEL_SHADOW | `grid.current.item.label.shadow` |
| grid | CURRENT_ITEM_LABEL_SHADOW_WIDTH | `grid.current.item.label.shadow_width` |
| grid | CURRENT_ITEM_LABEL_SHADOW_X_OFFSET | `grid.current.item.label.shadow_x_offset` |
| grid | CURRENT_ITEM_LABEL_SHADOW_Y_OFFSET | `grid.current.item.label.shadow_y_offset` |
| grid | CURRENT_ITEM_LABEL_TEXT | `grid.current.item.label.text` |
| grid | CURRENT_ITEM_LABEL_TEXT_ALIGNMENT | `grid.current.item.label.text_alignment` |
| grid | CURRENT_ITEM_LABEL_TEXT_ALPHA | `grid.current.item.label.text_alpha` |
| grid | CURRENT_ITEM_LABEL_TEXT_LINE_SPACING | `grid.current.item.label.text_line_spacing` |
| grid | CURRENT_ITEM_LABEL_TEXT_PADDING_BOTTOM | `grid.current.item.label.text_padding_bottom` |
| grid | CURRENT_ITEM_LABEL_TEXT_PADDING_LEFT | `grid.current.item.label.text_padding_left` |
| grid | CURRENT_ITEM_LABEL_TEXT_PADDING_RIGHT | `grid.current.item.label.text_padding_right` |
| grid | CURRENT_ITEM_LABEL_TEXT_PADDING_TOP | `grid.current.item.label.text_padding_top` |
| grid | CURRENT_ITEM_LABEL_WIDTH | `grid.current.item.label.width` |
| grid | LAYOUT_SLOT_GAP | `grid.layout_slot_gap` |
| grid | LOCATION_X | `grid.location.x` |
| grid | LOCATION_Y | `grid.location.y` |
| grid | NAVIGATION_TYPE | `grid.navigation_type` |
| grid | ROW_COUNT | `grid.row.count` |
| grid | ROW_HEIGHT | `grid.row.height` |
| grid | ROW_PADDING | `grid.row.padding` |
| header | HEADER_BACKGROUND | `header.background` |
| header | HEADER_BACKGROUND_ALPHA | `header.background_alpha` |
| header | HEADER_HEIGHT | `header.height` |
| header | HEADER_TEXT | `header.text` |
| header | HEADER_TEXT_ALIGN | `header.text_align` |
| header | HEADER_TEXT_ALPHA | `header.text_alpha` |
| header | PADDING_LEFT | `header.padding.left` |
| header | PADDING_RIGHT | `header.padding.right` |
| help | HELP_BACKGROUND | `help.background` |
| help | HELP_BACKGROUND_ALPHA | `help.background_alpha` |
| help | HELP_BORDER | `help.border` |
| help | HELP_BORDER_ALPHA | `help.border_alpha` |
| help | HELP_CONTENT | `help.content` |
| help | HELP_RADIUS | `help.radius` |
| help | HELP_TITLE | `help.title` |
| image_list | IMAGE_LIST_ALPHA | `image_list.alpha` |
| image_list | IMAGE_LIST_PAD_BOTTOM | `image_list.pad.bottom` |
| image_list | IMAGE_LIST_PAD_LEFT | `image_list.pad.left` |
| image_list | IMAGE_LIST_PAD_RIGHT | `image_list.pad.right` |
| image_list | IMAGE_LIST_PAD_TOP | `image_list.pad.top` |
| image_list | IMAGE_LIST_RADIUS | `image_list.radius` |
| image_list | IMAGE_LIST_RECOLOUR | `image_list.recolour` |
| image_list | IMAGE_LIST_RECOLOUR_ALPHA | `image_list.recolour_alpha` |
| image_list | IMAGE_PREVIEW_ALPHA | `image_list.image.preview.alpha` |
| image_list | IMAGE_PREVIEW_RADIUS | `image_list.image.preview.radius` |
| image_list | IMAGE_PREVIEW_RECOLOUR | `image_list.image.preview.recolour` |
| image_list | IMAGE_PREVIEW_RECOLOUR_ALPHA | `image_list.image.preview.recolour_alpha` |
| keyboard | OSK_BACKGROUND | `keyboard.background` |
| keyboard | OSK_BACKGROUND_ALPHA | `keyboard.background_alpha` |
| keyboard | OSK_BORDER | `keyboard.border` |
| keyboard | OSK_BORDER_ALPHA | `keyboard.border_alpha` |
| keyboard | OSK_ITEM_BACKGROUND | `keyboard.item.background` |
| keyboard | OSK_ITEM_BACKGROUND_ALPHA | `keyboard.item.background_alpha` |
| keyboard | OSK_ITEM_BACKGROUND_FOCUS | `keyboard.item.background_focus` |
| keyboard | OSK_ITEM_BACKGROUND_FOCUS_ALPHA | `keyboard.item.background_focus_alpha` |
| keyboard | OSK_ITEM_BORDER | `keyboard.item.border` |
| keyboard | OSK_ITEM_BORDER_ALPHA | `keyboard.item.border_alpha` |
| keyboard | OSK_ITEM_BORDER_FOCUS | `keyboard.item.border_focus` |
| keyboard | OSK_ITEM_BORDER_FOCUS_ALPHA | `keyboard.item.border_focus_alpha` |
| keyboard | OSK_ITEM_RADIUS | `keyboard.item.radius` |
| keyboard | OSK_ITEM_SHADOW_ALPHA | `keyboard.item.shadow.alpha` |
| keyboard | OSK_ITEM_SHADOW_ALPHA_FOCUS | `keyboard.item.shadow.alpha_focus` |
| keyboard | OSK_ITEM_SHADOW_COLOUR | `keyboard.item.shadow.colour` |
| keyboard | OSK_ITEM_SHADOW_COLOUR_FOCUS | `keyboard.item.shadow.colour_focus` |
| keyboard | OSK_ITEM_SHADOW_X_OFFSET | `keyboard.item.shadow.x.offset` |
| keyboard | OSK_ITEM_SHADOW_X_OFFSET_FOCUS | `keyboard.item.shadow.x.offset_focus` |
| keyboard | OSK_ITEM_SHADOW_Y_OFFSET | `keyboard.item.shadow.y.offset` |
| keyboard | OSK_ITEM_SHADOW_Y_OFFSET_FOCUS | `keyboard.item.shadow.y.offset_focus` |
| keyboard | OSK_RADIUS | `keyboard.radius` |
| keyboard | OSK_TEXT | `keyboard.text` |
| keyboard | OSK_TEXT_ALPHA | `keyboard.text_alpha` |
| keyboard | OSK_TEXT_FOCUS | `keyboard.text_focus` |
| keyboard | OSK_TEXT_FOCUS_ALPHA | `keyboard.text_focus_alpha` |
| list | LIST_DEFAULT_BACKGROUND | `list.default.background` |
| list | LIST_DEFAULT_BACKGROUND_ALPHA | `list.default.background_alpha` |
| list | LIST_DEFAULT_BORDER_SIDE | `list.default.border.side` |
| list | LIST_DEFAULT_BORDER_WIDTH | `list.default.border.width` |
| list | LIST_DEFAULT_GLYPH_ALPHA | `list.default.glyph.alpha` |
| list | LIST_DEFAULT_GLYPH_PAD_LEFT | `list.default.glyph.pad.left` |
| list | LIST_DEFAULT_GLYPH_PAD_RIGHT | `list.default.glyph.pad.right` |
| list | LIST_DEFAULT_GLYPH_RECOLOUR | `list.default.glyph.recolour` |
| list | LIST_DEFAULT_GLYPH_RECOLOUR_ALPHA | `list.default.glyph.recolour_alpha` |
| list | LIST_DEFAULT_GRADIENT_DIRECTION | `list.default.gradient.direction` |
| list | LIST_DEFAULT_GRADIENT_START | `list.default.gradient.start` |
| list | LIST_DEFAULT_GRADIENT_STOP | `list.default.gradient.stop` |
| list | LIST_DEFAULT_INDICATOR | `list.default.indicator` |
| list | LIST_DEFAULT_INDICATOR_ALPHA | `list.default.indicator_alpha` |
| list | LIST_DEFAULT_LABEL_LONG_MODE | `list.default.label_long_mode` |
| list | LIST_DEFAULT_RADIUS | `list.default.radius` |
| list | LIST_DEFAULT_SHADOW_ALPHA | `list.default.shadow.alpha` |
| list | LIST_DEFAULT_SHADOW_COLOUR | `list.default.shadow.colour` |
| list | LIST_DEFAULT_SHADOW_X_OFFSET | `list.default.shadow.x_offset` |
| list | LIST_DEFAULT_SHADOW_Y_OFFSET | `list.default.shadow.y_offset` |
| list | LIST_DEFAULT_TEXT | `list.default.text` |
| list | LIST_DEFAULT_TEXT_ALPHA | `list.default.text_alpha` |
| list | LIST_DISABLED_TEXT | `list.disabled.text` |
| list | LIST_DISABLED_TEXT_ALPHA | `list.disabled.text_alpha` |
| list | LIST_FADE | `list.fade` |
| list | LIST_FOCUS_BACKGROUND | `list.focus.background` |
| list | LIST_FOCUS_BACKGROUND_ALPHA | `list.focus.background_alpha` |
| list | LIST_FOCUS_BORDER_SIDE | `list.focus.border.side` |
| list | LIST_FOCUS_BORDER_WIDTH | `list.focus.border.width` |
| list | LIST_FOCUS_GLYPH_ALPHA | `list.focus.glyph.alpha` |
| list | LIST_FOCUS_GLYPH_RECOLOUR | `list.focus.glyph.recolour` |
| list | LIST_FOCUS_GLYPH_RECOLOUR_ALPHA | `list.focus.glyph.recolour_alpha` |
| list | LIST_FOCUS_GRADIENT_DIRECTION | `list.focus.gradient.direction` |
| list | LIST_FOCUS_GRADIENT_START | `list.focus.gradient.start` |
| list | LIST_FOCUS_GRADIENT_STOP | `list.focus.gradient.stop` |
| list | LIST_FOCUS_INDICATOR | `list.focus.indicator` |
| list | LIST_FOCUS_INDICATOR_ALPHA | `list.focus.indicator_alpha` |
| list | LIST_FOCUS_SHADOW_ALPHA | `list.focus.shadow.alpha` |
| list | LIST_FOCUS_SHADOW_COLOUR | `list.focus.shadow.colour` |
| list | LIST_FOCUS_SHADOW_X_OFFSET | `list.focus.shadow.x_offset` |
| list | LIST_FOCUS_SHADOW_Y_OFFSET | `list.focus.shadow.y_offset` |
| list | LIST_FOCUS_TEXT | `list.focus.text` |
| list | LIST_FOCUS_TEXT_ALPHA | `list.focus.text_alpha` |
| list | LIST_PERSPECTIVE | `list.perspective` |
| list | LIST_ROTATE_X | `list.rotate.x` |
| list | LIST_ROTATE_Y | `list.rotate.y` |
| misc | ANIMATED_BACKGROUND | `misc.animated_background` |
| misc | ANTIALIASING | `misc.antialiasing` |
| misc | CONTENT_ALIGNMENT | `misc.content.alignment` |
| misc | CONTENT_HEIGHT | `misc.content.height` |
| misc | CONTENT_ITEM_COUNT | `misc.content.item.count` |
| misc | CONTENT_ITEM_HEIGHT | `misc.content.item.height` |
| misc | CONTENT_ITEM_SPACING | `misc.content.item.spacing` |
| misc | CONTENT_PADDING_LEFT | `misc.content.padding.left` |
| misc | CONTENT_PADDING_TOP | `misc.content.padding.top` |
| misc | CONTENT_SIZE_TO_CONTENT | `misc.content.size_to_content` |
| misc | CONTENT_WIDTH | `misc.content.width` |
| misc | IMAGE_OVERLAY | `misc.image_overlay` |
| misc | LABEL_WIDTH | `misc.label_width` |
| misc | MENU_STYLE | `misc.menu.style` |
| misc | MENU_STYLE_NAME | `misc.menu.style_name` |
| misc | NAVIGATION_TYPE | `misc.navigation_type` |
| misc | PEEK_OPACITY | `misc.peek_opacity` |
| misc | RANDOM_BACKGROUND | `misc.random_background` |
| misc | STATIC_ALIGNMENT | `misc.static_alignment` |
| navigation | ALIGNMENT | `navigation.alignment` |
| navigation | NAV_A_GLYPH | `navigation.a.glyph` |
| navigation | NAV_A_GLYPH_ALPHA | `navigation.a.glyph_alpha` |
| navigation | NAV_A_GLYPH_RECOLOUR_ALPHA | `navigation.a.glyph_recolour_alpha` |
| navigation | NAV_A_TEXT | `navigation.a.text` |
| navigation | NAV_A_TEXT_ALPHA | `navigation.a.text_alpha` |
| navigation | NAV_B_GLYPH | `navigation.b.glyph` |
| navigation | NAV_B_GLYPH_ALPHA | `navigation.b.glyph_alpha` |
| navigation | NAV_B_GLYPH_RECOLOUR_ALPHA | `navigation.b.glyph_recolour_alpha` |
| navigation | NAV_B_TEXT | `navigation.b.text` |
| navigation | NAV_B_TEXT_ALPHA | `navigation.b.text_alpha` |
| navigation | NAV_C_GLYPH | `navigation.c.glyph` |
| navigation | NAV_C_GLYPH_ALPHA | `navigation.c.glyph_alpha` |
| navigation | NAV_C_GLYPH_RECOLOUR_ALPHA | `navigation.c.glyph_recolour_alpha` |
| navigation | NAV_C_TEXT | `navigation.c.text` |
| navigation | NAV_C_TEXT_ALPHA | `navigation.c.text_alpha` |
| navigation | NAV_LR_GLYPH | `navigation.lr.glyph` |
| navigation | NAV_LR_GLYPH_ALPHA | `navigation.lr.glyph_alpha` |
| navigation | NAV_LR_GLYPH_RECOLOUR_ALPHA | `navigation.lr.glyph_recolour_alpha` |
| navigation | NAV_LR_TEXT | `navigation.lr.text` |
| navigation | NAV_LR_TEXT_ALPHA | `navigation.lr.text_alpha` |
| navigation | NAV_MENU_GLYPH | `navigation.menu.glyph` |
| navigation | NAV_MENU_GLYPH_ALPHA | `navigation.menu.glyph_alpha` |
| navigation | NAV_MENU_GLYPH_RECOLOUR_ALPHA | `navigation.menu.glyph_recolour_alpha` |
| navigation | NAV_MENU_TEXT | `navigation.menu.text` |
| navigation | NAV_MENU_TEXT_ALPHA | `navigation.menu.text_alpha` |
| navigation | NAV_UD_GLYPH | `navigation.ud.glyph` |
| navigation | NAV_UD_GLYPH_ALPHA | `navigation.ud.glyph_alpha` |
| navigation | NAV_UD_GLYPH_RECOLOUR_ALPHA | `navigation.ud.glyph_recolour_alpha` |
| navigation | NAV_UD_TEXT | `navigation.ud.text` |
| navigation | NAV_UD_TEXT_ALPHA | `navigation.ud.text_alpha` |
| navigation | NAV_X_GLYPH | `navigation.x.glyph` |
| navigation | NAV_X_GLYPH_ALPHA | `navigation.x.glyph_alpha` |
| navigation | NAV_X_GLYPH_RECOLOUR_ALPHA | `navigation.x.glyph_recolour_alpha` |
| navigation | NAV_X_TEXT | `navigation.x.text` |
| navigation | NAV_X_TEXT_ALPHA | `navigation.x.text_alpha` |
| navigation | NAV_Y_GLYPH | `navigation.y.glyph` |
| navigation | NAV_Y_GLYPH_ALPHA | `navigation.y.glyph_alpha` |
| navigation | NAV_Y_GLYPH_RECOLOUR_ALPHA | `navigation.y.glyph_recolour_alpha` |
| navigation | NAV_Y_TEXT | `navigation.y.text` |
| navigation | NAV_Y_TEXT_ALPHA | `navigation.y.text_alpha` |
| navigation | NAV_Z_GLYPH | `navigation.z.glyph` |
| navigation | NAV_Z_GLYPH_ALPHA | `navigation.z.glyph_alpha` |
| navigation | NAV_Z_GLYPH_RECOLOUR_ALPHA | `navigation.z.glyph_recolour_alpha` |
| navigation | NAV_Z_TEXT | `navigation.z.text` |
| navigation | NAV_Z_TEXT_ALPHA | `navigation.z.text_alpha` |
| navigation | SPACING | `navigation.spacing` |
| network | NETWORK_ACTIVE | `network.active` |
| network | NETWORK_ACTIVE_ALPHA | `network.active_alpha` |
| network | NETWORK_NORMAL | `network.normal` |
| network | NETWORK_NORMAL_ALPHA | `network.normal_alpha` |
| notification | MSG_BACKGROUND | `notification.background` |
| notification | MSG_BACKGROUND_ALPHA | `notification.background_alpha` |
| notification | MSG_BORDER | `notification.border` |
| notification | MSG_BORDER_ALPHA | `notification.border_alpha` |
| notification | MSG_LEVEL_ERROR | `notification.level.error` |
| notification | MSG_LEVEL_SUCCESS | `notification.level.success` |
| notification | MSG_LEVEL_WARNING | `notification.level.warning` |
| notification | MSG_RADIUS | `notification.radius` |
| notification | MSG_TEXT | `notification.text` |
| notification | MSG_TEXT_ALPHA | `notification.text_alpha` |
| roll | ROLL_BACKGROUND | `roll.background` |
| roll | ROLL_BACKGROUND_ALPHA | `roll.background_alpha` |
| roll | ROLL_BORDER_ALPHA | `roll.border.alpha` |
| roll | ROLL_BORDER_COLOUR | `roll.border.colour` |
| roll | ROLL_BORDER_RADIUS | `roll.border.radius` |
| roll | ROLL_RADIUS | `roll.radius` |
| roll | ROLL_SELECT_BACKGROUND | `roll.select.background` |
| roll | ROLL_SELECT_BACKGROUND_ALPHA | `roll.select.background_alpha` |
| roll | ROLL_SELECT_RADIUS | `roll.select.radius` |
| roll | ROLL_SELECT_TEXT | `roll.select.text` |
| roll | ROLL_SELECT_TEXT_ALPHA | `roll.select.text_alpha` |
| roll | ROLL_TEXT | `roll.text` |
| roll | ROLL_TEXT_ALPHA | `roll.text_alpha` |
| sdl | DRAW_BLEND_MODE | `sdl.draw_blend_mode` |
| sdl | RENDER_OFFSET_X | `sdl.render.offset.x` |
| sdl | RENDER_OFFSET_Y | `sdl.render.offset.y` |
| sdl | SOLID_B | `sdl.solid.b` |
| sdl | SOLID_G | `sdl.solid.g` |
| sdl | SOLID_R | `sdl.solid.r` |
| sdl | TEXTURE_BLEND_MODE | `sdl.texture_blend_mode` |
| status | ALIGN | `status.align` |
| status | PADDING_LEFT | `status.padding.left` |
| status | PADDING_RIGHT | `status.padding.right` |
| terminal | BACKGROUND | `terminal.background` |
| terminal | FONT_SIZE | `terminal.font_size` |
| terminal | FOREGROUND | `terminal.foreground` |
| verbose | VERBOSE_BOOT_BACKGROUND | `verbose.boot.background` |
| verbose | VERBOSE_BOOT_BACKGROUND_ALPHA | `verbose.boot.background_alpha` |
| verbose | VERBOSE_BOOT_TEXT | `verbose.boot.text` |
| verbose | VERBOSE_BOOT_TEXT_ALPHA | `verbose.boot.text_alpha` |
| verbose | VERBOSE_BOOT_Y_POS | `verbose.boot.y_pos` |
