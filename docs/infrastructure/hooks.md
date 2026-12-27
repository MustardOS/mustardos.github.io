---
layout: default
title: User Hook Scripts
parent: How MustardOS Works
permalink: /docs/infrastructure/hooks
nav_order: 7.1
---

# **User Hook Scripts**

Hook scripts let you run your own POSIX shell scripts at set moments, such as when the device starts, goes to sleep or
closes content. Turn on **User Hook Scripts** in **Configuration > Advanced Settings**, then put `.sh` files in the
folder for the moment you want inside `MUOS/hook`.

| Folder | Runs | Waits for it |
|---|---|---|
| `startup` | Once storage is ready while the device starts | No |
| `shutdown` | Before the device powers off or reboots | Yes |
| `sleep` | Before the device goes to sleep | Yes |
| `awake` | After the device wakes from sleep | No |
| `content_start` | Just before content opens | Yes |
| `content_finish` | Just after content closes | No |
| `network_connect` | Once the device has joined a network | No |
| `network_disconnect` | Before the network connection is stopped | Yes |

- Scripts in a folder run in name order, so a number at the start of a name, such as `10-backup.sh`, sets the order.
- Only files ending in `.sh` are run. Each runs with `sh`, so it does not need to be marked as executable.
- Where MustardOS waits, each script has 10 seconds to finish before it is stopped, so the device is never held up.
- Where MustardOS does not wait, a script can keep running in the background, which suits starting a service.
- Every script is given the moment it ran for in `MUOS_HOOK_EVENT`.
- `content_start` and `content_finish` are given the content name, core and full content path as `$1`, `$2` and `$3`.
  `content_finish` also gets the exit code of the content as `$4`.
- `shutdown` is given `poweroff` or `reboot` as `$1`.
- What each script prints is written to `MUOS/log/hook.log` on SD1, which starts afresh at every boot.

## Example

```sh
#!/bin/sh
# MUOS/hook/content_finish/10-copy-saves.sh
cp -r /mnt/mmc/MUOS/save /mnt/sdcard/save-copy
```

## Syncthing

Syncthing is no longer part of MustardOS. It is available as the Syncthing application, which downloads and updates
the official Syncthing release and uses these hooks to start with the device, rescan when content closes and let
changes finish syncing before sleep and shutdown. Open the application to download Syncthing, turn it on or off and
change the web port, then set it up in a browser on port `7070`.

Scripts from the older `MUOS/init` folder are moved into `MUOS/hook/startup` when MustardOS is updated.
