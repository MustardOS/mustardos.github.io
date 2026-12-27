---
layout: default
title: Core Assignment
permalink: /systems/cores
parent: Systems
nav_order: 1
---

# **Core Assignment**

Core Assignment decides how a content item or folder starts. It stores the selected system, core, player,
catalogue, lookup setting, performance level and control profile together so the launch path is repeatable.

## Assigning content

From Explore, highlight a game or folder, press **X** to open Content Options, then open **Core**.

1. Choose a namespace such as Handheld, Home Console, Arcade or Computer.
2. Choose the system.
3. Choose a core. Press **Left** or **Right** where the same core is available through more than one player.
4. Choose the assignment scope.

| Scope | Result |
|---|---|
| Content | Applies only to the selected file. |
| Folder | Applies to content directly inside the current folder. |
| Recursive | Applies to the current folder and its subfolders. |

Content-specific settings take priority over a folder assignment. A nearer folder assignment takes priority
over a recursive assignment inherited from a parent folder.

## Available systems and cores

Core Assignment lists every system and core that comes with MustardOS. The
[Systems]({{ site.baseurl }}/systems) pages show the cores for each system, with the default core in bold.

A few cores only appear on the devices that can run them. The Nintendo 3DS and Sony PlayStation 2, for example, are
only listed on the RG Vita Pro.
{: .note }

## Automatic assignment

MustardOS builds an assignment index from the `friendly` names in the system files. Folder names
are converted to lower case and stripped of spaces, hyphens, underscores and plus signs before lookup. A matching
system uses its `default` core.

Defaults are resolved in this order:

1. Pickles
2. RetroArch
3. External

This order only applies when a new automatic assignment is created. A manual choice stays assigned until you change
or remove it.

## Updating cores

Every Libretro core comes with MustardOS, so there is nothing to download and nothing to install one at a time. An
update to MustardOS brings newer versions of the cores along with everything else.

When content is assigned to a core that has since been removed, MustardOS starts it with the default core for that
system. Choose another at any time from Content Options.

## Where assignments are stored

Assignments are kept on the system partition under `/opt/muos/share/info/content`, in a folder for each content
folder. Folder assignments use `core.cfg`, recursive assignments use `core_recursive.cfg`, and content overrides
use a matching `.cfg` filename. Related performance and control overrides are stored beside them.

The generated files are an internal format. Use the Core Assignment screen for normal changes. Developers adding a
new system or launch choice should use the [Core Assign Reference]({{site.baseurl}}/systems/manifests).
