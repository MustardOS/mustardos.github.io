---
layout: default
title: Network Sign-in Pages
parent: How MustardOS Works
permalink: /docs/infrastructure/network-sign-in
nav_order: 2.1
---

# **Network Sign-in Pages**

Free Wi-Fi in cafes, hotels, airports and libraries often wants you to agree to something on a web page before it lets
you online. When a network does this, the **Internet** line of its profile in **Network** shows **Sign-in Required**.
Press A on that line to open **Network Sign-in**.

- **Read the Page** shows the text of the sign-in page, such as its terms.
- Each thing the page asks for gets its own line. Text is typed with the on-screen keyboard, ticks are toggled with A,
  left or right, and choices are cycled with left and right.
- **Sign In** sends it all. The network then lets the device online, or shows its next step when it has more than one.
- X tries again at any time.

Everything is sent from the device itself, so the network signs in the device rather than your phone.

## Pages that need a web browser

Plenty of sign-in pages only work with JavaScript, which can't run on the device. MustardOS can still get through
those with a **definition**, a small file telling it how to recognise the page and what to send. Definitions hold no
code, only what to look for and what to send.

When a page can't be done, MustardOS saves a report to `MUOS/log/portal` on the SD card.

- It holds the addresses the device went through, the forms and scripts on the page, and the page itself.
- Your device's MAC address and IP are blanked out, but give it a read before sharing it anyway.
- Share it with the MustardOS community, and a definition can be written from it so the network works for everyone.
- A definition that stops working, because the network changed its page, saves a report too.

## Writing a definition

A definition is a JSON file, one per sign-in page, named after it, such as `metro-free-wifi.json`.

- Definitions that ship with MustardOS live in `/opt/muos/share/portal`.
- Put your own in `MUOS/portal` on either SD card to try it straight away, without waiting for an update.
- A file there with the same name as a shipped one replaces it.

```json
{
  "name": "Metro Free Wi-Fi",
  "match": {"host": "*.metrowifi.example", "text": "__CSRF__"},
  "extract": {"csrf": "__CSRF__\\s*=\\s*\"([^\"]+)\""},
  "ask": [
    {"name": "email", "label": "Email address", "kind": "email"},
    {"name": "terms", "label": "I agree to the terms", "kind": "check", "on": "yes", "off": "no"}
  ],
  "steps": [
    {"method": "POST", "url": "https://{host}/api/auth",
     "json": {"mac": "{query.client_mac}", "csrf": "{csrf}", "email": "{email}", "terms": "{terms}"}}
  ]
}
```

| Key | What it does |
|---|---|
| `name` | Shown as the title of Network Sign-in, so you can tell your definition matched |
| `match` | Which page this is: `host` for its host name (`*` wildcards allowed, or a list), `url` for a regular expression on its address, `text` for one on the page itself. Every rule given has to hold |
| `extract` | Values pulled out of the page with regular expressions, keeping the first group |
| `ask` | What the user fills in, in order. `kind` is `text`, `email`, `password`, `check` or `choice` |
| `steps` | The requests to send, in order, eight at most |

Each line in `ask` has a `name`, used to send its value, and a `label`, which is shown.

- A `check` sends its `on` or `off` value, which are `1` and `0` unless set.
- A `choice` has `options`, each with a `label` and a `value`.

Each step has a `method`, `GET` or `POST`, and a `url`.

- `form` sends form fields and `json` sends a JSON body. `headers` adds any extra headers.
- `extract` on a step captures values from its answer, for the steps after it.
- `wait` pauses for that many seconds afterwards, ten at most.
- Cookies carry between every request, just as in a browser.
- Once the steps finish, MustardOS checks it is online, and saves a report when it isn't.

## Values

Put any of these in braces, such as `{email}`, anywhere in a step.

| Value | What it holds |
|---|---|
| A `name` from `ask` or `extract` | What the user entered, or what was captured |
| `{host}`, `{portal_url}`, `{redirect_url}` | The sign-in page's host name and address, and where the network first sent the device |
| `{query.NAME}` | A value in the sign-in page's address, such as `{query.client_mac}` |
| `{form.NAME}` | A field on the page, hidden ones included |
| `{mac}`, `{mac_dash}`, `{mac_bare}` | The device's MAC address with colons, with dashes, or with neither |
| `{ip}` | The device's IP address |

## Trying it

- Save the file to `MUOS/portal` on the SD card.
- Join the network, open its profile in **Network**, and press A on **Internet** when it shows **Sign-in Required**.
- The title shows your definition's `name` when it matched. When it doesn't sign in, the report in `MUOS/log/portal`
  shows what came back.
- Once it works, share it with the MustardOS community so it can ship for everyone.
