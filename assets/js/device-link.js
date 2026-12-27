(() => {
  "use strict";

  const {element} = window.MUPage;
  const ADDRESS_KEY = "mustardos-device";
  const LIVE_KEY = "mustardos-device-live";
  const pending = new Map();
  const waiting = [];
  let bridge = null;
  let ready = false;
  let counter = 0;

  const read = (store, key) => { try { return store.getItem(key) || ""; } catch (error) { return ""; } };
  const write = (store, key, value) => {
    try {
      if (value) store.setItem(key, value);
      else store.removeItem(key);
    } catch (error) {
      return;
    }
  };

  const address = () => read(localStorage, ADDRESS_KEY);
  const origin = () => `http://${address()}`;
  const live = () => Boolean(address()) && read(sessionStorage, LIVE_KEY) === address();

  window.addEventListener("message", event => {
    if (!address() || event.origin !== origin()) return;
    const data = event.data || {};
    if (data.type === "mustardos-bridge" && data.state === "ready") {
      bridge = event.source;
      ready = true;
      write(sessionStorage, LIVE_KEY, address());
      waiting.splice(0).forEach(resolve => resolve());
    } else if (data.type === "mustardos-response" && pending.has(data.id)) {
      pending.get(data.id).resolve(data);
      pending.delete(data.id);
    } else if (data.type === "mustardos-progress" && pending.has(data.id)) {
      const entry = pending.get(data.id);
      if (entry.progress) entry.progress(data.loaded, data.total);
    }
  });

  setInterval(() => {
    if (!bridge || !bridge.closed) return;
    bridge = null;
    ready = false;
    write(sessionStorage, LIVE_KEY, "");
  }, 1000);

  function whenReady(timeout) {
    if (ready && bridge && !bridge.closed) return Promise.resolve();
    return new Promise((resolve, reject) => {
      waiting.push(resolve);
      setTimeout(() => reject(new Error("The device link is closed. Connect to your device again.")), timeout);
    });
  }

  function cleanAddress(text) {
    return text.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  }

  async function connect(text) {
    const host = cleanAddress(text);
    if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) throw new Error("Enter the device address, such as 192.168.0.10 or muos.local.");

    write(localStorage, ADDRESS_KEY, host);
    ready = false;
    bridge = window.open(`http://${host}/bridge.html`, "mustardos-device-link", "popup,width=480,height=480");
    if (!bridge) throw new Error("Allow pop-up windows for this site, then try again.");

    const hello = setInterval(() => {
      try { bridge.postMessage({ type: "mustardos-hello" }, origin()); } catch (error) { return; }
    }, 500);
    try {
      await whenReady(180000);
    } finally {
      clearInterval(hello);
    }
  }

  function disconnect() {
    if (bridge && !bridge.closed) bridge.close();
    bridge = null;
    ready = false;
    write(sessionStorage, LIVE_KEY, "");
  }

  async function request(path, options = {}) {
    await whenReady(4000);

    let body = options.body;
    const contentType = options.contentType || (body instanceof Blob ? body.type : "");
    if (body instanceof Blob) body = await body.arrayBuffer();

    const id = `${Date.now()}-${++counter}`;
    const reply = await new Promise(resolve => {
      pending.set(id, { resolve, progress: options.onProgress });
      bridge.postMessage({
        type: "mustardos-request", id, path, method: options.method || "GET", body, contentType,
        progress: Boolean(options.onProgress)
      }, origin(), body instanceof ArrayBuffer ? [body] : []);
    });
    if (!reply.status && reply.error) throw new Error(reply.error);

    const buffer = reply.body || new ArrayBuffer(0);
    const text = () => new TextDecoder().decode(buffer);
    return {
      ok: reply.ok,
      status: reply.status,
      error: reply.error || "",
      contentType: reply.contentType || "",
      arrayBuffer: async () => buffer,
      text: async () => text(),
      json: async () => JSON.parse(text()),
      blob: async () => new Blob([buffer], { type: reply.contentType || "" })
    };
  }

  function panel(container, note) {
    const row = element("div", "toolbar device-bar device-link");
    if (live()) {
      row.append(element("span", "device-label", `Connected to your device at ${address()}`));
      const button = element("button", "", "Disconnect");
      button.type = "button";
      button.addEventListener("click", () => {
        disconnect();
        location.reload();
      });
      row.append(button);
    } else {
      row.append(element("span", "device-label", note || "Connect your device"));
      const input = element("input");
      input.value = address();
      input.placeholder = "Device address, such as 192.168.0.10";
      input.autocomplete = "off";
      input.setAttribute("aria-label", "Device address");
      const button = element("button", "primary", "Connect");
      button.type = "button";
      const status = element("span", "help device-status");
      button.addEventListener("click", async () => {
        button.disabled = true;
        status.textContent = "Choose Allow in the Device Link window that opens.";
        try {
          await connect(input.value);
          location.reload();
        } catch (error) {
          status.textContent = error.message;
          button.disabled = false;
        }
      });
      row.append(input, button, status);
    }
    container.prepend(row);
    return row;
  }

  window.MUDevice = { address, live, connect, disconnect, request, panel };
})();
