import { saveFile } from "@/lib/saveFile";
import { jsPDF } from "jspdf";

const PT_PER_CM = 28.3465;
const MM_TO_PT = PT_PER_CM / 10;

export function generateRulerPdf({
  lengthCm, font, numberStyle, fontSize = 6, fontWeight = "bold",
  template, lineStyle = "normal", showCalibBox = false,
  orientation = "horizontal", doubleSided = true, showNumbers = true,
  paperWidthMm = 40, paperHeightMm = 12, unit = "cm",
  rulerLengthCm, rulerThickMm, offsetMm, returnBlob = false,
}) {
  // Decode optional independent ruler geometry; fall back to full-bleed for batch export
  const rLenCm = rulerLengthCm ?? lengthCm;
  const rThick = rulerThickMm ?? paperHeightMm;
  const off = offsetMm ?? { x: 0, y: 0 };

  const pageW = paperWidthMm * MM_TO_PT;
  const pageH = paperHeightMm * MM_TO_PT;

  const doc = new jsPDF({
    unit: "pt",
    format: [Math.min(pageW, pageH), Math.max(pageW, pageH)],
    orientation: pageW >= pageH ? "landscape" : "portrait",
  });

  const totalMm = rLenCm * 10;
  const mmPt = MM_TO_PT;

  // Ruler geometry (pt) — positioned on the paper via offset
  const rulerStart  = off.x * MM_TO_PT;
  const rulerTop    = off.y * MM_TO_PT;
  const rulerW      = totalMm * mmPt;
  const bodyH       = rThick * MM_TO_PT;
  const rulerEnd    = rulerStart + rulerW;
  const rulerBottom = rulerTop + bodyH;

  doc.setFont("helvetica", fontWeight === "bold" ? "bold" : "normal");

  const majorFrac = 0.22, halfFrac = 0.16, minorFrac = 0.10;

  const chineseNums = ["零","一","二","三","四","五","六","七","八","九","十",
    "十一","十二","十三","十四","十五","十六","十七","十八","十九","二十",
    "二十一","二十二","二十三","二十四","二十五","二十六","二十七","二十八","二十九","三十",
    "四十","五十","六十","七十","八十","九十","一百","一一〇","一二〇","一三〇","一四〇","一五〇",
    "一六〇","一七〇","一八〇","一九〇","二〇〇"];

  // -- Numbers (drawn first, in the safe band clear of ticks) --
  if (showNumbers) {
    doc.setFontSize(fontSize);
    doc.setTextColor(26, 26, 26);

    const textTopY = doubleSided ? rulerTop + bodyH * 0.30 : rulerTop + bodyH * 0.50;
    const textBotY = rulerBottom - bodyH * 0.30;

    if (unit === "cm") {
      for (let cm = 0; cm <= rLenCm; cm++) {
        const x = rulerStart + cm * 10 * mmPt;
        const label = numberStyle === "chinese" ? (chineseNums[cm] ?? String(cm)) : String(cm);
        doc.text(label, x, textTopY, { align: "center", baseline: "middle" });
        if (doubleSided) doc.text(label, x, textBotY, { align: "center", baseline: "middle" });
      }
    } else {
      for (let mm = 1; mm <= totalMm; mm++) {
        const x = rulerStart + mm * mmPt;
        const label = numberStyle === "chinese" ? (chineseNums[mm] ?? String(mm)) : String(mm);
        doc.text(label, x, textTopY, { align: "center", baseline: "middle" });
        if (doubleSided) doc.text(label, x, textBotY, { align: "center", baseline: "middle" });
      }
    }
  }

  // -- Ticks grow inward from the ruler edges, capped at 22% so they clear the text band --
  for (let mm = 0; mm <= totalMm; mm++) {
    const x = rulerStart + mm * mmPt;
    let frac, lw;

    if (unit === "cm") {
      if (mm % 10 === 0)     { frac = majorFrac; lw = 0.7; }
      else if (mm % 5 === 0) { frac = halfFrac;  lw = 0.4; }
      else                   { frac = minorFrac;  lw = 0.25; }
    } else {
      if (mm % 10 === 0)     { frac = 0.22; lw = 0.7; }
      else if (mm % 5 === 0) { frac = 0.16; lw = 0.4; }
      else                   { frac = 0.10; lw = 0.25; }
    }

    const tickLen = bodyH * frac;
    doc.setDrawColor(26, 26, 26);
    doc.setLineWidth(lw);
    doc.line(x, rulerTop, x, rulerTop + tickLen);
    if (doubleSided) doc.line(x, rulerBottom, x, rulerBottom - tickLen);
  }

  // Ruler body border
  doc.setDrawColor(26, 26, 26);
  doc.setLineWidth(0.5);
  doc.rect(rulerStart, rulerTop, rulerW, bodyH);

  // Paper border (the exported page)
  doc.setDrawColor(26, 26, 26);
  doc.setLineWidth(0.8);
  doc.rect(0, 0, pageW, pageH);

  // Optional 1cm calibration box for verifying physical print scale
  const box = 10 * mmPt;
  if (showCalibBox && pageW >= box && pageH >= box) {
    const bx = 0;
    const by = pageH - box;
    doc.setDrawColor(26, 26, 26);
    doc.setLineWidth(0.4);
    doc.rect(bx, by, box, box);
    doc.setFontSize(6);
    doc.setTextColor(26, 26, 26);
    doc.text("1cm", bx + box / 2, by + box / 2, { align: "center", baseline: "middle" });
  }

  const name = `尺規_${rLenCm}cm_${paperWidthMm}x${paperHeightMm}mm.pdf`;
  const blob = doc.output("blob");
  if (returnBlob) return { blob, name };
  return saveFile(blob, name);
}