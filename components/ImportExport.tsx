"use client";

import * as React from "react";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "./ui/Button";
import { downloadJson } from "@/lib/download";
import type { AppDataV1 } from "@/types/appData";

export function ImportExport() {
  const { data, replaceAllData } = useAppData();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleExportQuestions = () => {
    const questionsOnly = { questions: data.questions };
    downloadJson("questions-backup.json", questionsOnly);
  };

  const handleExportAll = () => {
    downloadJson("qa-game-full-backup.json", data);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string) as
          | AppDataV1
          | { questions: AppDataV1["questions"] };
        if ("questions" in json && !("game" in json)) {
          // 只匯入題庫
          replaceAllData({ ...data, questions: json.questions });
          alert("題庫已匯入！");
        } else if ("game" in json && "questions" in json) {
          // 匯入全部資料
          replaceAllData(json);
          alert("全部資料已匯入！");
        } else {
          alert("檔案格式不正確");
        }
      } catch (err) {
        console.error(err);
        alert("讀取檔案失敗，請檢查格式是否為有效 JSON");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5">
      <h2 className="mb-4 text-2xl font-black tracking-tight">匯入 / 匯出</h2>
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <Button variant="primary" onClick={handleExportQuestions}>
            匯出題庫（JSON）
          </Button>
          <p className="text-xs text-zinc-500">只匯出題目資料</p>
        </div>
        <div className="flex flex-col gap-2">
          <Button variant="primary" onClick={handleExportAll}>
            匯出全部資料（JSON）
          </Button>
          <p className="text-xs text-zinc-500">包括題庫、比賽狀態、設定</p>
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
            id="import-file"
          />
          <label htmlFor="import-file" className="cursor-pointer">
            <div className="w-full rounded-xl border-2 border-zinc-300 bg-white px-4 py-3 text-center font-semibold text-zinc-700 transition-colors hover:bg-zinc-50">
              匯入資料（JSON）
            </div>
          </label>
          <p className="text-xs text-zinc-500">支援題庫或全部資料</p>
        </div>
      </div>
    </section>
  );
}

