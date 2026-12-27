(() => {
  "use strict";

  const { el, make, t } = window.MU;
  const lab = window.MULab;
  const drawing = el("studio-drawing");
  const note = el("studio-preview-note");
  const pictures = new Map();
  const fonts = new Map();

  const SCREENS = [["muxlaunch", "Main Menu"], ["muxplore", "Explore"], ["muxconfig", "Settings"],
    ["dialogue", "Dialogue"], ["help", "Help"], ["keyboard", "Keyboard"]];
  const TITLES = { muxlaunch: "MAIN MENU", muxplore: "EXPLORE", muxconfig: "CONFIGURATION" };
  const MENU = [["explore", "Explore"], ["collection", "Collections"], ["history", "History"], ["apps", "Applications"],
    ["info", "Information"], ["config", "Configuration"], ["reboot", "Reboot"], ["shutdown", "Shutdown"]];
  const LISTS = {
    muxlaunch: MENU,
    muxplore: ["Arcade", "Atari 2600", "Game Boy", "Game Boy Advance", "Game Gear", "Mega Drive", "Neo Geo",
      "Nintendo 64", "PICO-8", "PlayStation", "Super Nintendo", "WonderSwan"].map(name => ["folder", name]),
    muxconfig: [["general", "General Settings"], ["theme", "Theme Picker"], ["custom", "Customisation"],
      ["connect", "Connectivity"], ["interface", "Interface Options"], ["access", "Accessibility"],
      ["storage", "Storage"], ["power", "Power Settings"], ["colour", "Colour Settings"], ["backup", "Backup Manager"]]
  };
  const HINTS = {
    muxlaunch: [["a", "Select"]],
    muxplore: [["a", "Open"], ["b", "Back"], ["x", "Refresh"], ["menu", "Info"]],
    muxconfig: [["a", "Select"], ["b", "Back"]]
  };
  const KEYS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

  let screen = "muxlaunch";
  let picked = false;
  let turn = 0;

  async function bytes(root, path) {
    const response = await window.MUOffline.respond(`api/files/${root}/download/${path.split("/").map(encodeURIComponent).join("/")}`);
    return response.ok ? response : null;
  }

  async function picture(root, path) {
    if (!path) return null;
    const source = root === "package" ? window.MUOffline.files().get(path) : path;
    const known = pictures.get(`${root}/${path}`);
    if (known && known.source === source) return known.image;

    const response = await bytes(root, path);
    let image = null;
    if (response) {
      let blob = await response.blob();
      if (/\.svg$/i.test(path)) {
        const text = await blob.text();
        const box = /viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/.exec(text);
        const sized = /<svg[^>]*\swidth="[\d.]+(px)?"/.test(text) || !box ? text
          : text.replace(/<svg/, `<svg width="${box[1]}" height="${box[2]}"`);
        blob = new Blob([sized], { type: "image/svg+xml" });
      }
      const url = URL.createObjectURL(blob);
      image = new Image();
      image.src = url;
      await image.decode().catch(() => { image = null; });
      URL.revokeObjectURL(url);
    }
    pictures.set(`${root}/${path}`, { source, image });
    return image;
  }

  async function family(slot) {
    const path = window.MUOffline.font(slot);
    if (!path) return '"Noto Sans", sans-serif';
    const source = window.MUOffline.files().get(path);
    const known = [...fonts.values()].find(font => font.source === source);
    if (known) return known.name;
    const name = `lab-theme-${fonts.size}`;
    let list = `"${name}", "Noto Sans", sans-serif`;
    try {
      document.fonts.add(await new FontFace(name, source.slice().buffer).load());
    } catch (error) {
      list = '"Noto Sans", sans-serif';
    }
    fonts.set(name, { source, name: list });
    return list;
  }

  function colour(value, alpha = 255) {
    const parts = lab.rgb(value) || [0, 0, 0];
    return `rgb(${parts.join(" ")} / ${Math.max(0, Math.min(255, Number(alpha))) / 255})`;
  }

  function pen(canvas, v) {
    const ctx = canvas.getContext("2d");

    function shape(x, y, w, h, radius) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, Math.max(0, Math.min(radius || 0, w / 2, h / 2)));
    }

    function box(x, y, w, h, { fill, alpha = 255, radius = 0, end, direction = 0, start = 0, stop = 255 }) {
      if (!(alpha > 0) || w <= 0 || h <= 0) return;
      shape(x, y, w, h, radius);
      if (end && direction) {
        const paint = direction === 1 ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
        const from = Math.max(0, Math.min(255, start)) / 255;
        paint.addColorStop(from, colour(fill, alpha));
        paint.addColorStop(Math.max(from, Math.min(255, stop) / 255), colour(end, alpha));
        ctx.fillStyle = paint;
      } else {
        ctx.fillStyle = colour(fill, alpha);
      }
      ctx.fill();
    }

    function border(x, y, w, h, { side, width, stroke, alpha = 255, radius = 0 }) {
      if (!(width > 0) || !(alpha > 0) || !side) return;
      ctx.save();
      shape(x, y, w, h, radius);
      ctx.clip();
      if (side === 15) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, Math.min(radius, h / 2));
        ctx.roundRect(x + width, y + width, w - width * 2, h - width * 2, Math.max(0, Math.min(radius, h / 2) - width));
        ctx.fillStyle = colour(stroke, alpha);
        ctx.fill("evenodd");
      } else {
        ctx.fillStyle = colour(stroke, alpha);
        if (side & 1) ctx.fillRect(x, y + h - width, w, width);
        if (side & 2) ctx.fillRect(x, y, w, width);
        if (side & 4) ctx.fillRect(x, y, width, h);
        if (side & 8) ctx.fillRect(x + w - width, y, width, h);
      }
      ctx.restore();
    }

    function shade(x, y, w, h, radius, { fill, width: soft, x: across, y: down }) {
      if (!(soft > 0)) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, canvas.width, canvas.height);
      ctx.roundRect(x, y, w, h, Math.max(0, Math.min(radius || 0, w / 2, h / 2)));
      ctx.clip("evenodd");
      ctx.shadowColor = colour(fill);
      ctx.shadowBlur = soft;
      ctx.shadowOffsetX = across;
      ctx.shadowOffsetY = down;
      ctx.fillStyle = "#000";
      shape(x, y, w, h, radius);
      ctx.fill();
      ctx.restore();
    }

    function width(text, font) {
      ctx.font = font;
      return ctx.measureText(text).width;
    }

    function text(words, x, y, { font, fill, alpha = 255, align = "left", shadow, limit }) {
      ctx.font = font;
      let shown = words;
      while (limit && shown.length > 1 && ctx.measureText(shown).width > limit) {
        shown = `${shown.replace(/…$/, "").slice(0, -1).trimEnd()}…`;
      }
      const size = ctx.measureText(shown);
      const base = y + (size.fontBoundingBoxAscent - size.fontBoundingBoxDescent) / 2;
      ctx.textAlign = align;
      if (shadow && shadow.alpha > 1 && (shadow.x || shadow.y)) {
        ctx.fillStyle = colour(shadow.fill, shadow.alpha * alpha / 255);
        ctx.fillText(shown, x + shadow.x, base + shadow.y);
      }
      ctx.fillStyle = colour(fill, alpha);
      ctx.fillText(shown, x, base);
      return size.width;
    }

    function glyph(image, x, y, size, { fill, tint = 255, alpha = 255 }) {
      if (!image || !(alpha > 0) || size <= 0) return 0;
      const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
      const w = Math.max(1, Math.round(image.naturalWidth * scale));
      const h = Math.max(1, Math.round(image.naturalHeight * scale));
      const copy = document.createElement("canvas");
      copy.width = w;
      copy.height = h;
      const side = copy.getContext("2d");
      side.drawImage(image, 0, 0, w, h);
      side.globalCompositeOperation = "source-atop";
      side.fillStyle = colour(fill, tint);
      side.fillRect(0, 0, w, h);
      ctx.globalAlpha = alpha / 255;
      ctx.drawImage(copy, x, y - h / 2);
      ctx.globalAlpha = 1;
      return w;
    }

    return { ctx, box, border, shade, text, glyph, width, v };
  }

  function layoutOf(v, size) {
    const n = key => Number(v[key]) || 0;
    const header = n("header.HEADER_HEIGHT");
    const footer = n("footer.FOOTER_HEIGHT");
    const spacing = n("misc.CONTENT_ITEM_SPACING");
    const height = Math.min(n("misc.CONTENT_HEIGHT"), size.height);
    let count = Math.max(1, n("misc.CONTENT_ITEM_COUNT"));
    let row = n("misc.CONTENT_ITEM_HEIGHT");
    let panel;
    if (row > 0) {
      panel = row + spacing;
      count = Math.max(1, Math.trunc(height / panel));
    } else {
      panel = Math.trunc(height / count);
      row = panel - spacing;
    }
    return { header, footer, spacing, count, row, panel, width: n("misc.CONTENT_WIDTH") || size.width,
      top: header + 2 + n("misc.CONTENT_PADDING_TOP") };
  }

  const sizeOf = font => Number(/(\d+)px/.exec(font)[1]);

  function fontFor(v, size, slot, names) {
    const usual = { 1024: 32, 1280: 30, 1920: 36 }[size.width] || 20;
    return `500 ${Number(v[`font.FONT_${slot.toUpperCase()}_SIZE`]) || usual}px ${names[slot]}`;
  }

  async function background(p, v, size, name) {
    const n = key => Number(v[key]) || 0;
    p.ctx.fillStyle = "#000";
    p.ctx.fillRect(0, 0, size.width, size.height);
    p.box(0, 0, size.width, size.height, { fill: v["background.BACKGROUND"], alpha: n("background.BACKGROUND_ALPHA"),
      end: v["background.BACKGROUND_GRADIENT_COLOR"], direction: n("background.BACKGROUND_GRADIENT_DIRECTION"),
      start: n("background.BACKGROUND_GRADIENT_START"), stop: n("background.BACKGROUND_GRADIENT_STOP") });
    const path = window.MUOffline.picture([`image/wall/${name}.png`, `image/wall/${name}.svg`, "image/wall/default.png",
      "image/wall/default.svg", "image/wall.png", "image/wall.svg"]);
    const wall = await picture("package", path);
    if (wall) p.ctx.drawImage(wall, (size.width - wall.naturalWidth) / 2, (size.height - wall.naturalHeight) / 2);
    return Boolean(window.MUOffline.picture([`image/wall/${name}.mp4`, "image/background.mp4"]));
  }

  async function header(p, v, size, l, title, names) {
    const n = key => Number(v[key]) || 0;
    const middle = l.header / 2 + n("font.FONT_HEADER_PAD_TOP") - n("font.FONT_HEADER_PAD_BOTTOM");
    p.box(0, 0, size.width, l.header, { fill: v["header.HEADER_BACKGROUND"], alpha: n("header.HEADER_BACKGROUND_ALPHA") });
    const font = fontFor(v, size, "header", names);
    const place = (words, align, left, right, fill, alpha) => {
      const at = { 2: ["center", (size.width + left - right) / 2], 3: ["right", size.width - right] }[align] || ["left", left];
      p.text(words, at[1], middle, { font, fill, alpha, align: at[0] });
    };
    place(title, n("header.HEADER_TEXT_ALIGN"), n("header.PADDING_LEFT"), n("header.PADDING_RIGHT"), v["header.HEADER_TEXT"],
      n("header.HEADER_TEXT_ALPHA"));
    place("12:00", n("date.DATETIME_ALIGN"), n("date.PADDING_LEFT"), n("date.PADDING_RIGHT"), v["date.DATETIME_TEXT"],
      n("date.DATETIME_ALPHA"));

    const px = n("glyph.HEADER") > 0 ? n("glyph.HEADER") : Math.trunc(l.row * 3 / 4);
    const icons = await Promise.all([["network_active", v["network.NETWORK_ACTIVE"]], ["capacity_80", v["battery.BATTERY_NORMAL"]]]
      .map(async ([name, fill]) => {
        const found = window.MUOffline.glyph("header", name);
        return [await picture(found.root, found.path), fill];
      }));
    const total = icons.length * (px + 6);
    const align = n("status.ALIGN");
    const left = align === 0 ? n("status.PADDING_LEFT") : align === 2 ? (size.width - total) / 2
      : size.width - total - n("status.PADDING_RIGHT");
    icons.forEach(([image, fill], index) => p.glyph(image, left + 6 + index * (px + 6), l.header / 2, px, { fill }));
  }

  async function hints(p, v, size, names, list, y, height, room) {
    const n = key => Number(v[key]) || 0;
    const px = n("glyph.FOOTER") > 0 ? n("glyph.FOOTER") : Math.trunc(n("footer.FOOTER_HEIGHT") * 3 / 4);
    const gap = n("navigation.SPACING");
    const font = fontFor(v, size, "footer", names);
    const parts = await Promise.all(list.map(async ([name, label]) => {
      const key = `navigation.NAV_${name.toUpperCase()}`;
      const found = window.MUOffline.glyph("footer", name);
      return { key, label, image: await picture(found.root, found.path), wide: gap + px + 6 + p.width(label, font) + gap };
    }));
    const total = parts.reduce((sum, part) => sum + part.wide, 0);
    const align = n("navigation.ALIGNMENT");
    let x = 12;
    let between = 0;
    if (align === 1) x = (size.width - total) / 2;
    if (align === 2) x = size.width - total - 12;
    if (align >= 3 && align <= 5) {
      const spare = size.width - total;
      between = align === 3 ? spare / parts.length : align === 4 ? spare / Math.max(1, parts.length - 1) : spare / (parts.length + 1);
      x = align === 3 ? between / 2 : align === 4 ? 0 : between;
    }
    if (room) x = room[0] + (room[1] - total) / 2;
    parts.forEach(({ key, label, image, wide }) => {
      p.glyph(image, x + gap, y + height / 2, px, { fill: v[`${key}_GLYPH`], tint: n(`${key}_GLYPH_RECOLOUR_ALPHA`),
        alpha: n(`${key}_GLYPH_ALPHA`) });
      p.text(label, x + gap + px + 6, y + height / 2, { font, fill: v[`${key}_TEXT`], alpha: n(`${key}_TEXT_ALPHA`) });
      x += wide + between;
    });
  }

  function tilted(source, target, l, v, size) {
    const n = key => Number(v[key]) || 0;
    const turnBy = n("list.LIST_ROTATE_Y") * Math.PI / 180;
    const leanBy = n("list.LIST_ROTATE_X") * Math.PI / 180;
    if (!turnBy && !leanBy) {
      target.drawImage(source, 0, 0);
      return;
    }
    const depth = n("list.LIST_PERSPECTIVE") || size.width * 2;
    const height = l.panel * l.count;
    const strip = (from, to, vertical) => {
      const middle = l.top + height / 2;
      if (vertical) {
        for (let x = 0; x < size.width; x += 2) {
          const away = (turnBy > 0 ? x : size.width - x) * Math.sin(Math.abs(turnBy));
          const scale = depth / (depth + away);
          const at = (turnBy > 0 ? x : size.width - x) * Math.cos(turnBy) * scale;
          to.drawImage(from, x, l.top, 2, height, turnBy > 0 ? at : size.width - at, middle - height * scale / 2, 2.5, height * scale);
        }
        return;
      }
      for (let y = 0; y < height; y += 2) {
        const up = leanBy > 0 ? height - y : y;
        const scale = depth / (depth + up * Math.sin(Math.abs(leanBy)));
        const at = up * Math.cos(leanBy) * scale;
        to.drawImage(from, 0, l.top + y, size.width, 2, size.width * (1 - scale) / 2,
          leanBy > 0 ? l.top + height - at : l.top + at, size.width * scale, 2.5);
      }
    };
    if (turnBy && leanBy) {
      const middle = document.createElement("canvas");
      middle.width = size.width;
      middle.height = size.height;
      strip(source, middle.getContext("2d"), true);
      strip(middle, target, false);
    } else strip(source, target, Boolean(turnBy));
  }

  async function list(target, v, size, l, name, names) {
    const sheet = document.createElement("canvas");
    sheet.width = size.width;
    sheet.height = size.height;
    const p = pen(sheet, v);
    const n = key => Number(v[key]) || 0;
    const items = LISTS[name].slice(0, l.count);
    const chosen = Math.min(name === "muxlaunch" ? 0 : 2, items.length - 1);
    const hidden = !n("list.LIST_DEFAULT_GLYPH_ALPHA") && !n("list.LIST_FOCUS_GLYPH_ALPHA");
    const px = n("glyph.LIST") > 0 ? n("glyph.LIST") : Math.trunc(l.row * 3 / 4);
    const left = n("list.LIST_DEFAULT_GLYPH_PAD_LEFT");
    const indent = hidden ? left : left + px + n("list.LIST_DEFAULT_GLYPH_PAD_RIGHT");
    const align = n("misc.CONTENT_ALIGNMENT");
    const shift = n("misc.CONTENT_PADDING_LEFT");
    const x = align === 1 ? (size.width - l.width) / 2 + shift : align === 2 ? size.width - l.width + shift : shift;
    const radius = Math.min(n("list.LIST_DEFAULT_RADIUS"), l.row / 2);
    const font = fontFor(v, size, "list", names);
    const images = await Promise.all(items.map(async ([glyph]) => {
      const found = window.MUOffline.glyph(name, glyph);
      return picture(found.root, found.path);
    }));

    items.forEach(([, label], index) => {
      const state = index === chosen ? "FOCUS" : "DEFAULT";
      const key = part => `list.LIST_${state}_${part}`;
      const y = l.top + index * l.panel;
      const inset = n(key("BORDER_WIDTH"));
      p.ctx.globalAlpha = Math.max(0, 1 - Math.abs(index - chosen) * n("list.LIST_FADE") / 100);
      p.box(x, y, l.width, l.row, { fill: v[key("BACKGROUND")], alpha: n(key("BACKGROUND_ALPHA")), radius,
        end: n(key("GRADIENT_START")) === 255 ? v[key("BACKGROUND")] : v["background.BACKGROUND"],
        direction: n(key("GRADIENT_DIRECTION")), start: n(key("GRADIENT_START")), stop: n(key("GRADIENT_STOP")) });
      p.border(x, y, l.width, l.row, { side: n(key("BORDER_SIDE")), width: n(key("BORDER_WIDTH")), stroke: v[key("INDICATOR")],
        alpha: n(key("INDICATOR_ALPHA")), radius });
      const fade = p.ctx.globalAlpha;
      if (!hidden) {
        p.glyph(images[index], x + inset + left, y + l.row / 2, px, { fill: v[key("GLYPH_RECOLOUR")],
          tint: n(key("GLYPH_RECOLOUR_ALPHA")), alpha: n(key("GLYPH_ALPHA")) * fade });
        p.ctx.globalAlpha = fade;
      }
      p.text(label, x + inset + indent, y + l.row / 2 + (n("font.FONT_LIST_PAD_TOP") - n("font.FONT_LIST_PAD_BOTTOM")) / 2, { font,
        fill: v[key("TEXT")], alpha: n(key("TEXT_ALPHA")), limit: l.width - inset * 2 - indent - n("font.FONT_LIST_PAD_RIGHT"),
        shadow: { fill: v[key("SHADOW_COLOUR")], alpha: n(key("SHADOW_ALPHA")), x: n(key("SHADOW_X_OFFSET")),
          y: n(key("SHADOW_Y_OFFSET")) } });
      p.ctx.globalAlpha = 1;
    });
    tilted(sheet, target.ctx, l, v, size);

    const room = size.width - l.width;
    if (name === "muxplore" && room > size.width * 0.2) {
      const wide = room * 0.82;
      const high = Math.min(wide * 1.25, l.panel * l.count * 0.8);
      const at = [l.width + (room - wide) / 2, l.top + (l.panel * l.count - high) / 2];
      target.box(at[0], at[1], wide, high, { fill: v["list.LIST_FOCUS_BACKGROUND"], alpha: 70,
        end: v["list.LIST_DEFAULT_TEXT"], direction: 1, radius: n("image_list.IMAGE_LIST_RADIUS") });
      target.text(t("Box Art"), at[0] + wide / 2, at[1] + high / 2, { font, fill: v["list.LIST_DEFAULT_TEXT"],
        align: "center" });
    }
  }

  async function grid(p, v, size, l, styled, names) {
    const n = key => Number(v[key]) || 0;
    const tall = n("grid.CURRENT_ITEM_LABEL_HEIGHT") || Math.max(28, l.row);
    const content = size.height - l.header - Math.max(l.footer, tall + Math.abs(n("grid.CURRENT_ITEM_LABEL_OFFSET_Y")));
    const spot = styled ? { columns: 4, rows: 2, wide: Math.trunc(size.width * 0.2375), high: Math.trunc(content / 2) }
      : { columns: Math.max(1, n("grid.COLUMN_COUNT")), rows: Math.max(1, n("grid.ROW_COUNT")),
        wide: n("grid.COLUMN_WIDTH") || n("grid.CELL_WIDTH") + n("grid.COLUMN_PADDING"),
        high: n("grid.ROW_HEIGHT") || n("grid.CELL_HEIGHT") + n("grid.ROW_PADDING") };
    const cell = Math.trunc(Math.min(spot.wide, spot.high) * 0.88);
    const wide = styled ? cell : n("grid.CELL_WIDTH");
    const high = styled ? cell : n("grid.CELL_HEIGHT");
    const radius = styled ? cell * 0.3 : n("grid.CELL_RADIUS");
    const left = styled ? (size.width - spot.wide * 4) / 2 : n("grid.LOCATION_X");
    const top = styled ? l.header + (content - spot.high * 2) / 2 : n("grid.LOCATION_Y");
    const shown = MENU.slice(0, spot.columns * spot.rows);
    const images = await Promise.all(shown.map(async ([name]) => {
      const own = window.MUOffline.picture([`image/grid/muxlaunch/${name}.svg`, `image/grid/muxlaunch/${name}.png`]);
      if (own) return picture("package", own);
      const found = window.MUOffline.glyph("muxlaunch", name);
      return picture(found.root, found.path);
    }));
    shown.forEach(([, label], index) => {
      const state = index ? "DEFAULT" : "FOCUS";
      const key = part => `grid.CELL_${state}_${part}`;
      const x = left + (index % spot.columns) * spot.wide + (spot.wide - wide) / 2;
      const y = top + Math.trunc(index / spot.columns) * spot.high + (spot.high - high) / 2;
      p.shade(x, y, wide, high, radius, { fill: v["grid.CELL_SHADOW"], width: n("grid.CELL_SHADOW_WIDTH"),
        x: n("grid.CELL_SHADOW_X_OFFSET"), y: n("grid.CELL_SHADOW_Y_OFFSET") });
      p.box(x, y, wide, high, { fill: v[key("BACKGROUND")], alpha: n(key("BACKGROUND_ALPHA")), radius,
        end: v[key("BACKGROUND_GRADIENT_COLOR")], direction: n(key("BACKGROUND_GRADIENT_DIRECTION")),
        start: n(key("BACKGROUND_GRADIENT_START")), stop: n(key("BACKGROUND_GRADIENT_STOP")) });
      p.border(x, y, wide, high, { side: 15, width: n("grid.CELL_BORDER_WIDTH"), stroke: v[key("BORDER")],
        alpha: n(key("BORDER_ALPHA")), radius });
      const named = n("grid.CELL_DEFAULT_TEXT_ALPHA") || n("grid.CELL_FOCUS_TEXT_ALPHA");
      const px = Math.min(wide, high) * (named && !styled ? 0.5 : 0.75);
      p.glyph(images[index], x + (wide - px) / 2, y + high * (named && !styled ? 0.42 : 0.5), px, {
        fill: v[key("IMAGE_RECOLOUR")], tint: n(key("IMAGE_RECOLOUR_ALPHA")), alpha: n(key("IMAGE_ALPHA")) });
      if (named && !styled) {
        p.text(label, x + wide / 2, y + high * 0.84, { font: fontFor(v, size, "panel", names), fill: v[key("TEXT")],
          alpha: n(key("TEXT_ALPHA")), align: "center", limit: wide - 10 });
      }
    });
    if (!n("grid.CURRENT_ITEM_LABEL_TEXT_ALPHA")) return;
    const y = size.height + n("grid.CURRENT_ITEM_LABEL_OFFSET_Y") - tall;
    const broad = n("grid.CURRENT_ITEM_LABEL_WIDTH");
    const bar = key => `grid.CURRENT_ITEM_LABEL_${key}`;
    p.shade((size.width - broad) / 2, y, broad, tall, n(bar("RADIUS")), { fill: v[bar("SHADOW")], width: n(bar("SHADOW_WIDTH")),
      x: n(bar("SHADOW_X_OFFSET")), y: n(bar("SHADOW_Y_OFFSET")) });
    p.box((size.width - broad) / 2, y, broad, tall, { fill: v[bar("BACKGROUND")], alpha: n(bar("BACKGROUND_ALPHA")),
      radius: n(bar("RADIUS")), end: v[bar("BACKGROUND_GRADIENT_COLOR")], direction: n(bar("BACKGROUND_GRADIENT_DIRECTION")),
      start: n(bar("BACKGROUND_GRADIENT_START")), stop: n(bar("BACKGROUND_GRADIENT_STOP")) });
    p.text(MENU[0][1], size.width / 2, y + tall / 2, { font: fontFor(v, size, "panel", names),
      fill: v["grid.CURRENT_ITEM_LABEL_TEXT"], alpha: n("grid.CURRENT_ITEM_LABEL_TEXT_ALPHA"), align: "center" });
  }

  function wrap(p, words, font, limit) {
    const lines = [""];
    words.split(" ").forEach(word => {
      const next = `${lines[lines.length - 1]} ${word}`.trim();
      if (p.width(next, font) > limit) lines.push(word);
      else lines[lines.length - 1] = next;
    });
    return lines;
  }

  async function dialogue(p, v, size, names) {
    const n = key => Number(v[key]) || 0;
    const font = fontFor(v, size, "list", names);
    const line = Math.round(sizeOf(font) * 1.36);
    const wide = size.width * 0.6;
    const options = [t("Save"), t("Discard"), t("Cancel")];
    const words = wrap(p, t("Save your changes before you leave?"), font, wide - 32);
    const high = 16 + line + 16 + words.length * line + 16 + options.length * (line + 12) + 20 + line + 16;
    const x = (size.width - wide) / 2;
    let y = (size.height - high) / 2;
    const rule = () => p.box(x + 16, y, wide - 32, 1, { fill: v["dialogue.DIALOGUE_BORDER"], alpha: n("dialogue.DIALOGUE_BORDER_ALPHA") });
    p.box(0, 0, size.width, size.height, { fill: "#000000", alpha: n("dialogue.DIALOGUE_DIM_ALPHA") });
    p.box(x, y, wide, high, { fill: v["dialogue.DIALOGUE_BACKGROUND"], alpha: n("dialogue.DIALOGUE_BACKGROUND_ALPHA"),
      radius: n("dialogue.DIALOGUE_RADIUS_MAIN") });
    p.border(x, y, wide, high, { side: 15, width: 1, stroke: v["dialogue.DIALOGUE_BORDER"],
      alpha: n("dialogue.DIALOGUE_BORDER_ALPHA"), radius: n("dialogue.DIALOGUE_RADIUS_MAIN") });
    y += 8;
    p.text(t("Unsaved Changes"), size.width / 2, y + line / 2, { font, fill: v["dialogue.DIALOGUE_TITLE"], align: "center" });
    y += line + 8;
    rule();
    y += 8;
    words.forEach(part => {
      p.text(part, size.width / 2, y + line / 2, { font, fill: v["dialogue.DIALOGUE_CONTENT"], align: "center" });
      y += line;
    });
    y += 8;
    rule();
    y += 8;
    options.forEach((option, index) => {
      if (!index) p.box(x + 16, y, wide - 32, line + 12, { fill: v["dialogue.DIALOGUE_SELECTION"],
        alpha: n("dialogue.DIALOGUE_SELECTION_ALPHA"), radius: n("dialogue.DIALOGUE_RADIUS_SELECTED") });
      p.text(option, size.width / 2, y + (line + 12) / 2, { font, align: "center",
        fill: v[index ? "dialogue.DIALOGUE_CONTENT" : "dialogue.DIALOGUE_OPTION"] });
      y += line + 12;
    });
    y += 8;
    rule();
    await hints(p, v, size, names, [["a", t("Select")], ["b", t("Back")]], y + 8, line, [x, wide]);
  }

  async function help(p, v, size, names) {
    const n = key => Number(v[key]) || 0;
    const font = fontFor(v, size, "list", names);
    const line = Math.round(sizeOf(font) * 1.36);
    const [x, y, wide, high] = [size.width * 0.05, size.height * 0.05, size.width * 0.9, size.height * 0.9];
    const side = size.width * 0.025;
    const rule = at => p.box(x + side, at, wide - side * 2, 1, { fill: v["help.HELP_BORDER"], alpha: n("help.HELP_BORDER_ALPHA") });
    p.box(0, 0, size.width, size.height, { fill: "#000000", alpha: 155 });
    p.box(x, y, wide, high, { fill: v["help.HELP_BACKGROUND"], alpha: n("help.HELP_BACKGROUND_ALPHA"), radius: n("help.HELP_RADIUS") });
    p.border(x, y, wide, high, { side: 15, width: 2, stroke: v["help.HELP_BORDER"], alpha: n("help.HELP_BORDER_ALPHA"),
      radius: n("help.HELP_RADIUS") });
    p.text(t("Theme Picker"), size.width / 2, y + 8 + line / 2, { font, fill: v["help.HELP_TITLE"], align: "center" });
    rule(y + 16 + line);
    wrap(p, t("Choose a theme to change how MustardOS looks. Themes you download appear here once they are installed."), font,
      wide - side * 2).forEach((words, index) => p.text(words, x + side, y + 16 + line + size.height * 0.03 + (index + 0.5) * (line + 5),
      { font, fill: v["help.HELP_CONTENT"] }));
    rule(y + high - line - 18);
    await hints(p, v, size, names, [["ud", t("Scroll")], ["b", t("Back")]], y + high - line - 10, line, [x, wide]);
  }

  function keyboard(p, v, size, names) {
    const n = key => Number(v[key]) || 0;
    const font = fontFor(v, size, "list", names);
    const wide = size.width * 5 / 6;
    const high = size.height * 5 / 9;
    const x = (size.width - wide) / 2;
    const y = (size.height - high) / 2;
    p.box(x, y, wide, high, { fill: v["keyboard.OSK_BACKGROUND"], alpha: n("keyboard.OSK_BACKGROUND_ALPHA"), radius: n("keyboard.OSK_RADIUS") });
    p.border(x, y, wide, high, { side: 15, width: 2, stroke: v["keyboard.OSK_BORDER"], alpha: n("keyboard.OSK_BORDER_ALPHA"),
      radius: n("keyboard.OSK_RADIUS") });
    const tall = (high - 15 - (KEYS.length - 1) * 10) / KEYS.length;
    KEYS.forEach((keys, line) => {
      const broad = (wide - 15 - (keys.length - 1) * 10) / keys.length;
      [...keys].forEach((key, index) => {
        const focus = line === 1 && index === 4 ? "_FOCUS" : "";
        const at = [x + 10 + index * (broad + 10), y + 10 + line * (tall + 10)];
        p.box(at[0], at[1], broad, tall, { fill: v[`keyboard.OSK_ITEM_BACKGROUND${focus}`],
          alpha: n(`keyboard.OSK_ITEM_BACKGROUND${focus}_ALPHA`), radius: n("keyboard.OSK_ITEM_RADIUS") });
        p.border(at[0], at[1], broad, tall, { side: 15, width: 1, stroke: v[`keyboard.OSK_ITEM_BORDER${focus}`],
          alpha: n(`keyboard.OSK_ITEM_BORDER${focus}_ALPHA`), radius: n("keyboard.OSK_ITEM_RADIUS") });
        p.text(key, at[0] + broad / 2, at[1] + tall / 2, { font, fill: v[`keyboard.OSK_TEXT${focus}`],
          alpha: n(`keyboard.OSK_TEXT${focus}_ALPHA`), align: "center" });
      });
    });
  }

  async function draw(canvas, name, target) {
    const size = window.MUOffline.view(target);
    const base = { dialogue: "muxconfig", help: "muxconfig", keyboard: "muxconfig" }[name] || name;
    const v = window.MUOffline.values(base);
    const names = Object.fromEntries(await Promise.all(["header", "footer", "panel", "list"]
      .map(async slot => [slot, await family(slot === "list" ? "default" : slot)])));
    await document.fonts.load('500 20px "Noto Sans"').catch(() => {});
    const work = document.createElement("canvas");
    work.width = size.width;
    work.height = size.height;
    const p = pen(work, v);
    const l = layoutOf(v, size);
    const style = String(v["misc.MENU_STYLE_NAME"] || "");
    const notes = [];

    if (await background(p, v, size, base)) notes.push(t("The device plays a video wallpaper here."));
    await header(p, v, size, l, t(TITLES[base]), names);
    const styled = style && style !== "list";
    const gridded = styled || (style !== "list" && v["grid.COLUMN_COUNT"] > 0 && v["grid.ROW_COUNT"] > 0);
    if (base === "muxlaunch" && gridded) {
      await grid(p, v, size, l, styled, names);
      if (styled && style !== "grid") notes.push(t("The device draws the Main Menu in the style you chose. A grid is shown here."));
    } else await list(p, v, size, l, base, names);
    p.box(0, size.height - l.footer, size.width, l.footer, { fill: v["footer.FOOTER_BACKGROUND"],
      alpha: Number(v["footer.FOOTER_BACKGROUND_ALPHA"]) });
    await hints(p, v, size, names, HINTS[base].map(([key, label]) => [key, t(label)]), size.height - l.footer, l.footer);
    if (name === "dialogue") await dialogue(p, v, size, names);
    if (name === "help") await help(p, v, size, names);
    if (name === "keyboard") keyboard(p, v, size, names);

    const overlay = await picture("package", window.MUOffline.picture(["image/overlay.png", "image/overlay.webp"]));
    if (overlay && lab.state().lab.overlays.screen) p.ctx.drawImage(overlay, 0, 0, size.width, size.height);

    canvas.width = size.width;
    canvas.height = size.height;
    canvas.getContext("2d").drawImage(work, 0, 0);
    return notes;
  }

  async function paint(target) {
    const mine = ++turn;
    const canvas = document.createElement("canvas");
    let notes = [];
    try {
      notes = await draw(canvas, screen, target);
    } catch (error) {
      notes = [t("The preview could not be drawn.")];
    }
    if (mine !== turn) return;
    if (canvas.width) {
      drawing.width = canvas.width;
      drawing.height = canvas.height;
      drawing.getContext("2d").drawImage(canvas, 0, 0);
      drawing.hidden = false;
    }
    note.textContent = notes.join(" ") || t("A drawing of your theme. Small details can differ on the device.");
  }

  function buildScreens() {
    el("studio-screens").replaceChildren(...SCREENS.map(([name, label]) => {
      const button = make("button", "", t(label));
      button.type = "button";
      button.setAttribute("aria-pressed", String(name === screen));
      button.addEventListener("click", () => {
        picked = true;
        screen = name;
        buildScreens();
        paint(lab.state().target);
      });
      return button;
    }));
  }

  lab.suggest = name => {
    if (picked || screen === name || !window.MU.offline) return;
    screen = name;
    buildScreens();
    paint(lab.state().target);
  };
  lab.paint = target => {
    el("studio-preview-title").textContent = t("Preview");
    if (!el("studio-screens").childElementCount) buildScreens();
    return paint(target);
  };
  lab.drawing = () => new Promise(resolve => drawing.toBlob(resolve, "image/png"));
})();
