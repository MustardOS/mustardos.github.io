---
layout: default
title: About
permalink: /about
parent: Welcome
nav_order: 1
---

# **About**

What began as a small personal hobby project has since grown into something far greater than I could have ever
imagined. Over time, it has developed into a thriving community of passionate people who share the same love for games,
tinkering, and discovery. I am deeply grateful for the support, feedback, and enthusiasm that has helped shape this
project into what it is today.

We want you to be able to put MustardOS on a card and start playing without spending an evening setting it up.

We hope it makes your handheld more fun to use, and that you enjoy it as much as we have enjoyed building it.

## Who makes it

A [small crew](/crew) looks after MustardOS, with a lot of help from people who send in code, translations, themes and
bug reports. Supporters pay for the handhelds and parts we test on, and some of them have their names on the credits
screen of every device. If you would like to join in, there is [plenty to do](/contributing) even if you have never
written a line of code.

## What we make

{% assign handhelds = 0 %}{% for pair in site.data.devices %}{% unless pair[1].experimental %}{% assign handhelds = handhelds | plus: 1 %}{% endunless %}{% endfor -%}
MustardOS now runs on [{{ handhelds }} handhelds](/devices). We write the menus ourselves, along with the
parts that open your games, videos and books. [Pickles](/tour/modules/muxretro) plays your games,
[Wasabi](/tour/modules/muxmedia) plays your videos and music, and [Chutney](/tour/modules/muxreader) opens your books
and comics. Karashi, one of our own cores, plays your Mega Drive games. Yes, we were probably hungry.

All of it is open source and [on GitHub](https://github.com/MustardOS), so you can see how it works, change it or build
your own. It is free, and it does not tell us what you play.

## Cooked with Roux

[Roux](/docs/roux) builds every part of MustardOS from source and cooks it all into an image for your SD card. We made
it so that anyone with a Linux computer and an evening to spare can do the same. Leave out what you do not play, add a
core we missed or bring MustardOS to a new handheld.

## Beans, geese and galaxies

The oldest release in our [archive](/release/archive) is 2403.0 Origin. Things went downhill from there, with three
helpings of beans, three bananas, a pixie, five geese, two jacarandas and a galaxy. Each release also has
[its own song](/community/songs), picked by our supporters.

## History

Eventually I'll get around to adding some old screenshots and history...
