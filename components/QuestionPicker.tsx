"use client";

import * as React from "react";
import type { QuestionCategory, QuestionDifficulty } from "@/types/question";
import { QUESTION_CATEGORIES, QUESTION_DIFFICULTIES } from "@/types/constants";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "./ui/Button";
import { Checkbox } from "./ui/Checkbox";
import { Select } from "./ui/Select";

function pickRandom<T>(items: T[]): T | undefined {
  if (items.length === 0) return undefined;
  const idx = Math.floor(Math.random() * items.length);
  return items[idx];
}

export function QuestionPicker() {
  const { data, setCurrentQuestion } = useAppData();

  const [category, setCategory] = React.useState<QuestionCategory | "ALL">("ALL");
  const [difficulty, setDifficulty] = React.useState<QuestionDifficulty | "ALL">("ALL");
  const [enabledOnly, setEnabledOnly] = React.useState(true);
  const [excludeUsed, setExcludeUsed] = React.useState(true);

  const usedMap = data.game.usedQuestionIds;
  const all = data.questions;

  const filtered = React.useMemo(() => {
    return all.filter((q) => {
      if (enabledOnly && !q.enabled) return false;
      if (category !== "ALL" && q.category !== category) return false;
      // 難度過濾：如果選擇了特定難度，只顯示有該難度的題目
      // 人物問答和音樂問答沒有難度，所以當選擇特定難度時會被過濾掉
      if (difficulty !== "ALL") {
        if (!q.difficulty || q.difficulty !== difficulty) return false;
      }
      if (excludeUsed && usedMap[q.id]) return false;
      return true;
    });
  }, [all, category, difficulty, enabledOnly, excludeUsed, usedMap]);

  const current = data.game.currentQuestionId
    ? data.questions.find((q) => q.id === data.game.currentQuestionId)
    : undefined;

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight">出題</h2>
          <p className="mt-1 text-sm text-zinc-500">
            符合條件：{filtered.length} / {all.length} 條
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Checkbox
            checked={enabledOnly}
            onChange={(e) => setEnabledOnly(e.target.checked)}
            label="只顯示上架"
          />
          <Checkbox
            checked={excludeUsed}
            onChange={(e) => setExcludeUsed(e.target.checked)}
            label="排除已用"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <div>
          <div className="mb-1 text-sm font-semibold text-zinc-600">Category</div>
          <Select value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
            <option value="ALL">（全部）</option>
            {QUESTION_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <div className="mb-1 text-sm font-semibold text-zinc-600">Difficulty</div>
          <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}>
            <option value="ALL">（全部）</option>
            {QUESTION_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>
        <div className="md:col-span-2">
          <div className="mb-1 text-sm font-semibold text-zinc-600">手動選題（可選）</div>
          <Select
            value={current?.id ?? ""}
            onChange={(e) => setCurrentQuestion(e.target.value || undefined)}
          >
            <option value="">（未選）</option>
            {filtered.slice(0, 200).map((q) => (
              <option key={q.id} value={q.id}>
                [{q.category}{q.difficulty ? `/${q.difficulty}` : ""}] {q.question ? q.question.slice(0, 40) : q.answer.slice(0, 40)}
              </option>
            ))}
          </Select>
          <div className="mt-1 text-xs text-zinc-500">
            為避免 dropdown 太長，只顯示前 200 條（建議去「題庫管理」精準搜尋再出題）。
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 md:flex-row">
        <Button
          size="lg"
          onClick={() => {
            const q = pickRandom(filtered);
            if (!q) return;
            setCurrentQuestion(q.id);
          }}
          disabled={filtered.length === 0}
        >
          隨機抽一題
        </Button>
        <Button variant="secondary" size="lg" onClick={() => setCurrentQuestion(undefined)}>
          清除當前題目
        </Button>
      </div>
    </section>
  );
}


