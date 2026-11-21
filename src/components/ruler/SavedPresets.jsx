import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, Trash2, FolderOpen } from "lucide-react";

const STORAGE_KEY = "ruler_saved_presets";

export function loadPresets() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function SavedPresets({ currentSettings, onLoad }) {
  const [presets, setPresets] = useState(loadPresets);
  const [name, setName] = useState("");

  const handleSave = () => {
    const label = name.trim() || `預設 ${presets.length + 1}`;
    const next = [...presets, { label, settings: currentSettings, savedAt: Date.now() }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setPresets(next);
    setName("");
  };

  const handleDelete = (idx) => {
    const next = presets.filter((_, i) => i !== idx);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setPresets(next);
  };

  return (
    <div className="bg-white border border-border rounded-2xl p-5 mb-4 space-y-4">
      <div className="flex items-center gap-2">
        <FolderOpen className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-semibold">樣式庫</span>
      </div>
      <p className="text-xs text-muted-foreground -mt-2">
        儲存目前的紙張尺寸、刻度單位、數字排列與字體樣式，隨時一鍵套用。
      </p>

      {/* Save current */}
      <div className="flex gap-2">
        <Input
          placeholder="輸入名稱（選填）"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          className="text-sm"
        />
        <Button variant="outline" size="sm" onClick={handleSave} className="gap-1.5 shrink-0">
          <Save className="w-3.5 h-3.5" />
          儲存目前樣式
        </Button>
      </div>

      {/* Preset list */}
      {presets.length === 0 ? (
        <p className="text-xs text-muted-foreground">尚無儲存的模板</p>
      ) : (
        <div className="space-y-2">
          {presets.map((p, idx) => (
            <div key={idx} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{p.label}</div>
                <div className="text-[10px] text-muted-foreground">
                  {(p.settings.paperWidthMm / 10)}cm・{p.settings.paperHeightMm}mm・
                  {p.settings.unit === "cm" ? "cm" : "mm"}・
                  {p.settings.doubleSided ? "雙側" : "單排"}・
                  {p.settings.fontSize}pt{p.settings.fontWeight === "bold" ? "粗" : "細"}
                  {p.settings.showCalibBox ? "・校正框" : ""}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onLoad(p.settings)} className="text-xs h-7 px-2">
                載入
              </Button>
              <button onClick={() => handleDelete(idx)} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}