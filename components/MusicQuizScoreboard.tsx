"use client";

import * as React from "react";
import type { ScoreActionKind } from "@/types/game";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "./ui/Button";
import { cn } from "@/lib/cn";

const MUSIC_QUIZ_SCORES = {
  ADD: 20,      // 答對 +20分
  SUBTRACT: 20, // 答錯 -20分
  BONUS: 10,    // 補答 +10分
};

export function MusicQuizScoreboard() {
  const { data, adjustScore, undoLastScoreAction, resetMatch } = useAppData();
  const teams = data.settings.teams;
  const scoresByTeamId = data.game.scoresByTeamId;

  const apply = (teamId: string, kind: ScoreActionKind) => {
    let overrideScore: number;
    if (kind === "ADD") {
      overrideScore = MUSIC_QUIZ_SCORES.ADD;
    } else if (kind === "SUBTRACT") {
      overrideScore = MUSIC_QUIZ_SCORES.SUBTRACT;
    } else {
      overrideScore = MUSIC_QUIZ_SCORES.BONUS;
    }
    adjustScore(teamId, kind, undefined, overrideScore);
  };

  return (
    <section className="rounded-3xl border-2 border-slate-200/80 bg-gradient-to-br from-white/95 via-slate-50/95 to-white/95 backdrop-blur-sm p-6 shadow-2xl">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex-1">
          <h2 className="text-3xl font-black tracking-tight text-zinc-900">計分板</h2>
          <div className="mt-2 text-sm text-zinc-600">
            分值：答對 +{MUSIC_QUIZ_SCORES.ADD} / 答錯 −{MUSIC_QUIZ_SCORES.SUBTRACT} / 補答 +{MUSIC_QUIZ_SCORES.BONUS}
            {!data.settings.allowNegative && <span className="ml-2 text-zinc-500">（最低 0）</span>}
          </div>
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {teams.map((t) => {
          const score = scoresByTeamId[t.id] ?? 0;
          return (
            <div
              key={t.id}
              className="group relative overflow-hidden rounded-2xl border-2 border-slate-200/80 bg-gradient-to-br from-white/95 via-slate-50/95 to-white/95 backdrop-blur-sm p-5 shadow-lg transition-all hover:border-violet-300 hover:shadow-2xl hover:scale-[1.02]"
            >
              <div className="flex items-center justify-between">
                <div className="text-xl font-black text-zinc-900">{t.name}</div>
                <div className="font-black tabular-nums text-5xl text-transparent bg-clip-text bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600">
                  {score}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Button
                  size="lg"
                  onClick={() => apply(t.id, "ADD")}
                  className="text-xs sm:text-sm font-bold"
                >
                  +{MUSIC_QUIZ_SCORES.ADD}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => apply(t.id, "SUBTRACT")}
                  className="text-xs sm:text-sm font-bold"
                >
                  −{MUSIC_QUIZ_SCORES.SUBTRACT}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => apply(t.id, "BONUS")}
                  className="text-xs sm:text-sm font-bold"
                >
                  +{MUSIC_QUIZ_SCORES.BONUS}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

