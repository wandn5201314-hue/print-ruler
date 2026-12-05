const PNG_SIGNATURE = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
const IHDR = 0x49484452;
const PHYS = 0x70485973;
const IDAT = 0x49444154;
const IEND = 0x49454e44;

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function setPngPrintDensity(bytes, dpi) {
  const pixelsPerMetre = Math.round(dpi / 0.0254);
  if (!Number.isFinite(dpi) || !Number.isInteger(pixelsPerMetre) || pixelsPerMetre < 1 || pixelsPerMetre > 0xffffffff) {
    throw new RangeError("Invalid PNG print density");
  }
  if (!PNG_SIGNATURE.every((v, i) => bytes[i] === v)) throw new Error("Invalid PNG signature");

  const density = new Uint8Array(21);
  const chunk = new DataView(density.buffer);
  chunk.setUint32(0, 9);
  chunk.setUint32(4, PHYS);
  chunk.setUint32(8, pixelsPerMetre);
  chunk.setUint32(12, pixelsPerMetre);
  chunk.setUint8(16, 1); // unit = metre
  chunk.setUint32(17, crc32(density.subarray(4, 17)));

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts = [bytes.subarray(0, 8)];
  let first = true;
  let haveData = false;
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset);
    const type = view.getUint32(offset + 4);
    const end = offset + 12 + length;
    if (end > bytes.length) throw new Error("Truncated PNG chunk");
    if (first && (type !== IHDR || length !== 13)) throw new Error("Missing PNG header");
    if (type !== PHYS) parts.push(bytes.subarray(offset, end));
    if (first) parts.push(density); // pHYs precedes all IDAT chunks.
    if (type === IDAT) haveData = true;
    if (type === IEND) {
      if (length !== 0 || end !== bytes.length || !haveData) throw new Error("Invalid PNG ending");
      return new Blob(parts, { type: "image/png" });
    }
    offset = end;
    first = false;
  }
  throw new Error("Missing PNG ending");
}
