(function () {
    "use strict";

    const MU = window.MU;
    const {api, el, make, register, showToast, t} = MU;
    const view = el("view-studio");
    const controls = el("studio-controls");
    const banner = el("studio-banner");
    const screen = el("studio-screen");
    const previewNote = el("studio-preview-note");
    const captureButton = el("studio-capture");
    const undoButton = el("studio-undo");

    const THEME = "settings/theme/";

    const COLOURS = [
        ["highlight", "Highlight Background", "fill", 1],
        ["highlight_text", "Highlight Text", "text", 1],
        ["background", "Background", "background", 1],
        ["text", "Text", "text", 1],
        ["glyphs", "Glyphs", "text", 1],
        ["header_background", "Header Background", "fill", 1],
        ["header_text", "Header Text", "text", 1],
        ["footer_background", "Footer Background", "fill", 1],
        ["footer_text", "Footer Text", "text", 1],
        ["highlight_shadow", "Highlight Shadow", "text", 0],
        ["text_shadow", "Text Shadow", "text", 0],
        ["border", "Borders", "plain", 0],
        ["status_icons", "Status Icons", "text", 0],
        ["dialogue_background", "Dialogue Background", "plain", 0],
        ["dialogue_text", "Dialogue Text", "text", 0],
        ["help_background", "Help Background", "plain", 0],
        ["help_text", "Help Text", "text", 0],
        ["keyboard_background", "Keyboard Background", "plain", 0],
        ["keyboard_text", "Keyboard Text", "text", 0],
        ["progress_bar", "Progress Bar", "plain", 0]
    ];
    const LABELS = Object.fromEntries(COLOURS.map(([key, label]) => [key, label]));

    const READABLE = [
        ["highlight_text", "highlight", 4.5], ["text", "background", 4.5], ["glyphs", "background", 3],
        ["header_text", "header_background", 4.5], ["footer_text", "footer_background", 4.5],
        ["dialogue_text", "dialogue_background", 4.5], ["help_text", "help_background", 4.5],
        ["keyboard_text", "keyboard_background", 4.5], ["status_icons", "header_background", 3],
        ["highlight", "background", 1.2]
    ];

    const SCREENS = [["launcher", "Main Menu"], ["explore", "Explore"], ["collection", "Collections"],
        ["history", "History"]];

    const range = (from, to, step = 1, format = (v) => String(v)) => {
        const list = [];
        for (let v = from; v <= to; v += step) list.push([String(v), format(v)]);
        return list;
    };
    const withDefault = (value, list) => [[String(value), "Default"], ...list];
    const percent = (v) => `${v}%`;

    let values = {};
    let history = [];
    let themeColours = {};
    let editable = true;
    let shown = "";
    let pending = {};
    let pendingShow = "";
    let sending = false;
    let sendTimer = 0;
    let live = null;
    let captureTimer = 0;
    let pollTimer = 0;

    function hex(value) {
        const m = /^#?([\da-f]{6})/i.exec(String(value || ""));
        return m ? m[1].toUpperCase() : "";
    }

    function rgb(value) {
        const h = hex(value);
        return h ? [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) : null;
    }

    function luminance(colour) {
        return colour.map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    }

    function contrast(a, b) {
        const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
        return (x + 0.05) / (y + 0.05);
    }

    function warnings() {
        return READABLE.filter(([text, back, minimum]) => {
            const fore = rgb(themeColours[text]);
            const behind = rgb(themeColours[back]);
            if (!fore || !behind) return false;
            let score = contrast(fore, behind);
            if (back === "background" && rgb(themeColours.background_bottom)) {
                score = Math.min(score, contrast(fore, rgb(themeColours.background_bottom)));
            }
            return score < minimum;
        }).map(([text, back]) => t("%s will be hard to read on %s", t(LABELS[text]), t(LABELS[back])));
    }

    function row(label, input, help) {
        const line = make("label", "studio-row");
        line.append(make("span", "", t(label)), input);
        if (help) line.title = t(help);
        return line;
    }

    function select(key, choices, show) {
        const box = make("select");
        choices.forEach(([value, label]) => {
            const option = make("option", "", t(label));
            option.value = value;
            box.append(option);
        });
        box.value = values[key] ?? choices[0][0];
        if (box.value !== String(values[key] ?? choices[0][0])) box.value = choices[0][0];
        box.disabled = !editable;
        box.addEventListener("change", () => change(key, box.value, show));
        return box;
    }

    function number(key, min, max, show) {
        const box = make("input");
        box.type = "number";
        box.min = String(min);
        box.max = String(max);
        box.value = values[key] || "0";
        box.disabled = !editable;
        box.addEventListener("change", () => {
            const value = Math.max(min, Math.min(max, parseInt(box.value, 10) || 0));
            box.value = String(value);
            change(key, String(value), show);
        });
        return box;
    }

    function section(title, note, reset) {
        const box = make("section", "box");
        const head = make("div", "studio-section-head");
        head.append(make("h2", "", t(title)));
        if (reset) {
            const button = make("button", "link", t("Reset"));
            button.type = "button";
            button.disabled = !editable;
            button.title = t("Put this section back to the theme's own settings");
            button.addEventListener("click", reset);
            head.append(button);
        }
        box.append(head);
        if (note) box.append(make("p", "note studio-section-note", t(note)));
        const rows = make("div", "studio-rows");
        box.append(rows);
        controls.append(box);
        return {box, rows};
    }

    function remember(entries) {
        const last = history[history.length - 1];
        if (last && last.values && Object.keys(entries).every((key) => key in last.values)) return;
        history.push({values: entries});
    }

    function change(key, value, show) {
        if (!editable) return;
        remember({[key]: values[key] ?? ""});
        values[key] = value;
        if (key.startsWith("settings/font/")) paintFontSample();
        pending[key] = value;
        if (show) pendingShow = show;
        paintUndo();
        clearTimeout(sendTimer);
        sendTimer = setTimeout(send, 300);
    }

    function changeMany(entries, show) {
        entries.forEach(([key, value]) => {
            values[key] = value;
            pending[key] = value;
        });
        if (show) pendingShow = show;
        paintUndo();
        render();
        send();
    }

    async function send() {
        if (sending) {
            clearTimeout(sendTimer);
            sendTimer = setTimeout(send, 150);
            return;
        }

        const lines = Object.entries(pending).map(([key, value]) => `${key}=${value}`);
        if (pendingShow) {
            lines.push(`show=${pendingShow}`);
            shown = pendingShow;
            paintScreens();
        }
        pending = {};
        pendingShow = "";
        if (!lines.length) return;

        sending = true;
        try {
            await api("api/studio/set", {method: "POST", body: lines.join("\n"), type: "text/plain"});
            refreshPicture(1500);
        } catch (error) {
            showToast(error.message, "bad");
        } finally {
            sending = false;
        }
    }

    function paintUndo() {
        undoButton.disabled = !editable || !activeOwn() || !(history.length || lab.undo);
    }

    async function undo() {
        const last = MU.offline ? null : history.pop();
        if (last && last.values) {
            const kept = history.length;
            changeMany(Object.entries(last.values));
            history.length = kept;
            paintUndo();
            return;
        }
        undoButton.disabled = true;
        let result = "ok";
        for (let step = 0; step < (last ? last.steps : 1) && result === "ok"; step++) {
            result = await schemeRequest(["action=undo"]).catch(() => "failed");
        }
        if (result !== "ok") showToast(t("The last change could not be undone"), "bad");
        glyphImages.clear();
        mediaUrls.clear();
        await load();
    }

    function paintScreens() {
        el("studio-screens").querySelectorAll("button").forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.screen === shown));
        });
    }

    async function showScreen(name) {
        if (!editable) return;
        shown = name;
        paintScreens();
        try {
            await api("api/studio/show", {method: "POST", body: name, type: "text/plain"});
            refreshPicture(1500);
        } catch (error) {
            showToast(error.message, "bad");
        }
    }

    function buildScreens() {
        if (MU.offline) return;
        const group = el("studio-screens");
        group.replaceChildren(...SCREENS.map(([name, label]) => {
            const button = make("button", "", t(label));
            button.type = "button";
            button.dataset.screen = name;
            button.disabled = !editable;
            button.addEventListener("click", () => showScreen(name));
            return button;
        }));
        paintScreens();
    }

    let warningList = null;

    function paintWarnings() {
        if (!warningList) return;
        const found = warnings();
        warningList.replaceChildren(...found.map((text) => make("li", "", text)));
        warningList.hidden = !found.length;
    }

    let target = sessionStorage.getItem("lab-target") || "";

    const THEME_ACTIONS = ["scheme", "colour", "batch"];
    const pace = (delay) => (MU.offline ? Math.min(delay, 40) : delay);

    function withTarget(lines) {
        return [...lines, `dim=${target}`];
    }

    function noteChange(lines) {
        const action = (lines.find((line) => line.startsWith("action=")) || "").slice(7);
        if (["variant", "resolution", "tojson"].includes(action)) history = history.filter((entry) => entry.values);
        if (MU.offline || !THEME_ACTIONS.includes(action)) return;
        const group = (lines.find((line) => line.startsWith("group=")) || "").slice(6);
        const last = history[history.length - 1];
        if (group && last && last.group === group) last.steps++;
        else history.push({steps: 1, group});
        paintUndo();
    }

    function labRequest(lines, status, button, messages) {
        lines = withTarget(lines);
        if (button) button.disabled = true;
        status.textContent = messages.working;
        api("api/studio/create", {method: "POST", body: lines.join("\n"), type: "text/plain"})
            .then(() => poll(status, button, messages, lines))
            .catch((error) => {
                status.textContent = error.message;
                if (button) button.disabled = false;
            });
    }

    function poll(status, button, messages, lines) {
        clearTimeout(pollTimer);
        pollTimer = setTimeout(async () => {
            let result;
            try {
                result = await api("api/studio/create");
            } catch (_) {
                poll(status, button, messages, lines);
                return;
            }

            if (result.status === "working" || result.status === "none") {
                poll(status, button, messages, lines);
                return;
            }

            const text = messages[result.status] || t("The theme could not be created");
            status.textContent = text.replace("%s", result.folder || "");
            if (button) button.disabled = false;
            if (result.status === "ok") {
                noteChange(lines);
                refreshPicture(5000);
                setTimeout(async () => {
                    await load();
                    if (!MU.offline) return;
                    showToast(status.textContent);
                }, pace(messages.reload || 1500));
            }
        }, pace(1000));
    }

    function themeName(folder) {
        return folder === active ? t("%s (in use)").replace("%s", folder) : folder;
    }

    const RESOLUTIONS = ["320x240", "480x320", "640x480", "720x480", "720x576", "720x720", "1024x768", "1280x720",
        "1366x768", "1920x1080"];

    function resolutionLabel(dim) {
        const label = dim.replace("x", " × ");
        return dim === lab.devicedim ? t("%s (this device)").replace("%s", label) : label;
    }

    function themeDims() {
        return [...(lab.dims || [])].sort((a, b) => RESOLUTIONS.indexOf(a) - RESOLUTIONS.indexOf(b));
    }

    function paintTarget() {
        const choose = el("lab-target");
        const dims = themeDims();
        if (target && !dims.includes(target)) {
            target = "";
            sessionStorage.setItem("lab-target", "");
        }
        const all = make("option", "", t("All Resolutions"));
        all.value = "";
        choose.replaceChildren(all, ...dims.map((dim) => {
            const option = make("option", "", resolutionLabel(dim));
            option.value = dim;
            return option;
        }));
        choose.value = target;
        choose.disabled = !dims.length;
    }

    el("lab-target").addEventListener("change", (event) => {
        target = event.target.value;
        sessionStorage.setItem("lab-target", target);
        load();
    });

    function buildResolutions() {
        if (!MU.offline && !activeOwn()) return;
        const status = make("p", "note");
        const {box, rows} = section("Resolutions",
            "Each resolution folder holds pictures fitted to that screen size and its own theme settings. Pick one " +
            "beside Undo to change only that size, or All Resolutions to change every size at once.");
        const dims = themeDims();
        if (!dims.length) box.append(make("p", "note", t("This theme has no resolution folders, so everything is " +
            "shared by every screen size.")));
        dims.forEach((dim) => {
            const remove = make("button", "btn", t("Remove"));
            remove.type = "button";
            remove.disabled = !editable;
            remove.addEventListener("click", () => {
                if (!window.confirm(t("Remove the %s folder and everything in it?").replace("%s", dim))) return;
                labRequest([`action=resolution`, `op=remove`, `name=${dim}`], status, remove, {
                    working: t("Removing..."),
                    ok: t("Resolution removed"),
                    name: t("That resolution could not be found"),
                    failed: t("The resolution could not be removed"),
                    reload: 800
                });
            });
            rows.append(row(resolutionLabel(dim), remove));
        });

        const missing = RESOLUTIONS.filter((dim) => !dims.includes(dim));
        if (missing.length) {
            const choose = make("select");
            missing.forEach((dim) => {
                const option = make("option", "", resolutionLabel(dim));
                option.value = dim;
                choose.append(option);
            });
            if (missing.includes(lab.devicedim)) choose.value = lab.devicedim;
            const add = make("button", "btn btn-primary", t("Add Resolution"));
            add.type = "button";
            add.disabled = !editable;
            add.addEventListener("click", () => labRequest([`action=resolution`, `op=add`, `name=${choose.value}`],
                status, add, {
                    working: t("Adding..."),
                    ok: t("Resolution added. Pictures you set for All Resolutions now include it."),
                    exists: t("The theme already has that resolution"),
                    name: t("That resolution is not supported"),
                    failed: t("The resolution could not be added"),
                    reload: 800
                }));
            const actions = make("div", "studio-actions");
            actions.append(choose, add);
            box.append(actions);
        }
        box.append(status);
    }

    function paintNotice() {
        const notice = el("lab-notice");
        notice.replaceChildren();
        const converted = MU.offline ? window.MUOffline.converted() : 0;
        const pending = !MU.offline && activeOwn() ? lab.inis : 0;
        notice.hidden = !converted && !pending;
        if (notice.hidden) return;

        if (converted) {
            notice.append(make("p", "", ("MustardOS is slowly moving to theme.json. This theme had no JSON scheme, so " +
                "the Theme Lab turned its %s INI files into JSON and removed them from the package. The theme looks " +
                "the same, and it needs MustardOS 2612 Supernova or newer.").replace("%s", String(converted))));
            return;
        }

        notice.append(make("p", "", ("MustardOS is slowly moving to theme.json, and the theme you are using still has " +
            "%s INI files. Move them to JSON to keep it ready for future versions. It looks the same afterwards, and " +
            "needs MustardOS 2612 Supernova or newer.").replace("%s", String(pending))));
        const status = make("p", "note");
        const move = make("button", "btn btn-primary", t("Move to JSON"));
        move.type = "button";
        move.disabled = !editable;
        move.addEventListener("click", () => labRequest([`action=tojson`], status, move, {
            working: t("Moving schemes to JSON..."),
            ok: t("Moved. The theme now uses JSON only."),
            failed: t("The schemes could not be moved"),
            reload: 2000
        }));
        const actions = make("div", "studio-actions");
        actions.append(move, status);
        notice.append(actions);
    }

    function customColoursOn() {
        return !MU.offline && COLOURS.some(([role]) => values[`${THEME}colour_${role}`]);
    }

    function buildThemeColours() {
        const status = make("p", "note");
        const messages = {
            working: t("Saving colour..."),
            ok: t("Colour saved"),
            name: t("Choose a colour"),
            failed: t("The colour could not be saved"),
            reload: 300
        };
        const {box, rows} = section("Colours",
            "The theme's own colours, saved in the theme so they go wherever it is shared. Each one changes every " +
            "part of the theme that uses it, the same parts Custom Colours change on a device. Advanced Settings " +
            "below change one part at a time.",
            () => labRequest([`action=colour`, `slot=all`, `value=`], status, null, {...messages,
                ok: t("The theme's own colours are back")}));
        const {node: more, rows: moreRows} = details("More colours");

        COLOURS.forEach(([role, label, , primary]) => {
            const line = row(label, colourField(themeColours[role], (value) =>
                labRequest([`action=colour`, `slot=${role}`, `value=${value}`], status, null, messages)));
            (primary ? rows : moreRows).append(line);
        });
        warningList = make("ul", "studio-warnings");
        box.append(more, warningList, status);
        paintWarnings();
        if (customColoursOn()) {
            box.insertBefore(make("p", "note danger", t("Custom Colours are turned on for this device, so it shows " +
                "them over some of these colours. Set them back to Theme in Customisation, Theme Adjustments, " +
                "Custom Colours to see the theme's own colours.")), rows);
        }
    }

    function buildYourThemes() {
        const own = themes.filter((theme) => theme.own);
        const {box} = section("Your Themes",
            own.length ? "Themes you made in the Theme Lab. Choose one to switch the device to it."
                : "You have not made a theme yet. Start a new one or remix a theme you already have below.");
        if (!own.length) return;

        const choose = make("select");
        own.forEach((theme) => {
            const option = make("option", "", themeName(theme.folder));
            option.value = theme.folder;
            choose.append(option);
        });
        choose.value = own.some((theme) => theme.folder === active) ? active : own[0].folder;
        choose.disabled = !editable;

        const status = make("p", "note");
        const button = make("button", "btn btn-primary", t("Use This Theme"));
        button.type = "button";
        button.disabled = !editable;
        button.addEventListener("click", () => {
            if (choose.value === active) {
                status.textContent = t("This theme is already in use");
                return;
            }
            labRequest([`action=use`, `source=${choose.value}`], status, button, {
                working: t("Switching themes..."),
                ok: t("Switched to %s. The device restarts its screens to load it."),
                reload: 6000
            });
        });

        const remove = make("button", "btn", t("Remove"));
        remove.type = "button";
        remove.disabled = !editable;
        remove.addEventListener("click", () => {
            const inUse = choose.value === active;
            const question = inUse
                ? t("Remove %s? It is in use, so the device switches to the MustardOS theme. This cannot be undone.")
                : t("Remove %s? This cannot be undone.");
            if (!window.confirm(question.replace("%s", themeName(choose.value)))) return;
            labRequest([`action=delete`, `source=${choose.value}`], status, remove, {
                working: t("Deleting..."),
                ok: inUse ? t("Removed. The device restarts its screens with the MustardOS theme.") : t("Theme removed"),
                name: t("Only themes you made in the Theme Lab can be removed"),
                failed: t("The theme could not be removed"),
                reload: inUse ? 6000 : 800
            });
        });

        const actions = make("div", "studio-actions");
        actions.append(button, remove, status);
        box.append(row("Theme", choose), actions);
    }

    function buildNewTheme() {
        const {box} = section("New Theme",
            "Makes a theme of your own built on the MustardOS theme. It can take in the Custom Colours, Main Menu " +
            "and content layouts set on this device in Theme Adjustments, and the font you use.");
        const form = make("div", "studio-create");

        const name = make("input");
        name.type = "text";
        name.maxLength = 64;
        name.value = t("My Theme");
        name.disabled = !editable;

        const checks = make("div", "studio-checks");
        const includes = [["colours", "Include Colours"], ["layouts", "Include Layouts"],
            ["menu", "Include Main Menu"], ["font", "Include Font"], ["apply", "Apply When Created"]]
            .map(([key, label]) => {
                const input = make("input");
                input.type = "checkbox";
                input.checked = true;
                input.disabled = !editable;
                const line = make("label");
                line.append(input, ` ${t(label)}`);
                checks.append(line);
                return [key, input];
            });

        const status = make("p", "note");
        const button = make("button", "btn btn-primary", t("Create Theme"));
        button.type = "button";
        button.disabled = creating || !editable;
        if (creating) status.textContent = t("Creating theme...");

        button.addEventListener("click", () => {
            labRequest([`name=${name.value.replace(/[\r\n]/g, " ").trim()}`,
                ...includes.map(([key, input]) => `${key}=${input.checked ? 1 : 0}`)], status, button, {
                working: t("Creating theme..."),
                ok: t("Created %s. Find it in Your Themes and the Theme Picker."),
                exists: t("A theme with that name already exists"),
                name: t("Enter a name for the theme"),
                failed: t("The theme could not be created")
            });
        });

        form.append(row("Theme Name", name), checks, button, status);
        box.append(form);
    }

    function buildRemix() {
        const others = themes.filter((theme) => !theme.own);
        const {box} = section("Remix a Theme",
            others.length ? "Copies a theme you have installed into a new theme of your own to change as you like. " +
                "The original is never changed, and its credits are kept."
                : "There are no other themes installed to remix.");
        if (!others.length) return;

        const choose = make("select");
        others.forEach((theme) => {
            const option = make("option", "", themeName(theme.folder));
            option.value = theme.folder;
            choose.append(option);
        });
        choose.value = others.some((theme) => theme.folder === active) ? active : others[0].folder;
        choose.disabled = !editable;

        const status = make("p", "note");
        const button = make("button", "btn btn-primary", t("Remix Theme"));
        button.type = "button";
        button.disabled = !editable;
        button.addEventListener("click", () => {
            labRequest([`action=remix`, `source=${choose.value}`], status, button, {
                working: t("Copying theme..."),
                ok: t("Remixed as %s. Find it in Your Themes."),
                failed: t("The theme could not be copied")
            });
        });

        const actions = make("div", "studio-actions");
        actions.append(button, status);
        box.append(row("Theme", choose), actions);
    }

    let creating = false;
    let themes = [];
    let active = "";
    let page = "start";
    let lab = {root: "", path: "", files: [], walls: {}, fonts: {}, fontfiles: [], packages: [], credit: "", mediafiles: [],
        media: {}, shots: [], previews: [], music: [], overlayfiles: [], overlays: {}};

    const PAGES = [
        ["start", "Start", "Use one of your themes, start a new one or remix one you have."],
        ["look", "Look", "Palettes, colours and every advanced setting."],
        ["layout", "Layout", "The shape and size of rows, bars and boxes, and the Main Menu style."],
        ["variants", "Variants", "Colour variants of your theme, its lighting and its splash colours."],
        ["wallpapers", "Wallpapers", "Your own pictures and videos behind every screen, or one screen at a time."],
        ["glyphs", "Glyphs", "Swap any icon in your theme for a picture of your own."],
        ["boxart", "Box Art", "Art for content folders, applications and collections in your theme."],
        ["fonts", "Fonts", "Your own fonts and text sizes, with a live sample."],
        ["media", "Media", "Background music and navigation sounds for your theme."],
        ["overlays", "Overlays", "A picture over every screen and another around your games."],
        ["share", "Share", "Name your theme, save it as a package, or install one shared with you."]
    ];

    const opened = new Set();

    const summaryOf = (node) => node.firstElementChild.textContent.replace(/\u00a0/g, " ");

    function details(label) {
        const node = make("details", "studio-more");
        const rows = make("div", "studio-rows");
        node.append(make("summary", "", t(label)), rows);
        node.open = opened.has(t(label));
        return {node, rows};
    }

    const extras = {};

    function addSections(name) {
        (extras[name] || []).forEach((build) => build());
    }

    const MUSIC_FORMATS = ["ogg", "mp3", "flac", "opus", "wav"];
    const SOUNDS = [["confirm", "Confirm"], ["back", "Back"], ["keypress", "Key Press"], ["navigate", "Navigate"],
        ["error", "Error"], ["muos", "MustardOS"], ["reboot", "Reboot"], ["shutdown", "Shutdown"],
        ["startup", "Startup"], ["info_open", "Help Open"], ["info_close", "Help Close"], ["option", "Option Change"]];
    const player = new Audio();
    const mediaUrls = new Map();

    async function mediaUrl(root, path) {
        const key = `${root}/${path}`;
        if (mediaUrls.has(key)) return mediaUrls.get(key);
        const target = path.split("/").map(encodeURIComponent).join("/");
        const response = await MU.fetchAuthed(`api/files/${encodeURIComponent(root)}/download/${target}`);
        if (!response.ok) throw new Error(t("That file could not be played"));
        const url = URL.createObjectURL(await response.blob());
        mediaUrls.set(key, url);
        return url;
    }

    async function playMedia(root, path, status) {
        try {
            player.pause();
            player.src = await mediaUrl(root, path);
            await player.play();
        } catch (error) {
            status.textContent = error.message;
        }
    }

    function mediaRow(label, slot, kind, status) {
        const entry = lab.media[slot] || {set: ""};
        const files = lab.mediafiles.filter((name) => name.toLowerCase().endsWith(`.${kind}`));

        const choose = make("select");
        const own = make("option", "", t("Theme's Own"));
        own.value = "";
        choose.append(own);
        const names = entry.set && !files.includes(entry.set) ? [entry.set, ...files] : files;
        names.forEach((name) => {
            const option = make("option", "", name);
            option.value = name;
            choose.append(option);
        });
        choose.value = entry.set || "";
        choose.disabled = !editable || !names.length;
        choose.setAttribute("aria-label", t(label));
        choose.addEventListener("change", () => {
            labRequest([`action=media`, `slot=${slot}`, `source=${choose.value}`], status, null, {
                working: t("Setting %s...").replace("%s", t(label)),
                ok: choose.value ? t("Media set") : t("The theme's own media is back"),
                failed: t("The media could not be set"),
                name: t("The media could not be set"),
                reload: 1000
            });
        });

        const play = make("button", "btn", t("Play"));
        play.type = "button";
        play.addEventListener("click", () => {
            if (choose.value) {
                playMedia(lab.root, `${lab.path}/media/${choose.value}`, status);
            } else if (entry.root && entry.path) {
                playMedia(entry.root, entry.path, status);
            } else {
                status.textContent = t("The theme's own media can only be heard on the device.");
            }
        });

        const controls = make("span", "studio-colour");
        controls.append(choose, play);
        return row(label, controls);
    }

    function buildMedia() {
        if (!activeOwn()) {
            section("Media",
                "Media changes the theme you are using, so switch to one of your own themes on the Start page first. " +
                "Remix a theme you like to make it your own.");
            return;
        }

        uploadCard("Your Media Files",
            "Music and sound files you can use, kept in the MUOS/lab/media folder on your storage. Music can be OGG, " +
            "MP3, FLAC, OPUS or WAV, " +
            "and sounds must be WAV.", lab.mediafiles, "media", ".wav,.ogg,.mp3,.flac,.opus,audio/*");
        addSections("media");

        const status = make("p", "note");
        const music = section("Background Music",
            "Tick the tracks your theme plays, one or many, and they play in turn. Adding music switches Background " +
            "Music to the theme's music. Theme's Own Music puts the theme's music back.");
        const tracks = lab.mediafiles.filter((name) => MUSIC_FORMATS.includes(extension(name)));
        const chosen = new Set(lab.music);
        const sendTracks = () => labRequest([`action=music`, ...[...chosen].map((name) => `track=${name}`)], status,
            null, {
                working: t("Saving music..."),
                ok: chosen.size ? t("Music saved") : t("The theme's own music is back"),
                failed: t("The music could not be saved"),
                name: t("The music could not be saved"),
                reload: 1000
            });

        if (!tracks.length) music.box.append(make("p", "note", t("Upload music above to choose tracks.")));
        tracks.forEach((name) => {
            const line = make("label", "studio-row");
            const tick = make("input");
            tick.type = "checkbox";
            tick.checked = chosen.has(name);
            tick.disabled = !editable;
            tick.addEventListener("change", () => {
                if (tick.checked) chosen.add(name);
                else chosen.delete(name);
                sendTracks();
            });

            const play = make("button", "btn", t("Play"));
            play.type = "button";
            play.addEventListener("click", (event) => {
                event.preventDefault();
                playMedia(lab.root, `${lab.path}/media/${name}`, status);
            });

            const left = make("span", "studio-checks");
            left.append(tick, ` ${name}`);
            line.append(left, play);
            music.box.append(line);
        });

        const reset = make("button", "btn", t("Theme's Own Music"));
        reset.type = "button";
        reset.disabled = !editable || !chosen.size;
        reset.addEventListener("click", () => {
            chosen.clear();
            sendTracks();
        });
        const actions = make("div", "studio-actions");
        actions.append(reset);
        music.box.append(actions);

        const sounds = section("Navigation Sounds",
            "The sounds the device makes as you move around. Setting one switches Navigation Sound to the theme's " +
            "sounds. Play previews the chosen file, or the theme's own sound.");
        SOUNDS.forEach(([slot, label]) => sounds.rows.append(mediaRow(label, slot, "wav", status)));

        if (MU.offline) {
            sounds.box.append(status);
            return;
        }

        const volume = section("Volume", "How loud the sounds and music are. The device changes as you go.");
        volume.rows.append(
            row("Sound Volume", select("settings/general/soundvol", range(0, 100, 5, percent))),
            row("Music Volume", select("settings/general/bgmvol", range(0, 100, 5, percent)))
        );
        volume.box.append(status);
    }

    async function downloadPackage(name, status) {
        try {
            const target = [...lab.path.split("/"), "share", name].map(encodeURIComponent).join("/");
            const response = await MU.fetchAuthed(`api/files/${encodeURIComponent(lab.root)}/download/${target}`);
            if (!response.ok) throw new Error(t("Could not download %s").replace("%s", name));
            window.MUPage.saveFile(name, await response.blob());
        } catch (error) {
            status.textContent = error.message;
        }
    }

    function textAction(label, value, buttonLabel, lines, messages) {
        const wrap = make("div", "studio-actions");
        const input = make("input");
        input.type = "text";
        input.maxLength = 120;
        input.value = value;
        input.disabled = !editable;

        const status = make("p", "note");
        const button = make("button", "btn", t(buttonLabel));
        button.type = "button";
        button.disabled = !editable;
        button.addEventListener("click", () => {
            const text = input.value.replace(/[\r\n]/g, " ").trim();
            labRequest(lines(text), status, button, messages);
        });

        wrap.append(row(label, input), button, status);
        return wrap;
    }

    function previewRow(index, status) {
        const entry = lab.previews[index] || {set: ""};
        const wrap = make("div", "studio-preview-row");

        const thumb = make("img", "studio-preview-thumb");
        thumb.alt = "";
        thumb.hidden = true;
        if (entry.root && entry.path) {
            mediaUrl(entry.root, entry.path).then((url) => {
                thumb.src = url;
                thumb.hidden = false;
            }).catch(() => {});
        }

        const pictures = [...lab.files.filter((name) => !name.toLowerCase().endsWith(".mp4")),
            ...lab.shots.map((name) => `screenshot: ${name}`)];
        const choose = make("select");
        const own = make("option", "", t("Theme's Own"));
        own.value = "";
        choose.append(own);
        const set = entry.set || "";
        if (set && !pictures.includes(set)) {
            const current = make("option", "", set === "screen" ? t("Live View Picture") : set);
            current.value = set;
            choose.append(current);
        }
        pictures.forEach((name) => {
            const option = make("option", "", name);
            option.value = name;
            choose.append(option);
        });
        choose.value = set;
        choose.disabled = !editable;

        const messages = {
            working: t("Saving preview %s...").replace("%s", String(index + 1)),
            ok: t("Preview %s saved").replace("%s", String(index + 1)),
            name: t("That picture could not be found"),
            failed: t("The preview could not be saved"),
            reload: 800
        };
        choose.addEventListener("change", () => {
            mediaUrls.clear();
            labRequest([`action=preview`, `slot=${index}`, `source=${choose.value}`], status, null, messages);
        });

        const live = make("button", "btn", t("Use Live View"));
        live.type = "button";
        live.disabled = !editable;
        live.hidden = Boolean(MU.offline);

        const drawn = make("button", "btn", t("Use the Preview"));
        drawn.type = "button";
        drawn.hidden = !MU.offline;
        drawn.title = t("Save the screen drawn in the Preview as this picture");
        drawn.addEventListener("click", async () => {
            const name = `preview-${index + 1}.png`;
            const file = new File([await window.MULab.drawing()], name, {type: "image/png"});
            mediaUrls.clear();
            if (!(await sendLabFiles([file], status))) return;
            applyAll([[`action=preview`, `slot=${index}`, `source=${name}`]], status, messages.ok);
        });
        live.addEventListener("click", async () => {
            live.disabled = true;
            status.textContent = t("Taking a picture of the device screen...");
            try {
                await api("api/screen", {method: "POST"});
                await new Promise((resolve) => setTimeout(resolve, 1200));
                mediaUrls.clear();
                labRequest([`action=preview`, `slot=${index}`, `source=screen`], status, live, messages);
            } catch (error) {
                status.textContent = error.message;
                live.disabled = false;
            }
        });

        const controls = make("span", "studio-colour");
        controls.append(choose, live, drawn);
        wrap.append(thumb, row(t("Preview %s").replace("%s", String(index + 1)), controls));
        return wrap;
    }

    function overlaySelect(slot, status) {
        const choose = make("select");
        const own = make("option", "", t("Theme's Own"));
        own.value = "";
        choose.append(own);

        const choices = lab.overlayfiles.map((name) => [name, name]);
        const set = lab.overlays[slot] || "";
        if (set && !choices.some(([value]) => value === set)) choices.unshift([set, set]);
        choices.forEach(([value, label]) => {
            const option = make("option", "", label);
            option.value = value;
            choose.append(option);
        });
        choose.value = set;
        choose.disabled = !editable;

        choose.addEventListener("change", () => {
            labRequest([`action=overlay`, `slot=${slot}`, `source=${choose.value}`], status, null, {
                working: t("Setting overlay..."),
                ok: choose.value ? t("Overlay set") : t("The theme's own overlay is back"),
                failed: t("The overlay could not be set"),
                name: t("The overlay could not be set"),
                reload: 800
            });
        });
        return choose;
    }

    function buildOverlays() {
        if (!activeOwn()) {
            section("Overlays",
                "Overlays change the theme you are using, so switch to one of your own themes on the Start page " +
                "first. Remix a theme you like to make it your own.");
            return;
        }

        uploadCard("Your Overlay Files",
            "Pictures you can use as overlays, kept in the MUOS/lab/overlay folder on your storage. Pictures with " +
            "see-through parts work best, so PNG or WEBP is a good choice.", lab.overlayfiles, "overlay");

        const status = make("p", "note");
        const pictures = section("Screen and Games",
            "The screen overlay is drawn over every screen, such as scanlines or a frame, and setting one switches " +
            "Overlay Image to the theme's overlay. The game overlay is drawn around games with Overlay turned on in " +
            "their content options. Both are fitted to the device screen.");
        pictures.rows.append(row("Screen Overlay", overlaySelect("screen", status)));
        pictures.rows.append(row("Game Overlay", overlaySelect("game", status)));
        pictures.box.append(status);
    }

    let advancedScreen = "";
    let advancedSearch = "";
    let schemeNotes = null;

    async function schemeRequest(lines) {
        lines = withTarget(lines);
        await api("api/studio/create", {method: "POST", body: lines.join("\n"), type: "text/plain"});
        for (let tries = 0; tries < 30; tries++) {
            await new Promise((resolve) => setTimeout(resolve, pace(500)));
            const result = await api("api/studio/create").catch(() => ({status: "working"}));
            if (result.status === "working" || result.status === "none") continue;
            if (result.status === "ok") noteChange(lines);
            return result.status;
        }
        return "failed";
    }

    function humanKey(section, key) {
        const prefixes = {list: "LIST_", navigation: "NAV_", keyboard: "OSK_", notification: "MSG_",
            charging: "CHARGER_", date: "DATETIME_"};
        const prefix = prefixes[section] || `${section.toUpperCase()}_`;
        const name = key.startsWith(prefix) && key.length > prefix.length ? key.slice(prefix.length) : key;
        return name.toLowerCase().split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
    }

    function advancedInput(field, onChange) {
        const [section, key, type, min, max, value] = field;
        const options = schemeNotes?.[section]?.[key]?.o;

        if (type === "hex" && value !== "") {
            const input = make("input");
            input.type = "color";
            input.value = String(value).toLowerCase();
            input.addEventListener("change", () => onChange(input.value.toUpperCase()));
            return input;
        }

        if (options && type !== "str" && type !== "float") {
            const choose = make("select");
            const values = options.map(([number]) => number);
            if (!values.includes(Number(value))) options.unshift([Number(value), String(value)]);
            options.forEach(([number, label]) => {
                const option = make("option", "", t(label));
                option.value = String(number);
                choose.append(option);
            });
            choose.value = String(value);
            choose.addEventListener("change", () => onChange(choose.value));
            return choose;
        }

        const input = make("input");
        input.type = type === "str" || type === "hex" ? "text" : "number";
        if (type === "hex") input.placeholder = t("Not set, such as #C69200");
        if (type === "float") input.step = "0.1";
        if (min !== null) input.min = String(min);
        if (max !== null) input.max = String(max);
        if (type === "uint" && min === null) input.min = "0";
        input.value = String(value).trim();
        input.addEventListener("change", () => {
            if (input.type === "number" && !input.checkValidity()) {
                input.reportValidity();
                return;
            }
            onChange(input.value);
        });
        return input;
    }

    function buildAdvanced() {
        const {box} = section("Advanced Settings",
            (MU.offline
                ? "Every setting the theme engine reads, for every screen or one screen at a time. Changes are saved " +
                    "in your theme's JSON. Hover over a setting to see what it does."
                : "Every setting the theme engine reads, for every screen or one screen at a time. Changes are saved " +
                    "in your theme's JSON, so they travel with it when you share it, and the device redraws as you go. " +
                    "Hover over a setting to see what it does."));
        const panel = make("details", "studio-advanced");
        const summary = make("summary", "", t("Show advanced settings"));
        panel.append(summary);
        box.append(panel);

        const tools = make("div", "studio-actions");
        const where = make("select");
        const every = make("option", "", t("Every Screen"));
        every.value = "";
        where.append(every);
        const search = make("input");
        search.type = "search";
        search.placeholder = t("Find a setting");
        search.value = advancedSearch;
        const status = make("p", "note");
        tools.append(row("Screen", where), row("Find", search));
        const list = make("div", "studio-advanced-list");
        panel.append(tools, status, list);

        let data = null;
        let busy = false;

        const render = () => {
            list.replaceChildren();
            if (!data) return;

            status.textContent = data.variant
                ? t("Saving to the %s colour variant in %s.").replace("%s", data.variant).replace("%s", data.target)
                : t("Saving to %s.").replace("%s", data.target);

            const words = advancedSearch.trim().toLowerCase().split(/\s+/).filter(Boolean);
            const groups = new Map();
            data.fields.forEach((field) => {
                const [section, key] = field;
                const note = schemeNotes?.[section]?.[key]?.d || "";
                const label = humanKey(section, key);
                const text = `${section} ${key} ${label} ${note}`.toLowerCase();
                if (words.some((word) => !text.includes(word))) return;
                if (!groups.has(section)) groups.set(section, []);
                groups.get(section).push(field);
            });

            if (!groups.size) list.append(make("p", "note", t("No settings match.")));
            groups.forEach((fields, name) => {
                const group = make("details", "studio-advanced-group");
                group.open = words.length > 0 || groups.size === 1;
                const changed = fields.filter((field) => field[6]).length;
                group.append(make("summary", "", changed
                    ? t("%s (%s changed)").replace("%s", name).replace("%s", String(changed)) : name));

                const rows = make("div", "studio-rows");
                fields.forEach((field) => {
                    const [section, key, , , , , mine] = field;
                    const send = (value) => apply(section, key, value);
                    const input = advancedInput(field, send);
                    input.disabled = !editable || busy;

                    const line = row(humanKey(section, key), input, schemeNotes?.[section]?.[key]?.d);
                    line.title = `${key}${line.title ? ` - ${line.title}` : ""}`;
                    if (mine) {
                        const own = make("button", "link", t("Theme's Own"));
                        own.type = "button";
                        own.disabled = !editable || busy;
                        own.addEventListener("click", (event) => {
                            event.preventDefault();
                            send("");
                        });
                        line.classList.add("studio-advanced-changed");
                        line.append(own);
                    }
                    rows.append(line);
                });
                group.append(rows);
                list.append(group);
            });
        };

        const read = async () => {
            busy = true;
            status.textContent = t("Reading settings...");
            const result = await schemeRequest(["action=schemeread", `screen=${advancedScreen}`])
                .catch(() => "failed");
            if (result === "ok") data = await api("api/studio/scheme").catch(() => null);
            busy = false;
            if (!data) status.textContent = t("The settings could not be read");
            render();
        };

        const apply = async (section, key, value) => {
            if (busy) return;
            busy = true;
            status.textContent = value ? t("Saving...") : t("Putting the theme's own setting back...");
            const result = await schemeRequest(["action=scheme", `screen=${advancedScreen}`, `section=${section}`,
                `key=${key}`, `value=${value}`]).catch(() => "failed");
            if (result === "ok") data = await api("api/studio/scheme").catch(() => data);
            busy = false;
            render();
            if (result !== "ok") status.textContent = t("That value could not be saved");
            refreshPicture(1500);
        };

        loadGlyphScreens().then((screens) => {
            screens.filter((entry) => entry.folder.startsWith("mux")).forEach((entry) => {
                const option = make("option", "", entry.title);
                option.value = entry.folder;
                where.append(option);
            });
            where.value = advancedScreen;
        });

        where.addEventListener("change", () => {
            advancedScreen = where.value;
            if (panel.open) read();
        });
        search.addEventListener("input", () => {
            advancedSearch = search.value;
            render();
        });
        panel.addEventListener("toggle", async () => {
            if (!panel.open || data) return;
            if (!schemeNotes) {
                schemeNotes = await fetch("/assets/data/theme-scheme.json").then((response) => response.json())
                    .catch(() => ({}));
            }
            read();
        });
    }

    function colourField(value, onChange) {
        const input = make("input");
        input.type = "color";
        input.value = `#${(String(value || "").replace("#", "").match(/^[0-9a-f]{6}$/i) || ["000000"])[0]}`.toLowerCase();
        input.disabled = !editable;
        input.addEventListener("change", () => onChange(input.value.slice(1).toUpperCase()));
        return input;
    }

    function ownButton(label, lines, status, messages) {
        const button = make("button", "btn", t(label));
        button.type = "button";
        button.disabled = !editable;
        button.addEventListener("click", () => labRequest(lines, status, button, messages));
        return button;
    }

    function buildVariants() {
        if (!activeOwn()) {
            section("Variants",
                "Variants change the theme you are using, so switch to one of your own themes on the Start page first. " +
                "Remix a theme you like to make it your own.");
            return;
        }

        const variantName = lab.variant || t("the theme on its own");
        const status = make("p", "note");
        const variants = section("Variants",
            "Colour variants let your theme offer several looks, such as a light and a dark one, and people choose " +
            "one in Customisation > Alternative Theme. Advanced Settings on the Look page change the variant in use.");
        const choose = make("select");
        const none = make("option", "", t("None, the theme on its own"));
        none.value = "";
        choose.append(none);
        [...lab.variants].sort((a, b) => a.localeCompare(b)).forEach((name) => {
            const option = make("option", "", name === lab.variant ? t("%s (in use)").replace("%s", name) : name);
            option.value = name;
            choose.append(option);
        });
        choose.value = lab.variant;
        choose.disabled = !editable;
        variants.rows.append(row("Variant", choose));

        const use = make("button", "btn btn-primary", t("Use This Variant"));
        use.type = "button";
        use.disabled = !editable;
        use.addEventListener("click", () => labRequest([`action=variant`, `op=use`, `name=${choose.value}`], status, use, {
            working: t("Switching variant..."),
            ok: t("Switched. The device redraws in the new variant."),
            name: t("That variant could not be found"),
            failed: t("The variant could not be used"),
            reload: 2500
        }));
        const remove = make("button", "btn", t("Remove"));
        remove.type = "button";
        remove.disabled = !editable;
        remove.addEventListener("click", () => {
            if (!choose.value) {
                status.textContent = t("Choose a variant to remove");
                return;
            }
            if (!window.confirm(t("Remove the %s variant and its lighting? This cannot be undone.").replace("%s",
                choose.value))) return;
            labRequest([`action=variant`, `op=delete`, `name=${choose.value}`], status, remove, {
                working: t("Deleting..."),
                ok: t("Variant removed"),
                name: t("That variant could not be found"),
                failed: t("The variant could not be removed"),
                reload: 1500
            });
        });
        const actions = make("div", "studio-actions");
        actions.append(use, remove);
        variants.box.append(actions, status);

        const created = section("New Variant",
            "Make a new variant, either empty so it starts from the theme on its own, or as a copy of the variant in " +
            "use with its colours, lighting and splash colours.");
        const name = make("input");
        name.type = "text";
        name.maxLength = 64;
        name.placeholder = t("Such as Dark");
        name.disabled = !editable;
        const from = make("select");
        [["copy", "The Variant in Use"], ["blank", "Nothing"]].forEach(([value, label]) => {
            const option = make("option", "", t(label));
            option.value = value;
            from.append(option);
        });
        from.value = lab.variant ? "copy" : "blank";
        from.disabled = !editable || !lab.variant;
        created.rows.append(row("Name", name), row("Start From", from));
        const createStatus = make("p", "note");
        const create = make("button", "btn btn-primary", t("Create Variant"));
        create.type = "button";
        create.disabled = !editable;
        create.addEventListener("click", () => {
            const text = name.value.replace(/[\r\n]/g, " ").trim();
            labRequest([`action=variant`, `op=create`, `name=${text}`, `source=${from.value}`], createStatus, create, {
                working: t("Creating..."),
                ok: t("Created. Choose it above and press Use This Variant to work on it."),
                exists: t("Enter a new name without slashes"),
                failed: t("The variant could not be created"),
                reload: 1200
            });
        });
        const createActions = make("div", "studio-actions");
        createActions.append(create, createStatus);
        created.box.append(createActions);

        const lightStatus = make("p", "note");
        const lights = section("Lighting",
            ("The colours of the lights on devices with RGB lighting, for %s. They show when RGB Lighting is set to " +
            "Theme on the device.").replace("%s", variantName));
        const lightMessages = {
            working: t("Setting lights..."),
            ok: t("Lights set"),
            name: t("Choose a colour"),
            failed: t("The lights could not be set"),
            reload: 800
        };
        [["l", "Left Lights"], ["r", "Right Lights"]].forEach(([side, label]) => {
            lights.rows.append(row(label, colourField(lab.lights[side], (value) =>
                labRequest([`action=light`, `slot=${side}`, `value=${value}`], lightStatus, null, lightMessages))));
        });
        const lightActions = make("div", "studio-actions");
        lightActions.append(ownButton("Theme's Own", [`action=light`, `slot=l`, `value=`], lightStatus, lightMessages),
            lightStatus);
        lights.box.append(lightActions);

        const splashStatus = make("p", "note");
        const splash = section("Splash Colours",
            ("The colours behind the boot logo, reboot and shutdown pictures for %s, and a tint for the pictures " +
            "themselves. They are used from the next restart or shutdown.").replace("%s", variantName));
        const splashMessages = {
            working: t("Saving..."),
            ok: t("Splash colours saved"),
            name: t("That value does not fit"),
            failed: t("The splash colours could not be saved"),
            reload: 800
        };
        const sendSplash = (field, value) => labRequest([`action=splash`, `key=${field}`, `value=${value}`], splashStatus,
            null, splashMessages);
        [["background", "Background"], ["gradient", "Gradient"], ["tint", "Picture Tint"]].forEach(([field, label]) => {
            splash.rows.append(row(label, colourField(lab.splash[field], (value) => sendSplash(field, value))));
        });
        const strength = make("input");
        strength.type = "number";
        strength.min = "0";
        strength.max = "255";
        strength.value = lab.splash.tintalpha || "0";
        strength.disabled = !editable;
        strength.addEventListener("change", () => {
            if (strength.checkValidity()) sendSplash("tintalpha", strength.value);
        });
        splash.rows.append(row("Tint Strength", strength, "0 leaves the pictures as they are, 255 tints them fully."));
        const splashActions = make("div", "studio-actions");
        splashActions.append(ownButton("Theme's Own", [`action=splash`, `key=background`, `value=`], splashStatus,
            splashMessages), splashStatus);
        splash.box.append(splashActions);
    }

    function buildShare() {
        if (activeOwn()) {
            const {box} = section("Your Theme",
                "Give the theme you are using its name and your credit, then save it as a package in the MUOS/lab/share " +
                "folder to share. Packages leave out the Lab's own records, so anyone who installs one remixes it to " +
                "change it.");

            box.append(textAction("Theme Name", active, "Rename", (text) => [`action=rename`, `name=${text}`], {
                working: t("Renaming..."),
                ok: t("Renamed to %s. The device restarts its screens to load it."),
                exists: t("A theme with that name already exists"),
                name: t("Enter a name for the theme"),
                failed: t("The theme could not be renamed"),
                reload: 6000
            }));
            box.append(textAction("Credit", lab.credit || "", "Save Credit", (text) => [`action=credit`, `name=${text}`], {
                working: t("Saving credit..."),
                ok: t("Credit saved"),
                failed: t("The credit could not be saved")
            }));

            const status = make("p", "note");
            const save = make("button", "btn btn-primary", t("Save as Package"));
            save.type = "button";
            save.disabled = !editable;
            save.addEventListener("click", () => {
                labRequest([`action=export`], status, save, {
                    working: t("Saving package..."),
                    ok: t("Saved %s to MUOS/lab/share. Download it below."),
                    failed: t("The package could not be saved"),
                    reload: 1000
                });
            });
            const actions = make("div", "studio-actions");
            actions.append(save, status);
            box.append(actions);

            const previews = section("Preview Images",
                "The three pictures shown for your theme in the Theme Picker. Choose a picture from MUOS/lab or a " +
                "screenshot, or press Use Live View to save what the device shows right now. A new picture can be " +
                "taken at most every 10 seconds.");
            const previewStatus = make("p", "note");
            [0, 1, 2].forEach((index) => previews.box.append(previewRow(index, previewStatus)));
            previews.box.append(previewStatus);
            buildCheck();
        } else {
            section("Your Theme",
                "Switch to one of your own themes on the Start page to name it, credit it and save it as a package. " +
                "You can still install packages below.");
        }

        uploadCard("Packages",
            "Theme packages in the MUOS/lab/share folder on your storage. Upload a .muxthm package someone shared with " +
            "you, or download one of yours to share.", null, "share", ".muxthm");

        const {box} = section("Install or Download",
            "Install adds a package as a new theme, ready to use from the Theme Picker or remix on the Start page.");
        const status = make("p", "note");
        if (!lab.packages.length) box.append(make("p", "note", t("No packages yet.")));

        lab.packages.forEach((name) => {
            const line = make("div", "studio-row");
            const buttons = make("span", "studio-actions");
            buttons.style.marginTop = "0";

            const download = make("button", "btn", t("Download"));
            download.type = "button";
            download.addEventListener("click", () => downloadPackage(name, status));

            const install = make("button", "btn btn-primary", t("Install"));
            install.type = "button";
            install.disabled = !editable;
            install.addEventListener("click", () => {
                labRequest([`action=import`, `source=${name}`], status, install, {
                    working: t("Installing %s...").replace("%s", name),
                    ok: t("Installed as %s. Remix it on the Start page to make it your own."),
                    unsafe: t("This package is not safe to install"),
                    exists: t("A theme with that name already exists"),
                    name: t("That package could not be found"),
                    failed: t("The package could not be installed"),
                    reload: 1500
                });
            });

            buttons.append(download, install);
            line.append(make("span", "", name), buttons);
            box.append(line);
        });
        box.append(status);
    }

    const FONT_SLOTS = [["default", "All Text"], ["header", "Header Font"], ["footer", "Footer Font"],
        ["panel", "Grid Label Font"]];
    const FONT_SIZES = [["list_size", "List Font Size"], ["header_size", "Header Font Size"],
        ["footer_size", "Footer Font Size"], ["panel_size", "Panel Font Size"]];
    const fontFaces = new Map();

    async function fontFamily(name) {
        if (!name || !lab.root) return "";
        if (fontFaces.has(name)) return fontFaces.get(name);

        const family = `lab-font-${fontFaces.size}`;
        fontFaces.set(name, family);
        try {
            const target = [...lab.path.split("/"), "font", name].map(encodeURIComponent).join("/");
            const response = await MU.fetchAuthed(`api/files/${encodeURIComponent(lab.root)}/download/${target}`);
            if (!response.ok) throw new Error("");
            const face = new FontFace(family, await response.arrayBuffer());
            document.fonts.add(await face.load());
        } catch (_) {
            fontFaces.set(name, "");
        }
        return fontFaces.get(name);
    }

    function sizeChoices(key) {
        if (key === "scale") return range(50, 200, 10, percent);
        return withDefault(0, range(8, 64));
    }

    let fontSampleHost = null;

    function paintFontSample() {
        if (!fontSampleHost || !fontSampleHost.isConnected) return;
        fontSampleHost.replaceChildren(fontSample());
    }

    function buildFontSample(box) {
        fontSampleHost = make("div");
        fontSampleHost.append(fontSample());
        box.append(fontSampleHost, make("p", "note", t("Theme's Own fonts show here in your browser's own font. The " +
            "device always shows the real thing.")));
    }

    function fontSample() {
        const sample = make("div", "studio-font-sample");
        sample.style.background = roleColour("background");

        const lineFor = (slot, text, sizeKey, role) => {
            const line = make("div", `studio-font-line studio-font-${slot}`, text);
            line.style.color = roleColour(role);
            const scale = (parseInt(values["settings/font/scale"], 10) || 100) / 100;
            const size = parseInt(values[`settings/font/${sizeKey}`], 10) || 20;
            line.style.fontSize = `${Math.round(size * scale)}px`;

            const chosen = lab.fonts[slot] || (slot !== "default" ? lab.fonts.default : "");
            fontFamily(chosen).then((family) => {
                if (family) line.style.fontFamily = `"${family}", sans-serif`;
            });
            return line;
        };

        const header = lineFor("header", t("Header 12:00"), "header_size", "header_text");
        header.style.background = roleColour("header_background");
        const list = [t("Main Menu"), t("The quick brown fox jumps over the lazy dog"), "0123456789 !?&"]
            .map((text, index) => {
                const line = lineFor("default", text, "list_size", index ? "text" : "highlight_text");
                if (!index) line.style.background = roleColour("highlight");
                return line;
            });
        const grid = lineFor("panel", t("Grid Label"), "panel_size", "text");
        const footer = lineFor("footer", t("A Select   B Back"), "footer_size", "footer_text");
        footer.style.background = roleColour("footer_background");

        sample.append(header, ...list, grid, footer);
        return sample;
    }

    function buildFonts() {
        if (!activeOwn()) {
            section("Fonts",
                "Fonts change the theme you are using, so switch to one of your own themes on the Start page first. " +
                "Remix a theme you like to make it your own.");
            return;
        }

        uploadCard("Your Font Files",
            "Font files you can use, kept in the MUOS/lab/font folder on your storage. TTF and OTF fonts work best " +
            "and stay sharp at any size.", lab.fontfiles, "font", ".ttf,.otf,.ttc,.pcf,.bdf");

        const {box, rows} = section("Fonts",
            "Choose a font for all text, or a different one for the header, footer or grid labels. Theme's Own puts " +
            "the theme's font back, and setting a font switches Font Type to the theme's font.");
        const status = make("p", "note");

        FONT_SLOTS.forEach(([slot, label]) => {
            const choose = make("select");
            const own = make("option", "", t("Theme's Own"));
            own.value = "";
            choose.append(own);
            const set = lab.fonts[slot] || "";
            const names = set && !lab.fontfiles.includes(set) ? [set, ...lab.fontfiles] : lab.fontfiles;
            names.forEach((name) => {
                const option = make("option", "", name);
                option.value = name;
                choose.append(option);
            });
            choose.value = set;
            choose.disabled = !editable || !names.length;
            choose.addEventListener("change", () => {
                labRequest([`action=font`, `slot=${slot}`, `source=${choose.value}`], status, null, {
                    working: t("Setting font..."),
                    ok: choose.value ? t("Font set") : t("The theme's own font is back"),
                    failed: t("The font could not be set"),
                    name: t("The font could not be set"),
                    reload: 1200
                });
            });
            rows.append(row(label, choose));
        });
        box.append(status);

        if (MU.offline) {
            buildFontSample(section("Sample", "Your chosen fonts in the theme's colours.").box);
            return;
        }

        const sizes = section("Text Size",
            "How large text is. Default uses whatever suits the device, and Text Scale makes all text larger or " +
            "smaller on top of the sizes set here.");
        FONT_SIZES.forEach(([key, label]) => {
            sizes.rows.append(row(label, select(`settings/font/${key}`, sizeChoices(key))));
        });
        sizes.rows.append(row("Text Scale", select("settings/font/scale", sizeChoices("scale"))));
        buildFontSample(sizes.box);
    }

    const ART_KINDS = [["Folder", "Content Folders"], ["Application", "Applications"], ["Collection", "Collections"]];
    const ART_TYPES = [["grid", "Grid Art"], ["box", "Box Art"]];
    let artKind = "Folder";
    let artType = "grid";
    let artData = {names: [], files: []};

    async function loadArt() {
        try {
            artData = await api(`api/studio/art/${artKind}/${artType}`);
        } catch (_) {
            artData = {names: [], files: []};
        }
    }

    function artTile(item, status) {
        const tile = make("div", "studio-glyph");
        const chip = make("span", "studio-glyph-chip studio-art-chip");
        chip.style.background = roleColour("background");
        const picture = make("img", "studio-art-image");
        picture.alt = "";
        picture.hidden = true;
        chip.append(picture);
        glyphImage(item).then((url) => {
            if (!url) return;
            picture.src = url;
            picture.hidden = false;
        }).catch(() => {});

        const choose = make("select");
        const own = make("option", "", t("Theme's Own"));
        own.value = "";
        choose.append(own);
        const names = item.set && !artData.files.includes(item.set) ? [item.set, ...artData.files] : artData.files;
        names.forEach((name) => {
            const option = make("option", "", name);
            option.value = name;
            choose.append(option);
        });
        choose.value = item.set || "";
        choose.disabled = !editable || !names.length;
        choose.setAttribute("aria-label", item.name);

        choose.addEventListener("change", () => {
            glyphImages.clear();
            labRequest([`action=art`, `kind=${artKind}`, `type=${artType}`, `glyph=${item.name}`,
                `source=${choose.value}`], status, null, {
                working: t("Replacing art for %s...").replace("%s", item.name),
                ok: choose.value ? t("Art replaced") : t("The theme's own art is back"),
                failed: t("The art could not be replaced"),
                name: t("The art could not be replaced"),
                reload: 800
            });
        });

        tile.append(chip, make("span", "studio-glyph-name", item.name), choose);
        return tile;
    }

    function buildBoxArt() {
        if (!activeOwn()) {
            section("Box Art",
                "Box art changes the theme you are using, so switch to one of your own themes on the Start page " +
                "first. Remix a theme you like to make it your own.");
            return;
        }

        uploadCard("Your Art Files",
            "Pictures you can use as art, kept in the MUOS/lab/art folder on your storage. Grid art is fitted " +
            "within 256 pixels and box art within 480 pixels, and SVG files are kept as they are.",
            artData.files, "art");

        const {box, rows} = section("Box Art",
            "Pick what the art is for, then choose a picture for any folder, application or collection. Theme's Own " +
            "puts the theme's art back. Grid Art shows in grid layouts and Box Art beside the list.");

        const kind = make("select");
        ART_KINDS.forEach(([value, label]) => {
            const option = make("option", "", t(label));
            option.value = value;
            kind.append(option);
        });
        kind.value = artKind;

        const type = make("select");
        ART_TYPES.forEach(([value, label]) => {
            const option = make("option", "", t(label));
            option.value = value;
            type.append(option);
        });
        type.value = artType;

        const reload = async () => {
            artKind = kind.value;
            artType = type.value;
            await loadArt();
            render();
        };
        kind.addEventListener("change", reload);
        type.addEventListener("change", reload);
        rows.append(row("Art For", kind), row("Art Type", type));

        if (MU.offline) {
            box.append(textAction("Add a Name", "", "Add", (text) => [`action=art`, `add=1`, `kind=${artKind}`,
                `type=${artType}`, `name=${text}`], {
                working: t("Adding..."),
                ok: t("Added. Choose its art below."),
                name: t("Enter the folder, application or collection name exactly as it is on your device"),
                failed: t("The name could not be added"),
                reload: 300
            }));
        }

        const status = make("p", "note");
        const grid = make("div", "studio-glyphs");
        artData.names.forEach((item) => grid.append(artTile(item, status)));
        if (!artData.names.length) grid.append(make("p", "note", t("Nothing was found to give art to.")));
        box.append(status, grid);
    }

    const WALL_SLOTS = [
        ["muxlaunch", "Main Menu"], ["muxplore", "Explore"], ["muxcollect", "Collections"], ["muxhistory", "History"],
        ["muxapp", "Applications"], ["muxconfig", "Configuration"], ["muxinfo", "Information"],
        ["muxcharge", "Charging"]
    ];
    const DEVICE_IMAGES = ["png", "jpg", "jpeg", "bmp", "gif", "svg", "mp4"];

    function activeOwn() {
        return themes.some((theme) => theme.own && theme.folder === active);
    }

    function extension(name) {
        const dot = name.lastIndexOf(".");
        return dot < 0 ? "" : name.slice(dot + 1).toLowerCase();
    }

    async function devicePicture(file) {
        if (DEVICE_IMAGES.includes(extension(file.name)) || !file.type.startsWith("image/")) return file;

        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext("2d").drawImage(bitmap, 0, 0);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        if (!blob) throw new Error(t("That picture could not be read"));
        return new File([blob], `${file.name.replace(/\.[^.]*$/, "")}.png`, {type: "image/png"});
    }

    async function sendLabFiles(list, status, folder = "") {
        if (!lab.root) {
            status.textContent = t("The MUOS/lab folder could not be found on your storage");
            return false;
        }

        for (const original of list) {
            try {
                const file = await devicePicture(original);
                const target = [...lab.path.split("/"), ...(folder ? folder.split("/") : []), file.name]
                    .map(encodeURIComponent).join("/");
                const response = await MU.uploadAuthed(`api/files/${encodeURIComponent(lab.root)}/upload/${target}`, file,
                    {}, (done, total) => {
                        status.textContent = t("Uploading %s... %s%").replace("%s", file.name)
                            .replace("%s", String(Math.round(done * 100 / total)));
                    });
                if (!response.ok) throw new Error(t("Could not upload %s").replace("%s", file.name));
            } catch (error) {
                status.textContent = error.message;
                return false;
            }
        }
        return true;
    }

    async function uploadLabFiles(list, status, folder = "") {
        if (!(await sendLabFiles(list, status, folder))) return;
        status.textContent = t("Uploaded. Choose a file below to use it.");
        await load();
    }

    function uploadCard(title, note, files, folder, accept) {
        const {box} = section(title, MU.offline ? note.replace(/,? kept in the MUOS\/lab[\w/]* folder on your storage/, "")
            .replace(/,? or copy them into the MUOS\/lab[\w/]* folder on your storage/, "") : note);

        const list = make("p", "note");
        list.textContent = files && files.length ? files.join(", ") : t("No files yet.");
        list.hidden = !files;

        const picker = make("input");
        picker.type = "file";
        picker.multiple = true;
        picker.accept = accept || (folder ? "image/*" : "image/*,video/mp4");
        picker.hidden = true;

        const status = make("p", "note");
        const button = make("button", "btn btn-primary", t("Upload Files"));
        button.type = "button";
        button.disabled = !editable;
        button.addEventListener("click", () => picker.click());
        picker.addEventListener("change", () => {
            const chosen = [...picker.files];
            picker.value = "";
            if (chosen.length) uploadLabFiles(chosen, status, folder);
        });

        const actions = make("div", "studio-actions");
        actions.append(button, picker, status);
        box.append(list, actions);
    }

    let glyphScreens = [];
    let glyphScreen = "muxlaunch";
    let glyphData = {glyphs: [], files: []};
    const glyphImages = new Map();

    async function loadGlyphScreens() {
        if (!glyphScreens.length) {
            glyphScreens = (await api("api/studio/glyphs").catch(() => ({screens: []}))).screens || [];
            glyphScreens.sort((a, b) => a.title.localeCompare(b.title));
        }
        return glyphScreens;
    }

    async function loadGlyphs() {
        try {
            if (!glyphScreens.length) {
                glyphScreens = (await api("api/studio/glyphs")).screens || [];
                glyphScreens.sort((a, b) => a.title.localeCompare(b.title));
            }
            if (glyphScreens.length && !glyphScreens.some((screen) => screen.folder === glyphScreen)) {
                glyphScreen = glyphScreens[0].folder;
            }
            glyphData = await api(`api/studio/glyphs/${encodeURIComponent(glyphScreen)}`);
        } catch (_) {
            glyphData = {glyphs: [], files: []};
        }
    }

    async function glyphImage(glyph) {
        if (!glyph.root || !glyph.path) return "";
        const key = `${glyph.root}/${glyph.path}`;
        if (glyphImages.has(key)) return glyphImages.get(key);

        const target = glyph.path.split("/").map(encodeURIComponent).join("/");
        const response = await MU.fetchAuthed(`api/files/${encodeURIComponent(glyph.root)}/download/${target}`);
        const url = response.ok ? URL.createObjectURL(await response.blob()) : "";
        glyphImages.set(key, url);
        return url;
    }

    function roleColour(role) {
        const value = rgb(themeColours[role]);
        return value ? `rgb(${value.join(",")})` : "";
    }

    function glyphTile(glyph, status) {
        const tile = make("div", "studio-glyph");
        const chip = make("button", "studio-glyph-chip");
        chip.type = "button";
        chip.disabled = !editable;
        chip.title = t("Pick a MustardOS glyph");
        chip.setAttribute("aria-label", t("Pick a MustardOS glyph for %s").replace("%s", glyph.name));
        chip.addEventListener("click", () => window.MULab.pickGlyph(glyphScreen, glyph, status));
        chip.style.background = roleColour("background");
        const icon = make("span", "studio-glyph-icon");
        icon.style.background = roleColour("glyphs");
        icon.style.visibility = "hidden";
        chip.append(icon);
        glyphImage(glyph).then((url) => {
            if (!url) return;
            icon.style.maskImage = `url("${url}")`;
            icon.style.webkitMaskImage = `url("${url}")`;
            icon.style.visibility = "";
        }).catch(() => {});

        const choose = make("select");
        const own = make("option", "", t("Theme's Own"));
        own.value = "";
        choose.append(own);
        const names = glyph.set && !glyphData.files.includes(glyph.set) ? [glyph.set, ...glyphData.files] : glyphData.files;
        names.forEach((name) => {
            const option = make("option", "", name);
            option.value = name;
            choose.append(option);
        });
        choose.value = glyph.set || "";
        choose.disabled = !editable || !names.length;
        choose.setAttribute("aria-label", glyph.name);

        choose.addEventListener("change", () => {
            glyphImages.clear();
            labRequest([`action=glyph`, `screen=${glyphScreen}`, `glyph=${glyph.name}`, `source=${choose.value}`],
                status, null, {
                    working: t("Replacing %s...").replace("%s", glyph.name),
                    ok: choose.value ? t("Glyph replaced") : t("The theme's own glyph is back"),
                    failed: t("The glyph could not be replaced"),
                    name: t("The glyph could not be replaced"),
                    reload: 800
                });
        });

        tile.append(chip, make("span", "studio-glyph-name", glyph.name), choose);
        return tile;
    }

    function buildGlyphs() {
        if (!activeOwn()) {
            section("Glyphs",
                "Glyphs change the theme you are using, so switch to one of your own themes on the Start page first. " +
                "Remix a theme you like to make it your own.");
            return;
        }

        uploadCard("Your Glyph Files",
            "Pictures you can use as glyphs, kept in the MUOS/lab/glyph folder on your storage. SVG stays sharp at " +
            "any size, and other pictures are fitted within 128 pixels. White on a clear background works best, " +
            "because the theme colours each glyph.", glyphData.files, "glyph");

        const {box, rows} = section("Glyphs",
            "Pick a screen, then choose a picture for any of its glyphs, or press the glyph itself to pick one from the " +
            "MustardOS glyphs. Theme's Own puts the theme's glyph back.");

        const screen = make("select");
        glyphScreens.forEach((entry) => {
            const option = make("option", "", entry.title);
            option.value = entry.folder;
            screen.append(option);
        });
        screen.value = glyphScreen;
        screen.addEventListener("change", async () => {
            glyphScreen = screen.value;
            await loadGlyphs();
            render();
        });
        rows.append(row("Screen", screen));

        const status = make("p", "note");
        const grid = make("div", "studio-glyphs");
        glyphData.glyphs.forEach((glyph) => grid.append(glyphTile(glyph, status)));
        if (!glyphData.glyphs.length) grid.append(make("p", "note", t("This screen has no glyphs.")));
        box.append(status, grid);
    }

    function wallSelect(slot, status, picturesOnly) {
        const choose = make("select");
        const own = make("option", "", t("Theme's Own"));
        own.value = "";
        choose.append(own);

        const set = lab.walls[slot] || "";
        const usable = picturesOnly ? lab.files.filter((name) => !name.toLowerCase().endsWith(".mp4")) : lab.files;
        const names = set && !usable.includes(set) ? [set, ...usable] : usable;
        names.forEach((name) => {
            const option = make("option", "", name);
            option.value = name;
            choose.append(option);
        });
        choose.value = set;
        choose.disabled = !editable;

        choose.addEventListener("change", () => {
            labRequest([`action=wall`, `slot=${slot}`, `source=${choose.value}`], status, null, {
                working: t("Setting wallpaper..."),
                ok: choose.value ? t("Wallpaper set") : t("The theme's own wallpaper is back"),
                failed: t("The wallpaper could not be set"),
                name: t("The wallpaper could not be set"),
                reload: 800
            });
        });
        return choose;
    }

    function buildWallpapers() {
        if (!activeOwn()) {
            section("Wallpapers",
                "Wallpapers change the theme you are using, so switch to one of your own themes on the Start page " +
                "first. Remix a theme you like to make it your own.");
            return;
        }

        uploadCard("Your Files",
            MU.offline
                ? "Pictures and videos you can use as wallpapers and preview images. Upload them here. Pictures are " +
                    "fitted to the screen size chosen on the Start page, and videos must be MP4."
                : "Pictures and videos you can use as wallpapers. Upload them here, or copy them into the MUOS/lab " +
                    "folder on your storage. Pictures are fitted to the device screen, and videos must be MP4.",
            lab.files, "");
        addSections("wallpapers");

        const {box, rows} = section("Every Screen",
            "The wallpaper behind every screen that has no wallpaper of its own. Theme's Own puts the theme's " +
            "wallpaper back.");
        const status = make("p", "note");
        rows.append(row("Wallpaper", wallSelect("default", status)));

        const {node: more, rows: extra} = details("More screens");
        WALL_SLOTS.forEach(([slot, label]) => extra.append(row(label, wallSelect(slot, status))));
        box.append(more, status);

        const screens = section("Screens",
            "The pictures shown while the device starts up, restarts and shuts down, by the screensaver, and on " +
            "screens locked by Kiosk Mode, all fitted to the screen. The screensaver can also be a video. A new boot " +
            "logo is used from the next time the device restarts or shuts down. Theme's Own puts the theme's own " +
            "back.");
        const screenStatus = make("p", "note");
        [["bootlogo", "Boot Logo", true], ["reboot", "Reboot Screen", true], ["shutdown", "Shutdown Screen", true],
            ["screensaver", "Screensaver", false], ["kiosk", "Kiosk Screen", true]].forEach(([slot, label, still]) => {
            screens.rows.append(row(label, wallSelect(slot, screenStatus, still)));
        });
        screens.box.append(screenStatus);
    }

    function buildPages() {
        el("studio-pages").replaceChildren(...PAGES.map(([name, label, hint], index) => {
            const button = make("button", "studio-page");
            button.type = "button";
            button.setAttribute("aria-pressed", String(name === page));
            button.setAttribute("aria-label", t(label));
            button.dataset.label = `${index + 1}. ${t(label)}`;
            button.dataset.hint = t(hint);
            button.style.setProperty("--icon", `url("/assets/images/theme-lab/${name}.svg")`);
            button.append(make("span", "studio-page-icon"));
            button.addEventListener("click", async () => {
                page = name;
                if (page === "glyphs") await loadGlyphs();
                if (page === "boxart") await loadArt();
                render();
            });
            return button;
        }));
    }

    function buildOfflineStart() {
        const {box, rows} = section("Your Theme Package",
            "You are changing this theme in your browser. Download the package when you are done, copy it to ARCHIVE " +
            "on your SD card and install it with Archive Manager.");
        rows.append(row("Theme", make("span", "", active)));

        const save = make("button", "btn btn-primary", t("Download Package"));
        save.type = "button";
        save.addEventListener("click", () => window.MUOffline.download());
        const another = make("button", "btn", t("Open Another Theme"));
        another.type = "button";
        another.addEventListener("click", () => location.reload());
        const actions = make("div", "studio-actions");
        actions.append(save, another);
        box.append(actions);
    }

    async function themeEntries(status) {
        const entry = (path, bytes) => ({path, file: new File([bytes], path.split("/").pop())});
        if (MU.offline) {
            return [...window.MUOffline.files()].filter(([path]) => !path.endsWith("/"))
                .map(([path, bytes]) => entry(path, bytes));
        }

        const parts = lab.themepath.split("/");
        const folder = parts.pop();
        const route = (action, value) => `api/files/${encodeURIComponent(lab.themeroot)}/${action}/` +
            value.split("/").map(encodeURIComponent).join("/");
        status.textContent = t("Gathering your theme from the device...");
        const started = await api(route("archive", parts.join("/")), {method: "POST", body: folder, type: "text/plain"});
        for (let tries = 0; tries < 240; tries++) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            const state = await api(route("archive-status", started.job));
            if (state.state === "failed") throw new Error(t(state.error || "The theme could not be gathered"));
            if (state.state === "ready") break;
        }
        const response = await MU.fetchAuthed(route("archive-download", started.job));
        if (!response.ok) throw new Error(t("The theme could not be gathered"));
        const files = await window.MUThemePackage.read(await response.arrayBuffer());
        return [...files].map(([path, bytes]) => {
            const at = path.indexOf(`${folder}/`);
            return entry(at >= 0 ? path.slice(at + folder.length + 1) : path, bytes);
        }).filter((item) => item.path);
    }

    function buildCheck() {
        const {box} = section("Check Theme",
            "Looks through your theme for errors, warnings and oddities before you share it, using the same checks " +
            "as the Theme Validator.");
        const status = make("p", "note");
        const results = make("ul", "lab-findings");
        const check = make("button", "btn btn-primary", t("Check Now"));
        check.type = "button";
        check.addEventListener("click", async () => {
            check.disabled = true;
            results.replaceChildren();
            try {
                const data = JSON.parse(el("theme-data").textContent);
                const entries = await themeEntries(status);
                const findings = await window.MUThemeCheck.check(entries, data, (text) => { status.textContent = text; });
                const counts = {error: 0, warning: 0, note: 0};
                findings.forEach((finding) => { counts[finding.kind] += 1; });
                const count = (value, one, many) => `${value} ${t(value === 1 ? one : many)}`;
                const tally = [count(counts.error, "error", "errors"), count(counts.warning, "warning", "warnings"),
                    count(counts.note, "note", "notes")].join(", ");
                status.textContent = `${t(counts.error ? "Has errors." : counts.warning ? "Works, with warnings." :
                    "Ready to share.")} ${tally} in ${count(entries.length, "file", "files")}.`;
                const order = {error: 0, warning: 1, note: 2};
                findings.sort((a, b) => order[a.kind] - order[b.kind] || a.path.localeCompare(b.path))
                    .forEach((finding) => {
                        const item = make("li", finding.kind);
                        item.append(make("strong", "", t(finding.kind === "error" ? "Error" : finding.kind === "warning"
                            ? "Warning" : "Note")), " ", make("code", "", finding.path), ` ${finding.message}`);
                        results.append(item);
                    });
            } catch (error) {
                status.textContent = error.message;
            }
            check.disabled = false;
        });
        const actions = make("div", "studio-actions");
        actions.append(check);
        box.append(actions, status, results);
    }

    function buildOfflineShare() {
        const {box} = section("Your Theme",
            "Give your theme its name and your credit, then download it as a package to install or share.");
        box.append(textAction("Theme Name", active, "Rename", (text) => [`action=rename`, `name=${text}`], {
            working: t("Renaming..."),
            ok: t("Renamed to %s"),
            name: t("Enter a name for the theme"),
            failed: t("The theme could not be renamed"),
            reload: 300
        }));
        box.append(textAction("Credit", lab.credit || "", "Save Credit", (text) => [`action=credit`, `name=${text}`], {
            working: t("Saving credit..."),
            ok: t("Credit saved"),
            failed: t("The credit could not be saved"),
            reload: 300
        }));
        const save = make("button", "btn btn-primary", t("Download Package"));
        save.type = "button";
        save.addEventListener("click", () => window.MUOffline.download());
        const actions = make("div", "studio-actions");
        actions.append(save);
        box.append(actions);

        const previews = section("Preview Images",
            "The three pictures shown for your theme in the Theme Picker, each from a picture you upload on the " +
            "Wallpapers page, fitted to the screen size.");
        const previewStatus = make("p", "note");
        [0, 1, 2].forEach((index) => previews.box.append(previewRow(index, previewStatus)));
        previews.box.append(previewStatus);
        buildCheck();
    }

    function render() {
        controls.replaceChildren();
        window.MULab.suggest(["look", "layout"].includes(page) ? "muxconfig" : "muxlaunch");
        buildPages();
        paintNotice();
        paintTarget();
        if (MU.offline && page === "start") {
            buildOfflineStart();
            buildResolutions();
            addSections("start");
        } else if (page === "look" && (MU.offline || activeOwn())) {
            addSections("look");
            buildThemeColours();
            buildAdvanced();
        } else if (page === "layout" && (MU.offline || activeOwn())) {
            addSections("layout");
        } else if (MU.offline && page === "share") {
            buildOfflineShare();
        } else if (page === "start") {
            buildYourThemes();
            buildResolutions();
            buildNewTheme();
            buildRemix();
            if (activeOwn()) addSections("start");
        } else if (page === "variants") {
            buildVariants();
        } else if (page === "wallpapers") {
            buildWallpapers();
        } else if (page === "glyphs") {
            buildGlyphs();
        } else if (page === "boxart") {
            buildBoxArt();
        } else if (page === "fonts") {
            buildFonts();
        } else if (page === "share") {
            buildShare();
        } else if (page === "media") {
            buildMedia();
        } else if (page === "overlays") {
            buildOverlays();
        } else if (!activeOwn()) {
            section(page === "layout" ? "Layout" : "Look",
                "This page changes the theme you are using, so switch to one of your own themes on the Start page " +
                "first. Remix a theme you like to make it your own.");
        }
        controls.querySelectorAll("details").forEach((node) => { node.open = opened.has(summaryOf(node)); });
        buildScreens();
    }

    function stopLive() {
        if (live) live.abort();
        live = null;
    }

    async function startLive() {
        if (live) return true;
        const controller = new AbortController();
        live = controller;

        try {
            const response = await MU.fetchAuthed("api/screen/live?raw=1", {signal: controller.signal});
            if (!response.ok || !response.body) throw new Error("");

            previewNote.textContent = t("Live picture of the device screen.");
            captureButton.hidden = true;
            MU.readMultipart(response, (type, body) => {
                if (type !== "image/jpeg") return;
                const url = URL.createObjectURL(new Blob([body], {type}));
                if (screen.src) URL.revokeObjectURL(screen.src);
                screen.src = url;
                screen.hidden = false;
            }).catch(() => {}).finally(() => {
                if (live === controller) live = null;
            });
            return true;
        } catch (_) {
            if (live === controller) live = null;
            return false;
        }
    }

    function refreshPicture(delay) {
        if (live || MU.offline) return;
        clearTimeout(captureTimer);
        captureTimer = setTimeout(capture, delay);
    }

    async function capture() {
        try {
            await api("api/screen", {method: "POST"});
            await new Promise((resolve) => setTimeout(resolve, 700));
            const response = await MU.fetchAuthed(`api/screen/image?ts=${Date.now()}`);
            if (!response.ok) throw new Error("");
            const url = URL.createObjectURL(await response.blob());
            if (screen.src) URL.revokeObjectURL(screen.src);
            screen.src = url;
            screen.hidden = false;
            captureButton.hidden = false;
            previewNote.textContent = t("A new picture is taken at most every 10 seconds. The device itself always " +
                "shows your latest change.");
        } catch (_) {
            screen.hidden = true;
            captureButton.hidden = true;
            previewNote.textContent = t("Turn on Remote View in Web Services to see the device screen here. The " +
                "device itself always shows your changes.");
        }
    }

    async function startPreview() {
        let status = null;
        try {
            status = await api("api/screen?peek=1");
        } catch (_) {
        }
        if (status && status.live && await startLive()) return;
        capture();
    }

    function paintAuth() {
        editable = MU.canManage();
        banner.hidden = editable;
        banner.replaceChildren();
        if (editable) return;

        const unlock = make("button", "btn btn-primary", t("Unlock"));
        unlock.type = "button";
        unlock.addEventListener("click", () => MU.unlock());
        banner.append(make("span", "", t("Unlock the dashboard to make changes. Until then the Theme Lab only shows " +
            "the current settings.")), unlock);
    }

    async function load() {
        try {
            paintAuth();
            if (MU.offline) window.MUOffline.view(target);
            const state = await api("api/studio");
            values = state.values || {};
            themeColours = state.theme || {};
            creating = Boolean(state.creating);
            themes = (state.themes || []).sort((a, b) => a.folder.localeCompare(b.folder));
            if ((state.active || "") !== active) history = history.filter((entry) => entry.values);
            active = state.active || "";
            lab = Object.assign({root: "", path: "", files: [], walls: {}, fonts: {}, fontfiles: [], packages: [],
                credit: "", mediafiles: [], media: {}, shots: [], previews: [], music: [], overlayfiles: [],
                overlays: {}, variants: [], variant: "", lights: {},
                splash: {}, inis: 0, dims: [], devicedim: "", viewdim: "", undo: 0, themeroot: "", themepath: ""}, state.lab || {});
            lab.shots.sort((a, b) => b.localeCompare(a));
            lab.mediafiles.sort((a, b) => a.localeCompare(b));
            lab.packages.sort((a, b) => a.localeCompare(b));
            lab.fontfiles.sort((a, b) => a.localeCompare(b));
            lab.files.sort((a, b) => a.localeCompare(b));
            if (page === "glyphs") await loadGlyphs();
            if (page === "boxart") await loadArt();
            pending = {};
            render();
            paintUndo();
            if (MU.offline) window.MULab.paint(target);
            else startPreview();
        } catch (error) {
            controls.replaceChildren(MU.problem(error.message, load));
        }
    }

    new MutationObserver(() => {
        if (view.hidden) stopLive();
    }).observe(view, {attributes: true, attributeFilter: ["hidden"]});

    undoButton.addEventListener("click", undo);
    captureButton.addEventListener("click", capture);
    MU.onAuthChange(() => {
        if (!view.hidden) load();
    });

    const BATCH_BYTES = 7000;
    const BATCH_LINES = 160;

    function batches(lines) {
        const parts = [[]];
        let bytes = 0;
        lines.forEach((line) => {
            if (parts[parts.length - 1].length >= BATCH_LINES || bytes + line.length > BATCH_BYTES) {
                parts.push([]);
                bytes = 0;
            }
            parts[parts.length - 1].push(line);
            bytes += line.length + 1;
        });
        return parts;
    }

    async function applyAll(requests, status, done) {
        const group = `group=${Date.now()}`;
        if (status) status.textContent = t("Saving...");
        for (const lines of requests) {
            const result = await schemeRequest([...lines, group]).catch(() => "failed");
            if (result === "ok") continue;
            if (status) status.textContent = t("The change could not be saved");
            return false;
        }
        refreshPicture(5000);
        await load();
        showToast(done || t("Saved"));
        return true;
    }

    function batch(lines, status, done, options = {}) {
        const head = ["action=batch", `screen=${options.screen || ""}`, `shared=${options.shared ? 1 : 0}`];
        return applyAll(batches(lines).map((part) => [...head, ...part]), status, done);
    }

    async function readValues(name = "") {
        const result = await schemeRequest(["action=schemeread", `screen=${name}`]).catch(() => "failed");
        const data = result === "ok" ? await api("api/studio/scheme").catch(() => null) : null;
        return data && Object.fromEntries(data.fields.map((field) => [`${field[0]}.${field[1]}`, field[5]]));
    }

    function choice(options, value, onChange) {
        const box = make("select");
        options.forEach(([key, label]) => {
            const option = make("option", "", t(label));
            option.value = key;
            box.append(option);
        });
        box.value = String(value);
        if (box.selectedIndex < 0) box.selectedIndex = 0;
        box.disabled = !editable;
        if (onChange) box.addEventListener("change", () => onChange(box.value));
        return box;
    }

    function action(label, onClick, main) {
        const button = make("button", main ? "btn btn-primary" : "btn", t(label));
        button.type = "button";
        button.disabled = !editable;
        button.addEventListener("click", () => onClick(button));
        return button;
    }

    window.MULab = {
        COLOURS, SOUNDS, WALL_SLOTS, hex, rgb, contrast,
        section, row, details, colourField, choice, action,
        applyAll, batch, split: batches, readValues, sendLabFiles, fontFamily, load, showToast,
        add: (name, build) => { (extras[name] = extras[name] || []).push(build); },
        paint: () => {},
        suggest: () => {},
        state: () => ({lab, colours: themeColours, editable, target, active})
    };

    controls.addEventListener("toggle", (event) => {
        if (!event.target.isConnected || !event.target.matches("details")) return;
        opened[event.target.open ? "add" : "delete"](summaryOf(event.target));
    }, true);

    register("studio", {load, restore: load});
}());
