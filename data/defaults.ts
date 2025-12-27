import type { AppDataV1 } from "@/types/appData";
import type { Question } from "@/types/question";

export const APP_DATA_VERSION = 1 as const;
export const STORAGE_KEY = "qa-competition:data";

// 每個類別+難度組合只有一題（不包括人物問答和音樂問答）
export const DEFAULT_QUESTIONS: Question[] = [];

export function makeDefaultAppDataV1(): AppDataV1 {
  const now = new Date().toISOString();
  const teams = [
    { id: "A", name: "A隊" },
    { id: "B", name: "B隊" },
    { id: "C", name: "C隊" },
  ];

  const scoresByTeamId: Record<string, number> = Object.fromEntries(
    teams.map((t) => [t.id, 0]),
  );

  return {
    version: 1,
    updatedAt: now,
    questions: DEFAULT_QUESTIONS,
    settings: {
      teams,
      scoring: {
        add: 10,
        subtract: 10,
        bonus: 5,
      },
      allowNegative: true,
    },
    game: {
      scoresByTeamId,
      scoreLog: [],
      usedQuestionIds: {},
      currentQuestionId: undefined,
      showAnswer: false,
    },
  };
}
