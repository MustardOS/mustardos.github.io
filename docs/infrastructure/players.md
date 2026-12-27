---
layout: default
title: Pickles and Wasabi
parent: How MustardOS Works
permalink: /docs/infrastructure/players
nav_order: 5
---

# **Pickles and Wasabi**

<div class="guide-grid" markdown="0">
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxretro/pickles.svg" alt="" width="48" height="48">
        <span class="guide-title">Pickles</span>
        <span class="guide-text">Pickles loads a Libretro core directly and presents its controls through MustardOS,
            styled by the active theme.</span>
        <div class="guide-tags">
            <span>Core options</span><span>Save states</span><span>SRAM</span><span>Input mapping</span><span>Controller profiles</span>
            <span>Macros</span><span>Hotkeys</span><span>Achievements</span><span>Game Link</span><span>Network Play</span><span>Patches</span>
            <span>Manuals</span><span>Shaders</span><span>Colour filters</span><span>Overlays</span><span>Video corrections</span>
        </div>
    </div>
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxmedia/wasabi.svg" alt="" width="48" height="48">
        <span class="guide-title">Wasabi</span>
        <span class="guide-text">Wasabi is the <code>muxmedia</code> module, assigned to media folders through Core
            Assignment like any other launcher and styled by the active theme.</span>
        <div class="guide-tags">
            <span>Video</span><span>Audio</span><span>Playlists</span><span>Live television</span><span>Live radio</span><span>Bookmarks</span>
            <span>History</span><span>Collections</span><span>Visualisers</span><span>Shaders</span><span>Overlays</span><span>Vignettes</span>
            <span>Gapless playback</span><span>Cross-fade</span><span>Hotkeys</span>
        </div>
    </div>
</div>

## How settings are saved

A core is the emulator that runs a game, such as Gambatte for Game Boy or Snes9x for Super Nintendo. When you leave a
settings screen after changing something, both players ask how widely the change should apply, from one game up to
every game that uses the same core:

<div class="guide-paths" markdown="0">
    <div><code>This Content</code><span>Only the game or piece of media that is playing.</span></div>
    <div><code>This Folder</code><span>Every game in the same folder as the one that is playing.</span></div>
    <div><code>This Core</code><span>Every game that uses the same core, in any folder. Pickles only.</span></div>
    <div><code>This Session Only</code><span>Keep the change until you stop playing, without saving it.</span></div>
    <div><code>Discard</code><span>Undo the change.</span></div>
</div>

When unsure, `This Content` is the safest choice, as it only changes the game in front of you.

## Settings priority

Each time a game starts, Pickles works out its settings in layers. It begins with the defaults and works up to the
game itself, and each layer only changes the settings you saved at that level. When two layers disagree about a
setting, the layer closer to the game wins.

<div class="layer-stack" markdown="0">
    <div class="layer top" data-rank="1"><span><strong>Content</strong>This game only, saved with <code>This
        Content</code>.</span></div>
    <div class="layer" data-rank="2"><span><strong>Folder</strong>Every game in the same folder, saved with
        <code>This Folder</code>.</span></div>
    <div class="layer" data-rank="3"><span><strong>Core</strong>Every game that uses the same core, saved with
        <code>This Core</code>.</span></div>
    <div class="layer" data-rank="4"><span><strong>Optimised Profile</strong>Community fixes for this game, when a
        <a href="/systems/optimised">profile</a> exists for it.</span></div>
    <div class="layer" data-rank="5"><span><strong>Defaults</strong>The Pickles defaults, and for core options the
        values MustardOS recommends for that core, then the core's own defaults.</span></div>
</div>
<p class="layer-note">Pickles checks from the top down and uses the first layer that has the setting saved.</p>

Pickles settings and core options both follow this order, and each is saved separately. For example:

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Core</strong>Integer scaling is turned on with <code>This Core</code>, so every
        Super Nintendo game that uses that core has it on.</div>
    <div class="guide-step"><strong>Folder</strong>Integer scaling is turned off with <code>This Folder</code> for
        the <code>SNES/Hacks</code> folder, so every game in that folder has it off.</div>
    <div class="guide-step"><strong>Content</strong>Integer scaling is turned on with <code>This Content</code> for one
        game in <code>SNES/Hacks</code>, so that game has it on while the rest of the folder keeps it off.</div>
</div>

Some things to keep in mind:

- Folder settings belong to one folder only. A folder inside it does not pick them up, so it needs its own
  folder settings to match.
- Each layer keeps only the settings you changed at that level. Everything else carries on following the layers
  beneath it, so a later change saved with `This Core` still reaches every game that never changed that setting.
- `This Session Only` applies on top of every layer until you quit, and nothing is saved.
- Settings saved by older versions of MustardOS store every value, not only the changed ones, which can stop a later
  change to a lower layer from showing through. Saving that layer again keeps only the changed values.

### Saving while a game has its own settings

Saving with `This Folder` or `This Core` adds the changes you made since the last save to what that layer already
holds. Settings that come from the game's own `This Content` save stay with that game and are not copied across. For
example:

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Folder</strong>A shader and a border colour are saved for a folder with
        <code>This Folder</code>.</div>
    <div class="guide-step"><strong>One game</strong>One game in that folder has integer scaling saved with
        <code>This Content</code>.</div>
    <div class="guide-step"><strong>Saving</strong>While playing that game, you choose a colour filter and save with
        <code>This Folder</code>. The folder now has the shader, the border colour and the colour filter, and
        integer scaling stays with that one game.</div>
</div>

Core options and `This Core` work the same way. A setting that a game already has saved for itself is not moved into
the folder or core from that game, so save it with `This Folder` or `This Core` while playing another game instead.

Wasabi uses the same idea with fewer layers. It starts from its built-in defaults, then applies folder settings and
finally content settings, so content settings always win. In both players, a missing or invalid value falls back to
the default, so nothing ever needs migrating. Wasabi keeps its settings, bookmarks, history and downloaded filters,
shaders and overlays with its save data.

Chutney, the document reader, asks the same question when you leave its settings. It starts from the settings saved for
all content, then applies those saved for the folder and finally those saved for the document. Hotkeys apply to every
document.

## Softpatching

Pickles applies <code>.ips</code>, <code>.bps</code> and <code>.ups</code> patches, such as translations and fixes, as a
game loads, without changing the original file:

<div class="guide-paths" markdown="0">
    <div><code>SNES/Super Metroid.ips</code><span>A patch with the game's name, minus its extension, always applies. Number
        more to stack them, such as <code>Super Metroid1.bps</code>.</span></div>
    <div><code>SNES/Super Metroid.sfc/</code><span>A folder named exactly like the game, extension included. Put the game
        and any patches inside, and choose which ones to use from the Patches screen in the Pickles Menu.</span></div>
    <div><code>SNES/Super Metroid.zip</code><span>A game in an archive can carry its own patches. Name the archive, the
        game and the patches alike, such as <code>Super Metroid.sfc</code> and <code>Super Metroid.ips</code>
        inside <code>Super Metroid.zip</code>.</span></div>
</div>

[Patches]({{site.baseurl}}/tour/modules/muxretro-patches) in the Grand Tour explains both methods in full.

## How Wasabi plays audio

Playback runs through a static FFmpeg build with only the decoders Wasabi uses, so it does not depend on the system's
own media libraries. Every audio extension belongs to exactly one backend:

<div class="guide-paths" markdown="0">
    <div><code>SDL_mixer</code><span>MIDI, played with the selected soundfont.</span></div>
    <div><code>Game Music Emu</code><span>Console chiptunes.</span></div>
    <div><code>libsidplayfp</code><span>Commodore 64 SID music.</span></div>
    <div><code>vgmstream</code><span>Console game audio streams.</span></div>
    <div><code>FFmpeg</code><span>Everything else, including tracker modules through libopenmpt.</span></div>
</div>

Files that contain several songs list them as Tracks.

Music can carry on in the background after Wasabi closes. A separate <code>muxmedia --background</code> process keeps
playing through PipeWire with your volume, equaliser, repeat and shuffle choices, and opening Wasabi again stops it.

## Read more

The [Pickles Grand Tour]({{site.baseurl}}/tour/modules/muxretro) and
[Wasabi Grand Tour]({{site.baseurl}}/tour/modules/muxmedia) cover every menu, and
[Supported Formats]({{site.baseurl}}/tour/modules/muxmedia-formats) lists every file type Wasabi can play. The
community article [Pickles vs RetroArch](https://community.muos.dev/t/pickles-vs-retroarch/1592) introduces both ways
to run Libretro cores.
