---
layout: default
title: Roux Builder
parent: Technical
permalink: /docs/roux
nav_order: 1
description: Build MustardOS yourself, choose what goes in it and write it to an SD card.
---

# **Roux Builder**

We build MustardOS with [Roux](https://github.com/MustardOS/roux), and you can use it too. It compiles the menus,
emulators and everything around them from source, then cooks them into an image for your handheld.

<img src="/docs/assets/images/roux-menu.webp" alt="The Roux main menu, with choices to build images, flash a card, update packages and change settings" width="1124" height="664">

## What you need

- A Linux computer with a 64-bit Intel or AMD processor and 80 GB of free space.
- Python 3, Git and the `acl` package.
- An SD card of 8 GB or more for your handheld.

Roux downloads a small Debian system into its own folder and does the cooking in there, so nothing is installed on your
computer.

## Build your first image

```sh
git clone https://github.com/MustardOS/roux
cd roux

# Check the computer and fetch the other MustardOS repositories
./roux setup

# List the devices, then build an image for yours
./roux devices
./roux image RG35XX-H

# Find the name of your card, then write the image to it
lsblk
./roux flash RG35XX-H /dev/sdX
```

The first build takes hours because it compiles everything, and later ones reuse that work. Run `./roux` on its own if
you would rather pick from the menu.

{: .warning }
Writing an image replaces everything on the card. Roux shows you which card it is about to use and asks before it
starts, so check the name first.

## Choose what goes in

A cookbook lists the emulators, applications and cores that go into an image. The Full Release and Low Fat Mustard each
have one, and you can write your own.

```sh
# Low Fat Mustard for the RG35XX-H
./roux image -c low-fat-mustard RG35XX-H

# A cookbook with a single Game Boy core, and an image made from it
./roux cookbook make gb-only libretro-gambatte
./roux image -c gb-only RG35XX-H
```

## Add and update

<div class="guide-paths" markdown="0">
    <div><code>./roux updates</code><span>Lists the packages and cores that have a newer version.</span></div>
    <div><code>./roux bump NAME</code><span>Moves one of them to its newest version.</span></div>
    <div><code>./roux add-core URL SYSTEM</code><span>Adds a core from its GitHub address, for the system it
        plays.</span></div>
    <div><code>./roux build NAME</code><span>Builds one package, which is quicker than a whole image while you are
        testing a change.</span></div>
</div>

## When a build fails

`./roux explain` shows what went wrong and what to try. `./roux retry` then carries on from where it stopped.

## Sharing your image

An image you build yourself is an unofficial build. The [Terms of Use](/docs/tou#4-images-built-with-roux) explain what
to check before you give it to anyone else.

## Go further

[Adding a Device](/docs/technical/adding-a-device) lists what a new handheld needs. The
[Roux guides](https://github.com/MustardOS/roux#guides) cover kernels, settings and testing an image without a handheld.
