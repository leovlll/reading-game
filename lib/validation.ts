export function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

export function coerceNumber(input: string): number | null {
  const n = Number(input);
  return Number.isFinite(n) ? n : null;
}

import type { Question } from "@/types/question";

export function validateQuestion(q: Question): Record<string, string> {
  const errors: Record<string, string> = {};

  // 人物問答和音樂問答不需要題目
  if (q.category !== "人物問答" && q.category !== "音樂問答") {
    if (!isNonEmptyString(q.question)) {
      errors.question = "題目不能為空";
    }
  }

  if (!isNonEmptyString(q.answer)) {
    errors.answer = "答案不能為空";
  }

  if (!q.category || !["香港", "其他", "雷丁", "影視娛樂", "體育題", "人物問答", "音樂問答"].includes(q.category)) {
    errors.category = "請選擇有效的類別";
  }

  // 所有題目都不再需要難度（搶答題模式統一了）

  if (!q.type || !["text", "image", "choice", "audio", "video", "matching"].includes(q.type)) {
    errors.type = "請選擇有效的題型";
  }

  // 題型特定驗證
  if (q.type === "image" && !q.imageUrl) {
    errors.imageUrl = "圖片題需要提供圖片 URL";
  }

  // 人物問答類別需要圖片
  if (q.category === "人物問答" && !q.imageUrl) {
    errors.imageUrl = "人物問答需要提供圖片 URL";
  }

  // 人物問答不再需要 Set

  if (q.type === "choice" && (!q.choices || q.choices.length < 2)) {
    errors.choices = "選擇題需要至少 2 個選項";
  }

  if (q.type === "audio" && !q.audioUrl) {
    errors.audioUrl = "音樂題需要提供音訊 URL";
  }

  // 音樂問答類別需要音訊
  if (q.category === "音樂問答" && !q.audioUrl) {
    errors.audioUrl = "音樂問答需要提供音訊 URL";
  }

  if (q.type === "video" && !q.videoUrl) {
    errors.videoUrl = "影片題需要提供影片 URL";
  }

  // 配對題需要至少4組配對
  if (q.type === "matching") {
    if (!q.matchingPairs || q.matchingPairs.length < 4) {
      errors.matchingPairs = "圖片配對題需要至少4組配對";
    } else {
      // 檢查每組配對是否都有圖片和答案
      const incompletePairs = q.matchingPairs.filter(
        (pair) => !pair.imageUrl || !pair.answer || !pair.imageUrl.trim() || !pair.answer.trim()
      );
      if (incompletePairs.length > 0) {
        errors.matchingPairs = "每組配對都需要提供圖片 URL 和答案";
      }
    }
  }

  return errors;
}


