"use client";

import * as React from "react";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "./ui/Button";
import { cn } from "@/lib/cn";
import { getScoreByDifficulty } from "@/types/constants";

function AudioPlayerWithError({ url }: { url: string }) {
  const [error, setError] = React.useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleError = () => {
      const mediaError = audio.error;
      let errorMessage = "無法載入音訊";
      
      if (mediaError) {
        switch (mediaError.code) {
          case MediaError.MEDIA_ERR_ABORTED:
            errorMessage = "音訊載入被中止";
            break;
          case MediaError.MEDIA_ERR_NETWORK:
            errorMessage = "網路錯誤，無法載入音訊";
            break;
          case MediaError.MEDIA_ERR_DECODE:
            errorMessage = "音訊格式不支援或文件損壞";
            break;
          case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMessage = "音訊格式不支援，請使用 MP3、FLAC、WAV、OGG 或 M4A 格式";
            break;
          default:
            errorMessage = "無法載入音訊，請檢查 URL 是否正確";
        }
      }
      setError(errorMessage);
    };

    const handleLoadedData = () => {
      setError(null);
    };

    audio.addEventListener("error", handleError);
    audio.addEventListener("loadeddata", handleLoadedData);

    return () => {
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("loadeddata", handleLoadedData);
    };
  }, [url]);

  return (
    <div>
      {error && (
        <div className="mb-2 rounded-lg bg-red-50 border border-red-200 p-3">
          <div className="text-sm font-semibold text-red-800 mb-1">⚠️ 音訊載入錯誤</div>
          <div className="text-xs text-red-700">{error}</div>
        </div>
      )}
      <audio ref={audioRef} controls className="w-full rounded-xl" preload="metadata">
        <source src={url} type="audio/flac" />
        <source src={url} type="audio/mpeg" />
        <source src={url} type="audio/wav" />
        <source src={url} type="audio/ogg" />
        <source src={url} type="audio/mp4" />
        <source src={url} />
        您的瀏覽器不支援音訊播放。請確保音訊格式為 MP3、FLAC、WAV、OGG 或 M4A。
      </audio>
    </div>
  );
}

export function QuestionViewer() {
  const { data, toggleShowAnswer, setUsed, setCurrentQuestion, nextRapidFireQuestion } = useAppData();
  const q = data.game.currentQuestionId
    ? data.questions.find((x) => x.id === data.game.currentQuestionId)
    : undefined;

  const used = q ? !!data.game.usedQuestionIds[q.id] : false;

  // 計算當前題目的分數信息
  const isRapidFireCategoryQuestion = data.game.rapidFireMode && q &&
    q.category !== "人物問答" && q.category !== "音樂問答";

  const currentAddScore = isRapidFireCategoryQuestion
    ? 20
    : q && q.difficulty
    ? getScoreByDifficulty(q.difficulty)
    : 0;
  const currentSubtractScore = isRapidFireCategoryQuestion ? 20 : currentAddScore;
  const currentBonusScore = isRapidFireCategoryQuestion ? 10 : Math.floor(currentAddScore / 2);

  // 搶答題進度
  const rapidFireProgress = data.game.rapidFireMode
    ? {
        current: data.game.rapidFireMode.currentIndex + 1,
        total: data.game.rapidFireMode.questionIds.length,
      }
    : null;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-sm p-5 shadow-xl">
      {/* 當前題目信息 */}
      {q && (
        <div className="mb-4 rounded-xl border border-slate-200/80 bg-gradient-to-r from-violet-50/50 via-purple-50/50 to-fuchsia-50/50 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {rapidFireProgress && (
                  <span className="rounded-full bg-gradient-to-r from-violet-500 to-purple-500 px-4 py-1 text-sm font-bold text-white">
                    第 {rapidFireProgress.current} / {rapidFireProgress.total} 題
                  </span>
                )}
                {!isRapidFireCategoryQuestion && (
                  <>
                    <span className="font-semibold text-slate-700">當前題目：</span>
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-semibold text-violet-800">
                      {q.category}
                    </span>
                    {q.difficulty && (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                        {q.difficulty}
                      </span>
                    )}
                  </>
                )}
                {(q.difficulty || isRapidFireCategoryQuestion) && (
                  <span className="font-bold text-violet-600">答對 +{currentAddScore} 分</span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                {(q.difficulty || isRapidFireCategoryQuestion) && (
                  <span>其他：答錯 −{currentSubtractScore} / 補答 +{currentBonusScore}</span>
                )}
                {(q.difficulty || isRapidFireCategoryQuestion) && <span className="text-slate-400">|</span>}
                <span className="font-semibold">{q.enabled ? "上架" : "下架"}</span>
                <span className={cn("font-semibold", used ? "text-amber-700" : "text-emerald-700")}>
                  {used ? "已用" : "未用"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {rapidFireProgress && rapidFireProgress.current < rapidFireProgress.total && (
                <Button variant="primary" size="lg" onClick={nextRapidFireQuestion}>
                  下一題
                </Button>
              )}
              <Button variant="secondary" size="lg" onClick={() => setUsed(q.id, !used)}>
                {used ? "標記未用" : "標記已用"}
              </Button>
              <Button variant="secondary" size="lg" onClick={() => setCurrentQuestion(undefined)}>
                關閉
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black tracking-tight">題目</h2>
          {!q ? <div className="mt-1 text-sm text-zinc-500">（未選題目）</div> : null}
        </div>
      </div>

      {q ? (
        <div className="mt-5 grid gap-4">
          <div className="rounded-2xl bg-gradient-to-br from-violet-900 via-purple-900 to-fuchsia-900 p-6 text-white shadow-2xl">
            {/* 人物問答和音樂問答不顯示題目文字 */}
            {q.category !== "人物問答" && q.category !== "音樂問答" && (
              <>
                <div className="text-sm font-semibold text-white/70">QUESTION</div>
                <div className="mt-2 text-4xl font-black leading-tight whitespace-pre-wrap">
                  {q.question || "（未填寫題目）"}
                </div>
              </>
            )}
            
            {/* 圖片題 / 人物問答 */}
            {(q.type === "image" || q.category === "人物問答") && q.imageUrl && (
              <div className={q.category === "人物問答" ? "" : "mt-4"}>
                <img
                  src={q.imageUrl}
                  alt="題目圖片"
                  className={cn(
                    "w-full rounded-xl object-contain",
                    q.category === "人物問答" ? "max-h-[32rem]" : "max-h-96"
                  )}
                  onError={(e) => {
                    // 如果載入失敗，保留一個提示框，方便你檢查 URL 有沒有問題
                    const img = e.target as HTMLImageElement;
                    img.style.display = "none";
                    const container = img.parentElement;
                    if (container) {
                      const fallback = document.createElement("div");
                      fallback.className =
                        "mt-2 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 whitespace-pre-wrap";
                      fallback.textContent =
                        "圖片載入失敗：\n" +
                        (img.src || "（沒有 URL）") +
                        "\n\n請檢查 URL 是否正確、可公開存取，以及格式是否為瀏覽器支援的圖片格式（JPG / PNG / WebP 等）。";
                      container.appendChild(fallback);
                    }
                  }}
                />
              </div>
            )}

            {/* 選擇題 */}
            {q.type === "choice" && q.choices && q.choices.length > 0 && (
              <div className="mt-4 space-y-2">
                {q.choices.map((choice, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white/10 p-4 text-lg font-semibold text-white"
                  >
                    {String.fromCharCode(65 + idx)}. {choice}
                  </div>
                ))}
              </div>
            )}

            {/* 音樂題 / 音樂問答 */}
            {(q.type === "audio" || q.category === "音樂問答") && q.audioUrl && (
              <div className={q.category === "音樂問答" ? "" : "mt-4"}>
                <AudioPlayerWithError url={q.audioUrl} />
              </div>
            )}

            {/* 影片題 */}
            {q.type === "video" && q.videoUrl && (
              <div className="mt-4">
                <video controls className="w-full rounded-xl">
                  <source src={q.videoUrl} />
                  您的瀏覽器不支援影片播放。
                </video>
              </div>
            )}

            {/* 圖片配對題：只顯示圖片，不顯示答案 */}
            {q.type === "matching" && q.matchingPairs && q.matchingPairs.length > 0 && (
              <div className="mt-4">
                <div className="text-sm font-semibold text-white/70 mb-3">圖片配對</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {q.matchingPairs.map((pair, idx) => (
                    <div key={idx} className="rounded-xl bg-white/10 p-4">
                      <div className="mb-2">
                        <img
                          src={pair.imageUrl}
                          alt={`配對 ${idx + 1}`}
                          className="w-full h-32 object-contain rounded-lg bg-white/20"
                          onError={(e) => {
                            const img = e.target as HTMLImageElement;
                            img.style.display = "none";
                            const container = img.parentElement;
                            if (container) {
                              const fallback = document.createElement("div");
                              fallback.className = "w-full h-32 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center justify-center";
                              fallback.textContent = "圖片載入失敗";
                              container.appendChild(fallback);
                            }
                          }}
                        />
                      </div>
                      <div className="text-center text-sm font-medium text-white/60">
                        配對 {idx + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-sm p-6 shadow-lg">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="text-sm font-semibold text-zinc-500">ANSWER</div>
              <Button size="lg" onClick={toggleShowAnswer}>
                {data.game.showAnswer ? "遮住答案" : "顯示答案"}
              </Button>
            </div>

            {data.game.showAnswer ? (
              <>
                {/* 圖片配對題：顯示配對關係 */}
                {q.type === "matching" && q.matchingPairs && q.matchingPairs.length > 0 ? (
                  <div className="mt-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {q.matchingPairs.map((pair, idx) => (
                        <div key={idx} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                          <div className="mb-3">
                            <img
                              src={pair.imageUrl}
                              alt={`配對 ${idx + 1}`}
                              className="w-full h-32 object-contain rounded-lg bg-white"
                              onError={(e) => {
                                const img = e.target as HTMLImageElement;
                                img.style.display = "none";
                                const container = img.parentElement;
                                if (container) {
                                  const fallback = document.createElement("div");
                                  fallback.className = "w-full h-32 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center justify-center";
                                  fallback.textContent = "圖片載入失敗";
                                  container.appendChild(fallback);
                                }
                              }}
                            />
                          </div>
                          <div className="text-center text-xl font-black text-zinc-900">
                            {pair.answer}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 text-3xl font-black leading-tight whitespace-pre-wrap">
                    {q.answer || "（未填寫答案）"}
                  </div>
                )}
                {q.explanation ? (
                  <div className="mt-4 text-base text-zinc-700">
                    <div className="text-sm font-semibold text-zinc-500">EXPLANATION</div>
                    <div className="mt-1 whitespace-pre-wrap">{q.explanation}</div>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="mt-3 rounded-xl bg-zinc-100 p-4 text-zinc-500">
                （答案已遮住，按「顯示答案」）
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-4 text-zinc-500">
          去上面「出題」揀一題（隨機/手動）。
        </div>
      )}
    </section>
  );
}


