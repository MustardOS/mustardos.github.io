(() => {
  "use strict";

  const pkg = window.MUThemePackage;
  const SCREEN_SLOTS = ["bootlogo", "reboot", "shutdown", "screensaver", "kiosk"];
  const WALL_SLOTS = ["default", "muxlaunch", "muxplore", "muxcollect", "muxhistory", "muxapp", "muxconfig", "muxinfo",
    "muxcharge", ...SCREEN_SLOTS];
  const PREVIEWS = ["preview", "preview.0", "preview.1"];
  const PREFIXES = { list: "list_", navigation: "nav_", keyboard: "osk_", notification: "msg_", charging: "charger_",
    date: "datetime_" };
  const IMAGE_EXTS = ["svg", "png", "apng", "jpg", "jpeg", "webp", "qoi", "tga", "gif", "bmp", "pcx"];
  const OVERLAY_EXTS = ["png", "webp", "qoi", "tga"];
  const FONT_EXTS = ["ttf", "otf", "ttc", "pcf", "bdf"];
  const MUSIC_EXTS = ["ogg", "mp3", "flac", "opus", "wav"];
  const SOUNDS = ["confirm", "back", "keypress", "navigate", "error", "muos", "reboot", "shutdown", "startup", "info_open",
    "info_close", "option"];
  const FONT_SLOTS = ["default", "header", "footer", "panel"];

  const theme = { name: "", files: new Map(), original: new Map(), dim: "640x480/", walls: {}, previews: ["", "", ""],
    changed: new Set(), glyphs: {}, art: {}, fonts: {}, media: {}, music: [], overlays: {}, kept: {} };
  const lab = new Map();
  let result = { status: "none", folder: "" };
  let data = { fields: {}, defaults: {}, modules: [] };
  let snapshot = null;
  let history = [];

  const UNDO_LIMIT = 40;
  const NO_UNDO = ["export", "schemeread", "undo"];

  const extension = name => (name.split(".").pop() || "").toLowerCase();
  const isVideo = name => extension(name) === "mp4";
  const text = path => (theme.files.has(path) ? pkg.text(theme.files.get(path)) : "");

  function dimsInPackage() {
    return [...new Set([...theme.files.keys()].map(path => path.split("/")[0]).filter(top => /^\d+x\d+$/.test(top)))];
  }

  function size() {
    const [width, height] = (theme.dim || "640x480/").replace("/", "").split("x").map(Number);
    return { width, height };
  }

  const dimList = () => dimsInPackage().map(dim => `${dim}/`);
  const writeDims = () => (theme.target ? [theme.target] : dimList().length ? dimList() : [""]);
  const viewDim = () => theme.target || (dimList().includes("640x480/") ? "640x480/" : dimList()[0] || "");

  function clearDims(spread) {
    if (theme.target) return [theme.target];
    return spread ? [...dimList(), ""] : [...new Set([theme.dim, ""])];
  }

  function strippedName(section, key) {
    const name = key.toLowerCase();
    const prefix = PREFIXES[section] || `${section}_`;
    return name.startsWith(prefix) && name.length > prefix.length ? name.slice(prefix.length) : name;
  }

  function nestPaths(list) {
    const bare = new Set(list.map(tokens => tokens.join("\u0000")));
    const counts = {};
    list.forEach(tokens => { if (tokens.length > 1) counts[tokens[0]] = (counts[tokens[0]] || 0) + 1; });

    const paths = new Map();
    const groups = {};
    list.forEach(tokens => {
      const head = tokens[0];
      if (tokens.length > 1 && (counts[head] || 0) >= 2 && !bare.has(head)) (groups[head] = groups[head] || []).push(tokens.slice(1));
      else paths.set(tokens.join("\u0000"), [tokens.join("_")]);
    });
    Object.entries(groups).forEach(([head, rest]) => nestPaths(rest)
      .forEach((path, tail) => paths.set(`${head}\u0000${tail}`, [head, ...path])));
    return paths;
  }

  function canonicalPaths() {
    const result = {};
    Object.entries({ ...data.fields, misc: { ...(data.fields.misc || {}), CONTENT_WIDTH: "int" } }).forEach(([section, keys]) => {
      const tokens = Object.fromEntries(Object.keys(keys).map(key => [key, strippedName(section, key).split("_")]));
      const unique = [...new Map(Object.values(tokens).map(list => [list.join("\u0000"), list])).values()];
      const paths = nestPaths(unique);
      Object.entries(tokens).forEach(([key, list]) => { result[`${section}|${key}`] = [section, ...paths.get(list.join("\u0000"))]; });
    });
    return result;
  }

  function readIniRaw(content) {
    const sections = {};
    let current = null;
    content.split(/\r?\n/).forEach(raw => {
      const line = raw.trim();
      if (!line || ";#".includes(line[0])) return;
      if (line.startsWith("[") && line.endsWith("]")) {
        current = sections[line.slice(1, -1).trim()] = sections[line.slice(1, -1).trim()] || {};
        return;
      }
      const at = line.indexOf("=");
      if (!current || at < 0) return;
      current[line.slice(0, at).trim()] = line.slice(at + 1).trim().replace(/^"+|"+$/g, "");
    });
    return sections;
  }

  function typedValue(kind, value) {
    if (kind === "hex") {
      const digits = value.replace(/^#/, "").replace(/^0x/i, "");
      return /^[0-9a-f]+$/i.test(digits) ? `#${Number.parseInt(digits, 16).toString(16).toUpperCase().padStart(6, "0")}` : value;
    }
    if (kind === "int" || kind === "uint") return /^-?\d+$/.test(value) ? Number(value) : value;
    if (kind === "float") return Number.isFinite(Number(value)) && value !== "" ? Number(value) : value;
    if (kind === "str") return value;
    return /^-?\d+$/.test(value) ? Number(value) : value;
  }

  function place(tree, path, value) {
    let node = tree;
    path.slice(0, -1).forEach(part => {
      if (!node[part] || typeof node[part] !== "object") node[part] = {};
      node = node[part];
    });
    node[path[path.length - 1]] = value;
  }

  function schemeObject(sections, paths) {
    const tree = {};
    Object.entries(sections).forEach(([section, values]) => Object.entries(values).forEach(([key, value]) => {
      const kind = (data.fields[section] || {})[key] || (section === "misc" && key === "CONTENT_WIDTH" ? "int" : "");
      place(tree, kind ? paths[`${section}|${key}`] : [section, key], typedValue(kind, value));
    }));
    return tree;
  }

  function deepMerge(into, extra) {
    Object.entries(extra || {}).forEach(([key, value]) => {
      if (value && typeof value === "object" && !Array.isArray(value) && into[key] && typeof into[key] === "object") deepMerge(into[key], value);
      else into[key] = value;
    });
    return into;
  }

  function convertSchemes(files) {
    if ([...files.keys()].some(path => /^(\d+x\d+\/)?theme\.json$/.test(path))) return 0;
    const schemes = [...files.keys()].filter(path => /^(alternate\/[^/]+\/)?(\d+x\d+\/)?scheme\/[^/]+\.ini$/i.test(path));
    const variants = [...files.keys()].filter(path => /^alternate\/[^/]+\.ini$/i.test(path));
    if (!schemes.length && !variants.length) return 0;

    const paths = canonicalPaths();
    const before = new Map(files);
    const read = path => readIniRaw(pkg.text(files.get(path)));
    const readJsonFile = path => { try { return before.has(path) ? JSON.parse(pkg.text(before.get(path))) : {}; } catch (error) { return {}; } };
    const bases = ["", ...new Set(schemes.map(path => /^(alternate\/[^/]+\/)/.exec(path)).filter(Boolean).map(match => match[1]))];

    bases.forEach(base => {
      const own = schemes.filter(path => path.startsWith(base) && (base || !path.startsWith("alternate/")));
      const dims = ["", ...new Set(own.map(path => new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\d+x\\d+/)`).exec(path))
        .filter(Boolean).map(match => match[1]))];
      dims.forEach(dim => {
        const resolve = name => [dim ? `${base}${dim}scheme/${name}.ini` : null, `${base}scheme/${name}.ini`]
          .find(path => path && files.has(path));
        const combined = {};
        ["global", "default"].forEach(name => {
          const found = resolve(name);
          if (found) Object.entries(read(found)).forEach(([section, values]) => Object.assign(combined[section] = combined[section] || {}, values));
        });

        const document = {};
        if (Object.keys(combined).length) document.scheme = schemeObject(combined, paths);
        const names = new Set(own.map(path => new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:${dim.replace("/", "\\/")})?scheme/([^/]+)\\.ini$`, "i").exec(path))
          .filter(Boolean).map(match => match[1]).filter(name => name !== "global" && name !== "default"));
        [...names].sort().forEach(name => {
          document.modules = document.modules || {};
          document.modules[name] = { scheme: schemeObject(read(resolve(name)), paths) };
        });
        if (!Object.keys(document).length) return;
        const target = `${base}${dim}theme.json`;
        const used = before.has(target) || !dim ? readJsonFile(target) : readJsonFile(`${base}theme.json`);
        files.set(target, pkg.bytes(`${JSON.stringify(deepMerge(document, used), null, 2)}\n`));
      });
    });

    variants.forEach(path => {
      const target = path.replace(/\.ini$/i, ".json");
      const document = deepMerge({ scheme: schemeObject(read(path), paths) }, readJsonFile(target));
      files.set(target, pkg.bytes(`${JSON.stringify(document, null, 2)}\n`));
      files.delete(path);
    });
    schemes.forEach(path => files.delete(path));
    return schemes.length + variants.length;
  }

  async function loadData() {
    if (data.modules.length) return;
    data = await fetch("/assets/data/lab-offline.json").then(response => response.json()).catch(() => data);
  }

  async function open(files, name) {
    await loadData();
    theme.converted = convertSchemes(files);
    theme.files = files;
    theme.original = new Map(files);
    theme.name = (text("name.txt").split(/\r?\n/)[0] || name || "My Theme").trim();
    theme.dim = "";
    theme.target = "";
    theme.walls = {};
    theme.previews = ["", "", ""];
    theme.changed = new Set();
    Object.assign(theme, { glyphs: {}, art: {}, fonts: {}, media: {}, music: [], overlays: {}, kept: {} });
    snapshot = null;
    history = [];
    lab.clear();
  }

  function remember(group) {
    const { files, kept, changed, walls, previews, glyphs, art, fonts, media, music, overlays, name } = theme;
    return { group, theme: { name, files: new Map(files), kept: { ...kept }, changed: new Set(changed),
      ...structuredClone({ walls, previews, glyphs, art, fonts, media, music, overlays }) } };
  }

  function sameFiles(before) {
    return before.size === theme.files.size && [...before].every(([path, bytes]) => theme.files.get(path) === bytes);
  }

  function undo() {
    const last = history.pop();
    if (!last) return "name";
    Object.assign(theme, last.theme);
    return "ok";
  }

  function languages(dim) {
    const found = new Set();
    for (const path of theme.files.keys()) {
      if (!path.startsWith(`${dim}image/`)) continue;
      const part = path.slice(`${dim}image/`.length).split("/");
      if (part.length > 1 && part[0] !== "wall" && part[0] !== "grid") found.add(part[0]);
    }
    return [...found];
  }

  function wallCandidates(slot) {
    const dims = clearDims(theme.spread);
    const list = [];
    for (const dim of dims) {
      if (SCREEN_SLOTS.includes(slot)) {
        ["png", "bmp", "svg", "mp4"].forEach(ext => list.push(`${dim}image/${slot}.${ext}`));
        languages(dim).forEach(language => list.push(`${dim}image/${language}/${slot}.png`));
        continue;
      }
      ["png", "svg", "mp4"].forEach(ext => list.push(`${dim}image/wall/${slot}.${ext}`));
      languages(dim).forEach(language => ["png", "svg"].forEach(ext => list.push(`${dim}image/${language}/wall/${slot}.${ext}`)));
      if (slot === "default") ["image/background.mp4", "image/wall.png", "image/wall.svg"].forEach(leaf => list.push(`${dim}${leaf}`));
    }
    return list;
  }

  function clear(paths) {
    paths.forEach(path => theme.files.delete(path));
  }

  function restore(paths) {
    clear(paths);
    paths.forEach(path => { if (theme.original.has(path)) theme.files.set(path, theme.original.get(path)); });
  }

  async function picture(bytes, name) {
    const url = URL.createObjectURL(new Blob([bytes], { type: extension(name) === "svg" ? "image/svg+xml" : "" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function cover(bytes, name) {
    const image = await picture(bytes, name);
    const { width, height } = size();
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const cropWidth = Math.min(image.naturalWidth, width / scale);
    const cropHeight = Math.min(image.naturalHeight, height / scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(image, (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2,
      cropWidth, cropHeight, 0, 0, width, height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function setWall(slot, source) {
    if (!WALL_SLOTS.includes(slot) || (source && !lab.has(source))) return "name";
    const movie = Boolean(source && isVideo(source));
    if (movie && SCREEN_SLOTS.includes(slot) && slot !== "screensaver") return "name";
    theme.spread = movie && !theme.target;
    let status = "ok";
    for (const dim of theme.spread ? [""] : writeDims()) {
      theme.dim = dim;
      status = await setWallDim(slot, source);
      if (status !== "ok") break;
    }
    theme.spread = false;
    return status;
  }

  async function setWallDim(slot, source) {
    const candidates = wallCandidates(slot);
    if (!source) {
      restore(candidates);
      theme.walls[slot] = "";
      return "ok";
    }
    if (!lab.has(source)) return "name";

    const screen = SCREEN_SLOTS.includes(slot);
    const movie = isVideo(source);
    if (screen && movie && slot !== "screensaver") return "name";

    const target = movie
      ? (screen ? `${theme.dim}image/${slot}.mp4` : slot === "default" ? `${theme.dim}image/background.mp4` : `${theme.dim}image/wall/${slot}.mp4`)
      : (screen ? `${theme.dim}image/${slot}.png` : `${theme.dim}image/wall/${slot}.png`);
    const content = movie ? lab.get(source) : await cover(lab.get(source), source);
    clear(candidates);
    theme.files.set(target, content);
    theme.walls[slot] = source;
    return "ok";
  }

  async function setPreview(slot, source) {
    if (!PREVIEWS[slot] || (source && (!lab.has(source) || isVideo(source)))) return "name";
    for (const dim of writeDims()) {
      theme.dim = dim;
      await setPreviewDim(slot, source);
    }
    return "ok";
  }

  async function setPreviewDim(slot, source) {
    const name = PREVIEWS[slot];
    const candidates = clearDims(false).map(dim => `${dim}${name}.png`);
    if (!source) {
      restore(candidates);
      theme.previews[slot] = "";
      return "ok";
    }
    if (!lab.has(source) || isVideo(source)) return "name";
    const content = await cover(lab.get(source), source);
    clear(candidates);
    theme.files.set(`${theme.dim}${name}.png`, content);
    theme.previews[slot] = source;
    return "ok";
  }

  function setCredit(credit) {
    const rest = text("credits.txt").split("\n").slice(1).join("\n");
    theme.files.set("credits.txt", pkg.bytes(`${credit.split(/\r?\n/)[0]}\n${rest}`));
    return "ok";
  }

  function rename(name) {
    const clean = name.trim();
    if (!clean || clean === "MustardOS" || /[\\/]/.test(clean)) return "name";
    theme.name = clean;
    theme.files.set("name.txt", pkg.bytes(clean));
    return "ok";
  }

  function download() {
    window.MUPage.saveFile(`${theme.name}.muxthm`, window.MUZip.write(theme.files));
    return "ok";
  }

  function alternate() {
    const name = text("active.txt").split(/\r?\n/)[0].trim();
    return name && !/[\\/]/.test(name) && (theme.files.has(`alternate/${name}.ini`) || theme.files.has(`alternate/${name}.json`)
      || [...theme.files.keys()].some(path => path.startsWith(`alternate/${name}/`))) ? name : "";
  }

  function jsonTargets(shared) {
    const name = shared ? "" : alternate();
    let prefix = "";
    if (name) {
      if (!theme.target && ![...theme.files.keys()].some(path => path.startsWith(`alternate/${name}/`))) {
        return { targets: [{ path: `alternate/${name}.json`, dim: "" }], seed: "" };
      }
      prefix = `alternate/${name}/`;
    }
    const entry = dim => ({ path: `${prefix}${dim}theme.json`, dim: dim.replace("/", "") });
    if (theme.target) return { targets: [entry(theme.target)], seed: `${prefix}theme.json` };
    return { targets: [entry(""), ...dimList().map(entry).filter(({ path }) => theme.files.has(path))], seed: "" };
  }

  function jsonTarget() {
    const { targets } = jsonTargets();
    return targets.length > 1 ? `${targets[0].path} and ${targets.length - 1} resolution files` : targets[0].path;
  }


  function readJson(path, from = theme.files) {
    try { return from.has(path) ? JSON.parse(pkg.text(from.get(path))) : null; } catch (error) { return undefined; }
  }

  function schemePath(screen, section, key) {
    return screen ? ["modules", screen, "scheme", section, key] : ["scheme", section, key];
  }

  function walk(object, path) {
    return path.reduce((node, part) => (node && typeof node === "object" ? node[part] : undefined), object);
  }

  function rawValue(type, value) {
    if (type === "hex") {
      const hex = String(value).replace(/^#/, "");
      return /^[0-9a-f]{6}$/i.test(hex) ? `#${hex.toUpperCase()}` : undefined;
    }
    if (type === "str") return /[\u0000-\u001f]/.test(value) ? undefined : String(value);
    const number = Number(value);
    if (!Number.isFinite(number) || (type !== "float" && !Number.isInteger(number))) return undefined;
    if (type === "uint" && (number < 0 || number > 65535)) return undefined;
    if (type === "int" && (number < -32768 || number > 32767)) return undefined;
    return number;
  }

  function removeValue(root, path) {
    const trail = [root];
    for (const part of path.slice(0, -1)) trail.push(trail[trail.length - 1] && trail[trail.length - 1][part]);
    const parent = trail[trail.length - 1];
    if (parent && typeof parent === "object") delete parent[path[path.length - 1]];
    for (let level = path.length - 1; level > 0; level--) {
      const node = trail[level];
      if (node && typeof node === "object" && !Object.keys(node).length) delete trail[level - 1][path[level - 1]];
    }
  }

  function writeEdits(screen, edits, shared) {
    if (!edits.length || (screen && !/^mux[a-z0-9_]+$/.test(screen))) return "name";
    const ready = [];
    for (const { dim, section, key, value } of edits) {
      const type = (data.fields[section] || {})[key];
      const next = type && value !== "" ? rawValue(type, value) : undefined;
      if (!type || (value !== "" && next === undefined)) return "name";
      ready.push({ dim, section, key, value, next, path: schemePath(screen, section, key) });
    }

    const { targets, seed } = jsonTargets(shared);
    for (const target of targets) {
      const mine = ready.filter(edit => edit.dim === undefined || edit.dim === target.dim);
      if (!mine.length) continue;
      const json = readJson(target.path);
      if (json === undefined) return "failed";
      if (json === null && mine.every(edit => edit.value === "")) continue;

      const root = json || (seed ? readJson(seed) || {} : {});
      const original = mine.some(edit => edit.value === "") ? readJson(target.path, theme.original) : null;
      mine.forEach(edit => {
        const wanted = edit.value === "" ? walk(original, edit.path) : edit.next;
        if (wanted === undefined) removeValue(root, edit.path);
        else place(root, edit.path, wanted);
      });
      if (!Object.keys(root).length && !theme.original.has(target.path)) theme.files.delete(target.path);
      else theme.files.set(target.path, pkg.bytes(`${JSON.stringify(root, null, 2)}\n`));
    }

    ready.forEach(({ section, key, value }) => {
      const entry = `${screen}|${section}|${key}`;
      if (value === "") theme.changed.delete(entry);
      else theme.changed.add(entry);
    });
    return "ok";
  }

  function setBatch(lines, screen, shared) {
    const edits = [];
    for (const [kind, text] of lines) {
      const at = text.indexOf(":");
      if (at < 0) return "name";
      const name = text.slice(0, at);
      const value = text.slice(at + 1);
      if (kind === "colour") {
        const colours = colourEdits(name, value);
        if (!colours) return "name";
        edits.push(...colours);
        continue;
      }
      const match = /^(?:(\d+x\d+|)\/)?([a-z_0-9]+)\.([A-Z0-9_]+)$/.exec(name);
      if (!match) return "name";
      edits.push({ dim: match[1], section: match[2], key: match[3], value });
    }
    return writeEdits(screen, edits, shared);
  }

  function parseIni(content) {
    const values = {};
    let section = "";
    content.split(/\r?\n/).forEach(line => {
      const clean = line.replace(/[;#].*$/, "").trim();
      const heading = /^\[(.+)\]$/.exec(clean);
      if (heading) {
        section = heading[1].trim().toLowerCase();
        return;
      }
      const pair = /^([^=]+)=(.*)$/.exec(clean);
      if (pair && section) (values[section] = values[section] || {})[pair[1].trim().toUpperCase()] = pair[2].trim();
    });
    return values;
  }

  function findScheme(base, name) {
    for (const dim of [theme.dim, ""]) {
      const want = `${base}${dim}scheme/${name}.ini`.toLowerCase();
      const found = [...theme.files.keys()].find(path => path.toLowerCase() === want);
      if (found) return parseIni(text(found));
    }
    return null;
  }

  function findPath(node, name) {
    if (!node || typeof node !== "object") return undefined;
    if (name in node) return node[name];
    for (let split = name.indexOf("_"); split >= 0; split = name.indexOf("_", split + 1)) {
      const child = node[name.slice(0, split)];
      if (child && typeof child === "object") {
        const found = findPath(child, name.slice(split + 1));
        if (found !== undefined) return found;
      }
    }
    return undefined;
  }

  function lookup(scheme, section, key) {
    const group = scheme && scheme[section];
    if (!group || typeof group !== "object") return undefined;
    if (key in group) return group[key];
    const prefix = PREFIXES[section] || `${section}_`;
    const lower = key.toLowerCase();
    return findPath(group, lower.startsWith(prefix) && lower.length > prefix.length ? lower.slice(prefix.length) : lower);
  }

  function layers(screen) {
    const list = [];
    const ini = (base) => ["global", "default", screen].filter(Boolean).forEach(name => {
      const found = findScheme(base, name);
      if (found) list.push({ ini: found });
    });
    const json = (path) => {
      const object = readJson(path);
      if (!object) return;
      list.push({ json: object.scheme });
      if (screen) list.push({ json: walk(object, ["modules", screen, "scheme"]) });
    };

    ini("");
    json(theme.files.has(`${theme.dim}theme.json`) ? `${theme.dim}theme.json` : "theme.json");
    const name = alternate();
    if (name) {
      if (theme.files.has(`alternate/${name}.ini`)) list.push({ ini: parseIni(text(`alternate/${name}.ini`)) });
      json(`alternate/${name}.json`);
      ini(`alternate/${name}/`);
      json(theme.files.has(`alternate/${name}/${theme.dim}theme.json`) ? `alternate/${name}/${theme.dim}theme.json` : `alternate/${name}/theme.json`);
    }
    return list;
  }

  function startingValue(section, key) {
    const value = (data.defaults[section] || {})[key];
    if (!Array.isArray(value)) return value === undefined ? "" : value;
    const { width, height } = size();
    return Math.trunc(width * value[0] + height * value[1] + value[2]);
  }

  function schemeFields(screen) {
    theme.dim = viewDim();
    const stack = layers(screen);
    const fields = [];
    Object.entries(data.fields).forEach(([section, keys]) => Object.entries(keys).forEach(([key, type]) => {
      let value = startingValue(section, key);
      stack.forEach(layer => {
        const found = layer.ini ? (layer.ini[section] || {})[key] : lookup(layer.json, section, key);
        if (found === undefined || found === null || found === "") return;
        value = type === "hex" ? `#${String(found).replace(/^#/, "").toUpperCase()}` : type === "str" ? String(found) : Number(found);
      });
      fields.push([section, key, type, null, null, value, theme.changed.has(`${screen}|${section}|${key}`) ? 1 : 0]);
    }));
    return fields;
  }

  const ROLE_KEYS = {
    highlight: "LIST_FOCUS_BACKGROUND", highlight_text: "LIST_FOCUS_TEXT", highlight_shadow: "LIST_FOCUS_SHADOW_COLOUR",
    background: "BACKGROUND", text: "LIST_DEFAULT_TEXT", text_shadow: "LIST_DEFAULT_SHADOW_COLOUR",
    glyphs: "LIST_DEFAULT_GLYPH_RECOLOUR", border: "DIALOGUE_BORDER", header_background: "HEADER_BACKGROUND",
    header_text: "HEADER_TEXT", status_icons: "BATTERY_NORMAL", footer_background: "FOOTER_BACKGROUND",
    footer_text: "FOOTER_TEXT", dialogue_background: "DIALOGUE_BACKGROUND", dialogue_text: "DIALOGUE_CONTENT",
    help_background: "HELP_BACKGROUND", help_text: "HELP_CONTENT", keyboard_background: "OSK_ITEM_BACKGROUND",
    keyboard_text: "OSK_TEXT", progress_bar: "BAR_PROGRESS_ACTIVE_BACKGROUND"
  };

  function themeColours() {
    const fields = schemeFields("");
    const colour = (section, key) => {
      const field = fields.find(entry => entry[1] === key && (!section || entry[0] === section));
      return field && field[2] === "hex" ? String(field[5]).replace("#", "") : "000000";
    };
    const colours = Object.fromEntries(Object.entries(ROLE_KEYS).map(([role, key]) =>
      [role, colour(role === "background" ? "background" : "", key)]));
    const gradient = fields.find(field => field[1] === "BACKGROUND_GRADIENT_DIRECTION" && field[0] === "background");
    colours.background_bottom = gradient && gradient[5] ? colour("background", "BACKGROUND_GRADIENT_COLOR") : colours.background;
    return colours;
  }

  const ROLE_FIELDS = {"background":{"keys":[["background","BACKGROUND"],["background","BACKGROUND_GRADIENT_COLOR"],["list","LIST_DEFAULT_BACKGROUND"],["grid","BACKGROUND"],["charging","CHARGER_BACKGROUND"],["verbose","VERBOSE_BOOT_BACKGROUND"]],"alpha":null},"text":{"keys":[["list","LIST_DEFAULT_TEXT"],["charging","CHARGER_TEXT"],["verbose","VERBOSE_BOOT_TEXT"],["grid","CELL_DEFAULT_TEXT"]],"alpha":null},"text_shadow":{"keys":[["list","LIST_DEFAULT_SHADOW_COLOUR"]],"alpha":null},"glyphs":{"keys":[["list","LIST_DEFAULT_GLYPH_RECOLOUR"],["grid","CELL_DEFAULT_IMAGE_RECOLOUR"]],"alpha":["list","LIST_DEFAULT_GLYPH_RECOLOUR_ALPHA"]},"dialogue_background":{"keys":[["dialogue","DIALOGUE_BACKGROUND"],["notification","MSG_BACKGROUND"],["bar","BAR_BACKGROUND"]],"alpha":null},"dialogue_text":{"keys":[["dialogue","DIALOGUE_CONTENT"],["dialogue","DIALOGUE_TITLE"],["notification","MSG_TEXT"]],"alpha":null},"help_background":{"keys":[["help","HELP_BACKGROUND"]],"alpha":null},"help_text":{"keys":[["help","HELP_CONTENT"],["help","HELP_TITLE"]],"alpha":null},"keyboard_background":{"keys":[["keyboard","OSK_BACKGROUND"],["keyboard","OSK_ITEM_BACKGROUND"]],"alpha":null},"keyboard_text":{"keys":[["keyboard","OSK_TEXT"]],"alpha":null},"border":{"keys":[["dialogue","DIALOGUE_BORDER"],["help","HELP_BORDER"],["notification","MSG_BORDER"],["keyboard","OSK_BORDER"],["keyboard","OSK_ITEM_BORDER"],["bar","BAR_BORDER"],["roll","ROLL_BORDER_COLOUR"],["counter","COUNTER_BORDER_COLOUR"]],"alpha":null},"highlight":{"keys":[["list","LIST_FOCUS_BACKGROUND"],["list","LIST_FOCUS_INDICATOR"],["dialogue","DIALOGUE_SELECTION"],["grid","CELL_FOCUS_BACKGROUND"],["grid","CELL_FOCUS_BACKGROUND_GRADIENT_COLOR"],["grid","CELL_FOCUS_BORDER"],["grid","CELL_FOCUS_GLOW"],["keyboard","OSK_ITEM_BACKGROUND_FOCUS"],["keyboard","OSK_ITEM_BORDER_FOCUS"],["roll","ROLL_SELECT_BACKGROUND"],["counter","COUNTER_BACKGROUND"]],"alpha":["list","LIST_FOCUS_BACKGROUND_ALPHA"]},"highlight_text":{"keys":[["list","LIST_FOCUS_TEXT"],["list","LIST_FOCUS_GLYPH_RECOLOUR"],["dialogue","DIALOGUE_OPTION"],["grid","CELL_FOCUS_TEXT"],["grid","CELL_FOCUS_IMAGE_RECOLOUR"],["keyboard","OSK_TEXT_FOCUS"],["roll","ROLL_SELECT_TEXT"],["counter","COUNTER_TEXT"]],"alpha":null},"highlight_shadow":{"keys":[["list","LIST_FOCUS_SHADOW_COLOUR"]],"alpha":null},"header_background":{"keys":[["header","HEADER_BACKGROUND"]],"alpha":["header","HEADER_BACKGROUND_ALPHA"]},"header_text":{"keys":[["header","HEADER_TEXT"],["date","DATETIME_TEXT"]],"alpha":null},"footer_background":{"keys":[["footer","FOOTER_BACKGROUND"]],"alpha":["footer","FOOTER_BACKGROUND_ALPHA"]},"footer_text":{"keys":[["footer","FOOTER_TEXT"],["navigation","NAV_LR_GLYPH"],["navigation","NAV_LR_TEXT"],["navigation","NAV_UD_GLYPH"],["navigation","NAV_UD_TEXT"],["navigation","NAV_A_GLYPH"],["navigation","NAV_A_TEXT"],["navigation","NAV_B_GLYPH"],["navigation","NAV_B_TEXT"],["navigation","NAV_C_GLYPH"],["navigation","NAV_C_TEXT"],["navigation","NAV_X_GLYPH"],["navigation","NAV_X_TEXT"],["navigation","NAV_Y_GLYPH"],["navigation","NAV_Y_TEXT"],["navigation","NAV_Z_GLYPH"],["navigation","NAV_Z_TEXT"],["navigation","NAV_MENU_GLYPH"],["navigation","NAV_MENU_TEXT"]],"alpha":null},"status_icons":{"keys":[["battery","BATTERY_NORMAL"],["network","NETWORK_ACTIVE"],["bluetooth","BLUETOOTH_ACTIVE"]],"alpha":null},"progress_bar":{"keys":[["bar","BAR_PROGRESS_ACTIVE_BACKGROUND"]],"alpha":null}};

  function colourEdits(role, value) {
    const roles = role === "all" ? Object.keys(ROLE_FIELDS) : [role];
    const hex = String(value || "").replace(/^#/, "").toUpperCase();
    if (!roles.every(name => ROLE_FIELDS[name]) || (value && !/^[0-9A-F]{6}$/.test(hex))) return null;

    return roles.flatMap(name => {
      const { keys, alpha } = ROLE_FIELDS[name];
      const edits = keys.map(([section, key]) => ({ section, key, value: value ? `#${hex}` : "" }));
      if (!alpha) return edits;
      const shown = value && name === "highlight"
        && schemeFields("").find(field => field[0] === alpha[0] && field[1] === alpha[1])[5] >= 128;
      return shown ? edits : [...edits, { section: alpha[0], key: alpha[1], value: value ? "255" : "" }];
    });
  }

  function readScheme(screen) {
    const fields = schemeFields(screen);
    const name = alternate();
    snapshot = { screen, target: jsonTarget(), variant: name, fields };
    return "ok";
  }

  async function fit(bytes, name, limit) {
    const image = await picture(bytes, name);
    const scale = limit ? limit / Math.max(image.naturalWidth, image.naturalHeight) : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  }

  function labList(folder, exts) {
    return [...lab.keys()].filter(key => key.startsWith(`${folder}/`) && !key.slice(folder.length + 1).includes("/")
      && exts.includes(extension(key))).map(key => key.slice(folder.length + 1)).sort((a, b) => a.localeCompare(b));
  }

  function glyphScreens() {
    const found = new Set(data.glyphs.map(path => path.split("/")[0]));
    for (const path of theme.files.keys()) {
      const match = /^(?:\d+x\d+\/)?glyph\/([^/]+)\//.exec(path);
      if (match) found.add(match[1]);
    }
    const titles = { ...Object.fromEntries(data.modules.map(entry => [entry.folder, entry.title])), muxlaunch: "Main Menu" };
    return [...found].map(folder => ({ folder, title: titles[folder] || folder.charAt(0).toUpperCase() + folder.slice(1) }));
  }

  function glyphFile(screen, name) {
    for (const dim of [...new Set([viewDim(), ""])]) {
      for (const ext of IMAGE_EXTS) {
        if (theme.files.has(`${dim}glyph/${screen}/${name}.${ext}`)) return { root: "package", path: `${dim}glyph/${screen}/${name}.${ext}` };
      }
    }
    const site = data.glyphs.find(path => path.startsWith(`${screen}/${name}.`));
    return site ? { root: "site", path: `tour/assets/glyphs/${site}` } : { root: "", path: "" };
  }

  function glyphList(screen) {
    const names = new Set(data.glyphs.filter(path => path.startsWith(`${screen}/`)).map(path => path.slice(screen.length + 1).replace(/\.[^.]+$/, "")));
    for (const path of theme.files.keys()) {
      const match = new RegExp(`^(?:\\d+x\\d+/)?glyph/${screen}/([^/]+)\\.[^.]+$`).exec(path);
      if (match) names.add(match[1]);
    }
    const glyphs = [...names].sort((a, b) => a.localeCompare(b))
      .map(name => ({ name, ...glyphFile(screen, name), set: theme.glyphs[`${screen}/${name}`] || "" }));
    return { glyphs, files: labList("glyph", IMAGE_EXTS) };
  }

  function glyphCandidates(screen, name) {
    const list = [];
    theme.dim = theme.target;
    for (const dim of clearDims(true)) {
      IMAGE_EXTS.forEach(ext => list.push(`${dim}glyph/${screen}/${name}.${ext}`));
      ["%s.svg", "%s.png", "%s_focused.svg", "%s_focused.png"].forEach(leaf => {
        const file = leaf.replace("%s", name);
        list.push(`${dim}image/grid/${screen}/${file}`);
        languages(dim).forEach(language => list.push(`${dim}image/${language}/grid/${screen}/${file}`));
      });
    }
    return list;
  }

  async function setGlyph(screen, name, source) {
    if (!screen || !name || /[\\/]/.test(screen + name)) return "name";
    const candidates = glyphCandidates(screen, name);
    const key = `${screen}/${name}`;
    if (!source) {
      restore(candidates);
      delete theme.glyphs[key];
      return "ok";
    }
    const from = lab.get(`glyph/${source}`);
    if (!from) return "name";
    const vector = extension(source) === "svg";
    const content = vector ? from : await fit(from, source, 128);
    clear(candidates);
    theme.files.set(`${theme.target}glyph/${screen}/${name}.${vector ? "svg" : "png"}`, content);
    theme.glyphs[key] = source;
    return "ok";
  }

  function artCandidates(kind, type, name) {
    const list = [];
    clearDims(true).forEach(dim => ["", "_focused"].forEach(suffix => IMAGE_EXTS.forEach(ext => {
      list.push(`catalogue/${kind}/${type}/${dim}${name}${suffix}.${ext}`);
    })));
    return list;
  }


  function artList(kind, type) {
    const names = new Set(theme.art.added && theme.art.added[`${kind}/${type}`] || []);
    for (const path of theme.files.keys()) {
      const match = new RegExp(`^catalogue/${kind}/${type}/(?:\\d+x\\d+/)?([^/]+)\\.[^.]+$`).exec(path);
      if (match && !match[1].endsWith("_focused")) names.add(match[1]);
    }
    const dim = viewDim().replace("/", "");
    const names_ = [...names].sort((a, b) => a.localeCompare(b)).map(name => {
      const path = artCandidates(kind, type, name).sort((a, b) => b.includes(`/${dim}/`) - a.includes(`/${dim}/`))
        .find(item => theme.files.has(item) && !item.includes("_focused."));
      return { name, root: path ? "package" : "", path: path || "", set: theme.art[`${kind}/${type}/${name}`] || "" };
    });
    return { names: names_, files: labList("art", IMAGE_EXTS) };
  }

  async function setArt(kind, type, name, source) {
    if (!["Folder", "Application", "Collection"].includes(kind) || !["grid", "box"].includes(type) || !name
      || /[\\/]/.test(name)) return "name";
    const candidates = artCandidates(kind, type, name);
    const key = `${kind}/${type}/${name}`;
    if (!source) {
      restore(candidates);
      delete theme.art[key];
      return "ok";
    }
    const from = lab.get(`art/${source}`);
    if (!from) return "name";
    const vector = extension(source) === "svg";
    const content = vector ? from : await fit(from, source, type === "box" ? 480 : 256);
    clear(candidates);
    theme.files.set(`catalogue/${kind}/${type}/${theme.target}${name}.${vector ? "svg" : "png"}`, content);
    theme.art[key] = source;
    return "ok";
  }

  function addArtName(kind, type, name) {
    const clean = name.trim();
    if (!clean || /[\\/]/.test(clean)) return "name";
    theme.art.added = theme.art.added || {};
    const list = theme.art.added[`${kind}/${type}`] = theme.art.added[`${kind}/${type}`] || [];
    if (!list.includes(clean)) list.push(clean);
    return "ok";
  }

  function fontMatch(slot, path) {
    const match = /^(?:(\d+x\d+)\/)?font\/(.*)$/.exec(path);
    if (!match || (theme.target && `${match[1]}/` !== theme.target) || !FONT_EXTS.includes(extension(path))) return false;
    const parts = match[2].split("/");
    parts.pop();
    if (parts[0] && !FONT_SLOTS.includes(parts[0]) && parts[0] !== "grid") parts.shift();
    if (slot !== "default") {
      if (parts[0] !== slot) return false;
      parts.shift();
    } else if (FONT_SLOTS.includes(parts[0])) {
      return false;
    }
    return !parts.length || (parts.length === 1 && parts[0] === "grid");
  }

  function setFont(slot, source) {
    if (!FONT_SLOTS.includes(slot)) return "name";
    const candidates = [...new Set([...theme.files.keys(), ...theme.original.keys()])].filter(path => fontMatch(slot, path));
    if (!source) {
      restore(candidates);
      delete theme.fonts[slot];
      return "ok";
    }
    const from = lab.get(`font/${source}`);
    if (!from || !FONT_EXTS.includes(extension(source))) return "name";
    clear(candidates);
    theme.files.set(`${theme.target}font/${slot === "default" ? "" : `${slot}/`}default.${extension(source)}`, from);
    theme.fonts[slot] = source;
    return "ok";
  }

  function soundFile(slot) {
    return [...theme.files.keys()].find(path => path.toLowerCase() === `sound/${slot}.wav`) || "";
  }

  function setSound(slot, source) {
    if (!SOUNDS.includes(slot)) return "name";
    const candidates = [...new Set([...theme.files.keys(), ...theme.original.keys()])].filter(path => path.toLowerCase() === `sound/${slot}.wav`);
    if (!source) {
      restore(candidates);
      delete theme.media[slot];
      return "ok";
    }
    const from = lab.get(`media/${source}`);
    if (!from || extension(source) !== "wav") return "name";
    clear(candidates);
    theme.files.set(`sound/${slot}.wav`, from);
    theme.media[slot] = source;
    return "ok";
  }

  function setMusic(tracks) {
    const candidates = [...new Set([...theme.files.keys(), ...theme.original.keys()])]
      .filter(path => path.startsWith("music/") && !path.slice(6).includes("/") && MUSIC_EXTS.includes(extension(path)));
    if (tracks.some(track => !lab.has(`media/${track}`) || !MUSIC_EXTS.includes(extension(track)))) return "name";
    if (!tracks.length) {
      restore(candidates);
      theme.music = [];
      return "ok";
    }
    clear(candidates);
    tracks.forEach(track => theme.files.set(`music/${track}`, lab.get(`media/${track}`)));
    theme.music = [...tracks];
    return "ok";
  }

  const OVERLAY_STEMS = { screen: "image/overlay", game: "overlay/base/default" };

  function overlayCandidates(slot) {
    return clearDims(false).flatMap(dim => OVERLAY_EXTS.map(ext => `${dim}${OVERLAY_STEMS[slot]}.${ext}`));
  }

  async function setOverlay(slot, source) {
    if (!Object.hasOwn(OVERLAY_STEMS, slot)) return "name";
    let status = "ok";
    for (const dim of writeDims()) {
      theme.dim = dim;
      status = await setOverlayDim(slot, source);
      if (status !== "ok") break;
    }
    return status;
  }

  async function setOverlayDim(slot, source) {
    const candidates = overlayCandidates(slot);
    if (!source) {
      restore(candidates);
      delete theme.overlays[slot];
      return "ok";
    }

    const from = lab.get(`overlay/${source}`);
    if (!from || isVideo(source)) return "name";
    clear(candidates);
    theme.files.set(`${theme.dim}${OVERLAY_STEMS[slot]}.png`, await cover(from, source));
    theme.overlays[slot] = source;
    return "ok";
  }

  const SPLASH_ROLES = ["bootlogo", "reboot", "shutdown"];
  const SPLASH_KEYS = { background: "background_colour", gradient: "background_gradient_colour", tint: "png_recolour",
    tintalpha: "png_recolour_alpha" };

  function variantNames() {
    return [...new Set([...theme.files.keys()].map(path => /^alternate\/([^/]+)\.(json|ini|muxalt)$/i.exec(path))
      .filter(match => match && !/_(bootlogo|reboot|shutdown)$/i.test(match[1])).map(match => match[1]))];
  }

  function variantInUse() {
    const name = text("active.txt").split(/\r?\n/)[0].trim();
    return variantNames().includes(name) ? name : "";
  }

  async function useVariant(name) {
    if (name && !variantNames().includes(name)) return "name";
    theme.files.set("active.txt", pkg.bytes(name));
    const archive = theme.files.get(`alternate/${name}.muxalt`);
    if (name && archive) (await pkg.read(archive.slice().buffer)).forEach((content, path) => theme.files.set(path, content));
    return "ok";
  }

  function createVariant(name, copy) {
    const clean = name.trim();
    if (!clean || /[\\/]/.test(clean) || clean.startsWith(".") || variantNames().includes(clean)) return "exists";
    const current = variantInUse();
    theme.files.set(`alternate/${clean}.json`, pkg.bytes("{}\n"));
    if (!copy || !current) return "ok";

    const pairs = [[".ini", ".ini"], [".json", ".json"], ...SPLASH_ROLES.map(role => [`_${role}.json`, `_${role}.json`])];
    pairs.forEach(([from, to]) => {
      if (theme.files.has(`alternate/${current}${from}`)) theme.files.set(`alternate/${clean}${to}`, theme.files.get(`alternate/${current}${from}`));
    });
    ["colour_l", "colour_r", "bright", "mode", "rgbconf.sh"].forEach(leaf => {
      const from = `alternate/rgb/${current}/${leaf}`;
      if (theme.files.has(from)) theme.files.set(`alternate/rgb/${clean}/${leaf}`, theme.files.get(from));
    });
    return "ok";
  }

  function deleteVariant(name) {
    if (!variantNames().includes(name)) return "name";
    const current = variantInUse();
    const exact = ["ini", "json", "muxalt"].map(ext => `alternate/${name}.${ext}`)
      .concat(SPLASH_ROLES.map(role => `alternate/${name}_${role}.json`));
    [...theme.files.keys()].forEach(path => {
      if (exact.includes(path) || path.startsWith(`alternate/${name}/`) || path.startsWith(`alternate/rgb/${name}/`)) theme.files.delete(path);
    });
    Object.keys(theme.kept).forEach(path => {
      if (exact.includes(path) || path.startsWith(`alternate/${name}/`) || path.startsWith(`alternate/rgb/${name}/`)) delete theme.kept[path];
    });
    if (current === name) theme.files.set("active.txt", pkg.bytes(""));
    return "ok";
  }

  function keepFirst(paths) {
    paths.forEach(path => { if (!(path in theme.kept)) theme.kept[path] = theme.files.get(path) || null; });
  }

  function putBack(paths) {
    paths.forEach(path => {
      if (!(path in theme.kept)) return;
      if (theme.kept[path]) theme.files.set(path, theme.kept[path]);
      else theme.files.delete(path);
      delete theme.kept[path];
    });
  }

  function lightFolder() {
    const current = variantInUse();
    return current ? `alternate/rgb/${current}/` : "rgb/";
  }

  function setLight(side, value) {
    const folder = lightFolder();
    const paths = ["colour_l", "colour_r", "rgbconf.sh"].map(leaf => `${folder}${leaf}`);
    if (!value) {
      putBack(paths);
      return "ok";
    }
    const hex = String(value).replace(/^#/, "").toUpperCase();
    if (!["l", "r"].includes(side) || !/^[0-9A-F]{6}$/.test(hex)) return "name";

    const colours = { l: text(paths[0]).trim().toUpperCase(), r: text(paths[1]).trim().toUpperCase() };
    colours[side] = hex;
    ["l", "r"].forEach(key => { if (!/^[0-9A-F]{6}$/.test(colours[key])) colours[key] = hex; });
    const level = Number.parseInt(text(`${folder}bright`), 10) > 0 ? Number.parseInt(text(`${folder}bright`), 10) : 76;
    const parts = key => [0, 2, 4].map(i => Number.parseInt(colours[key].slice(i, i + 2), 16)).join(" ");

    keepFirst(paths);
    theme.files.set(paths[0], pkg.bytes(colours.l));
    theme.files.set(paths[1], pkg.bytes(colours.r));
    theme.files.set(paths[2], pkg.bytes(`#!/bin/sh\n\n. /opt/muos/script/var/config.sh\n\n[ "$(GET_VAR "device" "led/rgb")" -eq 0 ] && return 0\n"$MUOS_RGB_BIN" -b AUTO 1 ${level} ${parts("l")} ${parts("r")}\n`));
    return "ok";
  }

  function splashFiles() {
    const current = variantInUse();
    return SPLASH_ROLES.map(role => (current ? `alternate/${current}_${role}.json` : `${role}.json`));
  }

  function setSplash(field, value) {
    const files = splashFiles();
    if (!value) {
      putBack(files);
      return "ok";
    }
    const key = SPLASH_KEYS[field];
    if (!key) return "name";

    let next;
    if (field === "tintalpha") {
      next = Number(value);
      if (!Number.isInteger(next) || next < 0 || next > 255) return "name";
    } else {
      next = String(value).replace(/^#/, "").toUpperCase();
      if (!/^[0-9A-F]{6}$/.test(next)) return "name";
    }

    keepFirst(files);
    for (const path of files) {
      const json = readJson(path);
      if (json === undefined) return "failed";
      const object = json || {};
      object[key] = next;
      theme.files.set(path, pkg.bytes(`${JSON.stringify(object, null, 2)}\n`));
    }
    return "ok";
  }

  function splashValues() {
    const json = readJson(splashFiles()[0]) || {};
    return Object.fromEntries(Object.entries(SPLASH_KEYS).map(([field, key]) => [field, json[key] === undefined ? "" : String(json[key])]));
  }

  let donor = new Map();

  const FONT_PATH = /^(\d+x\d+\/)?font\//;
  const PARTS = {
    glyphs: /^(\d+x\d+\/)?(glyph\/|image\/([^/]+\/)?grid\/)/,
    fonts: FONT_PATH,
    wallpapers: /^(\d+x\d+\/)?image\/(?!([^/]+\/)?grid\/|overlay\.|static\/)/,
    sounds: /^sound\//,
    music: /^music\//,
    overlays: /^(\d+x\d+\/)?(image\/overlay\.|overlay\/)/,
    boxart: /^catalogue\//
  };

  function donorParts(files) {
    donor = files;
    convertSchemes(donor);
    return Object.keys(PARTS).filter(part => [...donor.keys()].some(path => PARTS[part].test(path) && !path.endsWith("/")));
  }

  async function openDonor(file) {
    await loadData();
    return donorParts(await pkg.read(await file.arrayBuffer()));
  }

  function donorValues(dim) {
    const own = { files: theme.files, dim: theme.dim, target: theme.target };
    theme.files = donor;
    theme.target = "";
    const dims = dimList();
    theme.target = dims.includes(`${dim}/`) ? `${dim}/` : "";
    const fields = schemeFields("");
    const view = viewDim().replace("/", "");
    Object.assign(theme, own);
    return { fields, dim: view };
  }

  function takeParts(name) {
    const part = PARTS[name];
    if (!part) return "name";
    [...theme.files.keys()].filter(path => part.test(path) && !path.endsWith("/")).forEach(path => theme.files.delete(path));
    const dims = new Set(dimList());
    donor.forEach((bytes, path) => {
      const dim = /^\d+x\d+\//.exec(path);
      if (part.test(path) && !path.endsWith("/") && (!dim || dims.has(dim[0]))) theme.files.set(path, bytes);
    });
    const record = { glyphs: "glyphs", fonts: "fonts", wallpapers: "walls", sounds: "media", overlays: "overlays" }[name];
    if (record) theme[record] = {};
    if (name === "music") theme.music = [];
    if (name === "boxart") theme.art = { added: theme.art.added };
    return "ok";
  }

  function themeFont(slot) {
    const names = [...theme.files.keys()].filter(path => fontMatch(slot, path) && ["ttf", "otf"].includes(extension(path)));
    return names.find(path => path.startsWith(viewDim())) || names[0] || (slot === "default" ? "" : themeFont("default"));
  }

  function pictureFile(names) {
    for (const dim of [...new Set([viewDim(), ""])]) {
      const found = names.map(name => `${dim}${name}`).find(path => theme.files.has(path));
      if (found) return found;
    }
    return "";
  }

  async function handle(body) {
    const lines = { tracks: [], edits: [] };
    String(body).split("\n").forEach(line => {
      const at = line.indexOf("=");
      if (at <= 0) return;
      const kind = line.slice(0, at);
      if (kind === "track") lines.tracks.push(line.slice(at + 1));
      else if (kind === "set" || kind === "colour") lines.edits.push([kind, line.slice(at + 1)]);
      else lines[line.slice(0, at)] = line.slice(at + 1);
    });

    const actions = {
      wall: () => setWall(lines.slot, lines.source || ""),
      preview: () => setPreview(Number(lines.slot), lines.source || ""),
      credit: () => setCredit(lines.name || ""),
      rename: () => rename(lines.name || ""),
      export: () => download(),
      scheme: () => {
        const status = writeEdits(lines.screen || "", [{ section: lines.section, key: lines.key, value: lines.value || "" }]);
        return status === "ok" ? readScheme(lines.screen || "") : status;
      },
      schemeread: () => readScheme(lines.screen || ""),
      glyph: () => setGlyph(lines.screen || "", lines.glyph || "", lines.source || ""),
      art: () => lines.add ? addArtName(lines.kind, lines.type, lines.name || "") : setArt(lines.kind, lines.type, lines.name || "", lines.source || ""),
      font: () => setFont(lines.slot, lines.source || ""),
      media: () => setSound(lines.slot, lines.source || ""),
      music: () => setMusic(lines.tracks),
      overlay: () => setOverlay(lines.slot, lines.source || ""),
      colour: () => {
        const edits = colourEdits(lines.slot || "", lines.value || "");
        return edits ? writeEdits("", edits) : "name";
      },
      batch: () => setBatch(lines.edits, lines.screen || "", lines.shared === "1"),
      parts: () => takeParts(lines.name || ""),
      undo: () => undo(),
      resolution: () => setResolution(lines.op, lines.name || ""),
      variant: () => (lines.op === "use" ? useVariant(lines.name || "") : lines.op === "create"
        ? createVariant(lines.name || "", lines.source === "copy") : lines.op === "delete" ? deleteVariant(lines.name || "") : "name"),
      light: () => setLight(lines.slot, lines.value || ""),
      splash: () => setSplash(lines.key, lines.value || "")
    };
    theme.target = lines.action === "resolution" || !/^\d+x\d+$/.test(lines.dim || "") ? "" : `${lines.dim}/`;
    const action = actions[lines.action];
    const before = NO_UNDO.includes(lines.action) ? null : remember(lines.group || "");
    const status = action ? await action() : "failed";
    const last = history[history.length - 1];
    if (before && status !== "ok") Object.assign(theme, before.theme);
    else if (before && !sameFiles(before.theme.files) && !(before.group && last && last.group === before.group)) {
      history = [...history, before].slice(-UNDO_LIMIT);
    }
    result = { status, folder: theme.name };
  }

  function state() {
    return {
      values: {}, theme: themeColours(), creating: false, active: theme.name, themes: [{ folder: theme.name, own: true }],
      lab: {
        root: "offline", path: "lab", files: [...lab.keys()].filter(name => !name.includes("/")), walls: { ...theme.walls },
        fonts: { ...theme.fonts }, fontfiles: labList("font", FONT_EXTS), packages: [],
        credit: text("credits.txt").split(/\r?\n/)[0], mediafiles: labList("media", MUSIC_EXTS),
        media: Object.fromEntries(SOUNDS.map(slot => [slot, { set: theme.media[slot] || "", root: soundFile(slot) ? "package" : "",
          path: soundFile(slot) }])),
        shots: [], previews: theme.previews.map((set, index) => {
          const path = [viewDim(), ""].map(dim => `${dim}${PREVIEWS[index]}.png`).find(item => theme.files.has(item));
          return { set, root: path ? "package" : "", path: path || "" };
        }),
        music: [...theme.music], overlayfiles: labList("overlay", IMAGE_EXTS),
        overlays: { ...theme.overlays }, dims: dimsInPackage(), devicedim: "", viewdim: viewDim().replace("/", ""),
        undo: history.length, variants: variantNames(), variant: variantInUse(),
        lights: { l: text(`${lightFolder()}colour_l`).trim(), r: text(`${lightFolder()}colour_r`).trim() },
        splash: splashValues()
      }
    };
  }

  function reply(status, body, type = "application/json") {
    const bytes = body instanceof Uint8Array ? body : pkg.bytes(typeof body === "string" ? body : JSON.stringify(body));
    return {
      ok: status >= 200 && status < 300, status, error: status >= 300 ? String(body.error || "") : "", contentType: type,
      arrayBuffer: async () => bytes.slice().buffer, text: async () => pkg.text(bytes),
      json: async () => JSON.parse(pkg.text(bytes)), blob: async () => new Blob([bytes], { type })
    };
  }

  async function respond(path, options = {}) {
    const route = String(path).replace(/^\/+/, "").split("?")[0];
    const method = (options.method || "GET").toUpperCase();

    if (route === "api/studio") return reply(200, state());
    if (route === "api/studio/schemes") return reply(200, { schemes: [] });
    if (route === "api/studio/glyphs") return reply(200, { screens: glyphScreens() });
    if (route.startsWith("api/studio/glyphs/")) return reply(200, glyphList(decodeURIComponent(route.slice(18))));
    if (route.startsWith("api/studio/art/")) {
      const [kind, type] = route.slice(15).split("/");
      return reply(200, artList(kind, type));
    }
    if (route === "api/studio/scheme") return snapshot ? reply(200, snapshot) : reply(404, { error: "Read the settings first" });
    if (route === "api/studio/create" && method === "POST") {
      result = { status: "working", folder: theme.name };
      handle(options.body).catch(() => { result = { status: "failed", folder: theme.name }; });
      return reply(200, { ok: true });
    }
    if (route === "api/studio/create") return reply(200, result);

    const file = /^api\/files\/(offline|package|site)\/(download|upload)\/(.+)$/.exec(route);
    if (file) {
      const target = file[3].split("/").map(decodeURIComponent).join("/");
      if (file[2] === "upload" && file[1] === "offline" && target.startsWith("lab/")) {
        const body = options.body instanceof Blob ? new Uint8Array(await options.body.arrayBuffer()) : new Uint8Array(options.body);
        lab.set(target.slice(4), body);
        if (options.onProgress) options.onProgress(body.length, body.length);
        return reply(200, { ok: true });
      }
      if (file[1] === "site") {
        const response = await fetch(`/${target.split("/").map(encodeURIComponent).join("/")}`);
        return response.ok ? reply(200, new Uint8Array(await response.arrayBuffer()), response.headers.get("Content-Type") || "")
          : reply(404, { error: "Not found" });
      }
      const source = file[1] === "offline" ? lab.get(target.replace(/^lab\//, "")) : theme.files.get(target);
      const types = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
        gif: "image/gif", mp4: "video/mp4", wav: "audio/wav", ogg: "audio/ogg", mp3: "audio/mpeg" };
      return source ? reply(200, source, types[extension(target)] || "application/octet-stream") : reply(404, { error: "Not found" });
    }
    if (method === "POST") return reply(200, { ok: true });
    return reply(404, { error: "Not available without a device" });
  }

  const RESOLUTIONS = ["320x240", "480x320", "640x480", "720x480", "720x576", "720x720", "1024x768", "1280x720",
    "1366x768", "1920x1080"];

  function setResolution(op, dim) {
    if (!RESOLUTIONS.includes(dim)) return "name";
    const present = dimsInPackage().includes(dim);
    if (op === "add") {
      if (present) return "exists";
      theme.files.set(`${dim}/`, new Uint8Array(0));
      return "ok";
    }
    if (op !== "remove" || !present) return "name";
    [...theme.files.keys()].filter(path => path.startsWith(`${dim}/`)).forEach(path => theme.files.delete(path));
    return "ok";
  }


  window.MUOffline = {
    open, respond, download,
    name: () => theme.name,
    files: () => theme.files,
    values: screen => Object.fromEntries(schemeFields(screen).map(field => [`${field[0]}.${field[1]}`, field[5]])),
    view: target => {
      theme.target = /^\d+x\d+$/.test(target || "") ? `${target}/` : "";
      theme.dim = viewDim();
      return size();
    },
    glyph: glyphFile,
    font: themeFont,
    picture: pictureFile,
    openDonor, donorValues,
    converted: () => theme.converted,
    resolutions: () => RESOLUTIONS
  };
})();
