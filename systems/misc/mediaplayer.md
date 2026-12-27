---
layout: default
title: Media Player
permalink: /systems/misc/mediaplayer
parent: Miscellaneous
grand_parent: Systems
manifest: "Media Player"
---

# **Media Player**

Media Player covers videos, music, playlists and live channels, and plays them with
[Wasabi]({{site.baseurl}}/tour/modules/muxmedia) by default. A content folder is given Media Player automatically when it
is named `Videos`, `Movies`, `Music`, `Audio`, `Sound`, `Media` or `IPTV`, and any other folder can be given it from
**Core** in Content Options.

{% include emulator_table.html system=page.manifest %}

## Live channels

Wasabi can play live television and radio streams, often called IPTV, from a playlist of channel addresses. Opening
the playlist shows its channels as a list with their logos, and choosing one starts the stream.

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Folder</strong>Create a folder such as <code>ROMS/IPTV</code>, which is given
        Media Player automatically.</div>
    <div class="guide-step"><strong>Playlist</strong>Copy your channel playlist into it, saved as <code>.m3u8</code>,
        <code>.pls</code> or <code>.json</code>.</div>
    <div class="guide-step"><strong>Watch</strong>Open the playlist in Explore, choose a channel, and use
        <strong>D-pad Up</strong> and <strong>Down</strong> to change channel while it plays.</div>
</div>

A Wi-Fi or wired connection is needed while watching, and the streams come from whoever provides the playlist.
MustardOS does not supply any channels.

### Playlist types

| File                     | Opens as                                                                                      |
|:-------------------------|:----------------------------------------------------------------------------------------------|
| `.m3u8`                  | A list of Channels                                                                            |
| `.pls`                   | A list of Channels                                                                            |
| `.json`                  | A list of Channels                                                                            |
| `.m3u`                   | A list of Tracks or Episodes, so rename a channel list to `.m3u8` to see it as Channels       |
| `.m3u` or `.m3u8` stream | One live channel, when the file is a single HLS stream rather than a list of channels         |

Wasabi reads the contents of each file rather than relying on its name alone. A file containing `#EXT-X-` lines is an
HLS stream from one source, and it plays straight away as a single live channel.

{: .note }
> In a game folder, a `.m3u` file is a disc list that keeps multi-disc games together, as explained in
> [First Steps]({{site.baseurl}}/installation/first-steps). It only becomes a media playlist inside a folder that uses
> Media Player.

### Writing an M3U8 playlist

Each channel is a `#EXTINF` line followed by the stream address on the next line. The name after the last comma is
the channel name, and `tvg-logo` gives the logo shown in the channel list.

```
#EXTM3U
#EXTINF:-1 tvg-logo="https://example.com/logos/news.png",Example News
https://example.com/live/news/index.m3u8
#EXTINF:-1 tvg-logo="https://example.com/logos/radio.png",Example Radio
https://example.com/live/radio.aac
```

When nothing follows the comma, the `tvg-name` value becomes the channel name instead. Logos are saved on the device
after their first download, so the list fills in faster the next time.

### Other playlist formats

<div class="guide-paths" markdown="0">
    <div><code>.pls</code><span>Numbered <code>File1</code> and <code>Title1</code> lines, as used by most internet
        radio stations.</span></div>
    <div><code>.json</code><span>A list, or an object of named entries. Each entry gives its address as
        <code>url</code>, <code>stream</code> or <code>stream_url</code>, and can add a <code>name</code> and a
        <code>logo</code>.</span></div>
</div>

```json
[
    {"name": "Example News", "url": "https://example.com/live/news/index.m3u8", "logo": "https://example.com/logos/news.png"},
    {"name": "Example Radio", "url": "https://example.com/live/radio.aac"}
]
```

### While watching

- **D-pad Up** and **Down** change channel without opening a menu, and each change joins the stream at its live point.
- The Wasabi Menu lists every channel under **Channels**, and the channel keeps playing while the menu is open.
- Opening the playlist again from History returns to the last channel watched, when it is still in the playlist.
- Bookmarks and seeking are not offered, as a live stream has no fixed position to return to.
- **Live TV Quality**, **Live TV Buffer** and **CRT Television** in the Advanced section of
  [Wasabi Settings]({{site.baseurl}}/tour/modules/muxmedia-settings) only appear while live content is playing.

### If a channel does not play

<div class="guide-paths" markdown="0">
    <div><strong>The list shows Episodes</strong><span>The playlist ends in <code>.m3u</code>. Rename it to
        <code>.m3u8</code> to open it as Channels.</span></div>
    <div><strong>Live TV signal unavailable</strong><span>The stream could not be reached. Check the network
        connection, then try the address in a media player on a computer to see whether the stream is still
        online.</span></div>
    <div><strong>Stops and starts</strong><span>Raise <strong>Live TV Buffer</strong>, or choose a lower
        <strong>Live TV Quality</strong> when the stream offers one.</span></div>
    <div><strong>No logos</strong><span>The playlist has no <code>tvg-logo</code> values, or the logo addresses
        cannot be reached.</span></div>
</div>
