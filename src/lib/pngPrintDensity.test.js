import test from "node:test";
import assert from "node:assert/strict";
import { setPngPrintDensity } from "./pngPrintDensity.js";

const source = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j4S0AAAAASUVORK5CYII=", "base64");

function chunks(bytes) {
  const result = [];
  for (let start = 8; start < bytes.length;) {
    const length = bytes.readUInt32BE(start);
    const end = start + length + 12;
    result.push({ type: bytes.toString("ascii", start + 4, start + 8), raw: bytes.subarray(start, end) });
    start = end;
  }
  return result;
}

for (const [dpi, expected] of [[300, 11811], [600, 23622], [1200, 47244]]) {
  test(`adds one ${dpi} DPI density chunk before the image data`, async () => {
    const blob = setPngPrintDensity(source, dpi);
    assert.equal(blob.type, "image/png");
    const output = chunks(Buffer.from(await blob.arrayBuffer()));
    assert.deepEqual(output.map(c => c.type), ["IHDR", "pHYs", "IDAT", "IEND"]);
    const density = output[1].raw;
    assert.equal(density.readUInt32BE(8), expected);
    assert.equal(density.readUInt32BE(12), expected);
    assert.equal(density[16], 1);
    assert.deepEqual(output.filter(c => c.type !== "pHYs"), chunks(source));
  });
}

test("replaces existing physical density rather than keeping it", async () => {
  const old = new Uint8Array(await setPngPrintDensity(source, 96).arrayBuffer());
  const result = chunks(Buffer.from(await setPngPrintDensity(old, 600).arrayBuffer()));
  assert.equal(result.filter(c => c.type === "pHYs").length, 1);
  assert.equal(result.find(c => c.type === "pHYs").raw.readUInt32BE(8), 23622);
});

test("rejects invalid density, signature and incomplete chunk data", () => {
  assert.throws(() => setPngPrintDensity(source, NaN), RangeError);
  assert.throws(() => setPngPrintDensity(source.subarray(2), 600), /signature/);
  assert.throws(() => setPngPrintDensity(source.subarray(0, -17), 600), /Truncated/);
  assert.throws(() => setPngPrintDensity(source.subarray(0, -12), 600), /ending/);
});
