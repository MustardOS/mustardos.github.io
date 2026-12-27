(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const {dropZone, element, fullPath, onOpen, progressLine, statusLine} = window.MUPage;
  const setStatus = statusLine("bios-status");
  const setProgress = progressLine("bios");
  const CHUNK = 2 * 1024 * 1024;
  const ZIP_TAIL = 65557;
  const LABELS = {good: "Correct", unsure: "Unverified", fix: "Problem", missing: "Missing"};
  const ORDER = ["fix", "unsure", "good", "missing"];
  let groups = [];
  let known = {};
  let expected = new Set();
  let expectedNames = new Set();
  let expectedFolders = new Set();
  let knownSizes = new Set();
  let report = [];
  let scan = 0;

  const nameOf = path => path.slice(path.lastIndexOf("/") + 1);
  const folderOf = path => path.slice(0, path.lastIndexOf("/") + 1);
  const lower = path => path.toLowerCase();
  const isZip = path => /\.zip$/i.test(path);
  const amount = (count, one, many) => `${count.toLocaleString()} ${count === 1 ? one : many}`;

  function prepare(data, copies) {
    const lists = new Map();
    for (const [key, system] of Object.entries(data)) {
      if (!Array.isArray(system.bios) || !system.bios.length) continue;
      const files = system.bios.map(entry => entry.file);
      const id = JSON.stringify([...files].sort());
      if (!lists.has(id)) lists.set(id, {names: [], files, needed: new Set()});
      lists.get(id).names.push(system.catalogue || key);
      for (const core of [...Object.values(system.libretro || {}), ...Object.values(system.external || {})])
        if (core.bios_required === 1) lists.get(id).needed.add(core.name);
    }
    groups = [...lists.values()].map(({names, files, needed}) => ({name: names.sort().join(", "), files, needed: [...needed]}))
      .sort((a, b) => a.name.localeCompare(b.name));
    known = copies;
    const files = groups.flatMap(group => group.files);
    expected = new Set(files.map(lower));
    expectedNames = new Set(files.map(file => lower(nameOf(file))));
    expectedFolders = new Set(files.filter(file => file.includes("/")).map(file => lower(file.split("/")[0])));
    knownSizes = new Set(Object.values(known).flatMap(copy => copy.size));
  }

  function insideBios(files) {
    const under = pattern => files.map(file => ({file, at: file.path.match(pattern)})).filter(({at}) => at)
      .map(({file, at}) => ({...file, path: file.path.slice(at[0].length)}));
    const card = under(/^(?:.*?\/)?muos\/bios\//i);
    if (card.length) return card;

    const tops = new Set(files.map(file => lower(file.path.split("/")[0])));
    const single = tops.size === 1 && files.every(file => file.path.includes("/"));
    if (!single || expectedFolders.has([...tops][0])) return files;
    const folder = under(/^(?:[^/]+\/)?bios\//i);
    return folder.length ? folder : under(/^[^/]+\//);
  }

  function relevant(file) {
    const path = lower(file.path);
    if (expected.has(path)) return true;
    if (path.includes("/") && !expectedFolders.has(path.split("/")[0])) return false;
    return expectedNames.has(nameOf(path)) || knownSizes.has(file.size);
  }

  async function md5(blob) {
    const spark = new SparkMD5.ArrayBuffer();
    for (let offset = 0; offset < blob.size; offset += CHUNK)
      spark.append(await blob.slice(offset, offset + CHUNK).arrayBuffer());
    return spark.end();
  }

  async function wholeZip(blob) {
    const tail = new Uint8Array(await blob.slice(Math.max(0, blob.size - ZIP_TAIL)).arrayBuffer());
    for (let i = tail.length - 22; i >= 0; i--)
      if (tail[i] === 0x50 && tail[i + 1] === 0x4b && tail[i + 2] === 5 && tail[i + 3] === 6) return true;
    return false;
  }

  async function inspect(file) {
    try {
      const blob = await file.read();
      if (!blob.size) return {...file, fault: "This file is empty. Copy it again."};
      if (isZip(file.path) && !await wholeZip(blob)) return {...file, fault: "This ZIP file is damaged. Copy it again."};
      return {...file, hash: await md5(blob)};
    } catch (error) {
      return {...file, fault: "This file could not be read. Copy it again."};
    }
  }

  function sums(file, found) {
    const copies = known[lower(file)];
    if (!copies || (found && copies.md5.includes(found.hash))) return [];
    return [...(found && found.hash ? [["Your MD5", [found.hash]]] : []), ["Known good MD5", copies.md5]];
  }

  function verdict(file, found, loose) {
    if (found.fault) return {state: "fix", note: found.fault};
    if (!loose && found.path !== file)
      return {state: "unsure", note: `Found as ${found.path}. Rename it if games do not start, as some SD cards treat capital letters as different.`};

    const copies = known[lower(file)];
    const place = loose && folderOf(file) ? `Put it in the ${folderOf(file).slice(0, -1)} folder.` : "";
    if (copies && copies.md5.includes(found.hash)) return {state: "good", note: place};
    const reason = isZip(file) ? "ZIP files can differ even with the same contents, so only replace it if games do not start."
      : copies ? "This copy is not one we know. It may still work, so only replace it if games do not start."
        : "This file is different on every console.";
    return {state: "unsure", note: place ? `${reason} ${place}` : reason};
  }

  function check(files, loose) {
    const exact = new Map(files.map(file => [file.path, file]));
    const anyCase = new Map(files.map(file => [lower(loose ? nameOf(file.path) : file.path), file]));
    const placed = loose ? expectedNames : expected;
    const strays = files.filter(file => !placed.has(lower(file.path)) && !file.fault);

    report = groups.map(group => {
      const taken = new Set();
      const rows = group.files.map(file => {
        const found = exact.get(file) || anyCase.get(lower(loose ? nameOf(file) : file));
        if (found) return {file, found, ...verdict(file, found, loose)};

        const copies = known[lower(file)];
        const sameName = other => lower(nameOf(other.path)) === lower(nameOf(file));
        const sameCopy = other => copies && copies.md5.includes(other.hash);
        const stray = strays.find(other => !taken.has(other) && (sameName(other) || sameCopy(other)));
        if (!stray) return {file, state: "missing"};
        taken.add(stray);
        return {file, found: stray, ...sameName(stray)
          ? {state: "unsure", note: `Found as ${stray.path}. Move it to ${folderOf(file) ? `the ${folderOf(file).slice(0, -1)}` : "the bios"} folder if games do not start.`}
          : {state: "fix", note: `Rename ${stray.path} to ${file}.`}};
      });
      return {group, rows, worst: ORDER.find(state => rows.some(row => row.state === state))};
    }).sort((a, b) => ORDER.indexOf(a.worst) - ORDER.indexOf(b.worst));
  }

  function fileRow({file, found, state, note}) {
    const item = element("li");
    item.append(element("span", `bios-state bios-${state}`, LABELS[state]), element("code", "bios-name", file));
    if (note) item.append(element("span", "help", note));
    const compare = state === "good" ? [] : sums(file, found);
    if (compare.length) {
      const list = element("dl", "bios-sums");
      for (const [label, hashes] of compare) {
        const value = element("dd");
        value.append(...hashes.map(hash => element("code", "", hash)));
        list.append(element("dt", "", label), value);
      }
      item.append(list);
    }
    return item;
  }

  function fileList(rows) {
    const list = element("ul", "bios-files");
    list.append(...rows.map(fileRow));
    return list;
  }

  function panelFor({group, rows, worst}) {
    const found = rows.filter(row => row.state !== "missing");
    const missing = rows.filter(row => row.state === "missing");
    const panel = element("section", "panel bios-system");
    const head = element("div", "section-head");
    head.append(element("h2", "", group.name), element("span", "help", `${found.length} of ${rows.length} found`));
    panel.append(head);

    if (found.length) panel.append(fileList(found.sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state))));
    if (missing.length) {
      const section = element("div", "bios-missing-files");
      section.append(element("h3", "", "Not found"));
      if (worst === "missing" && group.needed.length)
        section.append(element("p", "", `${group.needed.join(", ")} ${group.needed.length === 1 ? "needs" : "need"} at least one of these files to start.`));
      section.append(fileList(missing));
      panel.append(section);
    }
    return panel;
  }

  function render() {
    const shown = report.filter(entry => entry.worst !== "missing" || $("#bios-all").checked);
    $("#bios-results").replaceChildren(...shown.map(panelFor));
    $("#bios-empty").hidden = shown.length > 0;
  }

  function summarise() {
    const states = new Map();
    for (const row of report.flatMap(entry => entry.rows).filter(row => row.found)) {
      const now = states.get(row.found.path);
      if (!now || ORDER.indexOf(row.state) < ORDER.indexOf(now)) states.set(row.found.path, row.state);
    }
    const counts = {good: 0, unsure: 0, fix: 0};
    for (const state of states.values()) counts[state] += 1;

    if (!states.size) setStatus("No BIOS files for a MustardOS system were found here. Open the MUOS/bios folder from your SD card.", "bad");
    else {
      const parts = Object.keys(counts).filter(state => counts[state])
        .map(state => `${counts[state].toLocaleString()} ${state === "fix" ? "with a problem" : lower(LABELS[state])}`);
      setStatus(`${amount(states.size, "BIOS file", "BIOS files")} checked: ${parts.join(", ")}.`, counts.fix ? "bad" : "good");
    }
  }

  async function load(list) {
    const mine = ++scan;
    await ready;
    const files = insideBios(list.filter(file => !nameOf(file.path).startsWith(".")));
    const loose = files.length > 0 && files.every(file => !file.path.includes("/")) && list.every(file => !file.path.includes("/"));
    const wanted = files.filter(relevant);

    const checked = [];
    for (const [index, file] of wanted.entries()) {
      setProgress(`Checking ${index + 1} of ${wanted.length}: ${nameOf(file.path)}`);
      checked.push(await inspect(file));
      if (mine !== scan) return;
    }
    setProgress("");
    check(checked, loose);
    render();
    summarise();
  }

  function stopped(error) {
    setProgress("");
    setStatus(`The check stopped: ${error.message}`, "bad");
  }

  const fromFiles = files => load(files.map(file => ({path: fullPath(file), size: file.size, read: async () => file})))
    .catch(stopped);

  const json = url => fetch(url).then(response => {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  });
  const device = window.MUTool;
  const ready = Promise.all([
    device ? device.core().then(result => JSON.parse(result.text)) : json("/assets/data/core-assign.json"),
    json("/assets/data/bios-known.json")
  ]).then(([data, copies]) => prepare(data, copies));
  ready.catch(() => setStatus("The BIOS list could not be loaded. Refresh the page to try again.", "bad"));

  onOpen("bios-folder", fromFiles);
  onOpen("bios-files", fromFiles);
  dropZone($("#bios-tool"), fromFiles);
  $("#bios-all").addEventListener("change", async () => {
    await ready;
    if (!report.length) check([], false);
    render();
  });

  if (device) {
    device.bar($("#bios-tool .toolbar"), [
      ["Check This Device", async () => {
        try {
          setProgress("Reading MUOS/bios on the device");
          const listed = await device.list("bios");
          await load(listed.map(({path, size}) => ({path: `MUOS/bios/${path}`, size, read: () => device.file("bios", path)})));
        } catch (error) {
          stopped(error);
        }
      }, true]
    ]);
  }
})();
