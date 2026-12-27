---
title: Theme Lab Guide
layout: default
permalink: /themes/theme-lab
parent: Themes
nav_order: 1.5
---

# **Theme Lab Guide**

The [Theme Lab](/lab) on the MustardOS website makes themes of your own while your device shows every change
straight away. Open it, choose **Connect** and allow the Device Link on your device, as described in
[Using the website with your device](/web/dashboard#using-the-website-with-your-device). The icons at the top are the pages of
the Lab in the order most people work in.

The page buttons sit in one row of icons. Point at one, or move to it with the keyboard, to see its name and what it
does.

**Undo** steps back through your changes one at a time. With a device connected it covers colours, layout, advanced
settings and the settings on the Fonts and Media pages, and the last 20 theme changes are kept with the theme. Without a
device it covers everything you change, for the last 40 steps.

## Without a device

Devices without Wi-Fi can still use the Theme Lab. Choose **Open Theme Package** for a `.muxthm` file, or **Open Theme
Folder** for a theme folder copied from `MUOS/theme` on your SD card, and change it in your browser. Nothing is uploaded.

Every page works without a device, apart from the settings that belong to a device rather than a theme. The **Preview**
beside the controls draws the Main Menu, Explore, a settings list, a dialogue, a help box and the keyboard from your
theme's own files, and redraws with every change. It shows the Main Menu as a list or a grid, so other Main Menu styles
are drawn as a grid with a note beside them.

A theme without a `theme.json` has its INI scheme files moved to JSON when it opens, and a notice at the top says
so.

<div class="guide-paths" markdown="0">
    <div><code>Start</code><span>Shows the theme you opened, chooses the screen size pictures are fitted to, copies parts
        from another theme, downloads the package and opens another theme.</span></div>
    <div><code>Look</code><span>Palettes that change every colour at once, the theme's own colours, each changing every
        part that uses it the same way Custom Colours do on a device, and Advanced Settings for every setting, all saved
        in its JSON, the same as with a device. Settings the theme leaves out show the value the device
        uses.</span></div>
    <div><code>Layout</code><span>The shape of lists, the header, the footer and boxes, and the Main Menu
        style.</span></div>
    <div><code>Variants</code><span>Use, create and remove colour variants, and set their lighting and splash
        colours.</span></div>
    <div><code>Wallpapers</code><span>Wallpapers for every screen or one screen, the boot logo, the reboot and shutdown
        screens, the screensaver and the Kiosk Mode screen.</span></div>
    <div><code>Glyphs</code><span>Every screen's glyphs, starting from the MustardOS glyphs, drawn in the theme's
        colours.</span></div>
    <div><code>Box Art</code><span>Art the theme already has, plus any name you add, such as a content folder exactly as it
        is named on your device.</span></div>
    <div><code>Fonts</code><span>Fonts for all text, the header, the footer and grid labels, with a live sample. Text sizes
        are device settings, so they are only shown with a device connected.</span></div>
    <div><code>Media</code><span>Background music and navigation sounds, with previews in your browser. Volumes are device
        settings, so they are only shown with a device connected.</span></div>
    <div><code>Overlays</code><span>The screen and game overlays, each from a single picture.</span></div>
    <div><code>Share</code><span>Rename the theme, add your credit, set the three preview images and download the
        package.</span></div>
</div>

Your work only lasts while the page is open. When you are done, choose **Download Package**, copy the `.muxthm` file to `ARCHIVE` on your SD card and install it with
Archive Manager.
{: .note }

## With your device

The **Start** page holds your themes and the ways to make new ones.

<div class="guide-paths" markdown="0">
    <div><code>Your Themes</code><span>The themes you made in the Theme Lab. Choose one and press <b>Use This Theme</b> to
        switch the device to it, or <b>Remove</b> to take it off the card after asking you to confirm. Removing the theme in use
        switches the device to the MustardOS theme.</span></div>
    <div><code>New Theme</code><span>Makes a theme of your own built on the MustardOS theme, taking in the Custom
        Colours, Main Menu and content layouts set on the device in Theme Adjustments if you choose. Tick <b>Apply When Created</b> to
        switch to it straight away.</span></div>
    <div><code>Remix a Theme</code><span>Copies a theme you have installed into a new theme of your own to change as you
        like. The original is never changed, and its credits are kept.</span></div>
    <div><code>Copy From Another Theme</code><span>Opens a <code>.muxthm</code> package in your browser and copies its colours
        or its layout into the theme you are using. The layout is copied for your device's resolution. Without a device
        you can also copy glyphs, fonts, wallpapers, sounds, music, overlays and box art, and the layout is copied for
        every resolution both themes have.</span></div>
</div>

The **Variants** page looks after your theme's colour variants, the looks people choose in Customisation > Alternative
Theme, along with the lighting and splash colours of the variant in use. It only works while one of your own themes is
in use.

<div class="guide-paths" markdown="0">
    <div><code>Variants</code><span>Choose a variant and press <b>Use This Variant</b> to work on it, or None for the theme
        on its own. Advanced Settings on the Look page then change that variant. <b>Remove</b> clears a variant and its
        lighting and splash colours.</span></div>
    <div><code>New Variant</code><span>Make a variant that starts empty, or as a copy of the variant in use with its
        colours, lighting and splash colours.</span></div>
    <div><code>Lighting</code><span>The left and right light colours on devices with RGB lighting, shown when RGB Lighting
        is set to Theme. <b>Theme's Own</b> puts the colours back as they were.</span></div>
    <div><code>Splash Colours</code><span>The background, gradient and picture tint behind the boot logo, reboot and
        shutdown pictures, used from the next reboot or shutdown.</span></div>
</div>

The **Wallpapers** page gives the theme you are using your own wallpapers. It only works while one of your own themes is in use.

<div class="guide-paths" markdown="0">
    <div><code>Your Files</code><span>The pictures and videos in the MUOS/lab folder on the device. <b>Upload Files</b> adds
        more, and pictures the device cannot read, such as HEIC, are turned into PNG first.</span></div>
    <div><code>Make a Wallpaper</code><span>Draws a wallpaper from two colours with a pattern such as waves, stripes,
        triangles or rings, or blurs, darkens and tints one of your own pictures so the text over it is easier to read.
        <b>Shuffle</b> tries a new pattern, and <b>Use It For</b> picks the screen it goes on.</span></div>
    <div><code>Every Screen</code><span>The wallpaper behind every screen that has no wallpaper of its own. Choosing a file
        sets it straight away, and <b>Theme's Own</b> puts the theme's wallpaper back.</span></div>
    <div><code>More screens</code><span>A wallpaper for the Main Menu, Explore, Collections, History, Applications,
        Configuration, Information or the charging screen alone.</span></div>
    <div><code>Screens</code><span>The boot logo, the reboot and shutdown screens, the screensaver and the Kiosk Mode
        screen. The screensaver can also be a video, and a new boot logo is used from the next reboot or
        shutdown.</span></div>
</div>

The **Glyphs** page replaces the icons of the theme you are using.
It only works while one of your own themes is in use.

<div class="guide-paths" markdown="0">
    <div><code>Your Glyph Files</code><span>The pictures in the MUOS/lab/glyph folder on the device. <b>Upload Files</b>
        adds more, and pictures the device cannot read are turned into PNG first.</span></div>
    <div><code>Glyphs</code><span>Pick a screen to see each of its glyphs as it looks now, in the theme's colours, then
        choose a picture for any of them. Press a glyph to search the MustardOS glyphs and use one of those instead.
        <b>Theme's Own</b> puts the theme's glyph back.</span></div>
</div>

The **Box Art** page gives the theme you are using its own art for content folders, applications and collections. It only works while one of your own themes is in use.

<div class="guide-paths" markdown="0">
    <div><code>Your Art Files</code><span>The pictures in the MUOS/lab/art folder on the device. <b>Upload Files</b> adds
        more.</span></div>
    <div><code>Box Art</code><span>Pick what the art is for and whether it is grid art or box art, then choose a picture
        for any folder, application or collection. <b>Theme's Own</b> puts the theme's art back.</span></div>
</div>

The **Fonts** page gives the theme you are using its own fonts and sets how large text is. It only works while one of your own themes is in use.

<div class="guide-paths" markdown="0">
    <div><code>Your Font Files</code><span>The fonts in the MUOS/lab/font folder on the device. <b>Upload Files</b> adds
        more.</span></div>
    <div><code>Fonts</code><span>A font for all text, the header, the footer or grid labels. Choosing one sets it
        straight away, and <b>Theme's Own</b> puts the theme's font back.</span></div>
    <div><code>Text Size</code><span>The list, header, footer and panel font sizes and the text scale, which the device
        redraws as you change them. A sample underneath shows the chosen fonts and sizes in the theme's colours, read
        from your own font files.</span></div>
</div>

The **Media** page gives the theme you are using its own background music and navigation sounds. It only works while one of your own themes is in use.

<div class="guide-paths" markdown="0">
    <div><code>Your Media Files</code><span>The music and sounds in the MUOS/lab/media folder on the device. <b>Upload
        Files</b> adds more. Music can be OGG, MP3, FLAC, OPUS or WAV, and sounds must be WAV.</span></div>
    <div><code>Make a Sound Set</code><span>Makes eleven matching menu sounds from a style, a pitch and a volume.
        <b>Listen</b> plays them in your browser, and <b>Use This Set</b> puts them in the theme.</span></div>
    <div><code>Background Music</code><span>Tick as many tracks as you like and they play in turn, with <b>Play</b> to
        hear each in your browser and <b>Theme's Own Music</b> to put the theme's music back.</span></div>
    <div><code>Navigation Sounds</code><span>All twelve sounds, each with its own file and a <b>Play</b> button that plays
        the chosen file or the theme's own sound.</span></div>
    <div><code>Volume</code><span>The navigation sound and background music volumes, which the device changes as you
        go.</span></div>
</div>

The **Overlays** page gives the theme you are using a picture over every screen and another around your games. It only works
while one of your own themes is in use.

<div class="guide-paths" markdown="0">
    <div><code>Your Overlay Files</code><span>The pictures in the MUOS/lab/overlay folder on the device. <b>Upload
        Files</b> adds more.</span></div>
    <div><code>Screen and Games</code><span>The screen overlay drawn over every screen and the game overlay drawn around
        games, both fitted to the device screen.</span></div>
</div>

The **Share** page names your theme, adds your credit and saves it as a package, and installs packages others
share.

<div class="guide-paths" markdown="0">
    <div><code>Your Theme</code><span>Rename the theme you are using, save your credit, and save it as a .muxthm package
        in MUOS/lab/share. Only works while one of your own themes is in use.</span></div>
    <div><code>Preview Images</code><span>The three pictures shown for your theme in the Theme Picker, each from a picture
        in MUOS/lab, a screenshot, or <b>Use Live View</b>, which saves what the device shows right now. Without a device,
        <b>Use the Preview</b> saves the screen drawn in the Preview.</span></div>
    <div><code>Packages</code><span><b>Upload Files</b> adds a package someone shared with you.</span></div>
    <div><code>Install or Download</code><span>Every package in MUOS/lab/share, with <b>Download</b> to save it to your
        computer and <b>Install</b> to add it as a new theme. Packages with unsafe paths are refused.</span></div>
</div>

The **Look** page changes the theme itself, with or without a device, so everything on it goes wherever the theme
is shared. With a device it only works while one of your own themes is in use.

<div class="guide-paths" markdown="0">
    <div><code>Palettes</code><span>Twelve ready-made sets of colours. Choosing one changes every colour in the theme and
        leaves its layout, pictures and fonts alone.</span></div>
    <div><code>Make your own palette</code><span>Works out a whole palette from one colour or from a picture, dark or light.
        <b>Shuffle</b> suggests a new one, and nothing changes until you press <b>Use These Colours</b>.</span></div>
    <div><code>Share a palette</code><span>A code that holds all your colours. Copy it to send to somebody, or paste one
        and press <b>Use This Code</b>.</span></div>
    <div><code>Colours</code><span>The theme's own colours, with the nine most themes change shown first and <b>More
        colours</b> opening the rest. Each one changes every part of the theme that uses it, the same parts Custom
        Colours change on a device.</span></div>
    <div><code>Readability</code><span>A warning appears under the colours when text will be hard to read on its
        background, using the same checks as the device.</span></div>
    <div><code>Custom Colours</code><span>When Custom Colours are turned on for the connected device, a notice says so,
        because the device shows them over the theme's own colours.</span></div>
    <div><code>Advanced Settings</code><span>Every setting the theme engine reads, grouped by section with a search box,
        for every screen or one screen. Each shows its description from the Scheme Files page, colours use a colour
        picker, and <b>Theme's Own</b> puts a changed setting back. Changes are saved in the theme's JSON, or in the
        colour variant in use.</span></div>
</div>

The **Layout** page changes the shape of the theme. Sizes are worked out for each resolution in the theme, so one choice
suits every screen. Pick a resolution beside **Undo** first to change only that size.

<div class="guide-paths" markdown="0">
    <div><code>Quick Layouts</code><span>Eight complete layouts, from Compact with thirteen rows to Roomy with seven. Each one
        sets the rows, corners, highlight, header and footer together.</span></div>
    <div><code>Lists</code><span>The number of rows, their corners, background and spacing, the style of the highlight and
        the text shadow. <b>More list options</b> hides the glyphs, fades rows away from the highlight, and turns or leans
        the list in 3D.</span></div>
    <div><code>Header and Footer</code><span>How tall they are, how solid their backgrounds are, where the title, clock and
        status icons sit, and where the button hints go.</span></div>
    <div><code>Menus and Boxes</code><span>The Main Menu style, the corners of dialogues, help and the keyboard, and how far
        the screen dims behind a dialogue.</span></div>
</div>

- A setting shows **Custom** when the theme uses a value of its own that is not one of the choices.
- With a colour variant in use, colours are saved in that variant and sizes are saved for the whole theme. Choose the
  highlight again after switching to another variant if its text is hard to read.
- The Main Menu style is used while Main Menu Style on the device is set to Original. The layouts of Explore,
  Collections and History are settings of the device, so they live in Theme Adjustments in Customisation.
- The **On the device** buttons switch the device to the Main Menu, Explore, Collections or History.
- The picture beside the controls follows the device live when Remote View is set to Live, and otherwise is refreshed
  at most once every 10 seconds, so the device itself is always the quickest place to look.

