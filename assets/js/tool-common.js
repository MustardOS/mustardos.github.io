(() => {
  "use strict";

  const naturalOrder = new Intl.Collator(undefined, {numeric: true, sensitivity: "base"}).compare;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function statusLine(id) {
    const line = document.getElementById(id);
    return (text, kind = "") => {
      line.textContent = text;
      line.className = `status ${kind}`.trim();
    };
  }

  function progressLine(name) {
    const empty = document.getElementById(`${name}-empty`);
    const emptyText = empty.textContent;
    const summary = document.getElementById(`${name}-summary`);
    return text => {
      if (text) {
        if (summary) summary.hidden = true;
        document.getElementById(`${name}-results`).replaceChildren();
      }
      empty.textContent = text || emptyText;
      empty.classList.toggle("busy", Boolean(text));
      empty.hidden = false;
    };
  }

  function saveFile(name, content, type) {
    const link = element("a");
    link.href = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], {type}));
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }

  const fullPath = file => file.webkitRelativePath || file.relativePath || file.name;

  function onOpen(id, handler) {
    document.getElementById(id).addEventListener("change", event => {
      const files = [...event.target.files];
      event.target.value = "";
      if (files.length) handler(files);
    });
  }

  async function droppedFiles(transfer) {
    const entries = [...transfer.items].map(item => item.webkitGetAsEntry && item.webkitGetAsEntry()).filter(Boolean);
    if (!entries.length) return [...transfer.files];

    const files = [];
    async function walk(entry, prefix) {
      if (entry.isFile) {
        const file = await new Promise(resolve => entry.file(resolve, () => resolve(null)));
        if (!file) return;
        file.relativePath = prefix + file.name;
        files.push(file);
        return;
      }
      const reader = entry.createReader();
      let batch;
      do {
        batch = await new Promise(resolve => reader.readEntries(resolve, () => resolve([])));
        for (const child of batch) await walk(child, `${prefix}${entry.name}/`);
      } while (batch.length);
    }
    for (const entry of entries) await walk(entry, "");
    return files;
  }

  function dropZone(area, handler) {
    area.addEventListener("dragover", event => { event.preventDefault(); area.classList.add("dropping"); });
    area.addEventListener("dragleave", () => area.classList.remove("dropping"));
    area.addEventListener("drop", async event => {
      event.preventDefault();
      area.classList.remove("dropping");
      const files = await droppedFiles(event.dataTransfer);
      if (files.length) handler(files);
    });
  }

  window.MUPage = {dropZone, element, fullPath, naturalOrder, onOpen, progressLine, saveFile, statusLine};
})();
