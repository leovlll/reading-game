import type { QuestionCategory, QuestionDifficulty } from "./question";

export const QUESTION_CATEGORIES: QuestionCategory[] = [
  "香港",
  "其他",
  "雷丁",
  "影視娛樂",
  "體育題",
  "人物問答",
  "音樂問答",
];

// 選題頁面使用的類別（不包含人物問答和音樂問答，因為它們有獨立的 tab）
export const DASHBOARD_CATEGORIES: QuestionCategory[] = [
  "香港",
  "其他",
  "雷丁",
  "影視娛樂",
  "體育題",
];

export const QUESTION_DIFFICULTIES: QuestionDifficulty[] = [
  "小一",
  "小二",
  "小三",
  "小四",
  "小五",
  "小六",
];

// 難度對應分數：小一10分，小二20分...小六60分
export function getScoreByDifficulty(difficulty: QuestionDifficulty): number {
  const map: Record<QuestionDifficulty, number> = {
    小一: 10,
    小二: 20,
    小三: 30,
    小四: 40,
    小五: 50,
    小六: 60,
  };
  return map[difficulty] || 10;
}


