(() => {
  "use strict";

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  function safePath(path) {
    const clean = path.replace(/\\/g, "/").replace(/^\/+/, "");
    if (!clean || clean.split("/").some(part => part === ".." || part === ".")) return "";
    return clean;
  }

  async function inflate(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function read(buffer) {
    const data = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    let end = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (data.getUint32(i, true) === 0x06054b50) { end = i; break; }
    }
    if (end < 0) throw new Error("This is not a theme package");

    const files = new Map();
    let offset = data.getUint32(end + 16, true);
    const count = data.getUint16(end + 10, true);
    for (let i = 0; i < count; i++) {
      if (data.getUint32(offset, true) !== 0x02014b50) throw new Error("This theme package is damaged");
      const method = data.getUint16(offset + 10, true);
      const size = data.getUint32(offset + 20, true);
      const nameLength = data.getUint16(offset + 28, true);
      const extraLength = data.getUint16(offset + 30, true);
      const commentLength = data.getUint16(offset + 32, true);
      const local = data.getUint32(offset + 42, true);
      const name = safePath(decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength)));
      offset += 46 + nameLength + extraLength + commentLength;
      if (!name || name.endsWith("/")) continue;

      const start = local + 30 + data.getUint16(local + 26, true) + data.getUint16(local + 28, true);
      const raw = bytes.subarray(start, start + size);
      if (method === 0) files.set(name, raw.slice());
      else if (method === 8) files.set(name, await inflate(raw));
      else throw new Error(`${name} uses a kind of compression the Theme Lab cannot open`);
    }
    return files;
  }

  async function fromFolder(list) {
    const files = new Map();
    const paths = [...list].map(file => file.webkitRelativePath || file.name);
    const top = paths.length && paths.every(path => path.includes("/")) ? paths[0].split("/")[0] + "/" : "";
    for (const file of list) {
      const path = safePath((file.webkitRelativePath || file.name).slice(top.length));
      if (path) files.set(path, new Uint8Array(await file.arrayBuffer()));
    }
    return { files, folder: top.replace(/\/$/, "") };
  }

  window.MUThemePackage = { read, fromFolder, text: bytes => decoder.decode(bytes), bytes: text => encoder.encode(text) };
})();
