(() => {
  "use strict";

  const encoder = new TextEncoder();
  const UTF8_NAMES = 0x0800;

  const table = new Uint32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function write(files) {
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const entries = [...files].sort(([a], [b]) => a.localeCompare(b));
    const parts = [];
    const central = [];
    let offset = 0;

    for (const [path, content] of entries) {
      const name = encoder.encode(path);
      const data = typeof content === "string" ? encoder.encode(content) : content;
      const shared = new DataView(new ArrayBuffer(26));
      shared.setUint16(0, 20, true);
      shared.setUint16(2, UTF8_NAMES, true);
      shared.setUint16(6, time, true);
      shared.setUint16(8, date, true);
      shared.setUint32(10, crc32(data), true);
      shared.setUint32(14, data.length, true);
      shared.setUint32(18, data.length, true);
      shared.setUint16(22, name.length, true);

      const local = new DataView(new ArrayBuffer(4));
      local.setUint32(0, 0x04034b50, true);
      parts.push(local, shared, name, data);

      const start = new DataView(new ArrayBuffer(6));
      start.setUint32(0, 0x02014b50, true);
      start.setUint16(4, 20, true);
      const end = new DataView(new ArrayBuffer(14));
      end.setUint32(10, offset, true);
      central.push(start, shared, end, name);
      offset += 30 + name.length + data.length;
    }

    const last = new DataView(new ArrayBuffer(22));
    last.setUint32(0, 0x06054b50, true);
    last.setUint16(8, entries.length, true);
    last.setUint16(10, entries.length, true);
    last.setUint32(12, central.reduce((total, part) => total + part.byteLength, 0), true);
    last.setUint32(16, offset, true);
    return new Blob([...parts, ...central, last], {type: "application/zip"});
  }

  window.MUZip = {write};
})();
