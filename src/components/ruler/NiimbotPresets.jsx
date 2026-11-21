import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Printer, Plus, Trash2 } from "lucide-react";

const STORAGE_KEY = "niimbot_label_db";

const DEFAULT_PRESETS = [
  // 精臣 NIIMBOT
  { label: "精臣 D11",  size: "40×12mm", w: 40, h: 12 },
  { label: "精臣 D110", size: "30×15mm", w: 30, h: 15 },
  { label: "精臣 B3S",  size: "25×15mm", w: 25, h: 15 },
  { label: "精臣 B1",   size: "50×30mm", w: 50, h: 30 },
  { label: "精臣 B21",  size: "40×12mm", w: 40, h: 12 },
  // Brother P-touch TZe 標籤帶（長度可自行調整）
  { label: "Brother 12mm", size: "100×12mm", w: 100, h: 12 },
  { label: "Brother 18mm", size: "150×18mm", w: 150, h: 18 },
  { label: "Brother 24mm", size: "200×24mm", w: 200, h: 24 },
  // Epson LW 標籤帶
  { label: "Epson 9mm",  size: "100×9mm",  w: 100, h: 9 },
  { label: "Epson 12mm", size: "150×12mm", w: 150, h: 12 },
  // DYMO
  { label: "DYMO D1 12mm", size: "100×12mm", w: 100, h: 12 },
  // 一般用途
  { label: "15cm 書籤尺", size: "150×30mm", w: 150, h: 30 },
  { label: "30cm 直尺",   size: "300×30mm", w: 300, h: 30 },
];

function loadPresets() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!Array.isArray(stored)) return DEFAULT_PRESETS;
    // 保留使用者自訂的尺寸，並補上新版內建尺寸
    const seen = new Set(stored.map((p) => `${p.w}x${p.h}`));
    return [...stored, ...DEFAULT_PRESETS.filter((p) => !seen.has(`${p.w}x${p.h}`))];
  } catch {
    return DEFAULT_PRESETS;
  }
}

function savePresets(presets) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(presets)); } catch { /* 儲存空間不可用時略過 */ }
}

export default function NiimbotPresets({ selectedW, selectedH, onSelect }) {
  const [presets, setPresets]   = useState(loadPresets);
  const [adding,  setAdding]    = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newW,     setNewW]     = useState("");
  const [newH,     setNewH]     = useState("");

  useEffect(() => { savePresets(presets); }, [presets]);

  const handleAdd = () => {
    const w = parseFloat(newW);
    const h = parseFloat(newH);
    if (!newLabel.trim() || isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return;
    const entry = { label: newLabel.trim(), size: `${w}×${h}mm`, w, h };
    setPresets((p) => [...p, entry]);
    setNewLabel(""); setNewW(""); setNewH("");
    setAdding(false);
  };

  const handleDelete = (idx) => {
    setPresets((p) => p.filter((_, i) => i !== idx));
  };

  return (
    <div className="bg-white border border-border rounded-2xl p-5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Printer className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">標籤機尺寸庫</span>
        </div>
        <button
          onClick={() => setAdding((v) => !v)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          新增
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <div className="mb-3 p-3 rounded-xl bg-secondary/50 border border-border space-y-2">
          <div className="flex gap-2">
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground mb-1 block">名稱</Label>
              <Input value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. B21 Pro" className="h-8 text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">寬 mm</Label>
              <Input type="number" value={newW} onChange={(e) => setNewW(e.target.value)}
                placeholder="40" className="h-8 text-sm w-20 tabular-nums" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">高 mm</Label>
              <Input type="number" value={newH} onChange={(e) => setNewH(e.target.value)}
                placeholder="12" className="h-8 text-sm w-20 tabular-nums" />
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAdd} className="flex-1 h-7 text-xs">確認新增</Button>
            <Button size="sm" variant="outline" onClick={() => setAdding(false)} className="h-7 text-xs">取消</Button>
          </div>
        </div>
      )}

      {/* Preset buttons */}
      <div className="flex gap-2 flex-wrap">
        {presets.map((s, idx) => (
          <div key={idx} className="relative group">
            <button
              onClick={() => onSelect(s)}
              className={`px-3 py-2 rounded-lg border-2 text-xs font-medium transition-all pr-7 ${
                selectedW === s.w && selectedH === s.h
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-white hover:border-foreground/40"
              }`}
            >
              <div className="font-semibold">{s.label}</div>
              <div className="text-[10px] opacity-70">{s.size}</div>
            </button>
            <button
              onClick={() => handleDelete(idx)}
              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
              title="刪除"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}