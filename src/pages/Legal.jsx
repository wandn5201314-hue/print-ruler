import React from "react";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { APP } from "@/config";

const PRIVACY = [
  ["我們不收集任何資料", "有點意思列印尺規不需要註冊，不收集姓名、電子郵件、位置或廣告識別碼，也沒有追蹤或廣告。"],
  ["存在裝置上的資料", "你儲存的長度、標籤尺寸和樣式只存在這台裝置上，刪除 App 就會一併清除。"],
  ["檔案產生方式", "PDF 與 PNG 全部在裝置上產生，不會上傳到任何伺服器。"],
  ["兒童", "本 App 適合所有年齡使用，且不收集任何人的個人資料。"],
  ["聯絡我們", `有任何問題，請寫信到 ${APP.supportEmail}。`],
];
const TERMS = [
  ["服務內容", "本 App 產生可列印的尺規與標籤 PDF、PNG 檔案。"],
  ["列印精準度", "實際尺寸取決於印表機設定。請以「100% 實際大小」列印，並可用 1cm 校正方框確認比例。本 App 產出的尺規不適用於法定度量衡或需要認證的量測。"],
  ["責任限制", "在法律允許範圍內，我們不對因使用本 App 造成的間接損失負責。"],
  ["準據法", "本條款以中華民國法律為準據法。"],
];

export default function Legal({ kind = "privacy" }) {
  const navigate = useNavigate();
  const isPrivacy = kind === "privacy";
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-5 pb-12" style={{ paddingTop: "calc(1.5rem + env(safe-area-inset-top))" }}>
        <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))} aria-label="返回" className="-ml-2 mb-2 flex h-11 w-11 items-center justify-center"><ChevronLeft className="h-5 w-5" /></button>
        <h1 className="font-heading text-2xl font-bold">{isPrivacy ? "隱私權政策" : "使用條款"}</h1>
        <p className="mb-6 mt-1 text-xs text-muted-foreground">{APP.name}・最後更新：{APP.legalUpdated}</p>
        <div className="space-y-5">
          {(isPrivacy ? PRIVACY : TERMS).map(([h, b]) => (
            <section key={h}><h2 className="mb-1 text-sm font-semibold">{h}</h2><p className="text-sm leading-relaxed text-muted-foreground">{b}</p></section>
          ))}
        </div>
      </div>
    </div>
  );
}
