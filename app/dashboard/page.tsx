"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "@/components/ui/Button";
import { Scoreboard } from "@/components/Scoreboard";
import { QuestionViewer } from "@/components/QuestionViewer";
import { ScoreLog } from "@/components/ScoreLog";

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const { data, startRapidFireMode, setCurrentQuestion } = useAppData();
  const usedMap = data.game.usedQuestionIds;

  // 處理從題庫管理頁面跳轉過來的 questionId 參數
  React.useEffect(() => {
    const questionId = searchParams.get("questionId");
    if (questionId) {
      const questionExists = data.questions.some((q) => q.id === questionId);
      if (questionExists && questionId !== data.game.currentQuestionId) {
        setCurrentQuestion(questionId);
      }
    }
  }, [searchParams, data.questions, data.game.currentQuestionId, setCurrentQuestion]);

  // 計算可用題目數量（不包括人物問答和音樂問答）
  const availableCount = React.useMemo(() => {
    return data.questions.filter(
      (q) =>
        q.enabled &&
        q.category !== "人物問答" &&
        q.category !== "音樂問答" &&
        !usedMap[q.id]
    ).length;
  }, [data.questions, usedMap]);

  // 檢查是否有當前題目（搶答題模式已開始）
  const hasCurrentQuestion = !!data.game.currentQuestionId;

  const handleStartRapidFire = () => {
    if (availableCount < 20) {
      if (!confirm(`只有 ${availableCount} 題可用，少於 20 題。是否繼續？`)) {
        return;
      }
    }
    startRapidFireMode();
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="flex-shrink-0 px-3 pt-3 pb-2 text-center">
        <div className="mb-2 inline-block rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 px-4 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-sm">
          第三屆
        </div>
        <h1 className="mb-1 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-3xl font-black tracking-tight text-transparent drop-shadow-sm sm:text-4xl">
          雷丁小學雞問題大賽
        </h1>
        <p className="text-sm font-semibold text-slate-600">搶答題模式</p>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        <div className="mx-auto h-full max-w-[1920px] px-3">
          {hasCurrentQuestion ? (
            // 顯示題目和計分板
            <div className="flex h-full min-h-0 flex-col gap-4 py-4 overflow-y-auto">
              <QuestionViewer />
              <Scoreboard />
              <ScoreLog />
            </div>
          ) : (
            // 顯示開始界面
            <div className="flex h-full min-h-0 flex-col gap-4">
              {/* 計分板 - 緊湊顯示在頂部 */}
              <div className="flex-shrink-0">
                <Scoreboard showButtons={false} compact={true} />
              </div>

              {/* 搶答題說明和開始按鈕 */}
              <div className="flex-1 flex items-center justify-center">
                <div className="w-full max-w-2xl rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-white via-violet-50/50 to-purple-50/50 p-8 shadow-xl">
                  <div className="text-center space-y-6">
                    <div>
                      <h2 className="text-2xl font-black text-violet-900 mb-2">搶答題模式</h2>
                      <p className="text-slate-600">總共 20 題，從所有類別中隨機選擇</p>
                    </div>
                    
                    <div className="rounded-xl bg-white/80 p-6 space-y-3">
                      <div className="text-lg font-semibold text-slate-800 mb-3">計分規則</div>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="rounded-lg bg-green-50 p-3">
                          <div className="text-2xl font-black text-green-600">+20</div>
                          <div className="text-sm text-slate-600 mt-1">答中</div>
                        </div>
                        <div className="rounded-lg bg-red-50 p-3">
                          <div className="text-2xl font-black text-red-600">-20</div>
                          <div className="text-sm text-slate-600 mt-1">答錯</div>
                        </div>
                        <div className="rounded-lg bg-blue-50 p-3">
                          <div className="text-2xl font-black text-blue-600">+10</div>
                          <div className="text-sm text-slate-600 mt-1">補答</div>
                        </div>
                      </div>
                    </div>

                    <div className="text-sm text-slate-500">
                      可用題目：<span className="font-bold text-violet-600">{availableCount} 題</span>
                    </div>

                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleStartRapidFire}
                      disabled={availableCount === 0}
                      className="text-lg font-bold px-8 py-4"
                    >
                      {availableCount === 0 ? "沒有可用題目" : "開始搶答題"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

