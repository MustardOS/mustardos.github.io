(() => {
  "use strict";

  const { make, t } = window.MU;
  const lab = window.MULab;
  const { parts, colour, focusText, highlightStyle, palette } = lab.colour;

  const PALETTES = [
    ["MustardOS", "003087", "001844", "E8E8E8", "E8E8E8"], ["Mustard", "2A2108", "120E03", "F7C518", "FFF8E0"],
    ["Ketchup", "3A0D12", "1C0508", "FF5C4D", "FFF1EC"], ["Paprika", "2B1710", "140A06", "FF8A3C", "FFF3EA"],
    ["Wasabi", "10301C", "07170D", "A8E05F", "F2FFE9"], ["Seaweed", "06302F", "021615", "3FE0C5", "E9FFFB"],
    ["Blueberry", "1B1F4B", "0C0E26", "8FA8FF", "EEF1FF"], ["Grape", "2E1245", "160722", "D78BFF", "F8EDFF"],
    ["Liquorice", "000000", "000000", "D9D9D9", "F2F2F2"], ["Vanilla", "FFF6DC", "F3E3B4", "A85F00", "2B2208"],
    ["Peppermint", "EAF8F1", "CDEBDD", "12704B", "0E2A1F"], ["Lavender", "F1EEFB", "DAD2F3", "5B3FCB", "1E1838"]
  ].map(([name, background, bottom, highlight, text]) => [name, { background, bottom, highlight, text }]);

  const KEPT = ["list.LIST_FOCUS_BACKGROUND_ALPHA", "header.HEADER_BACKGROUND_ALPHA", "footer.FOOTER_BACKGROUND_ALPHA"];
  const CODE = /^(?:[0-9A-F]{6}-){20}[0-9A-F]{6}$/;
  const ROLES = Object.keys(palette(PALETTES[0][1]));

  const draft = { colour: "", light: "dark", match: "same", seeds: null };

  function seedsFrom({ colour: picked, light, match }) {
    const { strength, hue } = parts(picked);
    const dark = light === "dark";
    const turned = match === "opposite" ? hue + 180 : match === "near" ? hue + 50 : hue;
    const amount = match === "grey" ? 0 : Math.max(0.035, Math.min(0.09, strength * 0.6));
    return {
      background: colour(dark ? 0.27 : 0.965, dark ? amount : amount * 0.35, turned),
      bottom: colour(dark ? 0.17 : 0.91, dark ? amount * 0.7 : amount * 0.6, turned),
      highlight: colour(dark ? Math.max(0.72, parts(picked).light) : Math.min(0.5, parts(picked).light), strength, hue),
      text: colour(dark ? 0.97 : 0.22, match === "grey" ? 0 : 0.012, turned)
    };
  }

  function swatch({ background, bottom, highlight, text }) {
    const box = make("span", "studio-swatch");
    const paints = palette({ background, bottom, highlight, text });
    box.style.background = `#${background}`;
    [["header_background", "header_text"], ["", "text"], ["highlight", "highlight_text"], ["", "text"]].forEach(([fill, ink]) => {
      const line = make("span", "studio-swatch-row");
      const word = make("span");
      if (fill) line.style.background = `#${paints[fill]}`;
      word.style.background = `#${paints[ink]}`;
      line.append(word);
      box.append(line);
    });
    return box;
  }

  async function use(colours, status, name) {
    status.textContent = t("Saving...");
    const values = await lab.readValues("");
    if (!values) {
      status.textContent = t("The change could not be saved");
      return;
    }
    const lines = lab.COLOURS.map(([role]) => `colour=${role}:${colours[role]}`);
    lines.push(`set=background.BACKGROUND_GRADIENT_COLOR:#${colours.background_bottom}`,
      ...KEPT.map(key => `set=${key}:${values[key]}`));
    const style = highlightStyle(values);
    if (style !== "filled" && style !== "faded") {
      const ink = focusText(style, colours.highlight, colours.background, colours.text);
      lines.push(`set=list.LIST_FOCUS_TEXT:#${ink}`, `set=list.LIST_FOCUS_GLYPH_RECOLOUR:#${ink}`);
    }
    await lab.batch(lines, status, name ? t("%s palette saved", name) : t("Palette saved"));
  }

  async function fromPicture(file) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 64;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, 64, 64);
      const pixels = ctx.getImageData(0, 0, 64, 64).data;
      const groups = new Map();
      for (let at = 0; at < pixels.length; at += 4) {
        if (pixels[at + 3] < 128) continue;
        const key = (pixels[at] >> 5 << 6) | (pixels[at + 1] >> 5 << 3) | pixels[at + 2] >> 5;
        const group = groups.get(key) || { count: 0, sum: [0, 0, 0] };
        group.count++;
        group.sum = group.sum.map((value, channel) => value + pixels[at + channel]);
        groups.set(key, group);
      }
      const found = [...groups.values()].map(({ count, sum }) => {
        const picked = sum.map(value => Math.round(value / count).toString(16).padStart(2, "0")).join("");
        return { count, picked, ...parts(picked) };
      }).sort((a, b) => b.count - a.count);
      if (!found.length) return null;

      const main = found[0];
      const vivid = [...found].sort((a, b) => b.strength * b.count ** 0.35 - a.strength * a.count ** 0.35)[0];
      const base = seedsFrom({ colour: vivid.picked, light: draft.light, match: "same" });
      const dark = draft.light === "dark";
      const amount = Math.min(main.strength, dark ? 0.08 : 0.03);
      return { ...base, background: colour(dark ? 0.27 : 0.965, amount, main.hue), bottom: colour(dark ? 0.17 : 0.91, amount, main.hue) };
    } catch (error) {
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function buildMaker(status) {
    const { node, rows } = lab.details("Make your own palette");
    const { colours } = lab.state();
    if (!draft.colour) draft.colour = lab.hex(colours.highlight) || "F7C518";

    const sample = make("span", "studio-sample");
    const paint = seeds => {
      draft.seeds = seeds || seedsFrom(draft);
      sample.replaceChildren(swatch(draft.seeds));
    };
    const main = lab.colourField(draft.colour, value => {
      draft.colour = value;
      paint();
    });
    const light = lab.choice([["dark", "Dark"], ["light", "Light"]], draft.light, value => {
      draft.light = value;
      paint();
    });
    const match = lab.choice([["same", "The Same Colour"], ["near", "A Nearby Colour"], ["opposite", "The Opposite Colour"],
      ["grey", "Grey"]], draft.match, value => {
      draft.match = value;
      paint();
    });
    rows.append(lab.row("Main Colour", main), lab.row("Brightness", light), lab.row("Background From", match));

    const picker = make("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.hidden = true;
    picker.addEventListener("change", async () => {
      const [file] = picker.files;
      picker.value = "";
      const seeds = file && await fromPicture(file);
      if (seeds) paint(seeds);
      else if (file) status.textContent = t("That picture could not be read");
    });

    const shuffle = () => {
      const pick = list => list[Math.floor(Math.random() * list.length)];
      draft.colour = colour(0.78, 0.17, Math.random() * 360);
      draft.match = pick(["same", "near", "opposite"]);
      main.value = `#${draft.colour.toLowerCase()}`;
      match.value = draft.match;
      paint();
    };

    const actions = make("div", "studio-actions");
    actions.append(lab.action("Use These Colours", () => use(palette(draft.seeds), status), true),
      lab.action("Shuffle", shuffle), lab.action("From a Picture", () => picker.click()), picker);
    const wrap = make("div", "studio-maker");
    const side = make("div", "studio-maker-side");
    side.append(rows, actions);
    wrap.append(sample, side);
    node.append(wrap);
    paint(draft.seeds);
    return node;
  }

  function buildShare(status) {
    const { node, rows } = lab.details("Share a palette");
    const { colours } = lab.state();
    const input = make("input");
    input.type = "text";
    input.value = ROLES.map(role => lab.hex(colours[role]) || lab.hex(colours.background)).join("-");
    input.spellcheck = false;
    const copy = async () => {
      input.select();
      try {
        await navigator.clipboard.writeText(input.value);
        status.textContent = t("Palette code copied");
      } catch (error) {
        document.execCommand("copy");
      }
    };
    const apply = () => {
      const code = input.value.trim().toUpperCase().replace(/#/g, "").replace(/[\s,]+/g, "-");
      if (!CODE.test(code)) {
        status.textContent = t("That is not a palette code");
        return;
      }
      const list = code.split("-");
      use(Object.fromEntries(ROLES.map((role, index) => [role, list[index]])), status);
    };
    const actions = make("div", "studio-actions");
    actions.append(lab.row("Palette Code", input), lab.action("Copy", copy), lab.action("Use This Code", apply));
    rows.remove();
    node.append(make("p", "note", t("Send this code to somebody else to share your colours, or paste one here to use it.")), actions);
    return node;
  }

  lab.add("look", () => {
    const { box, rows } = lab.section("Palettes",
      "Change every colour at once. Your layout, pictures and fonts stay as they are.");
    const status = make("p", "note");
    rows.className = "studio-tiles";
    PALETTES.forEach(([name, seeds]) => {
      const tile = make("button", "studio-tile");
      tile.type = "button";
      tile.disabled = !lab.state().editable;
      tile.append(swatch(seeds), make("span", "", name));
      tile.addEventListener("click", () => use(palette(seeds), status, name));
      rows.append(tile);
    });
    box.append(status, buildMaker(status), buildShare(status));
  });

  lab.palettes = { PALETTES, seedsFrom };
})();
