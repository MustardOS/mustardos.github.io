---
title: Theme Wording
layout: default
permalink: /themes/language
parent: Themes
nav_order: 3.5
---

# **Theme Wording**

A theme can change the words MustardOS shows, such as renaming a Main Menu item or a footer action, without
supplying a whole language file. Add only the text you want to change, and everything else keeps its usual wording
and translation.

## Where the file goes

Put a JSON file named after the language in the `language` folder in the theme root:

<div class="guide-paths" markdown="0">
    <div><code>language/English.json</code><span>Used when the device language is English.</span></div>
    <div><code>language/{language}.json</code><span>Used for that language, named exactly as it appears in
        <strong>Language</strong>, such as <code>French.json</code> or <code>English (American).json</code>.</span></div>
</div>

A language with no file in the theme is shown as normal, so a theme that only ships `English.json` does not change
the wording for anyone using another language.

## What goes in the file

The file has the same layout as a MustardOS language file. Each section is a screen, or `generic` for text shared
by every screen, and each entry pairs the original English text with the text to show instead:

```json
{
  "muxlaunch": {
    "Explore": "Games",
    "Configuration": "Settings"
  },
  "generic": {
    "Select": "Choose"
  }
}
```

- Use the original English text as the key, even in a file for another language.
- Text with placeholders such as `%s` or `%d` must keep the same placeholders in the same order. Entries that do not
  are ignored, so the screen keeps its normal text.
- Entries the screen does not use are ignored, so a misspelt key changes nothing.
- The wording is read each time a screen opens, so changes show the next time you open that screen.
