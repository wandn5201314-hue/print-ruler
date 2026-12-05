import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Download, Type } from "lucide-react";
import { APP } from "@/config";
import RulerPreview from "@/components/ruler/RulerPreview";
import { generateRulerPdf } from "@/components/ruler/RulerPdfGenerator";
import { generateRulerPng } from "@/components/ruler/RulerPngGenerator";
import SavedPresets from "@/components/ruler/SavedPresets";
import BatchExport from "@/components/ruler/BatchExport";
import NiimbotPresets from "@/components/ruler/NiimbotPresets";
import LengthPresets from "@/components/ruler/LengthPresets";

export default function Home() {
  // Paper size (the label) — the ruler fills it full-bleed
  const [paperWidthMm,  setPaperWidthMm]  = useState(40);
  const [paperHeightMm, setPaperHeightMm] = useState(12);
  const [printMarginMm, setPrintMarginMm] = useState(0);

  // Ruler is full-bleed: width = paper width, height = paper height
  const rulerLengthCm = paperWidthMm / 10;
  const rulerThickMm  = paperHeightMm;
  const offsetMm      = { x: 0, y: 0 };
  const lengthCm      = rulerLengthCm;

  // Setting the length sets the label width (ruler follows the label)
  const handleLengthChange = (cm) => setPaperWidthMm(Math.round(cm * 10));

  const handleSelectPreset = (preset) => {
    setPaperWidthMm(preset.w);
    setPaperHeightMm(preset.h);
  };

  // Fixed settings
  const font        = "Arial, sans-serif";
  const numberStyle = "arabic";
  const lineStyle   = "normal";
  const orientation = "horizontal";
  const showNumbers = true;
  const [showCalibBox, setShowCalibBox] = useState(false);

  // User-configurable
  const [doubleSided, setDoubleSided] = useState(true); // true = top+bottom, false = center only

  const [unit,       setUnit]       = useState("cm");   // "cm" | "mm"
  const [fontSize,   setFontSize]   = useState(6);
  const [fontWeight, setFontWeight] = useState("bold"); // "normal" | "bold"

  // Download format + PNG resolution
  const [exportFormat, setExportFormat] = useState("pdf"); // "pdf" | "png"
  const [dpi, setDpi] = useState(600);                      // 300 | 600 | 1200

  const [pngError, setPngError] = useState(false);

  const handleExport = () => {
    setPngError(false);
    const common = {
      lengthCm, font, numberStyle, fontSize, fontWeight,
      template: null, lineStyle, showCalibBox,
      orientation, doubleSided, showNumbers,
      paperWidthMm, paperHeightMm, unit,
      rulerLengthCm, rulerThickMm, offsetMm,
    };
    if (exportFormat === "png") {
      generateRulerPng({ ...common, pxPerMm: dpi / 25.4 }).catch(() => setPngError(true));
    } else {
      generateRulerPdf(common);
    }
  };

  // Full style snapshot — saved to / restored from the style library
  const currentSettings = {
    paperWidthMm, paperHeightMm,
    unit, doubleSided, fontSize, fontWeight, showCalibBox,
  };

  const handleLoadPreset = (s) => {
    if (s.paperWidthMm  != null) setPaperWidthMm(s.paperWidthMm);
    if (s.paperHeightMm != null) setPaperHeightMm(s.paperHeightMm);
    if (s.unit)        setUnit(s.unit);
    if (s.doubleSided != null) setDoubleSided(s.doubleSided);
    if (s.fontSize != null)    setFontSize(s.fontSize);
    if (s.fontWeight)          setFontWeight(s.fontWeight);
    if (s.showCalibBox != null) setShowCalibBox(s.showCalibBox);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-xl md:max-w-5xl mx-auto px-4 pb-12" style={{ paddingTop: "calc(2rem + env(safe-area-inset-top))", paddingBottom: "calc(3rem + env(safe-area-inset-bottom))" }}>

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary ring-1 ring-[#D8B878]/60 mb-4 shadow-lg shadow-[#0B1730]/20">
            <span className="font-heading text-2xl font-bold text-[#D8B878]">尺</span>
          </div>
          <p className="text-[10px] tracking-[0.25em] text-[#8F6F1E] mb-1">有點意思 出品</p>
          <h1 className="text-3xl sm:text-4xl font-heading font-bold tracking-tight mb-2">
            列印尺規
          </h1>
          <p className="text-muted-foreground text-base max-w-sm mx-auto">
            尺規滿版輸出，寬高直接貼齊標籤紙張，列印即為實際比例
          </p>
        </div>

        <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-6 md:items-start">
        <div>
        {/* Total Length input + saved lengths */}
        <LengthPresets lengthCm={lengthCm} onLengthChange={handleLengthChange} />

        {/* NIIMBOT Presets — editable DB */}
        <NiimbotPresets
          selectedW={paperWidthMm}
          selectedH={paperHeightMm}
          onSelect={handleSelectPreset}
        />

        {/* Paper Size Input */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-6 mb-4">
          <Label className="text-sm font-medium mb-4 block">紙張尺寸（mm）</Label>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">寬</Label>
              <Input
                type="number" min={10} max={7500} value={paperWidthMm}
                onChange={(e) => setPaperWidthMm(parseFloat(e.target.value) || 40)}
                className="w-24 tabular-nums"
              />
              <span className="text-xs text-muted-foreground">mm</span>
            </div>
            <span className="text-muted-foreground">×</span>
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">高</Label>
              <Input
                type="number" min={10} max={7500} value={paperHeightMm}
                onChange={(e) => setPaperHeightMm(parseFloat(e.target.value) || 12)}
                className="w-24 tabular-nums"
              />
              <span className="text-xs text-muted-foreground">mm</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            滿版尺規：寬度 {lengthCm.toFixed(1)} cm・高度 {rulerThickMm} mm，與紙張尺寸完全相同
          </p>

          <div className="mt-3 flex items-center gap-2">
            <Label className="text-xs text-muted-foreground whitespace-nowrap">列印邊界</Label>
            <Input
              type="number" min={0} max={50} value={printMarginMm}
              onChange={(e) => setPrintMarginMm(parseFloat(e.target.value) || 0)}
              className="w-20 tabular-nums h-10"
            />
            <span className="text-xs text-muted-foreground">mm（預覽顯示不可列印區）</span>
          </div>

          <label className="mt-3 flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox" checked={showCalibBox}
              onChange={(e) => setShowCalibBox(e.target.checked)}
              className="w-4 h-4 rounded border-border accent-foreground"
            />
            <span className="text-xs text-muted-foreground">匯出 1cm 校正方框（用來驗證列印比例）</span>
          </label>

          {/* Unit + Font settings */}
          <div className="mt-5 border-t border-border pt-4 space-y-4">
            {/* Unit */}
            <div>
              <Label className="text-xs font-medium mb-2 block flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5" /> 刻度單位
              </Label>
              <div className="flex gap-2">
                {[{ v: "cm", label: "公分 (cm)" }, { v: "mm", label: "毫米 (mm)" }].map(({ v, label }) => (
                  <button key={v} onClick={() => setUnit(v)}
                    className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      unit === v ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"
                    }`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Number row layout */}
            <div>
              <Label className="text-xs font-medium mb-2 block">數字排列</Label>
              <div className="flex gap-2">
                {[{ v: true, label: "雙側（上下）" }, { v: false, label: "單排（中間）" }].map(({ v, label }) => (
                  <button key={String(v)} onClick={() => setDoubleSided(v)}
                    className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      doubleSided === v ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"
                    }`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Font size + weight */}
            <div className="flex gap-3">
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground mb-1.5 block">字體大小 (pt)</Label>
                <Input type="number" min={4} max={20} value={fontSize}
                  onChange={(e) => setFontSize(parseFloat(e.target.value) || 6)}
                  className="w-full tabular-nums h-11" />
              </div>
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground mb-1.5 block">字體粗細</Label>
                <div className="flex gap-1.5 h-11">
                  {[{ v: "normal", label: "細" }, { v: "bold", label: "粗" }].map(({ v, label }) => (
                    <button key={v} onClick={() => setFontWeight(v)}
                      className={`flex-1 rounded-lg border-2 text-xs font-medium transition-all ${
                        fontWeight === v ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"
                      }`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Download format + resolution */}
          <div className="mt-5 border-t border-border pt-4 space-y-4">
            <div>
              <Label className="text-xs font-medium mb-2 block">下載格式</Label>
              <div className="flex gap-2">
                {[{ v: "pdf", label: "PDF（向量）" }, { v: "png", label: "PNG（點陣）" }].map(({ v, label }) => (
                  <button key={v} onClick={() => setExportFormat(v)}
                    className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      exportFormat === v ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"
                    }`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className={exportFormat === "png" ? "" : "opacity-50 pointer-events-none"}>
              <Label className="text-xs font-medium mb-2 block">PNG 解析度</Label>
              <div className="flex gap-2">
                {[
                  { v: 300,  label: "標準" },
                  { v: 600,  label: "高" },
                  { v: 1200, label: "超高" },
                ].map(({ v, label }) => (
                  <button key={v} onClick={() => setDpi(v)} disabled={exportFormat !== "png"}
                    className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      dpi === v ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"
                    }`}>
                    {label} {v}dpi
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                PDF 為向量檔，無限縮放不失真；PNG 解析度越高檔案越大，超高解析度適合大量列印輸出。
              </p>
            </div>
          </div>

          <Button onClick={handleExport} className="w-full gap-2 h-12 mt-5 text-[15px]">
            <Download className="w-4 h-4" />
            {exportFormat === "pdf" ? "儲存 / 列印 PDF" : `儲存 PNG・${dpi} DPI`}
          </Button>
          {pngError && exportFormat === "png" && <p role="alert" className="mt-2 text-sm text-destructive">PNG 匯出失敗。請重試，或改用 PDF。</p>}
        </div>

        {/* Batch Export */}
        <BatchExport defaultHeightMm={paperHeightMm} />

        {/* Saved Presets */}
        <SavedPresets
          currentSettings={currentSettings}
          onLoad={handleLoadPreset}
        />

        </div>
        {/* Preview */}
        <div className="space-y-3 md:sticky md:top-6">
          <h2 className="text-sm font-medium text-muted-foreground px-1">預覽</h2>
          <RulerPreview
            lengthCm={lengthCm}
            font={font}
            numberStyle={numberStyle}
            fontSize={fontSize}
            fontWeight={fontWeight}
            template={null}
            lineStyle={lineStyle}
            orientation={orientation}
            doubleSided={doubleSided}
            showNumbers={showNumbers}
            unit={unit}
            paperWidthMm={paperWidthMm}
            paperHeightMm={paperHeightMm}
            rulerLengthCm={rulerLengthCm}
            rulerThickMm={rulerThickMm}
            offsetMm={offsetMm}
            printMarginMm={printMarginMm}
          />
          <p className="text-xs text-muted-foreground text-center mt-2">
            列印時請確認印表機設定為「100% 實際大小」，不縮放，以確保比例正確。
          </p>
        </div>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <Link to="/privacy" className="underline-offset-2 hover:underline">隱私權政策</Link>
          <Link to="/terms" className="underline-offset-2 hover:underline">使用條款</Link>
          <a href={`mailto:${APP.supportEmail}?subject=${encodeURIComponent(`${APP.name} 意見回饋`)}`} className="underline-offset-2 hover:underline">聯絡我們</a>
          <span>v{APP.version} · yiys.tw</span>
        </footer>

      </div>
    </div>
  );
}