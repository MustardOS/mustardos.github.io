---
layout: default
title: Save States
parent: How MustardOS Works
permalink: /docs/infrastructure/save-states
nav_order: 5.1
---

# **Save States**

A save state records everything about a game at one moment, so you can return to that exact point later, even in
games that have no save feature of their own. Pickles keeps six kinds of save state. Each one is created in its own
way and kept for its own length of time, and all of them are found on the
[Game State]({{site.baseurl}}/tour/modules/muxretro-gamestate) screen in the Pickles Menu.

{: .note }
A save state is separate from the save file a game writes when you save inside the game itself. That file is kept
safe by **SRAM Flush** in [Storage]({{site.baseurl}}/tour/modules/muxretro-storage), and it stays in place whatever
happens to your save states.

## The six kinds

<div class="guide-grid" markdown="0">
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxretro/quicksave.svg" alt="" width="48" height="48">
        <span class="guide-title">Quick Save</span>
        <span class="guide-text">A single slot written by the Quick Save hotkey, <strong>MENU + R2</strong> by
            default, and read back by Quick Load, <strong>MENU + L2</strong>. Each Quick Save replaces the one before
            it.</span>
        <div class="guide-tags"><span>1 slot</span><span>Hotkey</span><span>Replaced by the next one</span></div>
    </div>
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxretro/autosave.svg" alt="" width="48" height="48">
        <span class="guide-title">Auto Save</span>
        <span class="guide-text">A single slot that Pickles writes for you when the device is left idle, when you quit,
            or both, following the <strong>Auto Save</strong> setting in Storage.</span>
        <div class="guide-tags"><span>1 slot</span><span>Automatic</span><span>Idle and quit by default</span></div>
    </div>
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxretro/save.svg" alt="" width="48" height="48">
        <span class="guide-title">Named Saves</span>
        <span class="guide-text">Press <strong>Y</strong> on the Game State screen to take a save and give it a name,
            such as the boss or chapter you reached. Named saves stay until you remove them.</span>
        <div class="guide-tags"><span>Up to 64 for each game</span><span>Kept until removed</span></div>
    </div>
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxretro/timeline.svg" alt="" width="48" height="48">
        <span class="guide-title">Timeline Saves</span>
        <span class="guide-text">Saves taken in the background while you play, from every minute to every hour. Once
            the chosen number of slots is full, each new timeline save replaces the oldest one.</span>
        <div class="guide-tags"><span>2 to 10 slots</span><span>Automatic</span><span>Off by default</span></div>
    </div>
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxretro/history.svg" alt="" width="48" height="48">
        <span class="guide-title">History</span>
        <span class="guide-text">Before any save state is loaded, Pickles keeps the moment you were at in memory, so a
            load chosen by mistake can be undone. History is emptied when you quit the game.</span>
        <div class="guide-tags"><span>Up to 10</span><span>Automatic</span><span>This session only</span></div>
    </div>
    <div class="guide-card">
        <img src="/tour/assets/glyphs/muxstorage/purge_all.svg" alt="" width="48" height="48">
        <span class="guide-title">Trash</span>
        <span class="guide-text">Removing a save state with <strong>X</strong> moves it to Trash, where it can be
            restored. When Trash is full, the oldest item in it is removed for good to make room.</span>
        <div class="guide-tags"><span>Up to 10</span><span>Restorable</span><span>Kept until Trash is full</span></div>
    </div>
</div>

## At a glance

| Kind          | Created by                          | How many                                   | Kept until                             |
|:--------------|:------------------------------------|:-------------------------------------------|:---------------------------------------|
| Quick Save    | The Quick Save hotkey               | 1                                          | The next Quick Save                    |
| Auto Save     | Pickles, when idle or when you quit | 1                                          | The next Auto Save                     |
| Named Save    | **Y** on the Game State screen      | Up to 64                                   | You remove it                          |
| Timeline Save | Pickles, at the chosen interval     | 2 to 10, set by **Timeline Save Count**    | A newer timeline save takes its slot   |
| History       | Pickles, before any load            | 0 to 10, set by **Save State History**     | You quit the game                      |
| Trash         | Removing a save state               | 0 to 10, set by **Save State Trash**       | Trash fills up, or you empty it        |

Setting **Save State History** or **Save State Trash** to 0 turns that feature off, and a removed save state is then
removed straight away.

## How timeline saves roll over

Timeline saves are turned on with **Timeline Save Duration** in
[Timeline Saves]({{site.baseurl}}/tour/modules/muxretro-timeline). In this example the duration is 10 minutes and the
count is 3, so the oldest save is replaced once the fourth one is taken:

<div class="roll-demo" markdown="0">
    <div class="roll-row">
        <span class="roll-when">After 30 minutes</span>
        <div class="roll-slots">
            <span class="roll-slot">10 min<small>Oldest</small></span>
            <span class="roll-slot">20 min<small>Kept</small></span>
            <span class="roll-slot new">30 min<small>Newest</small></span>
        </div>
    </div>
    <div class="roll-row">
        <span class="roll-when">After 40 minutes</span>
        <div class="roll-slots">
            <span class="roll-slot gone">10 min<small>Replaced</small></span>
            <span class="roll-slot">20 min<small>Oldest</small></span>
            <span class="roll-slot">30 min<small>Kept</small></span>
            <span class="roll-slot new">40 min<small>Newest</small></span>
        </div>
    </div>
</div>

**Timeline Save Bar** shows a thin bar at the edge of the screen that fills as the next timeline save approaches.
With **Timeline Reset** enabled, the timer starts again whenever play is interrupted by the Pickles Menu, a pause, the
device going idle or the screensaver.

## Undoing a load with History

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Playing</strong>You are partway through a level with progress you have not
        saved.</div>
    <div class="guide-step"><strong>Loading</strong>You load a save state, and Pickles first keeps the moment you were
        at in History.</div>
    <div class="guide-step"><strong>Going back</strong>Open the History section of Game State and choose that moment to
        return to it.</div>
</div>

History covers every load, including Quick Load and any save state chosen on the Game State screen. The automatic
resume when a game starts is the one exception. Returning to a moment through History does not add a new History
entry, and everything in History stays in memory only, so it is gone once you quit the game.

## Picking up where you left off

When a game starts, Pickles loads its newest save state of any kind, whether that is a Quick Save, an Auto Save, a
timeline save or a named save. **Save State Launch** in
[Customisation]({{site.baseurl}}/tour/modules/muxcustom) decides whether pressing **A** resumes the game and holding
**A** starts fresh, or the other way around.

The newest automatic save cannot be removed from the Game State screen, so there is always one to fall back on.

## Where the settings are

<div class="guide-list" markdown="0">
    <a class="guide-list-row" href="/tour/modules/muxretro-gamestate">
        <img src="/tour/assets/glyphs/muxretro/state.svg" alt="" width="28" height="28">
        <span class="guide-list-text"><strong>Game State</strong>Load, name, remove and restore save states, and step
            back through History.</span>
        <span class="guide-list-meta"><span class="guide-badge">Pickles Menu</span></span>
    </a>
    <a class="guide-list-row" href="/tour/modules/muxretro-storage">
        <img src="/tour/assets/glyphs/muxretro/storagesettings.svg" alt="" width="28" height="28">
        <span class="guide-list-text"><strong>Storage</strong>Auto Save, Save State History, Save State Trash and SRAM
            Flush.</span>
        <span class="guide-list-meta"><span class="guide-badge">Settings</span></span>
    </a>
    <a class="guide-list-row" href="/tour/modules/muxretro-timeline">
        <img src="/tour/assets/glyphs/muxretro/timeline.svg" alt="" width="28" height="28">
        <span class="guide-list-text"><strong>Timeline Saves</strong>How often timeline saves are taken, how many are
            kept, and the progress bar.</span>
        <span class="guide-list-meta"><span class="guide-badge">Storage</span></span>
    </a>
    <a class="guide-list-row" href="/tour/modules/muxretro-hotkeys">
        <img src="/tour/assets/glyphs/muxretro/hotkeys.svg" alt="" width="28" height="28">
        <span class="guide-list-text"><strong>Hotkeys</strong>Turn the Quick Save and Quick Load hotkeys on or off, and
            choose their buttons.</span>
        <span class="guide-list-meta"><span class="guide-badge">Settings</span></span>
    </a>
</div>

Save states made in RetroArch can be brought across with the steps in
[RetroArch to Pickles]({{site.baseurl}}/installation/retroarch-to-pickles).
