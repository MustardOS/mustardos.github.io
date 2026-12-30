---
layout: default
title: Device Configuration
parent: Technical
permalink: /docs/technical/device
nav_order: 3
description: Every hardware setting in MustardOS, what it does and an example from a finished device.
---

# **Device Configuration**

These are the files in `/opt/muos/device/config`, made from `settings.json` in [Roux](/docs/roux).
[Technical](/docs/technical#read-a-setting) shows how to read and change them.

- The default comes from `device/common/settings.json`. A dash means there is none.
- Leave a setting empty when the device has no use for it.
- A list has one value on each line, shown here with commas between them.

{% include device_settings.html %}
