import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Download, Layers } from "lucide-react";
import { generateRulerPdf } from "@/components/ruler/RulerPdfGenerator";
import { saveFiles } from "@/lib/saveFile";

// Parse input: each line can be "寬×高" or "寬x高" or just "寬" (height falls back to default)
function parseLines(text, defaultH) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d+(?:\.\d+)?)[xX×,\s]+(\d+(?:\.\d+)?)$/);
      if (match) return { w: parseFloat(match[1]), h: parseFloat(match[2]) };
      const single = parseFloat(line);
      if (!isNaN(single)) return { w: single, h: defaultH };
      return null;
    })
    .filter(Boolean);
}

export default function BatchExport({ defaultHeightMm = 12 }) {
  const [text, setText] = useState("40×12\n30×15\n50×30\n25×15");
  const [exporting, setExporting] = useState(false);
  const [done, setDone] = useState(false);

  const items = parseLines(text, defaultHeightMm);

  const handleBatchExport = async () => {
    if (items.length === 0) return;
    setExporting(true);
    setDone(false);
    // 先產生全部 PDF，再一次交給系統分享面板（或依序下載）
    const files = [];
    for (let i = 0; i < items.length; i++) {
      const { w, h } = items[i];
      files.push(generateRulerPdf({
        returnBlob: true,
        lengthCm: w / 10,
        font: "Arial, sans-serif",
        numberStyle: "arabic",
        fontSize: 6,
        template: null,
        lineStyle: "normal",
        showCalibBox: false,
        orientation: "horizontal",
        doubleSided: true,
        showNumbers: true,
        paperWidthMm: w,
        paperHeightMm: h,
      }));
    }
    await saveFiles(files);
    setExporting(false);
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-6 mb-4">
      <div className="flex items-center gap-2 mb-1">
        <Layers className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-semibold">批量匯出</span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        每行輸入一組尺寸（寬×高，單位 mm）。只輸入寬度則高度使用預設值。
      </p>

      <Textarea
        value={text}
        onChange={(e) => { setText(e.target.value); setDone(false); }}
        rows={5}
        className="font-mono text-sm mb-3 resize-none"
        placeholder={"40×12\n30×15\n50×30"}
      />

      {/* Parsed preview */}
      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {items.map((it, i) => (
            <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary text-xs font-mono">
              {it.w}×{it.h}mm
            </span>
          ))}
        </div>
      )}

      <Button
        onClick={handleBatchExport}
        disabled={exporting || items.length === 0}
        className="w-full gap-2 h-10"
        variant={done ? "secondary" : "default"}
      >
        <Download className="w-4 h-4" />
        {exporting
          ? `匯出中… (${items.length} 個)`
          : done
          ? `✓ 已匯出 ${items.length} 個 PDF`
          : `一次匯出 ${items.length} 個 PDF`}
      </Button>
    </div>
  );
}