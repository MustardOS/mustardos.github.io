---
layout: default
title: Terms of Use
permalink: /docs/tou
nav_order: 1
parent: Welcome
---

# **MustardOS Terms of Use**

Effective date: 26 December 2026

MustardOS, also known as muOS, is a community-developed custom firmware project. These terms explain the project's
distribution, support and usage policies. They do not replace, extend or restrict the licence that applies to any
software, documentation or other component.

In these terms, the "MustardOS project" means the maintainers and contributors responsible for the relevant
MustardOS software, website, documentation or community resource, as the context requires.

These terms apply to project-operated websites, documentation, support resources and distribution channels. Assent
to these terms is not a condition of receiving or exercising rights granted directly by GPLv3 or another component
licence. Those rights and obligations arise from the applicable licence.

## 1. Open-source licensing

Software authored by the MustardOS project is made available under the GNU General Public License version 3.0
unless its repository or source file states otherwise. You may use, study, copy, modify and redistribute GPLv3-covered
software, including commercially, subject to the GPLv3 terms.

MustardOS firmware images also contain separate third-party works. Those works remain subject to their own copyright
notices and licences. Including separate works in the same firmware image does not change their respective licences.
The applicable component licence takes priority over these general terms if any wording differs.

The MustardOS source repositories are available through the
[MustardOS GitHub organisation](https://github.com/MustardOS). The complete GPLv3 text is available from the
[GNU Project](https://www.gnu.org/licenses/gpl-3.0.html).

Release images carry the licence files found in their packages under `/usr/share/licenses`, with a list of each
package's version and source address. Some packages do not include a licence file, and a missing file does not mean that
a component is free of conditions.

Pages, guides and pictures on this website are licensed under
[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.en) unless noted otherwise. The
[Press Kit](/press) explains how the MustardOS name and logos may be used.

## 2. Redistributing MustardOS

You may redistribute unmodified or modified copies of GPLv3-covered MustardOS software without seeking additional
permission, including as part of a commercial product. You are responsible for complying with every applicable
component licence.

> **Unauthorised copyrighted material must never be included in a MustardOS distribution.** A distributor must not
> add or supply commercial game files, proprietary BIOS or firmware files, encryption keys, artwork, music, video or
> any other material unless the distributor holds the rights, has clear permission, or applicable law otherwise
> permits redistribution of that material.
> This applies to firmware images, preconfigured storage cards, devices, downloads, bundles and any other form of
> distribution. The distributor is solely responsible for checking and documenting its right to distribute every
> added file.

This prohibition applies to material distributed without the necessary rights. It does not prohibit MustardOS,
GPLv3-covered software, freely redistributable content, or other copyrighted works supplied in accordance with their
licences. MustardOS does not grant permission to redistribute third-party material merely because that material can
be used with the system.

Release images also contain components whose own licences do not allow them to be sold or used commercially. Emulator
cores such as Snes9x, PicoDrive and FinalBurn Neo are among them. The GPLv3 right to sell MustardOS software does not
extend to those components. Anyone selling a storage card, device or bundle that holds a MustardOS image must first
remove them or obtain permission from their rights holders.

When conveying GPLv3-covered source or object code, your responsibilities may include:

- Preserving copyright, licence and warranty notices.
- Providing recipients with the GPLv3 licence.
- Clearly identifying modifications you have made.
- Providing the complete corresponding source code in the form and manner required by GPLv3.
- Providing installation information where GPLv3 requires it for a User Product.
- Preserving each recipient's right to use, inspect, modify and redistribute the covered software.

These obligations generally apply when covered software is conveyed to another party. GPLv3 does not require you to
publish a private modification that you do not convey.

The corresponding source must match the object code being distributed and must remain available in the manner and
for the period required by the chosen GPLv3 distribution method. A general link to the latest MustardOS source does
not establish compliance when it does not provide the exact corresponding version or the other material GPLv3
requires.

Before distributing an image, storage card or device, the distributor should also:

- Review the licence and notice for every included component.
- Remove personal information, network profiles, credentials, device codes, logs, save data and other user data.
- Remove test files, private keys and secrets that are not intended for recipients.
- Identify the exact build, modifications, source location and responsible support provider.
- Check that every added file may lawfully be reproduced and redistributed.

Publication, indexing or technical compatibility with MustardOS does not mean that the project has audited or
certified a third-party distribution.

## 3. Unofficial builds and commercial devices

Third parties may redistribute MustardOS when they comply with the applicable licences. Redistribution does not create
an affiliation with, endorsement by or support obligation from the MustardOS project.

A distributor of a modified image or a device supplied with MustardOS must clearly identify its changes and must not
represent the product as an official MustardOS release. The distributor is responsible for its modifications,
licensing compliance, customer representations and customer support.

The MustardOS project may ask a user to reproduce an issue with an official, unmodified image before providing
technical support. This is a support policy and does not limit anyone's GPLv3 rights.

## 4. Images built with Roux

[Roux](/docs/roux) is the GPLv3 build system behind MustardOS, published so that anyone can build, study and change the
system. An image that someone other than the MustardOS project builds with it is an unofficial build, even when nothing
in it was changed. Sections 2 and 3 apply when that image is shared.

A recipe describes how to obtain and build a component from its own project. It does not grant permission to distribute
the result. People who add recipes, cookbooks, files or overlays of their own are responsible for checking the licences
of what they add.

Roux can write an image to a storage card, which replaces everything on that card. Users are responsible for choosing
the correct card.

## 5. Official releases

Official releases are announced on [muos.dev](https://muos.dev/), and their images are downloaded from
[GitHub releases]({{ site.release_url }}). The MustardOS project does not run mirrors, torrents or any other download
service for them. Users should check a download against its SHA256 checksum when one is supplied.

A new release replaces the one before it. Earlier images are no longer offered, and their release notes remain in the
[archive](/release/archive).

Copies from other sources may contain changes that the MustardOS project has not reviewed. The project cannot confirm
their integrity, security, behaviour or compatibility.

The source for official releases is available from the [MustardOS GitHub organisation](https://github.com/MustardOS).
Roux records the version, source address and checksum
of each package it builds. Anyone who received an official release and cannot obtain the corresponding source for part
of it can ask through the contact points in section 20.

Test builds are unfinished versions given to testers before a release. They may fail to start or lose settings and save
data, so they should only be installed on a card with nothing important on it.

## 6. Project name and representations

The right to redistribute GPLv3-covered software does not grant the right to claim that an unofficial product, build
or service is produced, approved or supported by the MustardOS project. Modified distributions should use clear
wording that distinguishes them from an official MustardOS release.

Nothing in these terms limits accurate statements that software is based on or includes MustardOS.

Names, logos and other project identifiers may not be used in a way that falsely suggests that an unofficial build,
product, service or seller is official, approved or operated by the MustardOS project. This branding rule does not
restrict accurate attribution, compatibility statements or other use permitted by law.

## 7. Third-party names and trade marks

MustardOS is an independent project. It has no affiliation with, or endorsement from, any handheld manufacturer, console
maker, game publisher or emulator project unless a page expressly says so.

Device, console, game, software and company names belong to their respective owners. They appear on this website and in
MustardOS to identify compatible hardware, systems and content.

## 8. Downloads, catalogues and third-party packages

MustardOS may display or link to cores, applications, themes, artwork, shaders, filters, overlays, packages and other
material supplied by third parties. A catalogue entry, download option or compatibility listing does not transfer
ownership, grant a licence, confirm provenance, or represent an endorsement by the MustardOS project.

The licence and distribution terms supplied with each item continue to apply. Users and distributors must review
those terms and confirm that their intended use is permitted. Third-party material may change, become unavailable,
contain defects or require separate accounts and services.

## 9. Contributions and submitted material

Do not submit source code, documentation, artwork, translations, issue attachments or other material unless you hold
the necessary rights or have permission to submit it. Do not submit confidential information, credentials, private
keys, personal information or unauthorised third-party content.

Contributors must review the licence identified for the affected repository or material and confirm that they are
entitled to submit their contribution on those terms. If no contribution licence is clearly identified, the
contributor should seek clarification before submitting. A contribution does not change the licence of an existing
work unless its rights holders expressly agree. The project is not required to accept, publish or retain a proposed
contribution.

Public issue reports, forum posts and repository contributions may remain visible in project history, mirrors and
forks. The separate rules and privacy practices of the platform hosting a submission also apply.

Anyone reporting suspected copyright or licence infringement should identify the work, the affected location, the
basis of their rights and a reliable means of contact. The project may restrict access to disputed material while it
reviews a sufficiently detailed report where it controls that access.

## 10. Games, BIOS files and other user content

MustardOS does not grant users any rights to proprietary games, proprietary BIOS files or other third-party content.
Any freely redistributable firmware, game data or supporting files included with MustardOS remain governed by their
respective licences.

Users are responsible for ensuring that they have the legal right to obtain and use any content they add to a device.
Distributors are responsible for ensuring that they have the legal right to reproduce and redistribute every file
they add to a MustardOS image, storage card, device or bundle. Ownership of an original game or device does not by
itself establish a right to distribute copies to other people. Laws and permitted uses differ between jurisdictions.

The crew does not supply games or BIOS files on request or help anyone find them. Requests and links of that kind may be
removed from community spaces operated by the project.

MustardOS does not condone, support or facilitate unauthorised content. Sourcing, adding, using or distributing such
content is the responsibility of the person doing so and is contrary to the principles of the project.

The information in this section is general information and is not legal advice. Anyone uncertain about their rights
to copy, modify, use or distribute material should obtain advice appropriate to their circumstances and jurisdiction.

## 11. Device compatibility and data

MustardOS is designed for the devices listed in the supported-device documentation. Installing it on an unsupported
device, using an image intended for another model, interrupting installation, or applying an incompatible third-party
modification may cause failure to boot, data loss, device malfunction or a device requiring recovery.

Back up important data before installing, updating, reflashing or changing storage layouts. Follow the installation
instructions for the exact device model.

Devices marked Early Stages are recent additions that have had less testing. Some of their features may be missing or
unreliable. Images marked Experimental are for trying MustardOS on general hardware, and some computers may not start
or may lack graphics, sound or network support.

Manufacturers set their own warranty and support terms, and may refuse to support a device that runs custom firmware.

Games, videos, themes and visual effects may contain flashing lights or loud sound. Anyone with photosensitive epilepsy
or a similar condition should seek medical advice before using them.

## 12. Website tools

The editors, checkers and builders on this website run in the browser. Files opened in them are read on the user's own
computer and are not uploaded to the MustardOS project. A tool that is connected to a device reads and changes files on
that device over the local network.

Tool results are a guide. A match in the BIOS Checker confirms that a file has the expected checksum. It does not
confirm any right to use that file. Keep a copy of a file before replacing it with one made or changed by a tool.

## 13. Community project and support

MustardOS is maintained as a community project, and official releases are free to download. The project does not promise
a particular release schedule, support period, feature set, response time or continued compatibility with every
third-party component.

Support is provided on a reasonable-efforts basis through the project's documentation and community channels.
Contributions, testing and helpful community support are welcome through the
[MustardOS GitHub organisation](https://github.com/MustardOS) and
[MustardOS Community](https://community.muos.dev/).

Financial support, donations and subscriptions do not transfer ownership or control of the project and do not create
a warranty, development commitment or individual support entitlement. Any specific benefit expressly offered for a
subscription remains subject to the terms shown by the payment provider and the relevant offer. Merchandise orders are
subject to the terms shown by the shop.

Discord, payment providers and other outside services set their own minimum ages and account rules. The crew may remove
posts or restrict accounts in community spaces operated by the project when they break the rules of that space or these
terms.

## 14. Security

Firmware and packages from unofficial sources may contain unreviewed changes. Review their source, provenance and
integrity information before installation where practical.

MustardOS can expose optional network services. Users are responsible for choosing which services to enable,
protecting credentials and device codes, installing security updates, and using those services on networks they
trust.

Local web interfaces and network services may provide access to files, saves, configuration and administrative
functions. Users should change default credentials where supported, enable available authentication, restrict access
to trusted networks, and disable services they do not need. No project documentation authorises access to a device,
account or network without the owner's permission.

## 15. No warranty

GPLv3-covered software is provided under the warranty terms in GPLv3, including sections 15 and 16. Other components
are provided under the warranty terms of their respective licences.

To the maximum extent permitted by applicable law, MustardOS is provided without warranties from the MustardOS
project, maintainers or contributors. No statement in the documentation creates a warranty unless it expressly says
that it does.

## 16. Limitation of liability

To the maximum extent permitted by applicable law, the MustardOS project, maintainers and contributors are not liable
for loss or damage arising from installation or use of MustardOS, including data loss, loss of use, device recovery,
hardware or software incompatibility, security incidents, or changes made by another party.

Nothing in these terms excludes, restricts or modifies a right, guarantee, remedy or liability that cannot lawfully
be excluded, restricted or modified. This includes any non-excludable rights that may apply under the Australian
Consumer Law.

## 17. Third-party services and data handling

The MustardOS website and documentation link to services operated by other organisations, including GitHub, Discord
and community infrastructure. Those services have their own terms and privacy practices. MustardOS does not control
an external service merely because it is linked from project documentation.

This website has no advertising or analytics scripts and sets no cookies of its own. Preferences, recent results and
work saved in the tools stay in the browser's storage, where the user can clear them. GitHub hosts the website and its
downloads, and may record technical information such as an IP address.

Website hosting providers, download hosts, community platforms and payment providers may process technical or
personal information under their own policies. Users should review those policies before using the relevant service
or submitting information.

MustardOS also includes services designed to run locally on a user's device or network. Data made available through
those services is controlled by the user and is not submitted to the MustardOS project merely because the service is
part of MustardOS. Enabling a connection to a third-party service may transmit data to that provider under its terms.

MustardOS does not send usage statistics to the project. A device that is online may contact outside services to set the
time, test its connection and download catalogue items, themes, content or updates. It contacts RetroAchievements when
the user signs in to that service. Each service receives the device's IP address and the details needed for the request.
Programs from other projects may have online features of their own.

Diagnostics files, logs and screenshots may contain details that identify a device, network or account. Check them
before sharing them in public.

## 18. Changes to these terms

The current terms will be published on the MustardOS website with an effective date. Material changes apply from the
effective date stated in the revised document. A change to these general terms does not alter rights already granted
under GPLv3 or another applicable component licence.

## 19. General provisions

If a provision of these terms is found to be invalid or unenforceable, it will be read down or removed to the minimum
extent necessary. The remaining provisions continue to apply. No provision will be interpreted to reduce rights
granted by an applicable open-source licence.

A failure or delay in applying a project policy in one instance does not prevent that policy from being applied in a
later instance. Section headings are provided for navigation and do not change the meaning of the terms.

## 20. Contact

Questions about these terms, licensing or support can be raised through the
[MustardOS Community](https://community.muos.dev/) or the
[MustardOS GitHub organisation](https://github.com/MustardOS).
