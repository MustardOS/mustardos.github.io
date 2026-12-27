---
layout: default
title: Welcome
contents: false
full_title: MustardOS
description: Custom firmware for handheld devices. Configurable, themeable, friendly, easy-to-use.
nav_order: 0
---

<section class="hero">
    <div class="hero-text">
        <h1 class="hero-title"><strong>MustardOS</strong></h1>
        <p class="hero-tagline">Configurable, themeable, friendly, <span class="nowrap">easy-to-use</span>.</p>
        <div class="hero-actions">
            <a href="tour" class="btn btn-primary">Take the Grand Tour</a>
            <a href="devices" class="btn">Download</a>
        </div>
    </div>
    <div class="hero-media">
        <div class="menu-mock" id="menu-mock" tabindex="0" role="group"
             aria-label="Playable MustardOS main menu. Use the arrow keys to move and Enter to open.">
            <div class="menu-mock-screen booting" id="menu-mock-screen">
                <video class="menu-mock-wall" id="menu-mock-wall" src="/assets/menu/wall.mp4" poster="/assets/menu/wall.jpg"
                       muted loop playsinline preload="metadata" aria-hidden="true"></video>
                <div class="menu-mock-header">
                    <span id="menu-mock-time">02:28 AM</span>
                    <span class="menu-mock-status">
                        <i class="menu-mock-icon network" style="--glyph: url(/assets/menu/network_active.svg)"></i>
                        <i class="menu-mock-icon battery" style="--glyph: url(/assets/menu/capacity_80.svg)"></i>
                    </span>
                </div>
                <div class="menu-mock-grid" id="menu-mock-grid">
                    <a class="menu-mock-tile active" href="/tour/modules/muxplore" aria-label="Explore"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/explore.svg)"></i></a>
                    <a class="menu-mock-tile" href="/tour/modules/muxcollect" aria-label="Collection"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/collection.svg)"></i></a>
                    <a class="menu-mock-tile" href="/tour/modules/muxhistory" aria-label="History"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/history.svg)"></i></a>
                    <a class="menu-mock-tile" href="/tour/modules/muxapp" aria-label="Applications"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/apps.svg)"></i></a>
                    <a class="menu-mock-tile" href="/tour/modules/muxinfo" aria-label="Information"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/info.svg)"></i></a>
                    <a class="menu-mock-tile" href="/tour/modules/muxconfig" aria-label="Configuration"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/config.svg)"></i></a>
                    <a class="menu-mock-tile" href="#" aria-label="Reboot" data-power="reboot"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/reboot.svg)"></i></a>
                    <a class="menu-mock-tile" href="#" aria-label="Shutdown" data-power="shutdown"><i class="menu-mock-glyph" style="--glyph: url(/assets/menu/grid/shutdown.svg)"></i></a>
                </div>
                <div class="menu-mock-label" id="menu-mock-label" aria-live="polite">Explore</div>
                <div class="menu-mock-footer">
                    <i class="menu-mock-icon nav-a" style="--glyph: url(/assets/menu/a.svg)"></i> Select
                </div>
                <div class="menu-mock-boot" aria-hidden="true"><img src="/assets/menu/bootlogo.png" alt="" width="720" height="480"></div>
                <div class="menu-mock-power" id="menu-mock-power" hidden></div>
            </div>
        </div>
        <div class="menu-mock-help">
            <span>Explore with the arrow keys, a controller, or a tap</span>
            <button type="button" class="menu-mock-sound" id="menu-mock-sound" aria-pressed="false">Sound Off</button>
        </div>
    </div>
</section>

## Features

Here are a few things you can do with MustardOS. The [Grand Tour](/tour) shows you the rest.

<div class="feature-grid" id="feature-grid">
    <noscript>
        <a class="feature-card" href="/tour/modules/muxretro">
            <img src="/tour/assets/glyphs/muxretro/settings.svg" alt="" width="40" height="40">
            <div class="feature-card-title">Pickles</div>
            <p>Our own game player, with menus that match your theme, several ways to save and multiplayer over your network.</p>
        </a>
    </noscript>
</div>

<button type="button" id="feature-refresh" class="feature-refresh">Show Other Features</button>

<script src="/assets/js/feature-grid.js"></script>
<script src="/assets/js/menu-mock.js"></script>

***

## Download

Write MustardOS to an SD card with any image flashing tool, then insert the card into your handheld and power it on
so MustardOS can set itself up on the first boot.

{% include current_release.html -%}
{%- if current %}
The current release is [{{ current.ver }} {{ current.code }}]({{ current_url }}).
{% endif %}

[View Supported Devices](devices){: .btn .btn-primary }

{: .note }
> Only download MustardOS from this website or from [our releases on GitHub]({{ site.release_url }}).

***

## Join the community

MustardOS began as a small hobby project, and plenty of people have joined in since. Come and say hello, ask for help
if you are stuck, or show off your theme.

[Discord](https://discord.gg/mustardos-1152022492001603615){: .btn .btn-primary }
[Forum](https://community.muos.dev/){: .btn }
[IRC](https://web.libera.chat/#MustardOS){: .btn }
[Instagram](https://instagram.com/muos.dev){: .btn }
[Twitter/X](https://x.com/@_mustardOS){: .btn }
[Merch](https://shop.muos.dev/){: .btn }

[Read About Our Story](about){: }

***

## Handy Hotkeys

All the button shortcuts for the menus, Pickles, RetroArch and the LED are on one page.

[View All Hotkeys](hotkeys){: .btn .btn-primary }

<div itemscope itemtype="https://schema.org/WebSite">
  <meta itemprop="url" content="https://muos.dev"/>
  <meta itemprop="name" content="MustardOS - Custom Firmware"/>
</div>
