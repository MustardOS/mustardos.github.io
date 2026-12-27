(() => {
  "use strict";

  const { make, t } = window.MU;
  const lab = window.MULab;
  const { mix, focusText, highlightStyle } = lab.colour;

  const STYLES = [["list", "List"], ["grid", "Grid"], ["carousel", "Carousel"], ["coverflow", "Coverflow"],
    ["bubbles", "Bubbles"], ["orbit", "Orbit"], ["stack", "Card Stack"], ["clock", "Clock"], ["rolodex", "Rolodex"],
    ["dock", "Dock"], ["fan", "Fan"], ["zigzag", "Honeycomb"], ["tiles", "Tiles"], ["sidebar", "Sidebar"],
    ["fluent", "Fluent"], ["spotlight", "Spotlight"], ["banners", "Banners"], ["crossbar", "Cross Bar"],
    ["desktop", "Desktop"], ["tabbar", "Tab Bar"], ["paged", "Paged Row"], ["slices", "Slices"], ["mascot", "Mascot"]];

  const CORNERS = [[0, "Square"], [6, "Slightly Rounded"], [12, "Rounded"], [99, "Fully Round"]];
  const HEIGHTS = [[30, "Slim"], [44, "Normal"], [58, "Tall"]];
  const FILLS = [[0, "Clear"], [120, "See-through"], [255, "Solid"]];
  const HIGHLIGHTS = [["filled", "Filled"], ["faded", "Faded"], ["soft", "See-through"], ["outline", "Outline"],
    ["side", "Side Line"], ["underline", "Underline"], ["text", "Text Only"]];
  const ROW_FILLS = [["none", "None"], ["soft", "See-through"], ["solid", "Solid"]];
  const SHADOWS = [["none", "None"], ["soft", "Soft"], ["strong", "Strong"]];
  const HEADERS = [["centre", "Title in the Middle"], ["left", "Title on the Left"], ["right", "Title on the Right"]];
  const HINTS = [[0, "Left"], [1, "Centre"], [2, "Right"], [5, "Spread Out"]];
  const PRESETS = [
    ["Classic", { rows: 9, corners: 0, spacing: 2, highlight: "filled", header: 44, footer: 44, bars: 255, fill: "none" }],
    ["Compact", { rows: 13, corners: 0, spacing: 0, highlight: "filled", header: 30, footer: 30, bars: 0, fill: "none" }],
    ["Roomy", { rows: 7, corners: 12, spacing: 10, highlight: "filled", header: 58, footer: 44, bars: 0, fill: "none" }],
    ["Pill", { rows: 8, corners: 99, spacing: 6, highlight: "filled", header: 44, footer: 44, bars: 0, fill: "soft" }],
    ["Cards", { rows: 7, corners: 12, spacing: 6, highlight: "filled", header: 44, footer: 44, bars: 0, fill: "solid" }],
    ["Outline", { rows: 8, corners: 12, spacing: 6, highlight: "outline", header: 44, footer: 44, bars: 0, fill: "none" }],
    ["Side Line", { rows: 10, corners: 0, spacing: 2, highlight: "side", header: 44, footer: 44, bars: 120, fill: "none" }],
    ["Plain Text", { rows: 9, corners: 0, spacing: 2, highlight: "text", header: 30, footer: 30, bars: 0, fill: "none" }]
  ];

  const COLOUR = /:#[0-9A-F]{6}$/;
  const VARIANT = /^set=[a-z_]+\.[A-Z_]*(ALPHA|GRADIENT_[A-Z]+|BORDER_SIDE):|^set=[a-z_]+\.[A-Z_]+:#[0-9A-F]{6}$/;
  const BASE = { width: 640, height: 480 };
  let values = {};
  let menu = {};
  let turn = 0;
  let height = 0;

  const number = key => Number(values[key]) || 0;

  function size(dim) {
    const [width, height] = (dim || `${BASE.width}x${BASE.height}`).split("x").map(Number);
    return { width, height, scale: Math.min(width / BASE.width, height / BASE.height) };
  }

  function viewed() {
    const { lab: state, target } = lab.state();
    if (target) return target;
    if (state.viewdim) return state.viewdim;
    return state.dims.includes(state.devicedim) ? state.devicedim : "";
  }

  function based(key) {
    return Math.round(number(key) / size(viewed()).scale);
  }

  function each(key, value) {
    const { lab: state, target } = lab.state();
    if (target) return [`set=${key}:${Math.round(value(size(target)))}`];
    return [`set=/${key}:${Math.round(value(size("")))}`,
      ...state.dims.map(dim => `set=${dim}/${key}:${Math.round(value(size(dim)))}`)];
  }

  const pixels = (key, value) => each(key, ({ scale }) => value * scale);
  const every = (key, value) => [`set=${key}:${value}`];

  function rows(count) {
    const usable = height => height - 92;
    return [...each("misc.CONTENT_ITEM_COUNT", ({ height, scale }) =>
      Math.max(3, count * usable(height / scale) / usable(BASE.height))), ...every("misc.CONTENT_ITEM_HEIGHT", 0)];
  }

  function bars(header, footer) {
    return [...pixels("header.HEADER_HEIGHT", header), ...pixels("footer.FOOTER_HEIGHT", footer),
      ...each("misc.CONTENT_HEIGHT", ({ height, scale }) =>
        height - Math.round(header * scale) - Math.round(footer * scale) - 4)];
  }

  function corners(value) {
    return value === 99 ? every("list.LIST_DEFAULT_RADIUS", 99) : pixels("list.LIST_DEFAULT_RADIUS", value);
  }

  function ink() {
    return { highlight: lab.hex(values["list.LIST_FOCUS_BACKGROUND"]), background: lab.hex(values["background.BACKGROUND"]),
      text: lab.hex(values["list.LIST_DEFAULT_TEXT"]) };
  }

  function highlight(style) {
    const { highlight: main, background, text } = ink();
    const shown = `#${focusText(style, main, background, text)}`;
    const [alpha, side, width] = { filled: [255, 0, 5], faded: [255, 0, 5], soft: [90, 0, 5], outline: [0, 15, 2],
      side: [40, 4, 5], underline: [0, 1, 3], text: [0, 0, 5] }[style];
    const faded = style === "faded";
    return [...every("list.LIST_FOCUS_BACKGROUND_ALPHA", alpha), ...every("list.LIST_FOCUS_BORDER_SIDE", side),
      ...pixels("list.LIST_DEFAULT_BORDER_WIDTH", width), ...pixels("list.LIST_FOCUS_BORDER_WIDTH", width),
      ...every("list.LIST_FOCUS_INDICATOR", `#${main}`),
      ...every("list.LIST_FOCUS_INDICATOR_ALPHA", side ? 255 : 0),
      ...every("list.LIST_FOCUS_GRADIENT_DIRECTION", faded ? 2 : 0), ...every("list.LIST_FOCUS_GRADIENT_START", faded ? 60 : 255),
      ...every("list.LIST_FOCUS_GRADIENT_STOP", 255), ...every("list.LIST_FOCUS_TEXT", shown),
      ...every("list.LIST_FOCUS_GLYPH_RECOLOUR", shown)];
  }

  function rowFill(style) {
    const { background, text } = ink();
    const [paint, alpha] = { none: [background, 0], soft: [text, 24], solid: [mix(background, text, 0.12), 255] }[style];
    return [...every("list.LIST_DEFAULT_BACKGROUND", `#${paint}`), ...every("list.LIST_DEFAULT_BACKGROUND_ALPHA", alpha),
      ...every("list.LIST_DEFAULT_INDICATOR_ALPHA", 0)];
  }

  function shadow(style) {
    const [alpha, distance] = { none: [0, 0], soft: [120, 1], strong: [255, 2] }[style];
    return ["DEFAULT", "FOCUS"].flatMap(state => [
      ...every(`list.LIST_${state}_SHADOW_ALPHA`, state === "FOCUS" ? Math.round(alpha * 0.4) : alpha),
      ...every(`list.LIST_${state}_SHADOW_X_OFFSET`, distance), ...every(`list.LIST_${state}_SHADOW_Y_OFFSET`, distance)]);
  }

  function header(place) {
    const [title, clock, status] = { centre: [2, 1, 1], left: [1, 2, 1], right: [3, 2, 0] }[place];
    return [...every("header.HEADER_TEXT_ALIGN", title), ...every("date.DATETIME_ALIGN", clock), ...every("status.ALIGN", status),
      ...["header", "date", "status"].flatMap(section => [...every(`${section}.PADDING_LEFT`, 12), ...every(`${section}.PADDING_RIGHT`, 12)])];
  }

  function boxes(radius) {
    const inner = Math.max(0, Math.round(radius * 0.6));
    return ["dialogue.DIALOGUE_RADIUS_MAIN", "help.HELP_RADIUS", "keyboard.OSK_RADIUS"].flatMap(key => every(key, radius))
      .concat(["dialogue.DIALOGUE_RADIUS_SELECTED", "keyboard.OSK_ITEM_RADIUS"].flatMap(key => every(key, inner)));
  }

  function requests(lines, screen) {
    const own = lab.state().lab.variant ? lines.filter(line => VARIANT.test(line)) : [];
    const kept = own.length ? lines.filter(line => !COLOUR.test(line)) : lines;
    return [[kept, 1], [own, 0]].flatMap(([part, shared]) => part.length
      ? lab.split(part).map(some => ["action=batch", `screen=${screen}`, `shared=${shared}`, ...some]) : []);
  }

  function preset(look) {
    return [...rows(look.rows), ...corners(look.corners), ...pixels("misc.CONTENT_ITEM_SPACING", look.spacing),
      ...highlight(look.highlight), ...rowFill(look.fill), ...bars(look.header, look.footer),
      ...every("header.HEADER_BACKGROUND_ALPHA", look.bars), ...every("footer.FOOTER_BACKGROUND_ALPHA", look.bars),
      ...boxes(Math.min(look.corners, 12))];
  }

  function picture(look) {
    const node = make("span", "studio-layout");
    const { highlight: main, background, text } = ink();
    const shown = focusText(look.highlight, main, background, text);
    const shade = lab.hex(values["header.HEADER_BACKGROUND"]);
    node.style.background = `#${background}`;
    const count = Math.round(look.rows * 0.7);
    const bar = height => {
      const line = make("span", "studio-layout-bar");
      line.style.flex = `0 0 ${height / 5}%`;
      if (look.bars) line.style.background = `rgb(${lab.rgb(shade).join(" ")} / ${look.bars / 255})`;
      return line;
    };
    const list = make("span", "studio-layout-list");
    list.style.gap = `${Math.max(1, look.spacing / 2.5)}px`;
    for (let index = 0; index < count; index++) {
      const line = make("span", "studio-layout-row");
      const word = make("span");
      const chosen = index === 1;
      word.style.background = `#${chosen ? shown : text}`;
      word.style.width = `${[46, 34, 52, 40][index % 4]}%`;
      line.style.borderRadius = `${Math.min(look.corners, 20) / 2.2}px`;
      if (chosen && look.highlight === "filled") line.style.background = `#${main}`;
      if (chosen && look.highlight === "outline") line.style.boxShadow = `inset 0 0 0 1.5px #${main}`;
      if (chosen && look.highlight === "side") line.style.boxShadow = `inset 3px 0 0 #${main}`;
      if (!chosen && look.fill !== "none") line.style.background = `#${mix(background, text, look.fill === "solid" ? 0.12 : 0.08)}`;
      line.append(word);
      list.append(line);
    }
    node.append(bar(look.header), list, bar(look.footer));
    return node;
  }

  function nearest(options, value, near) {
    const found = options.find(([option]) => Math.abs(option - value) <= near);
    return found ? found[0] : "";
  }

  function build(place) {
    const { target } = lab.state();
    const status = make("p", "note");
    const save = (lines, screen = "") => lab.applyAll(requests(lines, screen), status, t("Saved"));

    const pick = (label, options, current, lines, help) => {
      const known = options.some(([value]) => String(value) === String(current));
      const list = known ? options : [["", "Custom"], ...options];
      return lab.row(label, lab.choice(list, known ? current : "", value => {
        if (value === "") return;
        const chosen = options.find(([option]) => String(option) === value)[0];
        save(lines(chosen));
      }), help);
    };

    const { box: quick, rows: tiles } = lab.section("Quick Layouts",
      "Set the shape of every list at once, then change any part of it below. Your colours stay as they are.");
    tiles.className = "studio-tiles";
    PRESETS.forEach(([name, look]) => {
      const tile = make("button", "studio-tile");
      tile.type = "button";
      tile.disabled = !lab.state().editable;
      tile.append(picture(look), make("span", "", t(name)));
      tile.addEventListener("click", () => save(preset(look)));
      tiles.append(tile);
    });
    quick.append(status);

    const area = Math.max(3, Math.round(number("misc.CONTENT_ITEM_COUNT") * (BASE.height - 92)
      / (size(viewed()).height / size(viewed()).scale - 92)));
    const lists = lab.section("Lists");
    const counts = [];
    for (let count = 5; count <= 14; count++) counts.push([count, String(count)]);
    const fade = number("list.LIST_DEFAULT_SHADOW_ALPHA") < 10 || !(number("list.LIST_DEFAULT_SHADOW_X_OFFSET")
      || number("list.LIST_DEFAULT_SHADOW_Y_OFFSET")) ? "none" : number("list.LIST_DEFAULT_SHADOW_ALPHA") < 180 ? "soft" : "strong";
    const filled = number("list.LIST_DEFAULT_BACKGROUND_ALPHA");
    lists.rows.append(
      pick("Rows on Screen", counts, area, rows, target ? "" : "Taller screens show more rows at the same size."),
      pick("Row Corners", CORNERS, based("list.LIST_DEFAULT_RADIUS") > 24 ? 99 : nearest(CORNERS, based("list.LIST_DEFAULT_RADIUS"), 3), corners),
      pick("Highlight", HIGHLIGHTS, highlightStyle(values), highlight),
      pick("Row Background", ROW_FILLS, filled < 5 ? "none" : filled < 200 ? "soft" : "solid", rowFill),
      pick("Space Between Rows", [[0, "None"], [2, "Small"], [6, "Medium"], [10, "Large"]],
        nearest([[0], [2], [6], [10]], based("misc.CONTENT_ITEM_SPACING"), 1), value => pixels("misc.CONTENT_ITEM_SPACING", value)),
      pick("Text Shadow", SHADOWS, fade, shadow));

    const { node: more, rows: extra } = lab.details("More list options");
    extra.append(
      pick("List Glyphs", [[255, "Shown"], [0, "Hidden"]], number("list.LIST_DEFAULT_GLYPH_ALPHA") ? 255 : 0, value =>
        [...every("list.LIST_DEFAULT_GLYPH_ALPHA", value), ...every("list.LIST_FOCUS_GLYPH_ALPHA", value)]),
      pick("Space Before Text", [[5, "Small"], [16, "Medium"], [32, "Large"]],
        nearest([[5], [16], [32]], based("list.LIST_DEFAULT_GLYPH_PAD_LEFT"), 3), value => pixels("list.LIST_DEFAULT_GLYPH_PAD_LEFT", value)),
      pick("Fade Away", [[0, "Off"], [8, "A Little"], [16, "A Lot"]], nearest([[0], [8], [16]], number("list.LIST_FADE"), 2),
        value => every("list.LIST_FADE", value), "Rows fade the further they are from the highlighted one."),
      pick("Turn", [[0, "Off"], [18, "Left Side Closer"], [-18, "Right Side Closer"]],
        nearest([[0], [18], [-18]], number("list.LIST_ROTATE_Y"), 6), value => every("list.LIST_ROTATE_Y", value)),
      pick("Lean", [[0, "Off"], [18, "Bottom Closer"], [-18, "Top Closer"]],
        nearest([[0], [18], [-18]], number("list.LIST_ROTATE_X"), 6), value => every("list.LIST_ROTATE_X", value)),
      pick("Art Corners", CORNERS.slice(0, 3), nearest(CORNERS, based("image_list.IMAGE_LIST_RADIUS"), 3), value =>
        [...pixels("image_list.IMAGE_LIST_RADIUS", value), ...pixels("image_list.IMAGE_PREVIEW_RADIUS", value)]));
    lists.box.append(more);

    const head = based("header.HEADER_HEIGHT");
    const foot = based("footer.FOOTER_HEIGHT");
    const title = { 1: "left", 2: "centre", 3: "right" }[number("header.HEADER_TEXT_ALIGN")];
    const clocked = { left: 2, centre: 1, right: 2 }[title] === number("date.DATETIME_ALIGN");
    const edges = lab.section("Header and Footer");
    edges.rows.append(
      pick("Header Height", HEIGHTS, nearest(HEIGHTS, head, 3), value => bars(value, foot)),
      pick("Footer Height", HEIGHTS, nearest(HEIGHTS, foot, 3), value => bars(head, value)),
      pick("Header Background", FILLS, nearest(FILLS, number("header.HEADER_BACKGROUND_ALPHA"), 50),
        value => every("header.HEADER_BACKGROUND_ALPHA", value)),
      pick("Footer Background", FILLS, nearest(FILLS, number("footer.FOOTER_BACKGROUND_ALPHA"), 50),
        value => every("footer.FOOTER_BACKGROUND_ALPHA", value)),
      pick("Header Arrangement", HEADERS, clocked ? title : "", header, "Moves the title, the clock and the status icons together."),
      pick("Button Hints", HINTS, number("navigation.ALIGNMENT") === 255 ? 0 : number("navigation.ALIGNMENT"),
        value => every("navigation.ALIGNMENT", value)));

    const other = lab.section("Menus and Boxes");
    const style = String(menu["misc.MENU_STYLE_NAME"] || "");
    other.rows.append(
      lab.row("Main Menu Style", lab.choice([["", "Theme's Own"], ...STYLES], style, value =>
        save([`set=misc.MENU_STYLE_NAME:${value}`], "muxlaunch"))),
      pick("Box Corners", CORNERS.slice(0, 3), nearest(CORNERS, based("dialogue.DIALOGUE_RADIUS_MAIN"), 4), boxes,
        "The corners of dialogues, help and the keyboard."),
      pick("Dim Behind Dialogues", [[0, "Off"], [128, "Soft"], [200, "Strong"]],
        nearest([[0], [128], [200]], number("dialogue.DIALOGUE_DIM_ALPHA"), 40), value => every("dialogue.DIALOGUE_DIM_ALPHA", value)));
    other.box.append(make("p", "note", t("The device shows the Main Menu Style while Main Menu Style in Customisation, Main " +
      "Menu Adjustments is set to Original.")));
    place();
  }

  lab.add("layout", async () => {
    const mine = ++turn;
    const { box } = lab.section("Quick Layouts", "Reading the theme's layout...");
    const controls = box.parentElement;
    controls.style.minHeight = `${height}px`;
    const [shared, launch] = [await lab.readValues(""), await lab.readValues("muxlaunch")];
    if (mine !== turn || !box.isConnected) {
      if (mine === turn) controls.style.minHeight = "";
      return;
    }
    if (!shared || !launch) {
      box.querySelector(".note").textContent = t("The theme's layout could not be read. Choose another page and come back to try again.");
      return;
    }
    values = shared;
    menu = launch;
    build(() => box.remove());
    controls.style.minHeight = "";
    height = controls.offsetHeight;
  });

  lab.layouts = { PRESETS, preset, set: next => { values = next; } };
})();
