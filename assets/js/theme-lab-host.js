(() => {
  "use strict";

  const link = window.MUDevice;
  const handlers = {};
  const el = id => document.getElementById(id);
  const make = window.MUPage.element;

  function t(text, ...values) {
    let index = 0;
    return String(text).replace(/%s/g, () => (index < values.length ? String(values[index++]) : "%s"));
  }

  function respond(path, options = {}) {
    if (window.MU.offline) return window.MUOffline.respond(path, options);
    return link.request(`/${String(path).replace(/^\/+/, "")}`, {
      method: options.method || "GET",
      body: options.body,
      contentType: options.type || (options.headers && options.headers["Content-Type"]) || "",
      onProgress: options.onProgress
    });
  }

  async function api(path, options = {}) {
    const response = await respond(path, options);
    let payload = null;
    try { payload = await response.json(); } catch (error) { payload = null; }
    if (!response.ok) throw new Error((payload && payload.error) || response.error || `Request failed (${response.status})`);
    return payload;
  }

  async function fetchAuthed(path, options = {}) {
    if (String(path).startsWith("api/screen/live")) return { ok: false, status: 404 };
    return respond(path, options);
  }

  function uploadAuthed(path, body, headers, onProgress) {
    return respond(path, { method: "PUT", body, headers, onProgress });
  }

  function showToast(text, kind = "info") {
    const toast = make("div", `theme-lab-toast ${kind}`, text);
    document.body.append(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  function problem(message, retry) {
    const box = make("div", "box");
    box.append(make("p", "note danger", message));
    if (retry) {
      const again = make("button", "link", "Try again");
      again.type = "button";
      again.addEventListener("click", retry);
      box.append(again);
    }
    return box;
  }

  window.MU = {
    api, el, make, t, showToast, problem, fetchAuthed, uploadAuthed,
    readMultipart: async () => {},
    canManage: () => true,
    unlock: () => {},
    onAuthChange: () => {},
    register: (name, handler) => { handlers[name] = handler; }
  };

  const view = el("view-studio");
  const gate = el("theme-lab-gate");
  const offlineStatus = el("lab-offline-status");

  function sessionBar(offline) {
    const session = el("lab-session");
    session.replaceChildren();
    session.hidden = false;
    if (!offline) {
      link.panel(session);
      return;
    }
    const row = make("div", "toolbar device-bar");
    row.append(make("span", "device-label", `Working on ${window.MUOffline.name()} in this browser`));
    const close = make("button", "", "Close Theme");
    close.type = "button";
    close.addEventListener("click", () => {
      if (window.confirm("Close this theme? Anything you have not downloaded as a package is lost.")) {
        window.removeEventListener("beforeunload", keepWork);
        location.reload();
      }
    });
    row.append(close);
    session.append(row);
  }

  function start(offline) {
    window.MU.offline = offline;
    view.classList.toggle("offline", offline);
    gate.hidden = true;
    sessionBar(offline);
    view.hidden = false;
    if (handlers.studio) handlers.studio.load();
  }

  function keepWork(event) {
    event.preventDefault();
    event.returnValue = "";
  }

  async function openOffline(read) {
    offlineStatus.textContent = "Opening...";
    try {
      const { files, name } = await read();
      if (!files.size) throw new Error("That theme is empty");
      await window.MUOffline.open(files, name);
      offlineStatus.textContent = "";
      window.addEventListener("beforeunload", keepWork);
      start(true);
    } catch (error) {
      offlineStatus.textContent = error.message;
    }
  }

  el("lab-open-package").addEventListener("change", event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (file) openOffline(async () => ({
      files: await window.MUThemePackage.read(await file.arrayBuffer()), name: file.name.replace(/\.[^.]*$/, "")
    }));
  });

  el("lab-open-folder").addEventListener("change", event => {
    const list = [...event.target.files];
    event.target.value = "";
    if (list.length) openOffline(async () => {
      const { files, folder } = await window.MUThemePackage.fromFolder(list);
      return { files, name: folder };
    });
  });

  window.addEventListener("load", () => {
    if (link && link.live()) {
      start(false);
      return;
    }
    if (link) link.panel(el("lab-connect"));
    if (window.indexedDB) window.indexedDB.deleteDatabase("mustardos-lab");
  });
})();
