(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const data = JSON.parse($("#theme-data").textContent);
  let findings = [];
  let level = "all";

  const setStatus = window.MUPage.statusLine("theme-status");

  async function validate(files) {
    const entries = files.map(file => {
      const full = window.MUPage.fullPath(file);
      const parts = full.split("/");
      return {file, path: parts.length > 1 ? parts.slice(1).join("/") : parts[0], theme: parts.length > 1 ? parts[0] : ""};
    });
    const name = entries.find(entry => entry.path === "name.txt");
    $("#theme-name").textContent = name ? (await name.file.text()).trim() || entries[0].theme : entries[0].theme || "Theme";
    findings = await window.MUThemeCheck.check(entries, data, setStatus);
    render(entries.length);
  }

  function render(total) {
    const counts = {error: 0, warning: 0, note: 0};
    for (const finding of findings) counts[finding.kind] += 1;
    const summary = $("#theme-summary");
    summary.replaceChildren();
    for (const [label, value] of [["Files checked", total], ["Errors", counts.error], ["Warnings", counts.warning], ["Notes", counts.note]]) {
      const term = document.createElement("dt");
      term.textContent = label;
      const detail = document.createElement("dd");
      detail.textContent = String(value);
      summary.append(term, detail);
    }
    const verdict = $("#theme-verdict");
    verdict.textContent = counts.error ? "Has errors" : counts.warning ? "Works, with warnings" : "Ready to share";
    verdict.className = `status ${counts.error ? "bad" : counts.warning ? "" : "good"}`.trim();
    renderList();
    $("#theme-empty").hidden = true;
    $("#theme-report").hidden = false;
    setStatus(`Checked ${total} files.`, counts.error ? "bad" : "good");
  }

  function renderList() {
    const list = $("#theme-findings");
    list.replaceChildren();
    const shown = findings.filter(finding => level === "all" || finding.kind === level)
      .sort((a, b) => a.path.localeCompare(b.path));
    if (!shown.length) {
      const item = document.createElement("li");
      item.className = "good";
      item.textContent = level === "all" ? "No problems found." : "Nothing in this group.";
      list.append(item);
      return;
    }
    for (const finding of shown) {
      const item = document.createElement("li");
      item.className = finding.kind;
      const path = document.createElement("code");
      path.textContent = finding.path;
      item.append(path, document.createTextNode(` ${finding.message}`));
      list.append(item);
    }
  }

  function start(files) {
    const list = [...files];
    if (!list.length) return;
    validate(list).catch(error => setStatus(`The theme could not be checked: ${error.message}`, "bad"));
  }

  window.MUPage.onOpen("theme-folder", start);
  document.querySelectorAll("#theme-report .tabs button").forEach(button => {
    button.addEventListener("click", () => {
      level = button.dataset.level;
      document.querySelectorAll("#theme-report .tabs button").forEach(other => other.classList.toggle("active", other === button));
      renderList();
    });
  });
  const tool = $("#theme-tool");
  window.MUPage.dropZone(tool, start);

  const device = window.MUTool;
  if (device) {
    device.bar($("#theme-tool .toolbar"), [
      ["Check an Installed Theme", async () => {
        try {
          const folders = (await device.folders("theme")).filter(name => name.toLowerCase() !== "override");
          const picked = await device.choose("Check a theme installed on the device", folders.sort((a, b) => a.localeCompare(b, "en-AU")).map(name => ({label: name, value: name})));
          if (!picked) return;
          const listed = await device.listIn("theme", picked);
          const files = [];
          for (let index = 0; index < listed.length; index++) {
            setStatus(`Reading ${index + 1} of ${listed.length} from ${picked}`);
            const file = await device.file("theme", listed[index].path);
            file.relativePath = listed[index].path;
            files.push(file);
          }
          start(files);
        } catch (error) {
          setStatus(`Could not read that theme from the device: ${error.message}`, "bad");
        }
      }, true]
    ]);
  }
})();
