(() => {
  "use strict";

  function create(data) {
    data.scheme.meta = Object.assign({META_CUT: "int"}, data.scheme.meta || {});
    const glyphs = new Set(data.glyphs.filter(Boolean));
    const modules = new Set(data.modules);
    const resolutions = new Set(data.resolutions);
    const sounds = new Set(data.sounds);
    const ROOT_FOLDERS = new Set(["scheme", "font", "glyph", "image", "layout", "alternate", "sound", "rgb", "overlay", "catalogue"]);
    const RES_FOLDERS = new Set(["scheme", "font", "glyph", "image", "layout", "overlay"]);
    const META = ["name.txt", "version.txt", "credits.txt"];
    const IMAGE_LIMIT = 4 * 1024 * 1024;
    const VIDEO_LIMIT = 16 * 1024 * 1024;
    let findings = [];

    function add(kind, path, message) {
      findings.push({kind, path, message});
    }

    function readText(file) {
      return file.text();
    }

    function distance(a, b) {
      const row = Array.from({length: b.length + 1}, (_, index) => index);
      for (let i = 1; i <= a.length; i++) {
        let previous = row[0];
        row[0] = i;
        for (let j = 1; j <= b.length; j++) {
          const current = row[j];
          row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
          previous = current;
        }
      }
      return row[b.length];
    }

    function nearest(word, options) {
      let best = "";
      let score = Infinity;
      for (const option of options) {
        const value = distance(word, option);
        if (value < score) {
          score = value;
          best = option;
        }
      }
      return score <= Math.max(2, Math.floor(word.length / 4)) ? best : "";
    }

    function readText(file) {
      return file.text();
    }

    function checkValue(path, line, section, key, kind, value) {
      const text = value.trim();
      if (kind === "hex" && !/^#?[0-9a-fA-F]{6}$/.test(text))
        add("error", path, `Line ${line}: [${section}] ${key} should be a six digit colour such as FFFFFF, found "${text}"`);
      else if ((kind === "int" || kind === "uint") && !/^-?\d+$/.test(text))
        add("error", path, `Line ${line}: [${section}] ${key} should be a whole number, found "${text}"`);
      else if (kind === "uint" && Number(text) < 0)
        add("error", path, `Line ${line}: [${section}] ${key} cannot be negative`);
      else if (kind === "float" && Number.isNaN(Number(text)))
        add("error", path, `Line ${line}: [${section}] ${key} should be a number, found "${text}"`);
      else if (key.endsWith("_ALPHA") && /^\d+$/.test(text) && Number(text) > 255)
        add("warning", path, `Line ${line}: [${section}] ${key} is ${text}, but alpha values go up to 255`);
    }

    async function checkScheme(path, file) {
      const text = await readText(file);
      let section = "";
      const seen = new Set();
      const sections = Object.keys(data.scheme);
      text.split(/\r?\n/).forEach((raw, index) => {
        const line = raw.trim();
        if (!line || line.startsWith("#") || line.startsWith(";")) return;
        const header = line.match(/^\[(.+)\]$/);
        if (header) {
          section = header[1].trim();
          if (!data.scheme[section]) {
            const guess = nearest(section, sections);
            add("warning", path, `Line ${index + 1}: section [${section}] is not read by MustardOS${guess ? `. Did you mean [${guess}]?` : ""}`);
          }
          return;
        }
        const equals = line.indexOf("=");
        if (equals < 0) {
          add("warning", path, `Line ${index + 1}: "${line}" is not a KEY = value line`);
          return;
        }
        const key = line.slice(0, equals).trim();
        const value = line.slice(equals + 1);
        if (!section) {
          add("warning", path, `Line ${index + 1}: ${key} is outside any [section]`);
          return;
        }
        const known = data.scheme[section];
        if (!known) return;
        if (!known[key]) {
          const guess = nearest(key, Object.keys(known));
          add("warning", path, `Line ${index + 1}: [${section}] ${key} is not read by MustardOS${guess ? `. Did you mean ${guess}?` : ""}`);
          return;
        }
        const id = `${section}.${key}`;
        if (seen.has(id)) add("warning", path, `Line ${index + 1}: [${section}] ${key} is set more than once; the last value wins`);
        seen.add(id);
        checkValue(path, index + 1, section, key, known[key], value);
      });
    }

    async function imageSize(file) {
      try {
        const bitmap = await createImageBitmap(file);
        const size = {width: bitmap.width, height: bitmap.height};
        bitmap.close();
        return size;
      } catch (_) {
        return null;
      }
    }

    async function checkJson(label, file) {
      try {
        JSON.parse(await file.text());
      } catch (error) {
        add("error", label, "This JSON file cannot be read, so MustardOS ignores it");
      }
    }

    async function checkFile(path, file, resolution, label = path) {
      const parts = path.split("/");
      const area = parts[0];
      const name = parts[parts.length - 1];
      const extension = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";

      if (area === "scheme") {
        if (extension !== "ini") return add("warning", label, "Only .ini files are read from scheme");
        const stem = name.slice(0, -4);
        if (stem !== "global" && stem !== "default" && !modules.has(stem))
          add("warning", label, `${stem} is not a MustardOS module, so this file is never read`);
        if (stem === "global" && resolution) add("warning", label, "global.ini is only read from the theme root");
        iniCount += 1;
        return checkScheme(label, file);
      }

      if (area === "glyph") {
        if (parts.length < 3) return add("warning", label, "Glyphs belong in glyph/<module>/<name>.svg");
        if (extension !== "svg" && extension !== "png") return add("warning", label, "Glyphs should be .svg or .png files");
        const key = `${parts[1]}/${name.slice(0, name.lastIndexOf("."))}`;
        if (!glyphs.has(key)) add("note", label, "This glyph name is not used by the bundled theme, so it may never be shown");
        return;
      }

      if (area === "layout") {
        const stem = name.replace(/\.json$/i, "");
        if (parts.length !== 2 || stem === name) return add("warning", label, "Layouts belong in layout/<screen>.json");
        if (!modules.has(stem)) add("warning", label, `${stem} is not a MustardOS screen, so this layout is never read`);
        return checkJson(label, file);
      }

      if (area === "font") {
        if (extension !== "ttf" && extension !== "otf") add("warning", label, "Fonts should be TrueType (.ttf) or OpenType (.otf)");
        return;
      }

      if (area === "sound") {
        if (extension !== "wav") return add("warning", label, "Interface sounds should be .wav files");
        if (!sounds.has(name.slice(0, -4))) add("note", label, "This sound name is not one the frontend plays");
        return;
      }

      if (area === "image") {
        if (file.size > (extension === "mp4" ? VIDEO_LIMIT : IMAGE_LIMIT))
          add("warning", label, `This file is ${(file.size / 1048576).toFixed(1)} MB and will slow loading`);
        if ((extension === "png" || extension === "jpg" || extension === "jpeg") && parts[1] === "wall" && resolution) {
          const size = await imageSize(file);
          if (size && `${size.width}x${size.height}` !== resolution)
            add("warning", label, `Wallpaper is ${size.width}x${size.height} but sits in the ${resolution} folder`);
        }
      }

      if (area === "catalogue") return;
    }

    let iniCount = 0;

    async function run(given, progress) {
      findings = [];
      iniCount = 0;
      const entries = given.filter(entry => !entry.path.split("/").some(part => part.startsWith(".")));

      const paths = new Set(entries.map(entry => entry.path));
      for (const meta of META) if (!paths.has(meta)) add("warning", meta, "Missing. Theme pickers and the theme site show this information");

      const topLevel = new Set(entries.map(entry => entry.path.split("/")[0]));
      let resolutionCount = 0;
      for (const top of topLevel) {
        if (!top.includes(".") || top === "assets.muxzip") {
          if (/^\d+x\d+$/.test(top)) {
            if (!resolutions.has(top)) add("error", top, `${top} is not a supported resolution, so this folder is never read`);
            else resolutionCount += 1;
          } else if (!ROOT_FOLDERS.has(top) && top !== "assets.muxzip" && !paths.has(top)) {
            add("warning", top, "This folder is not part of the theme structure and is ignored");
          }
        }
      }

      for (let index = 0; index < entries.length; index++) {
        const entry = entries[index];
        if (progress) progress(`Checking ${index + 1} of ${entries.length}: ${entry.path}`);
        const parts = entry.path.split("/");
        if (parts.length === 1) {
          if (parts[0] === "theme.json" || /^(bootlogo|reboot|shutdown)\.json$/.test(parts[0])) await checkJson(entry.path, entry.file);
          else if (!META.includes(parts[0]) && !["active.txt", "assets.muxzip", "lab.txt"].includes(parts[0]) && !/^preview(\.\d+)?\.png$/.test(parts[0]))
            add("note", entry.path, "Loose file in the theme root");
          continue;
        }
        if (/^\d+x\d+$/.test(parts[0])) {
          if (!resolutions.has(parts[0])) continue;
          const inner = parts.slice(1);
          if (inner.length === 1) {
            if (inner[0] === "theme.json") await checkJson(entry.path, entry.file);
            continue;
          }
          if (!RES_FOLDERS.has(inner[0])) {
            add("warning", entry.path, `${inner[0]} is not read from a resolution folder`);
            continue;
          }
          await checkFile(inner.join("/"), entry.file, parts[0], entry.path);
          continue;
        }
        if (parts[0] === "alternate") {
          const name = parts[parts.length - 1].toLowerCase();
          if (parts.length === 2 && name.endsWith(".ini")) {
            iniCount += 1;
            await checkScheme(entry.path, entry.file);
          } else if (parts.length === 2 && name.endsWith(".json")) {
            await checkJson(entry.path, entry.file);
          } else if (parts.length === 2 && !name.endsWith(".muxalt")) {
            add("warning", entry.path, "Alternatives should be .json schemes or .muxalt packages");
          } else if (parts.length > 2 && name.endsWith(".ini") && parts.includes("scheme")) {
            iniCount += 1;
          } else if (parts.length > 2 && name === "theme.json") {
            await checkJson(entry.path, entry.file);
          }
          continue;
        }
        if (ROOT_FOLDERS.has(parts[0])) await checkFile(entry.path, entry.file, "");
      }

      const hasJson = [...paths].some(path => /^(\d+x\d+\/)?theme\.json$/.test(path));
      if (!hasJson && !resolutionCount && !topLevel.has("scheme")) add("error", "theme.json", "No theme.json or scheme folder in the root or any resolution folder");
      if (iniCount) add("note", "scheme", `${iniCount} INI scheme ${iniCount === 1 ? "file keeps" : "files keep"} working, but MustardOS is moving to theme.json. Move them by opening the theme in the Theme Lab, or with tooling/theme_ini_to_json.py in the frontend repository`);
      return findings;
    }

    return run;
  }

  window.MUThemeCheck = {
    check: (entries, data, progress) => create(JSON.parse(JSON.stringify(data)))(entries, progress)
  };
})();
