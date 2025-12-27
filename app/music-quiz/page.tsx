"use client";

import * as React from "react";
import { useAppData } from "@/lib/appDataContext";
import type { Question } from "@/types/question";
import { Button } from "@/components/ui/Button";
import { MusicQuizScoreboard } from "@/components/MusicQuizScoreboard";

export default function MusicQuizPage() {
  const { data, setCurrentQuestion } = useAppData();
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const [showAnswer, setShowAnswer] = React.useState<boolean>(false);
  const [audioRef, setAudioRef] = React.useState<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = React.useState<boolean>(false);
  const [playbackTime, setPlaybackTime] = React.useState<number>(0);
  const [audioError, setAudioError] = React.useState<string | null>(null);

  // 獲取所有音樂問答題目（搶答模式，不需要套裝）
  const questions = React.useMemo(() => {
    return data.questions
      .filter((q) => q.enabled && q.category === "音樂問答" && q.audioUrl)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [data.questions]);

  const currentItem = questions[currentIndex];
  const totalItems = questions.length;

  // 創建音頻元素
  React.useEffect(() => {
    if (!currentItem?.audioUrl) return;

    const audio = new Audio(currentItem.audioUrl);
    audio.preload = "auto";
    
    audio.addEventListener("timeupdate", () => {
      setPlaybackTime(audio.currentTime);
    });

    audio.addEventListener("ended", () => {
      setIsPlaying(false);
      setPlaybackTime(0);
    });

    audio.addEventListener("play", () => {
      setIsPlaying(true);
      setAudioError(null);
    });

    audio.addEventListener("pause", () => {
      setIsPlaying(false);
    });

    audio.addEventListener("error", (e) => {
      setIsPlaying(false);
      const error = audio.error;
      let errorMessage = "無法載入音訊";
      
      if (error) {
        switch (error.code) {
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
      setAudioError(errorMessage);
    });

    audio.addEventListener("loadeddata", () => {
      setAudioError(null);
    });

    setAudioRef(audio);
    setPlaybackTime(0);
    setAudioError(null);

    return () => {
      audio.pause();
      audio.src = "";
      setAudioRef(null);
      setIsPlaying(false);
      setPlaybackTime(0);
      setAudioError(null);
    };
  }, [currentItem?.audioUrl]);

  // 設置當前題目到遊戲狀態（用於計分）
  React.useEffect(() => {
    if (currentItem) {
      setCurrentQuestion(currentItem.id);
    } else {
      setCurrentQuestion(undefined);
    }
  }, [currentItem, setCurrentQuestion]);

  const handlePlay = (duration?: number) => {
    if (!audioRef || !currentItem?.audioUrl) return;

    audioRef.currentTime = 0;
    
    if (duration) {
      // 播放指定時長
      audioRef.play();
      setTimeout(() => {
        audioRef?.pause();
        audioRef.currentTime = 0;
      }, duration * 1000);
    } else {
      // 播放全首
      audioRef.play();
    }
  };

  const handleStop = () => {
    if (audioRef) {
      audioRef.pause();
      audioRef.currentTime = 0;
      setIsPlaying(false);
      setPlaybackTime(0);
    }
  };

  const handleNext = () => {
    handleStop();
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setShowAnswer(false);
    }
  };

  const handlePrevious = () => {
    handleStop();
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowAnswer(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6">
          <h1 className="text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600">
            音樂問答（搶答模式）
          </h1>
          <p className="mt-2 text-zinc-600">播放1秒、5秒或全首音樂，參賽者搶答</p>
          <p className="mt-1 text-sm text-zinc-500">
            提示：在題庫管理中新增題目，設置類別為「音樂問答」，並填寫音訊 URL（支援 MP3、FLAC、WAV、OGG 等格式）
          </p>
        </div>

        <div className="mb-6 space-y-6">
          {/* 題目控制 */}
          <div className="space-y-6">
            <div className="rounded-2xl border-2 border-violet-200 bg-white p-6 shadow-xl">
              {currentItem ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full bg-violet-100 px-4 py-1 text-sm font-semibold text-violet-800">
                      第 {currentIndex + 1} 題
                    </div>
                    <div className="ml-auto text-sm font-semibold text-zinc-600">
                      {currentIndex + 1} / {totalItems}
                    </div>
                  </div>

                  {currentItem.question && (
                    <div className="rounded-xl bg-violet-50 p-4">
                      <div className="text-sm font-semibold text-zinc-500">題目</div>
                      <div className="mt-1 text-lg font-semibold text-zinc-800 whitespace-pre-wrap">
                        {currentItem.question}
                      </div>
                    </div>
                  )}

                  {/* 播放控制 */}
                  <div className="rounded-xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 to-purple-50 p-6">
                    {audioError && (
                      <div className="mb-4 rounded-xl bg-red-50 border-2 border-red-200 p-4">
                        <div className="text-sm font-semibold text-red-800 mb-1">⚠️ 音訊載入錯誤</div>
                        <div className="text-sm text-red-700">{audioError}</div>
                        <div className="mt-2 text-xs text-red-600">
                          請檢查音訊 URL 是否正確，或嘗試使用 MP3、FLAC、WAV、OGG 或 M4A 格式
                        </div>
                      </div>
                    )}
                    <div className="mb-4 text-center">
                      <div className="text-sm font-semibold text-zinc-600 mb-2">播放控制</div>
                      {isPlaying && (
                        <div className="text-2xl font-black text-violet-600">
                          {formatTime(playbackTime)}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <Button
                        variant="primary"
                        size="lg"
                        onClick={() => handlePlay(1)}
                        disabled={!currentItem?.audioUrl || isPlaying}
                        className="font-bold"
                      >
                        播放 1 秒
                      </Button>
                      <Button
                        variant="primary"
                        size="lg"
                        onClick={() => handlePlay(5)}
                        disabled={!currentItem?.audioUrl || isPlaying}
                        className="font-bold"
                      >
                        播放 5 秒
                      </Button>
                      <Button
                        variant="primary"
                        size="lg"
                        onClick={() => handlePlay()}
                        disabled={!currentItem?.audioUrl || isPlaying}
                        className="font-bold"
                      >
                        播放全首
                      </Button>
                    </div>
                    {isPlaying && (
                      <div className="mt-4">
                        <Button
                          variant="danger"
                          size="lg"
                          onClick={handleStop}
                          className="w-full font-bold"
                        >
                          停止播放
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* 答案顯示 */}
                  <div className="rounded-xl border-2 border-violet-200 bg-white p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-xl font-black tracking-tight">答案</h3>
                      <Button size="lg" onClick={() => setShowAnswer(!showAnswer)}>
                        {showAnswer ? "遮住答案" : "顯示答案"}
                      </Button>
                    </div>

                    {showAnswer ? (
                      <div className="space-y-4">
                        <div className="rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 p-6">
                          <div className="text-sm font-semibold text-zinc-500">答案</div>
                          <div className="mt-2 text-3xl font-black text-violet-900 whitespace-pre-wrap">
                            {currentItem.answer}
                          </div>
                        </div>
                        {currentItem.explanation && (
                          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                            <div className="text-sm font-semibold text-zinc-500">解釋</div>
                            <div className="mt-1 text-base text-zinc-700">
                              {currentItem.explanation}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl bg-zinc-100 p-6 text-center text-zinc-500">
                        （答案已遮住，按「顯示答案」）
                      </div>
                    )}
                  </div>

                  {/* 導航按鈕 */}
                  <div className="flex gap-3">
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={handlePrevious}
                      disabled={currentIndex === 0}
                      className="flex-1"
                    >
                      ← 上一題
                    </Button>
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleNext}
                      disabled={currentIndex >= totalItems - 1}
                      className="flex-1"
                    >
                      下一題 →
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border-2 border-dashed border-violet-300 bg-white/50 p-8 text-center">
                  {questions.length === 0 ? (
                    <div>
                      <div className="text-xl font-semibold text-zinc-600 mb-2">
                        尚未有音樂問答題目
                      </div>
                      <div className="text-sm text-zinc-500">
                        請在題庫管理中新增題目，並：
                        <br />
                        1. 設置類別為「音樂問答」
                        <br />
                        2. 填寫音訊 URL（支援 MP3、FLAC、WAV、OGG 等格式）
                      </div>
                    </div>
                  ) : (
                    <div className="text-xl font-semibold text-zinc-600">請選擇題目</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 計分板（下方） */}
          <MusicQuizScoreboard />
        </div>
      </div>
    </div>
  );
}
