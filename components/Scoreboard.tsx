"use client";

import * as React from "react";
import type { ScoreActionKind } from "@/types/game";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { getScoreByDifficulty } from "@/types/constants";

function kindLabel(kind: ScoreActionKind) {
  switch (kind) {
    case "ADD":
      return "+";
    case "SUBTRACT":
      return "−";
    case "BONUS":
      return "補答";
  }
}

interface ScoreboardProps {
  showButtons?: boolean;
  compact?: boolean;
}

export function Scoreboard({ showButtons = true, compact = false }: ScoreboardProps) {
  const { data, adjustScore, undoLastScoreAction, resetMatch } = useAppData();
  const teams = data.settings.teams;
  const scoresByTeamId = data.game.scoresByTeamId;
  const scoring = data.settings.scoring;

  const currentQuestion = data.game.currentQuestionId
    ? data.questions.find((q) => q.id === data.game.currentQuestionId)
    : undefined;

  // 計算當前答對的分數
  // 如果是搶答題模式且是類別問題（非人物問答和音樂問答），使用固定分數
  const isRapidFireCategoryQuestion = data.game.rapidFireMode && currentQuestion &&
    currentQuestion.category !== "人物問答" && currentQuestion.category !== "音樂問答";

  const currentAddScore = isRapidFireCategoryQuestion
    ? 20
    : currentQuestion && currentQuestion.difficulty
    ? getScoreByDifficulty(currentQuestion.difficulty)
    : scoring.add;

  // 計算當前扣分
  const currentSubtractScore = isRapidFireCategoryQuestion
    ? 20
    : currentQuestion && currentQuestion.difficulty
    ? getScoreByDifficulty(currentQuestion.difficulty)
    : scoring.subtract;

  // 計算當前補答分數
  const currentBonusScore = isRapidFireCategoryQuestion
    ? 10
    : currentQuestion && currentQuestion.difficulty
    ? Math.floor(getScoreByDifficulty(currentQuestion.difficulty) / 2)
    : scoring.bonus;

  const [note, setNote] = React.useState("");

  const apply = (teamId: string, kind: ScoreActionKind) => {
    adjustScore(teamId, kind, note);
    setNote("");
  };

  return (
    <section className={`rounded-3xl border-2 border-slate-200/80 bg-gradient-to-br from-white/95 via-slate-50/95 to-white/95 backdrop-blur-sm shadow-2xl ${compact ? "p-3" : "p-6"}`}>
      {showButtons && (
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            <h2 className="text-3xl font-black tracking-tight text-zinc-900">計分板</h2>
            {!currentQuestion && (
              <div className="mt-2 text-sm text-zinc-600">
                分值：+{scoring.add} / −{scoring.subtract} / 補答 +{scoring.bonus}
                {!data.settings.allowNegative && <span className="ml-2 text-zinc-500">（最低 0）</span>}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="secondary"
              size="lg"
              onClick={undoLastScoreAction}
              disabled={data.game.scoreLog.length === 0}
              title="撤銷上一個加/扣分動作"
              className="whitespace-nowrap"
            >
              撤銷
            </Button>
            <Button
              variant="danger"
              size="lg"
              onClick={() => {
                if (confirm("重置比賽？（會清空分數/紀錄/已用題目狀態；題庫不會清）")) resetMatch();
              }}
              className="whitespace-nowrap"
            >
              重置
            </Button>
          </div>
        </div>
      )}
      
      {!showButtons && (
        <div className={compact ? "mb-2" : "mb-4"}>
          <h2 className={compact ? "text-lg font-black tracking-tight text-zinc-900" : "text-2xl font-black tracking-tight text-zinc-900"}>計分板</h2>
        </div>
      )}

      <div 
        className={compact ? "grid gap-2" : "grid gap-4 sm:grid-cols-2"}
        style={
          compact 
            ? { gridTemplateColumns: `repeat(${Math.min(teams.length, 4)}, minmax(0, 1fr))` }
            : teams.length <= 4 
            ? { gridTemplateColumns: `repeat(${teams.length}, minmax(0, 1fr))` }
            : undefined
        }
      >
        {teams.map((t) => {
          const score = scoresByTeamId[t.id] ?? 0;
          return (
            <div
              key={t.id}
              className={`group relative overflow-hidden rounded-2xl border-2 border-slate-200/80 bg-gradient-to-br from-white/95 via-slate-50/95 to-white/95 backdrop-blur-sm shadow-lg transition-all hover:border-violet-300 hover:shadow-2xl hover:scale-[1.02] ${compact ? "p-3" : "p-5"}`}
            >
              <div className="flex items-center justify-between">
                <div className={compact ? "text-sm font-black text-zinc-900" : "text-xl font-black text-zinc-900"}>{t.name}</div>
                <div className={`font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 ${compact ? "text-3xl" : "text-5xl"}`}>
                  {score}
                </div>
              </div>
              {showButtons && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <Button
                    size="lg"
                    onClick={() => apply(t.id, "ADD")}
                    className="text-xs sm:text-sm font-bold"
                  >
                    +{currentAddScore}
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => apply(t.id, "SUBTRACT")}
                    className="text-xs sm:text-sm font-bold"
                  >
                    −{currentSubtractScore}
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => apply(t.id, "BONUS")}
                    className="text-xs sm:text-sm font-bold"
                  >
                    +{currentBonusScore}
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}


