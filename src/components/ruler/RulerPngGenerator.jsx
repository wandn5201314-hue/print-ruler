import { saveFile } from "@/lib/saveFile";
import { setPngPrintDensity } from "@/lib/pngPrintDensity";
// Generates a super high-resolution PNG of the full-bleed ruler.
// All geometry mirrors the PDF export, but is drawn on a 2D canvas at the
// requested pixel density (pxPerMm) so the centimeter scale stays physically
// accurate regardless of resolution.

const chineseNums = ["零","一","二","三","四","五","六","七","八","九","十",
  "十一","十二","十三","十四","十五","十六","十七","十八","十九","二十",
  "二十一","二十二","二十三","二十四","二十五","二十六","二十七","二十八","二十九","三十",
  "四十","五十","六十","七十","八十","九十","一百","一一〇","一二〇","一三〇","一四〇","一五〇",
  "一六〇","一七〇","一八〇","一九〇","二〇〇"];

function lwPt(px, pt) {
  return Math.max(1, pt * px);
}

export async function generateRulerPng({
  font = "Arial, sans-serif", numberStyle = "arabic",
  fontSize = 6, fontWeight = "bold", lineStyle = "normal",
  showCalibBox = false, doubleSided = true, showNumbers = true,
  unit = "cm", paperWidthMm = 40, paperHeightMm = 12,
  rulerLengthCm = paperWidthMm / 10, rulerThickMm = paperHeightMm,
  offsetMm = { x: 0, y: 0 }, pxPerMm = 12,
}) {
  const totalMm = rulerLengthCm * 10;
  const px = pxPerMm; // pixels per millimetre

  const canvasW = Math.max(Math.round(paperWidthMm * px), 1);
  const canvasH = Math.max(Math.round(paperHeightMm * px), 1);

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d");

  // pt → px conversion at the chosen pixel density
  const pt2px = pxPerMm * 25.4 / 72;

  // White background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Paper border
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = lwPt(pt2px, 0.8);
  ctx.strokeRect(0.5, 0.5, canvasW - 1, canvasH - 1);

  // Ruler area (full-bleed: ruler = paper)
  const rx = offsetMm.x * px;
  const ry = offsetMm.y * px;
  const rw = totalMm * px;
  const rh = rulerThickMm * px;

  ctx.fillStyle = "#fafafa";
  ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = lwPt(pt2px, 0.5);
  ctx.strokeRect(rx, ry, rw, rh);

  const baseTop = ry;
  const bodyH = rh;

  const tickCap = bodyH * 0.22;
  const majorH = Math.min(bodyH * 0.25, tickCap);
  const halfH  = Math.min(bodyH * 0.18, tickCap);
  const minorH = Math.min(bodyH * 0.12, tickCap);

  const majorLW = lwPt(pt2px, 0.7);
  const halfLW  = lwPt(pt2px, 0.4);
  const minorLW = Math.max(1, lwPt(pt2px, 0.25));
  const lwMul = lineStyle === "thin" ? 0.5 : lineStyle === "thick" ? 2.2 : 1.0;
  const dash = lineStyle === "dashed" ? [4 * (pt2px || 1), 3 * (pt2px || 1)] : [];

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1a1a1a";
  const weight = fontWeight === "bold" ? "bold" : "normal";

  const textTopY = doubleSided ? baseTop + bodyH * 0.30 : baseTop + bodyH * 0.50;
  const textBotY = baseTop + bodyH - bodyH * 0.30;

  // Numbers
  if (showNumbers) {
    const baseFontPx = Math.max(fontSize * pt2px, 1);
    if (unit === "cm") {
      ctx.font = `${weight} ${baseFontPx}px ${font}`;
      for (let cm = 0; cm <= rulerLengthCm; cm++) {
        const x = rx + cm * 10 * px;
        const label = numberStyle === "chinese" ? (chineseNums[cm] ?? String(cm)) : String(cm);
        ctx.fillText(label, x, textTopY);
        if (doubleSided) ctx.fillText(label, x, textBotY);
      }
    } else {
      const mmFontPx = Math.max(baseFontPx * 0.7, 1);
      ctx.font = `${weight} ${mmFontPx}px ${font}`;
      for (let mm = 1; mm <= totalMm; mm++) {
        const x = rx + mm * px;
        const label = numberStyle === "chinese" ? (chineseNums[mm] ?? String(mm)) : String(mm);
        ctx.fillText(label, x, textTopY);
        if (doubleSided) ctx.fillText(label, x, textBotY);
      }
    }
  }

  // Ticks
  for (let mm = 0; mm <= totalMm; mm++) {
    const x = rx + mm * px;
    let tickH, lw;
    if (unit === "cm") {
      if (mm % 10 === 0)      { tickH = majorH; lw = majorLW; }
      else if (mm % 5 === 0)  { tickH = halfH;  lw = halfLW; }
      else                    { tickH = minorH; lw = minorLW; }
    } else {
      if (mm % 10 === 0)      { tickH = tickCap; lw = majorLW; }
      else if (mm % 5 === 0)  { tickH = Math.min(bodyH * 0.16, tickCap); lw = halfLW; }
      else                    { tickH = Math.min(bodyH * 0.10, tickCap); lw = minorLW; }
    }
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = lw * lwMul;
    ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x, baseTop); ctx.lineTo(x, baseTop + tickH); ctx.stroke();
    if (doubleSided) {
      ctx.beginPath(); ctx.moveTo(x, baseTop + bodyH); ctx.lineTo(x, baseTop + bodyH - tickH); ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // Optional 1cm calibration box
  if (showCalibBox && canvasW >= 10 * px && canvasH >= 10 * px) {
    const box = 10 * px;
    const bx = 0;
    const by = canvasH - box;
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = lwPt(pt2px, 0.4);
    ctx.strokeRect(bx + 0.5, by + 0.5, box - 1, box - 1);
    ctx.font = `${weight} ${Math.max(6 * pt2px, 1)}px ${font}`;
    ctx.fillText("1cm", bx + box / 2, by + box / 2);
  }

  // Download
  const dpi = Math.round(pxPerMm * 25.4);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG canvas export failed");
  const png = setPngPrintDensity(new Uint8Array(await blob.arrayBuffer()), dpi);
  await saveFile(png, `尺規_${rulerLengthCm}cm_${unit}_${dpi}dpi.png`);
}