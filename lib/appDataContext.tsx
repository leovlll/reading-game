"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { makeDefaultAppDataV1 } from "@/data/defaults";
import type { AppDataV1 } from "@/types/appData";
import type { Question } from "@/types/question";
import type { ScoreActionKind, ScoreLogEntry, Team } from "@/types/game";
import { clearAppData, loadAppData, saveAppData } from "./storage";
import { uuid } from "./uuid";
import { nowIso } from "./time";
import { getScoreByDifficulty } from "@/types/constants";

type AppDataContextValue = {
  ready: boolean;
  data: AppDataV1;
  setData: React.Dispatch<React.SetStateAction<AppDataV1>>;

  // Question bank
  upsertQuestion: (q: Omit<Question, "updatedAt"> & { updatedAt?: string }) => void;
  deleteQuestion: (id: string) => void;
  setQuestions: (questions: Question[]) => void;

  // Game
  adjustScore: (teamId: string, kind: ScoreActionKind, note?: string, overrideScore?: number) => void;
  undoLastScoreAction: () => void;
  resetMatch: () => void;
  setCurrentQuestion: (id: string | undefined) => void;
  toggleShowAnswer: () => void;
  setUsed: (questionId: string, used: boolean) => void;
  startRapidFireMode: () => void;
  nextRapidFireQuestion: () => void;

  // Settings
  setTeams: (teams: Team[]) => void;
  setScoring: (scoring: { add: number; subtract: number; bonus: number }) => void;
  setAllowNegative: (allow: boolean) => void;

  // Import/Export
  replaceAllData: (next: AppDataV1) => void;
  resetAllToDefaults: () => void;
};

const Ctx = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppDataV1>(() => makeDefaultAppDataV1());

  // Load once on client
  useEffect(() => {
    setData(loadAppData());
    setReady(true);
  }, []);

  // Persist on change (client only)
  useEffect(() => {
    if (!ready) return;
    saveAppData(data);
  }, [data, ready]);

  const upsertQuestion = useCallback((q: Omit<Question, "updatedAt"> & { updatedAt?: string }) => {
    setData((prev) => {
      const now = nowIso();
      const next: Question = { ...q, updatedAt: q.updatedAt ?? now };
      const idx = prev.questions.findIndex((x) => x.id === next.id);
      const questions =
        idx >= 0
          ? prev.questions.map((x) => (x.id === next.id ? next : x))
          : [next, ...prev.questions];
      return { ...prev, questions };
    });
  }, []);

  const deleteQuestion = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id),
      game: {
        ...prev.game,
        usedQuestionIds: Object.fromEntries(
          Object.entries(prev.game.usedQuestionIds).filter(([qid]) => qid !== id),
        ),
        currentQuestionId: prev.game.currentQuestionId === id ? undefined : prev.game.currentQuestionId,
        showAnswer: prev.game.currentQuestionId === id ? false : prev.game.showAnswer,
      },
    }));
  }, []);

  const setQuestions = useCallback((questions: Question[]) => {
    setData((prev) => ({ ...prev, questions }));
  }, []);

  const adjustScore = useCallback((teamId: string, kind: ScoreActionKind, note?: string, overrideScore?: number) => {
    setData((prev) => {
      const team = prev.settings.teams.find((t) => t.id === teamId);
      if (!team) return prev;

      // 根據當前題目的難度計算分數，或使用覆蓋分數
      let magnitude: number;
      
      if (overrideScore !== undefined) {
        // 使用覆蓋分數（用於音樂問答等固定分數場景）
        magnitude = overrideScore;
      } else {
        const currentQuestion = prev.game.currentQuestionId
          ? prev.questions.find((q) => q.id === prev.game.currentQuestionId)
          : undefined;

        // 如果是搶答題模式且是類別問題（非人物問答和音樂問答），使用固定分數
        if (prev.game.rapidFireMode && currentQuestion && 
            currentQuestion.category !== "人物問答" && currentQuestion.category !== "音樂問答") {
          if (kind === "ADD") {
            magnitude = 20; // 答中 +20
          } else if (kind === "SUBTRACT") {
            magnitude = 20; // 答錯 -20
          } else {
            magnitude = 10; // 補答 +10
          }
        } else if (kind === "ADD") {
          if (currentQuestion && currentQuestion.difficulty) {
            // 使用難度分數
            magnitude = getScoreByDifficulty(currentQuestion.difficulty);
          } else {
            // 沒有當前題目或沒有難度時使用預設分數
            magnitude = prev.settings.scoring.add;
          }
        } else if (kind === "SUBTRACT") {
          if (currentQuestion && currentQuestion.difficulty) {
            // 扣分 = 答對的分數（相同難度）
            magnitude = getScoreByDifficulty(currentQuestion.difficulty);
          } else {
            // 沒有當前題目或沒有難度時使用預設分數
            magnitude = prev.settings.scoring.subtract;
          }
        } else {
          // BONUS
          if (currentQuestion && currentQuestion.difficulty) {
            // 補答 = 答對分數的一半
            magnitude = Math.floor(getScoreByDifficulty(currentQuestion.difficulty) / 2);
          } else {
            // 沒有當前題目或沒有難度時使用預設分數
            magnitude = prev.settings.scoring.bonus;
          }
        }
      }

      const signedDelta = kind === "SUBTRACT" ? -Math.abs(magnitude) : Math.abs(magnitude);
      if (!Number.isFinite(signedDelta)) return prev;

      const current = prev.game.scoresByTeamId[teamId] ?? 0;
      let nextScore = current + signedDelta;
      if (!prev.settings.allowNegative) nextScore = Math.max(0, nextScore);

      const entry: ScoreLogEntry = {
        id: uuid(),
        ts: nowIso(),
        teamId,
        teamNameSnapshot: team.name,
        kind,
        delta: signedDelta,
        note: note?.trim() ? note.trim() : undefined,
      };

      return {
        ...prev,
        game: {
          ...prev.game,
          scoresByTeamId: { ...prev.game.scoresByTeamId, [teamId]: nextScore },
          scoreLog: [...prev.game.scoreLog, entry],
        },
      };
    });
  }, []);

  const undoLastScoreAction = useCallback(() => {
    setData((prev) => {
      const last = prev.game.scoreLog[prev.game.scoreLog.length - 1];
      if (!last) return prev;
      const current = prev.game.scoresByTeamId[last.teamId] ?? 0;
      let nextScore = current - last.delta;
      if (!prev.settings.allowNegative) nextScore = Math.max(0, nextScore);
      return {
        ...prev,
        game: {
          ...prev.game,
          scoresByTeamId: { ...prev.game.scoresByTeamId, [last.teamId]: nextScore },
          scoreLog: prev.game.scoreLog.slice(0, -1),
        },
      };
    });
  }, []);

  const resetMatch = useCallback(() => {
    setData((prev) => {
      const scoresByTeamId: Record<string, number> = Object.fromEntries(
        prev.settings.teams.map((t) => [t.id, 0]),
      );
      return {
        ...prev,
        game: {
          scoresByTeamId,
          scoreLog: [],
          usedQuestionIds: {},
          currentQuestionId: undefined,
          showAnswer: false,
          rapidFireMode: undefined, // 重置時清除搶答題模式
        },
      };
    });
  }, []);

  const setCurrentQuestion = useCallback((id: string | undefined) => {
    setData((prev) => ({
      ...prev,
      game: { ...prev.game, currentQuestionId: id, showAnswer: false },
    }));
  }, []);

  const toggleShowAnswer = useCallback(() => {
    setData((prev) => ({ ...prev, game: { ...prev.game, showAnswer: !prev.game.showAnswer } }));
  }, []);

  const setUsed = useCallback((questionId: string, used: boolean) => {
    setData((prev) => ({
      ...prev,
      game: {
        ...prev.game,
        usedQuestionIds: { ...prev.game.usedQuestionIds, [questionId]: used },
      },
    }));
  }, []);

  const setTeams = useCallback((teams: Team[]) => {
    setData((prev) => {
      // 不限制隊伍數量，允許用戶自由配置
      const nextScoresByTeamId: Record<string, number> = { ...prev.game.scoresByTeamId };
      for (const t of teams) {
        if (typeof nextScoresByTeamId[t.id] !== "number") nextScoresByTeamId[t.id] = 0;
      }
      // Remove scores for removed teams
      for (const id of Object.keys(nextScoresByTeamId)) {
        if (!teams.some((t) => t.id === id)) delete nextScoresByTeamId[id];
      }
      return {
        ...prev,
        settings: { ...prev.settings, teams },
        game: { ...prev.game, scoresByTeamId: nextScoresByTeamId },
      };
    });
  }, []);

  const setScoring = useCallback((scoring: { add: number; subtract: number; bonus: number }) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, scoring } }));
  }, []);

  const setAllowNegative = useCallback((allow: boolean) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, allowNegative: allow } }));
  }, []);

  const replaceAllData = useCallback((next: AppDataV1) => {
    setData(next);
  }, []);

  const resetAllToDefaults = useCallback(() => {
    clearAppData();
    setData(makeDefaultAppDataV1());
  }, []);

  const startRapidFireMode = useCallback(() => {
    setData((prev) => {
      // 從所有類別問題中（不包括人物問答和音樂問答）隨機選擇20題
      const availableQuestions = prev.questions.filter(
        (q) =>
          q.enabled &&
          q.category !== "人物問答" &&
          q.category !== "音樂問答" &&
          !prev.game.usedQuestionIds[q.id]
      );

      if (availableQuestions.length === 0) {
        alert("沒有可用的題目！");
        return prev;
      }

      // 隨機打亂並選擇20題（使用 Fisher-Yates shuffle 算法）
      const shuffled = [...availableQuestions];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const selectedQuestions = shuffled.slice(0, 20);

      if (selectedQuestions.length < 20) {
        alert(`只有 ${selectedQuestions.length} 題可用，將使用全部可用題目。`);
      }

      const questionIds = selectedQuestions.map((q) => q.id);
      const firstQuestionId = questionIds[0];

      return {
        ...prev,
        game: {
          ...prev.game,
          rapidFireMode: {
            questionIds,
            currentIndex: 0,
          },
          currentQuestionId: firstQuestionId,
          showAnswer: false,
        },
      };
    });
  }, []);

  const nextRapidFireQuestion = useCallback(() => {
    setData((prev) => {
      if (!prev.game.rapidFireMode) return prev;

      const { questionIds, currentIndex } = prev.game.rapidFireMode;
      const nextIndex = currentIndex + 1;

      if (nextIndex >= questionIds.length) {
        // 所有題目已完成
        return {
          ...prev,
          game: {
            ...prev.game,
            rapidFireMode: undefined,
            currentQuestionId: undefined,
            showAnswer: false,
          },
        };
      }

      return {
        ...prev,
        game: {
          ...prev.game,
          rapidFireMode: {
            ...prev.game.rapidFireMode,
            currentIndex: nextIndex,
          },
          currentQuestionId: questionIds[nextIndex],
          showAnswer: false,
        },
      };
    });
  }, []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      ready,
      data,
      setData,
      upsertQuestion,
      deleteQuestion,
      setQuestions,
      adjustScore,
      undoLastScoreAction,
      resetMatch,
      setCurrentQuestion,
      toggleShowAnswer,
      setUsed,
      setTeams,
      setScoring,
      setAllowNegative,
      replaceAllData,
      resetAllToDefaults,
      startRapidFireMode,
      nextRapidFireQuestion,
    }),
    [
      data,
      ready,
      upsertQuestion,
      deleteQuestion,
      setQuestions,
      adjustScore,
      undoLastScoreAction,
      resetMatch,
      setCurrentQuestion,
      toggleShowAnswer,
      setUsed,
      setTeams,
      setScoring,
      setAllowNegative,
      replaceAllData,
      resetAllToDefaults,
      startRapidFireMode,
      nextRapidFireQuestion,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppData() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppData must be used within AppDataProvider");
  return v;
}


