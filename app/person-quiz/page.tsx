"use client";

import * as React from "react";
import { useAppData } from "@/lib/appDataContext";
import type { Question } from "@/types/question";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

const TIMER_DURATION = 60; // 1分鐘

export default function PersonQuizPage() {
  const { data, adjustScore } = useAppData();

  // 將所有符合條件的人物問答題目打亂次序，整場遊戲中每題只出現一次
  const allPersonQuestions = React.useMemo(
    () =>
      data.questions.filter(
        (q) => q.enabled && q.category === "人物問答" && q.imageUrl
      ),
    [data.questions],
  );

  const [shuffledIndices, setShuffledIndices] = React.useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const [timeLeft, setTimeLeft] = React.useState<number>(TIMER_DURATION);
  const [isRunning, setIsRunning] = React.useState<boolean>(false);
  const [showAnswer, setShowAnswer] = React.useState<boolean>(false);
  const [selectedTeamId, setSelectedTeamId] = React.useState<string>("");

  const teams = data.settings.teams;

  // 當題庫改變時，重新洗牌題目
  React.useEffect(() => {
    if (allPersonQuestions.length === 0) {
      setShuffledIndices([]);
      setCurrentIndex(0);
      setIsRunning(false);
      setTimeLeft(TIMER_DURATION);
      setShowAnswer(false);
      setSelectedTeamId("");
      return;
    }
    const indices = [...Array(allPersonQuestions.length).keys()];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledIndices(indices);
    setCurrentIndex(0);
    setIsRunning(false);
    setTimeLeft(TIMER_DURATION);
    setShowAnswer(false);
  }, [allPersonQuestions]);

  const totalItems = shuffledIndices.length;
  const currentItem: Question | undefined =
    totalItems > 0 && currentIndex < totalItems
      ? allPersonQuestions[shuffledIndices[currentIndex]]
      : undefined;

  // 計時器
  React.useEffect(() => {
    if (!isRunning || timeLeft <= 0) {
      if (timeLeft === 0) {
        setIsRunning(false);
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  const handleStart = () => {
    if (!currentItem || !selectedTeamId) return;
    setTimeLeft(TIMER_DURATION);
    setIsRunning(true);
    setShowAnswer(false);
  };

  const handleNext = () => {
    if (currentIndex < totalItems - 1) {
      setCurrentIndex((prev) => prev + 1);
      setTimeLeft(TIMER_DURATION);
      setIsRunning(true);
      setShowAnswer(false);
    } else {
      // 已到最後一題，停止計時
      setIsRunning(false);
      setShowAnswer(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowAnswer(false);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_DURATION);
    setCurrentIndex(0);
    setShowAnswer(false);
    setSelectedTeamId("");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 overflow-hidden">
      <div className="flex-shrink-0 mx-auto w-full max-w-7xl px-4 pt-4 pb-2">
        <div className="mb-2">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600">
            人物問答
          </h1>
          <p className="mt-1 text-xs md:text-sm text-zinc-600">限時1分鐘，主持人點擊切換下一張圖片</p>
        </div>

        {/* 顯示總題數（簡短提示） */}
        <div className="text-xs md:text-sm font-semibold text-zinc-700">
          共 {totalItems} 張人物圖片
        </div>
      </div>

        <div className="flex-1 min-h-0 mx-auto w-full max-w-7xl px-4 pb-4">
          {currentItem && (
            <div className="h-full grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.3fr)] items-stretch">
              {/* 圖片顯示區域 */}
              <div className="flex flex-col rounded-2xl border-2 border-violet-200 bg-white p-4 md:p-6 shadow-xl min-h-0 overflow-hidden">
                <div className="mb-2 flex-shrink-0 flex items-center justify-between">
                  <h2 className="text-xl md:text-2xl font-black tracking-tight">人物圖片</h2>
                </div>

                <div
                  className="relative flex-1 w-full min-h-0 cursor-pointer overflow-auto rounded-xl bg-gradient-to-br from-violet-900 to-purple-900 flex items-center justify-center"
                  onClick={handleNext}
                >
                {currentItem.imageUrl ? (
                  <img
                    src={currentItem.imageUrl}
                    alt={currentItem.question || `人物 ${currentIndex + 1}`}
                    className="max-w-full max-h-full w-auto h-auto object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = "none";
                      const placeholder = document.createElement("div");
                      placeholder.className =
                        "flex h-full w-full items-center justify-center text-white text-xl md:text-2xl font-bold";
                      placeholder.textContent = currentItem.question || `人物 ${currentIndex + 1}`;
                      target.parentElement?.appendChild(placeholder);
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white text-xl md:text-2xl font-bold">
                    {currentItem.question || `人物 ${currentIndex + 1}`}
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors hover:bg-black/10">
                  <div className="rounded-full bg-white/20 px-6 py-3 text-lg font-bold text-white backdrop-blur-sm opacity-0 transition-opacity hover:opacity-100">
                    點擊下一張 →
                  </div>
                </div>
              </div>

              <div className="mt-3 flex-shrink-0 flex gap-3">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  className="flex-1"
                >
                  ← 上一張
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleNext}
                  disabled={currentIndex >= totalItems - 1}
                  className="flex-1"
                >
                  下一張 →
                </Button>
              </div>
            </div>

            {/* 答案顯示區域 + 隊伍選擇 / 時間 / 動作按鈕 */}
            <div className="flex flex-col rounded-2xl border-2 border-violet-200 bg-white p-4 md:p-5 shadow-xl w-full overflow-y-auto">
              {/* 上方：答案標題 */}
              <div className="mb-3">
                <h2 className="text-xl md:text-2xl font-black tracking-tight">答案</h2>
              </div>

              {/* 中間：隊伍選擇 + 時間制 + 控制按鈕（同一 column 中） */}
              <div className="mb-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      隊伍
                    </label>
                    <Select
                      value={selectedTeamId}
                      onChange={(e) => setSelectedTeamId(e.target.value)}
                      className="w-full text-sm"
                    >
                      <option value="">請選擇隊伍</option>
                      {teams.map((team) => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="rounded-xl border border-violet-300 bg-gradient-to-r from-violet-50 to-purple-50 px-3 py-2 text-center min-w-[110px]">
                    <div className="text-[11px] font-semibold text-zinc-600">剩餘時間</div>
                    <div
                      className={`text-xl font-black tabular-nums ${
                        timeLeft <= 10
                          ? "text-red-600 animate-pulse"
                          : timeLeft <= 30
                            ? "text-amber-600"
                            : "text-violet-600"
                      }`}
                    >
                      {formatTime(timeLeft)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleStart}
                    disabled={!currentItem || isRunning || !selectedTeamId}
                    className="flex-1"
                  >
                    開始
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsRunning(false)}
                    disabled={!currentItem || !isRunning}
                    className="flex-1"
                  >
                    暫停
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleReset}
                    disabled={totalItems === 0}
                    className="flex-1"
                  >
                    重置
                  </Button>
                </div>

                {currentItem && (
                  <div className="text-xs font-semibold text-zinc-600 text-right">
                    第 {currentIndex + 1} / {totalItems} 張
                  </div>
                )}
              </div>

              {showAnswer ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 p-4 md:p-5">
                    <div className="text-sm font-semibold text-zinc-500">答案</div>
                    <div className="mt-2 text-xl md:text-2xl font-black text-violet-900 whitespace-pre-wrap">
                      {currentItem.answer}
                    </div>
                  </div>
                  {currentItem.explanation && (
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 md:p-4">
                      <div className="text-sm font-semibold text-zinc-500">解釋</div>
                      <div className="mt-1 text-sm md:text-base text-zinc-700 whitespace-pre-wrap">
                        {currentItem.explanation}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-zinc-100 p-6 text-center text-zinc-500">
                  （按「答對」會顯示答案）
                </div>
              )}

              {/* 動作按鈕：答對 (+10) / 飛 */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  className="font-bold"
                  onClick={() => {
                    if (!selectedTeamId) {
                      alert("請先選擇隊伍");
                      return;
                    }
                    // 使用 overrideScore = 10，將分數加到所選隊伍的全局計分板
                    adjustScore(selectedTeamId, "ADD", "人物問答答對 +10", 10);
                    setShowAnswer(true);
                    handleNext();
                  }}
                  disabled={!currentItem || !selectedTeamId}
                >
                  答對 +10
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="font-bold"
                  onClick={() => {
                    setShowAnswer(false);
                    handleNext();
                  }}
                  disabled={!currentItem}
                >
                  飛
                </Button>
              </div>
            </div>
          </div>
        )}

        {!currentItem && (
          <div className="rounded-2xl border-2 border-dashed border-violet-300 bg-white/50 p-12 text-center">
            {totalItems === 0 ? (
              <div>
                <div className="text-xl font-semibold text-zinc-600 mb-2">
                  尚未有人物問答題目
                </div>
                <div className="text-sm text-zinc-500">
                  請在題庫管理中新增題目，並：
                  <br />
                  1. 設置類別為「人物問答」
                  <br />
                  2. 填寫圖片 URL
                </div>
              </div>
            ) : (
              <div className="text-xl font-semibold text-zinc-600">
                所有人物圖片已經出完喇 🎉
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
