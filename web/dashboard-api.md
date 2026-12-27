---
layout: default
title: Web Dashboard API
permalink: /web/dashboard/api
parent: Web Dashboard
grand_parent: Web Services
nav_order: 1
---

# **Web Dashboard API**

The Web Dashboard is a small web server on your device, and every page in it reads the same API you can use from your
own scripts, home automation or a status display. This page lists each request, what it needs and what it returns.

<div class="guide-steps" markdown="0">
    <div class="guide-step"><strong>Find the address</strong>Use the address from <b>Configuration &gt; Connectivity &gt;
        Web Dashboard Code</b>, such as <code>http://muos.local</code>.</div>
    <div class="guide-step"><strong>Read freely</strong>Device status and play statistics are open to anyone on your
        network. No code is needed to read them.</div>
    <div class="guide-step"><strong>Unlock for changes</strong>When Authentication is enabled, changes and protected
        Remote View features need the six digit code shown on the device, or a session opened with it.</div>
</div>

```sh
curl http://muos.local/state/status.json
```

## Key ideas

<div class="guide-paths" markdown="0">
    <div><code>JSON</code><span>Every API answer is JSON. Errors come back as <code>{"error": "..."}</code> with a
        plain-language message you can show to people.</span></div>
    <div><code>Plain text bodies</code><span>Requests that send a name or path send it as plain text in the body. The
        core assignment editor is the one exception, and sends JSON.</span></div>
    <div><code>Same origin</code><span>Any request other than GET that carries an <code>Origin</code> header must come
        from the dashboard address itself, or it is refused with 403. Scripts that send no <code>Origin</code> header
        are not affected.</span></div>
    <div><code>Device address</code><span>Requests must use the device's IP address, a one-word name, or a local name
        ending in <code>.local</code>, <code>.lan</code>, <code>.home</code>, <code>.internal</code> or
        <code>.home.arpa</code>. Any other <code>Host</code> is refused with 403, so a website cannot reach the
        dashboard by pointing its own name at your device.</span></div>
    <div><code>No caching</code><span>Answers are sent with <code>Cache-Control: no-store</code>, so each request
        shows the device as it is now.</span></div>
</div>

## Authentication

Authentication is set in **Configuration > Connectivity > Web Services**. When it is on, the device shows a six digit
code that changes every 30 seconds. Send the code with a request, or trade it for a session that lasts while you use
it.

| Header           | Use                                                                                  |
|------------------|--------------------------------------------------------------------------------------|
| `X-muOS-Code`    | The code currently shown on the device. Accepted on any request that needs unlocking. |
| `X-muOS-Session` | A session token from <span class="api-route"><span class="api-method api-post">POST</span><code>/api/session</code></span>. Ends after 30 minutes without use.          |

```sh
# Open a session with the code shown on the device
curl -X POST -H "X-muOS-Code: 123456" http://muos.local/api/session

# Use the token from the answer for later requests
curl -H "X-muOS-Session: 0f4c..." http://muos.local/api/screen
```

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/auth</code></span><span>Whether a code is needed. Returns <code>required</code>,
        <code>readonly</code>, <code>lists_open</code>, <code>player_open</code>, <code>unlocked</code> (true when
        your session is still valid), <code>step</code> (seconds per code), <code>digits</code> and
        <code>remaining</code> (seconds until the code changes).</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/session</code></span><span>Send the code in <code>X-muOS-Code</code>. Returns
        <code>token</code> and <code>idle</code> (seconds a session lasts without use). Up to four sessions are kept,
        and a new one replaces the session closest to ending.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/session</code></span><span>Ends the session named in <code>X-muOS-Session</code>.</span></div>
</div>

{: .warning }
With Authentication off, dashboard changes and controls are available to everyone on the local network. Enable
Authentication on shared or untrusted networks.

{: .warning }
Five wrong codes in a minute from one address locks that address out with 429, starting at a minute and doubling up to
15 minutes. More than 30 wrong codes a minute from all addresses together locks everyone out for a short time. After 50 wrong
codes since the device last started, no code is accepted until the device is restarted, even if the dashboard itself
is restarted. Sessions that are already open keep working.

## Device status

These are files the device refreshes in the background, about every 5 seconds for status and every minute for the
slower details. They never need a code.

| File                       | What is in it                                                                        |
|----------------------------|--------------------------------------------------------------------------------------|
| <span class="api-route"><span class="api-method api-get">GET</span><code>/state/status.json</code></span>   | Clock and time zone, uptime, address, device name and version, battery, the running program with the frontend module it is showing, the running content, storage use and an activity summary. |
| <span class="api-route"><span class="api-method api-get">GET</span><code>/state/detail.json</code></span>   | System Information: processor, battery, network, integrity, frontend, power, traffic and storage details. |
| <span class="api-route"><span class="api-method api-get">GET</span><code>/state/activity.json</code></span> | Play statistics for each title, keyed by name: total time, launches, average and last session, core and device. |
| <span class="api-route"><span class="api-method api-get">GET</span><code>/state/tracker.json</code></span>  | The full Activity Tracker records, one per title, including first and last play, longest session and time per core and device. |
| <span class="api-route"><span class="api-method api-get">GET</span><code>/state/lang.json</code></span>     | The language file in use on the device, for showing the same words as the device.    |

```sh
curl -s http://muos.local/state/status.json | jq '.battery'
```

## Device actions

Each of these needs the device code when Authentication is enabled, and answers as soon as the work has started.

| Request | What it does |
|---------|--------------|
| <span class="api-route"><span class="api-method api-post">POST</span><code>/api/device/restart</code></span>  | Closes whatever is running and restarts the device. |
| <span class="api-route"><span class="api-method api-post">POST</span><code>/api/device/shutdown</code></span> | Closes whatever is running and shuts the device down. |
| <span class="api-route"><span class="api-method api-post">POST</span><code>/api/device/report</code></span>   | Saves a problem report to SD1. Read `/state/report.json` for its progress. |

`report.json` holds the time the report `started`, a `state` of `working`, `ready` or `failed`, and the `root` and `file`
to download once it is ready.

## File Management

File Management exposes the same mounted storage locations as the dashboard. User storage is writable whenever it is
mounted. Internal and boot storage are protected, and each change must also include `X-muOS-System-Write: confirm`.

Files that hold passwords or keys are never listed, downloaded or archived: the dashboard secret, the network,
terminal and web terminal login settings in Internal, and the saved Wi-Fi profiles in `MUOS/network` on each card.

Files that can hold account details need unlocking before they download when Authentication is enabled, and are listed
with `private` set. They are `.muxbak` backups, `.cfg` files whose names start with `retroarch`, `emu.cfg`,
`scummvm.ini` and `ppsspp_retroachievements.dat`.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/files</code></span><span>Lists the available storage roots. Each root includes an
        <code>id</code>, display <code>label</code>, filesystem <code>path</code>, whether it is
        <code>protected</code> and whether its filesystem supports Unix <code>permissions</code>. Removable roots only
        appear while mounted.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/files/{root}/browse/{path}</code></span><span>Lists a folder, its free and total space, and
        its files, with <code>permissions</code> set when the folder's filesystem supports Unix permissions. Each item
        includes its <code>name</code>, whether it is a <code>directory</code> or a <code>link</code>, its
        <code>bytes</code>, <code>modified</code> time, three digit <code>mode</code>, and <code>permissions</code> when
        its mode can be changed.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/files/{root}/download/{path}</code></span><span>Downloads a file as an attachment. Byte
        ranges are supported for large media and resumable transfers. Folders are downloaded through an archive
        instead, and asking for one here returns 400.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/files/{root}/archive/{path}</code></span><span>Starts building one archive from one or more
        items in the folder. Send their names as plain text, one to a line, and choose the format with
        <code>X-muOS-Archive-Format</code>: <code>zip</code> (the default), <code>tar.gz</code> or
        <code>tar.xz</code>. Needs unlocking when Authentication is enabled. Returns a <code>job</code>, or 429
        while two archives are already being built. Archives are prepared in the device's memory, so a selection
        larger than the free memory fails with an <code>error</code> in its status.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/files/{root}/archive-status/{job}</code></span><span>Returns <code>state</code>
        (<code>waiting</code>, <code>working</code>, <code>ready</code> or <code>failed</code>), the
        <code>current</code> item, <code>completed</code> and <code>total</code> items, the archive size in
        <code>bytes</code> and an <code>error</code> when it failed.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/files/{root}/archive-download/{job}</code></span><span>Downloads a ready archive once. It is
        removed from the device afterwards, and unclaimed archives are removed after an hour.</span></div>
    <div><span class="api-route"><span class="api-method api-put">PUT</span><code>/api/files/{root}/upload/{path}</code></span><span>Uploads one file as the request body. Uploads
        are streamed to disk and limited by the free space on the destination.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/files/{root}/mkdir/{path}</code></span><span>Creates a folder.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/files/{root}/move/{path}</code></span><span>Moves or renames an item. Send the destination
        path as plain text in the body.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/files/{root}/copy/{path}</code></span><span>Copies an item. Send the destination path as
        plain text in the body.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/files/{root}/chmod/{path}</code></span><span>Changes the permissions of a file or folder.
        Send a three digit mode such as <code>755</code> as plain text in the body. Returns 409 on a filesystem without
        Unix permissions, such as a FAT or exFAT card.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/files/{root}/remove/{path}</code></span><span>Removes a file or folder recursively.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/files/log</code></span><span>Lists the last 256 file changes, newest
        first. The log is kept in <code>/opt/muos/log/web_files.tsv</code> so it survives a restart, and that file
        cannot be read through the files API. Needs unlocking when Authentication is enabled. Each entry includes its
        <code>time</code>, <code>action</code> (<code>mkdir</code>, <code>remove</code>, <code>chmod</code>,
        <code>move</code>, <code>copy</code>, <code>upload</code> or <code>replace</code>), whether it was
        <code>ok</code>, the HTTP <code>status</code>, the <code>root</code> and its <code>label</code>, the
        <code>path</code>, the <code>target</code> of a move or copy, the <code>mode</code> of a permission change,
        the upload <code>size</code>, the <code>error</code> when it failed and the <code>client</code> address.
        Uploads that stop part way are listed as failed.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/files/log</code></span><span>Clears the file log and removes its file. Needs unlocking when
        Authentication is enabled.</span></div>
</div>

{: .warning }
Sensitive system paths are never exposed. Take particular care with protected storage: removing or replacing system
files can prevent MustardOS from starting.

## History and Collections

History and Collections are lists of shortcuts to your content. Changes are refused with 409 while the matching screen
is open on the device.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/history</code></span><span>Returns <code>busy</code> (the History screen is open) and
        <code>items</code>, each with <code>id</code>, <code>path</code>, <code>system</code>, <code>name</code>,
        <code>modified</code> and <code>exists</code> (the content is still on the card).</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/history/{id}</code></span><span>Removes the entry from History.</span></div>
    <div><span class="api-route"><span class="api-method api-put">PUT</span><code>/api/history/{id}/path</code></span><span>Points the entry at a new content path, sent as the body.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/history/{id}/rename</code></span><span>Renames the underlying content file and updates every
        matching History and Collection entry. Send the complete new file name as plain text in the body.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/history/{id}/collect</code></span><span>Adds the entry to a collection. The body is the collection
        name, or empty for the top level.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/collection</code></span><span>Returns <code>busy</code>, <code>items</code> (as above, with the
        collection folder in the <code>id</code>) and <code>collections</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-put">PUT</span><code>/api/collection/{name}</code></span><span>Creates an empty collection.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/collection/{name}/rename</code></span><span>Renames a collection. The body is the new name.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/collection/{name}</code></span><span>Removes a collection. It must be empty first.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/collection/{name}/add</code></span><span>Adds existing content to a collection. Send the
        full path of the content file on the device as the body. Returns 409 when the collection already holds it.</span></div>
    <div><span class="api-route"><span class="api-method api-put">PUT</span><code>/api/collection/{id}/path</code></span><span>Points an entry at a new content path.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/collection/{id}/rename</code></span><span>Renames the underlying content file and updates
        every matching History and Collection entry. Send the complete new file name as plain text in the body.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/collection/{id}/move</code></span><span>Moves an entry to another collection, named in the body, or
        to the top level with an empty body.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/collection/{id}</code></span><span>Removes the entry from its collection.</span></div>
</div>

```sh
curl -X POST -H "X-muOS-Session: 0f4c..." --data "Favourites" \
     "http://muos.local/api/history/Descent-0B5695F2.cfg/collect"
```

## Now Playing

### Wasabi

Controls Wasabi, the music and video player. These follow the same rule as History and Collections, so they are open
to everyone when Authentication is off.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/player</code></span><span>What Wasabi is playing, or <code>{"active": false}</code> when nothing has
        played in the last 10 seconds. Includes <code>title</code>, <code>artist</code>, <code>album</code>,
        <code>uri</code>, <code>paused</code>, <code>position</code>, <code>duration</code>, <code>index</code> and
        <code>count</code> in the playlist, <code>volume</code>, <code>shuffle</code> and <code>repeat</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/player/list</code></span><span>The playlist or channel list as <code>items</code>, each with a
        <code>title</code> and <code>index</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/player/{command}</code></span><span>One of <code>toggle</code>, <code>play</code>,
        <code>pause</code>, <code>stop</code>, <code>next</code>, <code>previous</code>, <code>skip</code>,
        <code>seek</code>, <code>volume</code>, <code>setvolume</code>, <code>jump</code>, <code>shuffle</code> or
        <code>repeat</code>. Returns 409 when Wasabi is not running.</span></div>
</div>

| Command     | Body                                                        |
|-------------|-------------------------------------------------------------|
| `seek`      | A position in seconds.                                      |
| `skip`      | Seconds to move forward, or back with a minus sign.         |
| `volume`    | An amount to raise or lower the volume by.                  |
| `setvolume` | The volume to set, from 0 to 200.                           |
| `jump`      | The `index` of the playlist item or channel to play.        |
| `shuffle`   | `1` to turn shuffle on or `0` to turn it off.               |
| `repeat`    | `0` for off, `1` to repeat the item or `2` to repeat all.   |

```sh
curl -X POST --data 3 http://muos.local/api/player/jump
```

### Pickles

Controls the game running in Pickles. These follow the same rule as Wasabi, so they are open to everyone when
Authentication is off, and need a code or session when it is on.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/game</code></span><span>What Pickles is running, or <code>{"active": false}</code>. Includes
        <code>name</code>, <code>folder</code>, <code>core</code>, <code>library</code>, <code>version</code>,
        <code>paused</code>, <code>speed</code> (<code>normal</code>, <code>fast_forward</code> or
        <code>slow_motion</code>), <code>menu</code> (the Pickles menu is open), <code>netplay</code>,
        <code>saves</code> (state saves are allowed), <code>quicksave</code> (a quick save exists), <code>fps</code>
        and <code>played</code> (seconds of play this session).</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/game/{command}</code></span><span>One of <code>pause</code>, <code>resume</code>, <code>toggle</code>,
        <code>fast_forward</code>, <code>slow_motion</code>, <code>quicksave</code>, <code>quickload</code>,
        <code>fps</code> or <code>quit</code>. <code>fast_forward</code> and <code>slow_motion</code> take
        <code>1</code> or <code>0</code> as the body. Returns 409 when Pickles is not running.</span></div>
</div>

{: .note }
Commands work the same way as the hotkeys on the device. While the Pickles menu is open only `quit` is carried out,
pausing and speed changes are refused during Network Play, and quick saves follow the game's save state rules. `quit` saves
first when Auto Save is on.

```sh
curl -X POST -H "X-muOS-Session: 0f4c..." http://muos.local/api/game/quicksave
```

## Remote View

Remote View pictures the device screen. It needs Authentication and a code or session, unless privacy was turned off
on the device. While a private screen is open, such as the Web Dashboard Code or a password entry, nothing is captured.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/screen</code></span><span>Returns <code>captured</code> (time of the last picture), <code>age</code>
        (seconds since), <code>interval</code>, <code>rotate</code> (degrees to turn the picture),
        <code>live</code> (Live is chosen), <code>audio</code> (Live Sound is on), <code>audio_rate</code> (its sample
        rate), <code>manual</code> (Manual is chosen) and <code>state</code> (<code>ok</code>, <code>hidden</code> or
        <code>failed</code>). Takes a new picture when the last one is older than the interval, except
        in Manual. Add <code>?peek=1</code> to only read the status.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/screen</code></span><span>Takes a new picture now. At most one every 10 seconds.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/screen/image</code></span><span>The last picture, as PNG.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/screen/live</code></span><span>A live MJPEG stream (<code>multipart/x-mixed-replace</code>), when
        Live is chosen on the device. Each part is a JPEG, or a short text part while a private screen is open. Up to
        two streams at once. Each ends after 30 minutes, when the session that opened it is locked, or when the
        dashboard restarts. Add <code>?raw=1</code> to receive the same stream as
        <code>application/octet-stream</code>, which Safari passes to scripts unchanged.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/screen/audio</code></span><span>The sound the device is playing, when
        Live Sound is turned on. The body is raw signed 16-bit little endian stereo, and the
        <code>X-Audio-Format</code> header gives the sample rate. It follows the same rules as the live picture,
        with up to two streams at once, and the capture stops when the connection closes.</span></div>
</div>

```sh
curl -X POST -H "X-muOS-Code: 123456" http://muos.local/api/screen
curl -H "X-muOS-Code: 123456" -o screen.png http://muos.local/api/screen/image
```

## Remote Controls

Presses buttons and changes the volume and brightness, as if you were holding the device. Available when **Remote
Controls** is on in Web Services, and every change needs a code or session. With Authentication and Remote View
Privacy both disabled, no code is needed, but the controls are only available while Remote View is set to Live.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/input</code></span><span>Returns <code>buttons</code>, the buttons and stick axes this device has, and
        <code>ready</code> (the input service is running), <code>local_active</code> (someone is using the device
        itself, so the controls are paused) and <code>locked</code> (the physical controls are locked).</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/input/{button}</code></span><span>Send <code>1</code> to press and <code>0</code> to release.
        Buttons are <code>up</code>, <code>down</code>, <code>left</code>, <code>right</code>, <code>a</code>,
        <code>b</code>, <code>x</code>, <code>y</code>, <code>l1</code>, <code>r1</code>, <code>l2</code>,
        <code>r2</code>, <code>l3</code>, <code>r3</code>, <code>select</code>, <code>start</code> and
        <code>menu</code>. A press lasts 1.5 seconds, so send <code>1</code> again every half second to keep holding
        it. A press is held for at least 60 milliseconds, so a quick press and release still registers.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/input/stick</code></span><span>Moves the analogue sticks, on devices
        that have them. Send axis and level pairs such as <code>lx 0.5 ly -1</code>, where <code>lx</code> and
        <code>ly</code> are the left stick, <code>rx</code> and <code>ry</code> the right stick, and each level runs
        from <code>-1</code> to <code>1</code>. A stick returns to the centre 300 milliseconds after the last
        update, so send the levels again at least every 150 milliseconds while it is held. When the physical stick
        is also moved, whichever is further from the centre wins.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/input/lock</code></span><span>Send <code>1</code> once a second
        to lock the physical controls on the device. Each request renews a three second lease, so the controls unlock
        by themselves when the client disconnects. Send <code>0</code> to unlock them straight away. This works even
        while the controls are paused.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/input/clear</code></span><span>Releases every button and centres the sticks. This
        always works, even while the controls are paused.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/input/volume/up</code></span><span>Steps the volume up, as the volume button does. Use
        <code>down</code> to step it down, and <code>brightness/up</code> or <code>brightness/down</code> for the
        brightness.</span></div>
</div>

With **Device Input Priority** on, presses and stick moves return 409 for a moment after someone uses a button or
stick on the device.

```sh
# Press and release A
curl -X POST -H "X-muOS-Session: 0f4c..." --data 1 http://muos.local/api/input/a
curl -X POST -H "X-muOS-Session: 0f4c..." --data 0 http://muos.local/api/input/a
```

## Theme Lab

The Theme Lab on the website reads and changes the theme settings the device uses, and makes and switches between your
own themes, through these requests passed on by the Device Link.
Reading is open, and changes need a session.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/studio</code></span><span>Returns
        <code>values</code> (every setting the Theme Lab can change, keyed by its path under the device configuration),
        <code>active</code> (the theme in use), <code>creating</code> (a theme is being created), <code>theme</code>
        (the colour the active theme gives each part of the screen, plus <code>background_bottom</code>) and
        <code>themes</code> (every installed theme with its <code>folder</code> and whether it is your <code>own</code>,
        made in the Theme Lab) and <code>lab</code>, which holds the <code>root</code> and <code>path</code> of the
        MUOS/lab folder for uploads through <code>/api/files</code>, its <code>files</code>, <code>walls</code>, the file
        each wallpaper slot of the theme in use is set to, <code>fontfiles</code>, the fonts in MUOS/lab/font, and
        <code>fonts</code>, the font each slot is set to, <code>packages</code>, the theme packages in MUOS/lab/share,
        <code>credit</code>, the first line of the theme's credits, <code>shots</code>, your screenshots,
        <code>music</code>, the tracks the theme plays, <code>variants</code> and <code>variant</code>, the colour
        variants and the one in use, <code>lights</code> and <code>splash</code>, its lighting and splash colours,
        <code>overlayfiles</code>, the pictures in MUOS/lab/overlay,
        <code>overlays</code>, what each overlay slot is
        set to, <code>previews</code>, the three preview images with what each is <code>set</code> to and where the current one
        is, <code>mediafiles</code>, the music and sounds in
        MUOS/lab/media, and <code>media</code>, with each sound and the music giving the file it is <code>set</code> to
        and the <code>root</code> and <code>path</code> of the theme's own sound for previewing.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/studio/scheme</code></span><span>The
        settings prepared by the last <code>schemeread</code> or <code>scheme</code> request, with <code>screen</code>,
        <code>target</code>, the file changes are saved in, <code>variant</code>, the colour variant in use, and
        <code>fields</code>, each an array of section, key, type, minimum, maximum, current value and whether the Theme
        Lab changed it.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/studio/glyphs</code></span><span>Lists
        the <code>screens</code> that have glyphs, each with its glyph <code>folder</code> and its <code>title</code> in
        the device language.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/studio/glyphs/{folder}</code></span><span>Lists
        the <code>glyphs</code> of one screen, each with its <code>name</code>, the <code>root</code> and
        <code>path</code> of the file the device uses for it now, for reading through <code>/api/files</code>, and
        <code>set</code>, the picture it was replaced with, plus the picture <code>files</code> in MUOS/lab/glyph.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/studio/art/{kind}/{type}</code></span><span>Lists
        the <code>names</code> that can be given art for a <code>kind</code> (<code>Folder</code>,
        <code>Application</code> or <code>Collection</code>) and <code>type</code> (<code>grid</code> or
        <code>box</code>), each with the <code>root</code> and <code>path</code> of the art used now and <code>set</code>,
        plus the picture <code>files</code> in MUOS/lab/art.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/studio/set</code></span><span>Saves
        one or more settings, sent as <code>path=value</code> lines, and redraws the device screen. Only the Custom
        Colours under <code>settings/theme</code>, the font sizes and text scale under <code>settings/font</code>, and the
        <code>soundvol</code> and <code>bgmvol</code> volumes under <code>settings/general</code> are accepted. An empty value hands a colour back to the theme. A
        <code>show=</code> line with <code>launcher</code>, <code>explore</code>, <code>collection</code> or
        <code>history</code> also switches the device to that screen.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/studio/show</code></span><span>Switches
        the device to the screen named in the body, which must be <code>launcher</code>, <code>explore</code>,
        <code>collection</code> or <code>history</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/studio/create</code></span><span>Starts
        creating a theme from <code>name</code>, <code>colours</code>, <code>layouts</code>, <code>menu</code>,
        <code>font</code> and <code>apply</code> lines, and answers 202 straight away. An <code>action=remix</code> line
        with <code>source=</code> naming an installed theme copies it into a new theme of your own instead, and
        <code>action=use</code> with <code>source=</code> naming one of your own themes switches the device to
        it. <code>action=wall</code> with <code>slot=</code> (<code>default</code> for every screen, or
        <code>muxlaunch</code>, <code>muxplore</code>, <code>muxcollect</code>, <code>muxhistory</code>,
        <code>muxapp</code>, <code>muxconfig</code>, <code>muxinfo</code>, <code>muxcharge</code>,
        <code>bootlogo</code>, <code>reboot</code>, <code>shutdown</code>, <code>screensaver</code> or
        <code>kiosk</code>, where only the screensaver takes videos) and
        <code>source=</code> naming a file in MUOS/lab sets a wallpaper of the theme in use, and an empty
        <code>source=</code> puts the theme's own wallpaper back. <code>action=glyph</code> with <code>screen=</code>,
        <code>glyph=</code> and <code>source=</code> naming a file in MUOS/lab/glyph replaces a glyph of the theme in
        use the same way, and <code>action=art</code> with <code>kind=</code>, <code>type=</code>, <code>glyph=</code>
        naming the folder, application or collection, and <code>source=</code> naming a file in MUOS/lab/art gives it
        art. <code>action=font</code> with <code>slot=</code> (<code>default</code>, <code>header</code>,
        <code>footer</code> or <code>panel</code>) and <code>source=</code> naming a file in MUOS/lab/font sets a
        font. <code>action=rename</code> with <code>name=</code> renames the theme in use, <code>action=credit</code>
        with <code>name=</code> sets the first line of its credits, <code>action=export</code> saves it as a package in
        MUOS/lab/share, <code>action=preview</code> with <code>slot=</code> (<code>0</code> to <code>2</code>) and
        <code>source=</code> naming a picture in MUOS/lab, <code>screenshot: </code> and a screenshot name, or
        <code>screen</code> for the latest Remote View picture sets a preview image, <code>action=variant</code> with <code>op=</code> (<code>use</code>,
        <code>create</code> or <code>delete</code>), <code>name=</code> and, to create a copy of the variant in use,
        <code>source=copy</code> looks after colour variants, <code>action=light</code> with <code>slot=</code>
        (<code>l</code> or <code>r</code>) and <code>value=</code> sets the lighting of the variant in use,
        <code>action=splash</code> with <code>key=</code> (<code>background</code>, <code>gradient</code>,
        <code>tint</code> or <code>tintalpha</code>) and <code>value=</code> sets its splash colours, an empty value
        putting the theme's own back for both, <code>action=scheme</code> with <code>screen=</code> (empty for every screen or a
        module such as <code>muxlaunch</code>), <code>section=</code>, <code>key=</code> and <code>value=</code> sets a
        scheme setting in the theme's JSON, or puts the theme's own back when the value is empty,
        <code>action=delete</code> with <code>source=</code> deletes one of your own Theme Lab themes, switching to MustardOS first when it is in use, <code>action=colour</code> with <code>slot=</code>, a Custom Colours role such as <code>highlight</code> or
        <code>all</code>, and <code>value=</code> sets that colour on every part of the theme that uses it, or puts the
        theme's own back when the value is empty, <code>action=schemeread</code> with <code>screen=</code> prepares the settings for
        <code>/api/studio/scheme</code>, <code>action=overlay</code> with <code>slot=</code> (<code>screen</code> or
        <code>game</code>) and <code>source=</code> naming a picture in MUOS/lab/overlay sets an overlay, <code>action=music</code> with one <code>track=</code> line for each file in
        MUOS/lab/media sets the theme's music, or puts its own music back when there are none, <code>action=media</code>
        with <code>slot=</code> naming a sound such as <code>navigate</code> and <code>source=</code> naming a WAV file
        in MUOS/lab/media sets that sound, and
        <code>action=import</code> with <code>source=</code> naming a package there installs it,
        answering <code>unsafe</code> when the package has unsafe paths.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/studio/create</code></span><span>Returns
        <code>status</code> (<code>working</code>, <code>ok</code>, <code>exists</code>, <code>name</code>,
        <code>failed</code>, <code>unsafe</code> or <code>none</code>) and <code>folder</code>, the name of the theme that was created, copied
        or switched to.</span></div>
</div>

```sh
curl -X POST -H "X-muOS-Session: 0f4c..." --data-binary $'settings/theme/colour_highlight=1E6FD9' \
    http://muos.local/api/studio/set
```

Writing `/run/muos/theme_live` on the device redraws the current screen with the latest settings, which is how
the Theme Lab shows each change. When the file holds one of the screen names above, the device switches to that screen
instead. The frontend writes the active theme's colours to `/run/muos/theme_colours` each time a theme loads.

## Editors and Tools

The Editors and Tools on the website open and save device files through these requests, passed on by the Device Link
page at `/bridge.html`. The website opens that page in a small window and sends it `mustardos-hello` with
`postMessage`, and after the person chooses Allow it answers `mustardos-bridge` and relays each `mustardos-request`
(`id`, `method`, `path`, `body`, `contentType`) as a `mustardos-response` (`id`, `status`, `ok`, `contentType`, `body`).
It only accepts messages from the MustardOS website and only passes on `/api/tools`, `/api/studio`, `/api/files`,
`/api/screen` and `/media` requests. Reading is open, and saving needs a code or session.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/tools</code></span><span>Lists the areas with <code>name</code> and <code>writable</code>, plus
        whether core assignments and content folders are available.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/tools/{area}</code></span><span>Lists the files in an area, each with <code>path</code>,
        <code>size</code> and <code>modified</code>. Add a folder name ending in <code>/</code> to list inside it.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/tools/{area}/{file}</code></span><span>Reads a file.</span></div>
    <div><span class="api-route"><span class="api-method api-put">PUT</span><code>/api/tools/{area}/{file}</code></span><span>Saves a file. The body is the file itself.</span></div>
</div>

| Area              | Files                                    | Can save |
|-------------------|------------------------------------------|----------|
| `name`            | Custom content names (`.json`)           | Yes      |
| `profile`         | Settings profiles (`.conf`)              | Yes      |
| `profile-builtin` | The built-in accessibility profiles      | No       |
| `equaliser`       | Wasabi equaliser profiles (`.eq`)        | Yes      |
| `track`           | Activity Tracker records (`.json`)       | Yes      |
| `bios`            | BIOS files, for checking what is present | No       |
| `theme`           | Installed themes, for checking           | No       |

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/tools/core</code></span><span>Returns <code>systems</code>, each system key with
        <code>user</code> when you have your own file for it, or <code>standard</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/tools/core/core.json</code></span><span>Every system in use as one object keyed by system, each with its <code>namespace</code> from its folder.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/tools/core/{system}.json</code></span><span>One system file in use. A <code>{namespace}/</code> prefix is accepted and ignored.</span></div>
    <div><span class="api-route"><span class="api-method api-put">PUT</span><code>/api/tools/core/{namespace}/{system}.json</code></span><span>Saves your own file for one system in that namespace folder, removing your copies in other folders. The body must be a JSON object without <code>namespace</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/tools/core/{system}.json</code></span><span>Takes that system back to its standard file, keeping a backup of yours.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/tools/core</code></span><span>Takes every system back to its standard file, keeping a backup of each.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/tools/content</code></span><span>Lists the content folders as <code>roots</code>, each with an
        <code>index</code> and <code>path</code>. Browse one with <code>/api/tools/content/{index}/{folder}/</code>,
        read <code>.m3u</code> playlists and <code>.cue</code> and <code>.gdi</code> disc sheets inside it, and save
        <code>.m3u</code> playlists.</span></div>
</div>

## Library

These areas are available under **Library** in File Management. Reading is open, and changes need a code or session.

<div class="guide-paths" markdown="0">
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/content</code></span><span>Free and used storage, the artwork types and each content folder with its
        artwork counts.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/catalogue</code></span><span>Every catalogue system with its artwork counts. Add
        <code>/{system}</code> for the files of one system.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/catalogue/{system}/{type}/{file}</code></span><span>Uploads artwork. Types are <code>box</code>,
        <code>grid</code>, <code>preview</code>, <code>text</code>, <code>manual</code> and
        <code>overlay/base</code>. <code>box</code> and <code>preview</code> also accept <code>.mp4</code>, and a video's start, end and fade
        settings are saved as <code>_edit/{name}.conf</code> beside it.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/catalogue/refresh</code></span><span>Reads the catalogue again, after artwork has been
        changed on the device.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/catalogue/{system}/{type}/{file}</code></span><span>Removes artwork.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/pickles</code></span><span>Pickles save states, save files and backups. Each save
        file includes its <code>core</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/api/pickles/state/{content}</code></span><span>The save states of one title.</span></div>
    <div><span class="api-route"><span class="api-method api-delete">DELETE</span><code>/api/pickles/state/{content}/{slot}</code></span><span>Removes a save state and its preview
        image.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/pickles/sram/{save}</code></span><span>Replaces or imports a save game with the request
        body, where <code>{save}</code> starts with the core folder. Accepts <code>.srm</code>, <code>.rtc</code>,
        <code>.sav</code>, <code>.mcd</code>, <code>.mcr</code>, <code>.mpk</code>, <code>.eep</code>,
        <code>.fla</code>, <code>.dsv</code>, <code>.brm</code>, <code>.bkr</code>, <code>.vmu</code>,
        <code>.vms</code>, <code>.gme</code>, <code>.pak</code>, <code>.sgm</code> and <code>.nv</code>.</span></div>
    <div><span class="api-route"><span class="api-method api-post">POST</span><code>/api/pickles/backup/{index}/{save}</code></span><span>Restores an earlier copy of a save game
        over the current one.</span></div>
    <div><span class="api-route"><span class="api-method api-get">GET</span><code>/media/catalogue/{path}</code></span><span>Downloads a catalogue file. <code>/media/pickles/{path}</code>
        does the same for saves.</span></div>
</div>

{: .note }
Uploads are limited to 32 MB.

## Status codes

| Code | Meaning                                                                                       |
|------|-----------------------------------------------------------------------------------------------|
| 200  | Done.                                                                                         |
| 400  | Something in the request is not valid, such as a name, path or file type.                     |
| 401  | Unlock the dashboard with the code from Web Dashboard Code on the device.                     |
| 403  | Read only, a different origin or device address, or the files cannot be changed from the dashboard. |
| 404  | Not found, or the feature is turned off on the device.                                        |
| 405  | That method is not used for this request.                                                     |
| 409  | The matching screen is open on the device, or the change clashes with something already there. |
| 413  | The request is too large. File Management uploads are streamed instead and are limited by destination free space. |
| 429  | Too many wrong codes. Wait and try again, or restart the device after 50 wrong codes.         |
| 503  | Wasabi or the input service did not accept the request.                                        |
| 507  | There is not enough free space to complete an upload.                                         |
