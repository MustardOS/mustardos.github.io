---
layout: default
title: Optimised Profiles
permalink: /systems/optimised
parent: Systems
nav_order: 3
---

# **Optimised Profiles**

Some games need a particular core option or Pickles setting before they run correctly, such as a Sega Saturn game that
shows a black screen until one option is changed. Optimised Profiles hold these settings for individual games, so the
fix is applied automatically when the game starts in Pickles.

Each profile is matched to its game by the RetroAchievements hash of the content, which stays the same whether the game
is a `chd`, a `cue` and `bin` set or an `iso`. Systems that RetroAchievements does not support are matched by the
CRC32 of the content file instead.

Profiles only change what a game needs to run correctly. Shaders, overlays, filters, borders, scaling, colour and
other personal preferences are never part of a profile.

## How profiles are applied

Pickles works out the hash before the core starts and caches it, so later launches do not need to calculate it again.
The profile sits between the core defaults and your own settings:

1. Core defaults
2. **Optimised Profile**
3. Core settings you saved
4. Folder settings you saved
5. Content settings you saved

Anything you change and save yourself always takes priority. When a profile is applied, Pickles shows
**Optimised profile applied** at start-up. The **Optimised Profile** row on the Information screen shows one of these:

| Status        | Meaning                                                                                       |
|:--------------|:----------------------------------------------------------------------------------------------|
| **None**      | No profile exists for this content                                                            |
| **Optimised** | A profile was found and every setting and core option in it was applied                       |
| **Invalid**   | A profile was found, but it is damaged or holds a value the core or Pickles does not accept   |

An **Invalid** profile still applies whatever it can, and the values it could not use are written to the Pickles log.

Content inside an archive, such as a `zip`, is matched from the second launch onwards, once Pickles has read the
content and cached its hash.

Optimised Profiles can be turned off with **Optimised Profiles** in Advanced Settings.

## Updates

MustardOS includes a copy of the profiles at `/opt/muos/share/info/manifest/optimised.json`. When a network is
available, a newer signed copy is downloaded from the extra repository after you finish playing, at most twice a day,
and kept in `MUOS/info/manifest/optimised.json`. Whichever copy is newer is used. A downloaded copy that fails the
signature check is discarded.

## Contributing a profile

Profiles live in the `optimised` folder of the [extra repository](https://github.com/MustardOS/extra), in a folder
named after the system with one file for each game. The file name is the hash shown as **Achievement Hash (MD5)** on
the Pickles Information screen, in lower case.

`optimised/Sega Saturn/4f6ab49745fa06590042fc4ecdc5666f.json`

```json
{
    "name": "Legend of Oasis, The (USA)",
    "cores": {
        "yabadabadoo": {
            "description": "Sprites only draw when the VDP1 frame change happens at the end of VBlank, otherwise the game shows a black screen.",
            "options": {
                "yabadabadoo_vdp1_frame_change": "vblank_end"
            }
        }
    }
}
```

| Key           | Description                                                                                     |
|:--------------|:------------------------------------------------------------------------------------------------|
| `name`        | The name of the game and its region, as it appears in the No-Intro or Redump set                |
| `settings`    | Optional Pickles settings applied with every core                                               |
| `cores`       | One entry for each core, named after the core file without `_libretro.so`                       |
| `description` | What the profile fixes for that core, which is required                                          |
| `options`     | Core options and the value each needs, using the names the core gives them                      |

A core entry can also hold its own `settings`, which take priority over the shared ones. The Pickles settings a profile
can change are `rotate`, `fps_limit`, `frame_delay_ms`, `run_ahead`, `gpu_hard_sync`, `game_renderer`,
`audio_latency_profile`, `audio_period_frames`, `audio_rate_control`, `sample_rate` and `content_precache`, using the
values Pickles saves in its settings files.

Run `./optimised.sh check` in the extra repository before opening a pull request. It checks each file and rejects
settings and core options that are personal preferences.
