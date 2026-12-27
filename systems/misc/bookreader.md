---
layout: default
title: Book Reader
permalink: /systems/misc/bookreader
parent: Miscellaneous
grand_parent: Systems
manifest: "Book Reader"
---

# **Book Reader**

Book Reader covers books, comics, manuals and plain text documents, and opens them with
[Chutney]({{site.baseurl}}/tour/modules/muxreader) by default. A content folder is given Book Reader automatically when
it is named `Books`, `Comics`, `Manuals` or `Documents`, and any other folder can be given it from **Core** in Content
Options.

{% include emulator_table.html system=page.manifest %}

## Supported documents

| File            | Opens as                                                                                     |
|:----------------|:---------------------------------------------------------------------------------------------|
| `.pdf`          | Fixed pages, including scanned pages, that can be fitted to the screen and zoomed            |
| `.epub`         | A book laid out to fit the screen with your text size, margins and line spacing              |
| `.cbz` `.cbt`   | Comic pages shown in their own colours, that can be fitted to the screen and zoomed          |
| `.txt`          | Plain text laid out like a book, in UTF-8 or UTF-16                                          |

Chinese, Japanese and Korean text uses the Noto Sans fonts already installed for the interface languages, so no extra
fonts are needed. Password protected PDF files cannot be opened.

{: .note }
> Game manuals for Pickles go in the catalogue rather than in a Book Reader folder, as explained on the
> [Manual]({{site.baseurl}}/tour/modules/muxretro-manual) page.
