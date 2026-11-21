import React, { useRef, useEffect, useState } from "react";

export default function RulerPreview({
  lengthCm, font, numberStyle, fontSize = 12, fontWeight = "bold",
  template, lineStyle = "normal", orientation = "horizontal",
  doubleSided = false, showNumbers = true, unit = "cm",
  paperWidthMm = 40, paperHeightMm = 12,
  rulerLengthCm = lengthCm, rulerThickMm = 8,
  offsetMm = { x: 0, y: 0 }, printMarginMm = 0, onOffsetChange,
}) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const [scaleFactor, setScaleFactor] = useState(1);
  const dragRef = useRef(null);

  const rulerWidthMm = rulerLengthCm * 10;
  const SCALE = Math.min(3, 1200 / Math.max(paperWidthMm, 1));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    canvas.width = Math.max(Math.round(paperWidthMm * SCALE), 1);
    canvas.height = Math.max(Math.round(paperHeightMm * SCALE), 1);

    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // paper border
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, w - 1.5, h - 1.5);

    // non-printable area (print margin) overlay
    if (printMarginMm > 0) {
      const mx = printMarginMm * SCALE;
      ctx.save();
      ctx.fillStyle = "rgba(220, 38, 38, 0.08)";
      ctx.fillRect(0, 0, w, mx);                       // top band
      ctx.fillRect(0, h - mx, w, mx);                  // bottom band
      ctx.fillRect(0, mx, mx, h - 2 * mx);             // left band
      ctx.fillRect(w - mx, mx, mx, h - 2 * mx);        // right band
      ctx.strokeStyle = "rgba(220, 38, 38, 0.7)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(mx, mx, w - 2 * mx, h - 2 * mx);
      ctx.restore();
    }

    // ruler area on the paper
    const rx = offsetMm.x * SCALE;
    const ry = offsetMm.y * SCALE;
    const rw = rulerWidthMm * SCALE;
    const rh = rulerThickMm * SCALE;

    ctx.fillStyle = "#fafafa";
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, ry, rw, rh);

    const basePerp = ry;
    const bodyThick = rh;
    const offsetX = rx;

    const textTopY = doubleSided ? basePerp + bodyThick * 0.30 : basePerp + bodyThick * 0.50;
    const textBotY = basePerp + bodyThick * 0.70;

    const majorH = bodyThick * 0.25, halfH = bodyThick * 0.18, minorH = bodyThick * 0.12;
    const tickCap = bodyThick * 0.22;
    const majorLW = 2, minorLW = 1;
    const lwMul = lineStyle === "thin" ? 0.5 : lineStyle === "thick" ? 2.2 : 1.0;
    const dash = lineStyle === "dashed" ? [4, 3] : [];

    const chineseNums = ["零","一","二","三","四","五","六","七","八","九","十",
      "十一","十二","十三","十四","十五","十六","十七","十八","十九","二十",
      "二十一","二十二","二十三","二十四","二十五","二十六","二十七","二十八","二十九","三十",
      "四十","五十","六十","七十","八十","九十","一百"];

    const previewFontSize = Math.min(fontSize, 11) * 1.8;

    if (showNumbers) {
      const weight = fontWeight === "bold" ? "bold" : "normal";
      ctx.fillStyle = "#1a1a1a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (unit === "cm") {
        ctx.font = `${weight} ${previewFontSize}px ${font}`;
        for (let cm = 0; cm <= rulerLengthCm; cm++) {
          const x = offsetX + cm * 10 * SCALE;
          const label = numberStyle === "chinese" ? (chineseNums[cm] ?? String(cm)) : String(cm);
          ctx.fillText(label, x, textTopY);
          if (doubleSided) ctx.fillText(label, x, textBotY);
        }
      } else {
        const mmFont = Math.max(previewFontSize * 0.7, 8);
        ctx.font = `${weight} ${mmFont}px ${font}`;
        for (let mm = 1; mm <= rulerWidthMm; mm++) {
          const x = offsetX + mm * SCALE;
          const label = numberStyle === "chinese" ? (chineseNums[mm] ?? String(mm)) : String(mm);
          ctx.fillText(label, x, textTopY);
          if (doubleSided) ctx.fillText(label, x, textBotY);
        }
      }
    }

    for (let mm = 0; mm <= rulerWidthMm; mm++) {
      const x = offsetX + mm * SCALE;
      let tickH, lw;
      if (unit === "cm") {
        if (mm % 10 === 0)      { tickH = Math.min(majorH, tickCap); lw = majorLW; }
        else if (mm % 5 === 0)  { tickH = Math.min(halfH,  tickCap); lw = (majorLW + minorLW) / 2; }
        else                    { tickH = Math.min(minorH,  tickCap); lw = minorLW; }
      } else {
        if (mm % 10 === 0)      { tickH = majorH; lw = majorLW; }
        else if (mm % 5 === 0)  { tickH = halfH;  lw = (majorLW + minorLW) / 2; }
        else                    { tickH = minorH;  lw = minorLW; }
      }
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = lw * lwMul;
      ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(x, basePerp); ctx.lineTo(x, basePerp + tickH); ctx.stroke();
      if (doubleSided) {
        ctx.beginPath(); ctx.moveTo(x, basePerp + bodyThick); ctx.lineTo(x, basePerp + bodyThick - tickH); ctx.stroke();
      }
      ctx.setLineDash([]);
    }
  }, [lengthCm, font, numberStyle, fontSize, fontWeight, template, lineStyle, doubleSided, showNumbers, unit, paperWidthMm, paperHeightMm, rulerLengthCm, rulerThickMm, offsetMm.x, offsetMm.y, printMarginMm, SCALE]);

  // Responsive scaling to fit the wrapper width
  useEffect(() => {
    const update = () => {
      const canvas = canvasRef.current, wrapper = wrapperRef.current;
      if (!canvas || !wrapper) return;
      const available = wrapper.clientWidth - 32;
      const s = canvas.width > available ? available / canvas.width : 1;
      setScaleFactor(s);
    };
    update();
    const ro = new ResizeObserver(update);
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, [paperWidthMm, paperHeightMm]);

  const getCanvasPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / (rect.width || 1)) * canvas.width,
      y: ((e.clientY - rect.top) / (rect.height || 1)) * canvas.height,
    };
  };

  const onPointerDown = (e) => {
    const p = getCanvasPos(e);
    const rx = offsetMm.x * SCALE, ry = offsetMm.y * SCALE;
    const rw = rulerWidthMm * SCALE, rh = rulerThickMm * SCALE;
    if (p.x >= rx && p.x <= rx + rw && p.y >= ry && p.y <= ry + rh) {
      dragRef.current = { startPx: p, origin: { ...offsetMm } };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
  };

  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const p = getCanvasPos(e);
    const dx = (p.x - dragRef.current.startPx.x) / SCALE;
    const dy = (p.y - dragRef.current.startPx.y) / SCALE;
    onOffsetChange?.({
      x: dragRef.current.origin.x + dx,
      y: dragRef.current.origin.y + dy,
    });
  };

  const endDrag = (e) => {
    if (dragRef.current) {
      dragRef.current = null;
      e?.currentTarget?.releasePointerCapture?.(e.pointerId);
    }
  };

  const canvas  = canvasRef.current;
  const cW = canvas ? canvas.width  : 0;
  const cH = canvas ? canvas.height : 0;

  return (
    <div ref={wrapperRef} className="w-full rounded-lg border border-border bg-white p-4 overflow-hidden">
      <div style={{ width: cW * scaleFactor, height: cH * scaleFactor, margin: "0 auto" }}>
        <canvas
          ref={canvasRef}
          className="block touch-none cursor-move select-none"
          style={{ transformOrigin: "top left", transform: `scale(${scaleFactor})` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
        />
      </div>
      <p className="text-[11px] text-muted-foreground text-center mt-2">
        尺規滿版貼齊紙張邊界，紅框為可列印範圍
      </p>
    </div>
  );
}