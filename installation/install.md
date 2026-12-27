---
layout: default
title: Install Guide
permalink: /installation/install
nav_order: 1
parent: Installation
---

# **Install Guide**

## Download

[View Supported Devices](/devices){: .btn .btn-primary }

{: .note }
> Only download MustardOS from this website or from [our releases on GitHub]({{ site.release_url }}).

## Full Release or Low Fat Mustard

Each device has up to two images. Most people will want the Full Release. Low Fat Mustard is a smaller image for playing
offline.

| What you get                       | Full Release                                | Low Fat Mustard     |
|:-----------------------------------|:--------------------------------------------|:--------------------|
| Playing content                    | Pickles, RetroArch and standalone emulators | Pickles             |
| Cores                              | Every core built for your device            | One for each system |
| Nintendo 64, Dreamcast, DS and PSP | Yes, on devices that can play them          | No                  |
| Wi-Fi, Bluetooth and HDMI          | Yes, on devices that have them              | No                  |
| PortMaster                         | Yes                                         | No                  |
| Installing themes                  | Yes                                         | No                  |

To change from one to the other, back up your data and flash the other image.

## Extracting

MustardOS images are distributed as `.img.xz` files. The flashing programs below write them directly, so there is no need
to extract them first.

## SD card quality

Please make sure that you flash any CFW on a **quality SD card of 8GB or larger**.
This will ensure your data stays safe and does not fail on you in the middle of catching that rare Pokémon!
**Samsung and Sandisk cards are recommended.**

## Flashing

These recommended programs can flash a `.img.xz` image straight to your SD card

* Raspberry Pi Imager - [https://github.com/raspberrypi/rpi-imager/releases/tag/v1.9.6](https://github.com/raspberrypi/rpi-imager/releases/tag/v1.9.6)
* Rufus - [https://rufus.ie/en/](https://rufus.ie/en/)
* USBImager - [https://gitlab.com/bztsrc/usbimager](https://gitlab.com/bztsrc/usbimager)

{: .warning}
>
> Balena Etcher is **NOT** recommended due to repeated issues with bad flashes.

### Raspberry Pi Imager

After countless flashes we have determined that the most user friendly tool with the highest chance of success is
Raspberry Pi Imager so we will focus on that for now.

| ![](assets/images/rpi-001.png) | ![](assets/images/rpi-002.png) |
|:------------------------------:|:------------------------------:|
|         Choose Device          |          No Filtering          |
| ![](assets/images/rpi-003.png) | ![](assets/images/rpi-004.png) |
|      Choose Use Custom OS      |  Select the MustardOS .img.xz  |
| ![](assets/images/rpi-005.png) | ![](assets/images/rpi-006.png) |
|     Choose SD Card Reader      |           Click Next           |
| ![](assets/images/rpi-007.png) | ![](assets/images/rpi-008.png) |
|      No OS Customisation       |       Yes Erase SD Card        |
| ![](assets/images/rpi-009.png) | ![](assets/images/rpi-010.png) |
|       Approve Elevation        |      Card begins Writing       |
| ![](assets/images/rpi-011.png) | ![](assets/images/rpi-012.png) |
|         Verify Begins          | Eject and insert into console  |

## Advanced flashing

If you are not afraid of using command line tools you can use dd to get the job done.
You will need to find out what device path your SD card is located.
Make sure to replace `sd_device` with your SD card device location and `muos_image` with the image name.

``xz -dc "image_name_here.img.xz" | sudo dd of=/dev/sdxyz bs=4M conv=fsync status=progress``

For MacOS users (determine your SD card label with `diskutil list` command and replace the `X` in `/dev/diskX`).
If `xz` is not installed, it is available through Homebrew with `brew install xz`:

```bash
# To get rid of "dd: /dev/rdiskX: Resource busy"
sudo diskutil unmountDisk force /dev/diskX

# For best performance use the "RAW" device:
xz -dc /path/to/image_name_here.img.xz | sudo dd of=/dev/rdiskX bs=4m status=progress && sync
```

## Finishing up

{: .note }
> Read [First Steps](/installation/first-steps) for a walk through the first boot, your card folders, adding content
> and keeping your saves safe.


Once the card has flashed successfully, put it in your device and switch it on. A few menus help you get set up,
then MustardOS does the rest, creating all the files and folders for your favourite content.

{: .important-title }
> **Be Patient**
>
>If you find that your device is stuck during "Factory Reset" please give it at least 5-10 minutes before hitting the
> reset button. This should not happen, but if it does please make a post in the Community Forum issues channel.

## Updating an existing install

When updating to a new version of MustardOS we always recommend that you back up your data and flash a fresh image.   
If you used our Storage options to keep your saves and settings on SD2, this is quick and painless.

<div itemscope itemtype="https://schema.org/WebSite">
  <meta itemprop="url" content="https://muos.dev"/>
  <meta itemprop="name" content="MustardOS - Custom Firmware"/>
</div>
