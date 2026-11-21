import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Trash2, Ruler, Plus } from "lucide-react";

const STORAGE_KEY = "ruler_saved_lengths";

function loadLengths() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function LengthPresets({ lengthCm, onLengthChange }) {
  const [saved, setSaved] = useState(loadLengths);
  const [inputValue, setInputValue] = useState(String(lengthCm ?? ""));

  useEffect(() => {
    setInputValue(String(lengthCm ?? ""));
  }, [lengthCm]);

  const persist = (next) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(next);
  };

  const applyValue = (val) => {
    const n = parseFloat(val);
    if (!isNaN(n) && n > 0) onLengthChange(n);
  };

  const handleInputSave = () => {
    const n = parseFloat(inputValue);
    if (isNaN(n) || n <= 0) return;
    applyValue(n);
    if (!saved.includes(n)) persist([...saved, n].sort((a, b) => a - b));
  };

  const handleSaveCurrent = () => {
    const n = parseFloat(lengthCm);
    if (!n || n <= 0) return;
    if (!saved.includes(n)) persist([...saved, n].sort((a, b) => a - b));
  };

  const handleDelete = (val) => {
    persist(saved.filter((v) => v !== val));
  };

  const handleLoad = (val) => {
    onLengthChange(val);
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 mb-4 space-y-4">
      <div className="flex items-center gap-2">
        <Ruler className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-semibold">總長度</span>
      </div>

      {/* Total length input */}
      <div className="flex items-center gap-2">
        <Input
          type="number"
          min={1}
          max={750}
          step="0.5"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleInputSave()}
          className="w-28 tabular-nums"
        />
        <span className="text-sm text-muted-foreground whitespace-nowrap">cm</span>
        <Button variant="outline" size="sm" onClick={handleInputSave} className="gap-1.5 shrink-0">
          <Plus className="w-3.5 h-3.5" />
          套用並儲存
        </Button>
        <Button variant="ghost" size="sm" onClick={handleSaveCurrent} className="gap-1.5 shrink-0">
          <Save className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Saved lengths list */}
      {saved.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">已儲存長度</Label>
          <div className="flex flex-wrap gap-2">
            {saved.map((val) => (
              <div
                key={val}
                className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 pl-3 pr-1.5 py-1"
              >
                <button
                  onClick={() => handleLoad(val)}
                  className="text-sm font-medium tabular-nums hover:text-foreground/80 transition-colors"
                  title="點擊套用此長度"
                >
                  {val} cm
                </button>
                <button
                  onClick={() => handleDelete(val)}
                  className="text-muted-foreground hover:text-destructive transition-colors p-0.5"
                  title="刪除"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}