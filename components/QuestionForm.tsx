"use client";

import * as React from "react";
import type {
  Question,
  QuestionCategory,
  QuestionDifficulty,
  QuestionType,
} from "@/types/question";
import { QUESTION_CATEGORIES, QUESTION_DIFFICULTIES } from "@/types/constants";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Textarea } from "./ui/Textarea";
import { Select } from "./ui/Select";
import { Checkbox } from "./ui/Checkbox";
import { validateQuestion } from "@/lib/validation";

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: "text", label: "普通問答題" },
  { value: "image", label: "圖片題" },
  { value: "choice", label: "選擇題" },
  { value: "audio", label: "音樂題" },
  { value: "video", label: "影片題" },
  { value: "matching", label: "圖片配對題" },
];

interface QuestionFormProps {
  question?: Question;
  defaultCategory?: QuestionCategory;
  onSave: () => void;
  onCancel: () => void;
}

export function QuestionForm({ question, defaultCategory, onSave, onCancel }: QuestionFormProps) {
  const { upsertQuestion } = useAppData();

  // 如果 defaultCategory 是人物問答或音樂問答，鎖定類別
  // 一般題目不再需要類別和難度，使用默認值
  const initialCategory = question?.category ?? defaultCategory ?? "其他";
  const [category, setCategory] = React.useState<QuestionCategory>(initialCategory);
  // 一般題目不再需要難度，設為 undefined
  const [difficulty, setDifficulty] = React.useState<QuestionDifficulty | undefined>(
    question?.difficulty
  );
  
  // 根據類別自動設置題型
  const getInitialType = (): QuestionType => {
    if (question?.type) return question.type;
    if (initialCategory === "人物問答") return "image";
    if (initialCategory === "音樂問答") return "audio";
    return "text";
  };
  const [type, setType] = React.useState<QuestionType>(getInitialType());
  
  // 如果 defaultCategory 是人物問答或音樂問答，鎖定類別和題型
  React.useEffect(() => {
    if (defaultCategory === "人物問答") {
      setCategory("人物問答");
      setType("image");
    } else if (defaultCategory === "音樂問答") {
      setCategory("音樂問答");
      setType("audio");
    }
  }, [defaultCategory]);
  const [questionText, setQuestionText] = React.useState(question?.question ?? "");
  const [answer, setAnswer] = React.useState(question?.answer ?? "");
  const [explanation, setExplanation] = React.useState(question?.explanation ?? "");
  const [enabled, setEnabled] = React.useState(question?.enabled ?? true);
  
  // 題型特定欄位
  const [imageUrl, setImageUrl] = React.useState(question?.imageUrl ?? "");
  const [choices, setChoices] = React.useState(
    question?.choices?.join("\n") ?? ""
  );
  const [audioUrl, setAudioUrl] = React.useState(question?.audioUrl ?? "");
  const [videoUrl, setVideoUrl] = React.useState(question?.videoUrl ?? "");
  const [matchingPairs, setMatchingPairs] = React.useState<{ imageUrl: string; answer: string }[]>(
    question?.matchingPairs ?? [
      { imageUrl: "", answer: "" },
      { imageUrl: "", answer: "" },
      { imageUrl: "", answer: "" },
      { imageUrl: "", answer: "" },
    ]
  );

  // 判斷是否為人物問答或音樂問答（基於 defaultCategory 或 category）
  const isPersonQuiz = (defaultCategory === "人物問答" || category === "人物問答");
  const isMusicQuiz = (defaultCategory === "音樂問答" || category === "音樂問答");

  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleSubmitWithMode = (e: React.FormEvent | null, mode: "save" | "save-and-continue") => {
    if (e) {
      e.preventDefault();
    }
    const choicesArray = choices
      .split("\n")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    // 處理配對題：過濾掉空的配對
    const validMatchingPairs = type === "matching"
      ? matchingPairs.filter((pair) => pair?.imageUrl?.trim() && pair?.answer?.trim())
      : undefined;

    const now = new Date().toISOString();
    const q: Question = {
      id: question?.id ?? crypto.randomUUID(),
      category,
      // 一般題目不再需要難度，人物問答和音樂問答也不需要難度
      difficulty: undefined,
      type,
      // 人物問答和音樂問答不需要題目和解釋
      question: (category === "人物問答" || category === "音樂問答") ? "" : questionText.trim(),
      answer: answer.trim(),
      explanation: (category === "人物問答" || category === "音樂問答") ? undefined : (explanation.trim() || undefined),
      enabled,
      imageUrl: (type === "image" || category === "人物問答") && imageUrl.trim() ? imageUrl.trim() : undefined,
      choices: type === "choice" && choicesArray.length > 0 ? choicesArray : undefined,
      audioUrl: (type === "audio" || category === "音樂問答") && audioUrl.trim() ? audioUrl.trim() : undefined,
      videoUrl: type === "video" && videoUrl.trim() ? videoUrl.trim() : undefined,
      matchingPairs: validMatchingPairs && validMatchingPairs.length > 0 ? validMatchingPairs : undefined,
      personQuizSet: undefined, // 人物問答不再使用 Set
      createdAt: question?.createdAt ?? now,
      updatedAt: now,
    };

    const validationErrors = validateQuestion(q);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    upsertQuestion(q);

    // 連續新增模式：專門給人物問答 / 音樂問答用，儲存後保持表單開啟，方便一次過輸入多條
    if (!question && (isPersonQuiz || isMusicQuiz) && mode === "save-and-continue") {
      // 保留類別設定，只清空內容欄位
      setAnswer("");
      setImageUrl("");
      setAudioUrl("");
      setVideoUrl("");
      setQuestionText("");
      setExplanation("");
      setEnabled(true);
      // 配對題：重置為4組空配對
      if (type === "matching") {
        setMatchingPairs([
          { imageUrl: "", answer: "" },
          { imageUrl: "", answer: "" },
          { imageUrl: "", answer: "" },
          { imageUrl: "", answer: "" },
        ]);
      }
      return;
    }

    onSave();
  };

  return (
    <form onSubmit={(e) => handleSubmitWithMode(e, "save")} className="flex flex-col gap-4">
      {/* 人物問答和音樂問答不需要顯示類別和題型選擇器 */}
      {/* 一般題目也不再顯示類別和難度選擇器 */}
      {!isPersonQuiz && !isMusicQuiz && (
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700">
            題型 <span className="text-red-500">*</span>
          </label>
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as QuestionType)}
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
      )}


      {/* 人物問答和音樂問答不需要題目和解釋 */}
      {category !== "人物問答" && category !== "音樂問答" && (
        <>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              題目 <span className="text-red-500">*</span>
            </label>
            <Textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="（請填寫題目）"
              rows={3}
              required
            />
            {errors.question && (
              <p className="mt-1 text-sm text-red-500">{errors.question}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              解釋（可選）
            </label>
            <Textarea
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="（可選）"
              rows={2}
            />
          </div>
        </>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700">
          答案 <span className="text-red-500">*</span>
        </label>
        <Input
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="（請填寫答案）"
          required
        />
        {errors.answer && (
          <p className="mt-1 text-sm text-red-500">{errors.answer}</p>
        )}
      </div>

      {(type === "image" || category === "人物問答") && (
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700">
            圖片 URL <span className="text-red-500">*</span>
          </label>
          <Input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            required={category === "人物問答"}
          />
          {errors.imageUrl && (
            <p className="mt-1 text-sm text-red-500">{errors.imageUrl}</p>
          )}
        </div>
      )}

      {type === "choice" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700">
            選項（每行一個，通常 4 個）
          </label>
          <Textarea
            value={choices}
            onChange={(e) => setChoices(e.target.value)}
            placeholder="選項 A&#10;選項 B&#10;選項 C&#10;選項 D"
            rows={4}
          />
        </div>
      )}

      {(type === "audio" || category === "音樂問答") && (
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700">
            音訊 URL <span className="text-red-500">*</span>
          </label>
          <Input
            type="url"
            value={audioUrl}
            onChange={(e) => setAudioUrl(e.target.value)}
            placeholder="https://example.com/audio.mp3（支援 MP3、FLAC、WAV、OGG 等格式）"
            required={category === "音樂問答"}
          />
          <p className="mt-1 text-xs text-zinc-500">
            支援多種音訊格式：MP3、FLAC、WAV、OGG、M4A 等
          </p>
          {errors.audioUrl && (
            <p className="mt-1 text-sm text-red-500">{errors.audioUrl}</p>
          )}
        </div>
      )}

      {type === "video" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700">
            影片 URL
          </label>
          <Input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://example.com/video.mp4"
          />
        </div>
      )}

      {type === "matching" && (
        <div>
          <label className="mb-2 block text-sm font-medium text-zinc-700">
            圖片配對（4組） <span className="text-red-500">*</span>
          </label>
          <div className="space-y-4">
            {matchingPairs.map((pair, idx) => (
              <div key={idx} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                <div className="mb-2 text-sm font-semibold text-zinc-700">配對 {idx + 1}</div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600">
                      圖片 URL
                    </label>
                    <Input
                      type="url"
                      value={pair.imageUrl}
                      onChange={(e) => {
                        const newPairs = [...matchingPairs];
                        newPairs[idx] = { ...newPairs[idx], imageUrl: e.target.value };
                        setMatchingPairs(newPairs);
                      }}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600">
                      答案
                    </label>
                    <Input
                      type="text"
                      value={pair.answer}
                      onChange={(e) => {
                        const newPairs = [...matchingPairs];
                        newPairs[idx] = { ...newPairs[idx], answer: e.target.value };
                        setMatchingPairs(newPairs);
                      }}
                      placeholder="答案"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {errors.matchingPairs && (
            <p className="mt-1 text-sm text-red-500">{errors.matchingPairs}</p>
          )}
        </div>
      )}

      <div>
        <label className="flex items-center gap-2">
          <Checkbox checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          <span className="text-sm font-medium text-zinc-700">啟用此題目</span>
        </label>
      </div>

      <div className="flex flex-col gap-2 pt-2 sm:flex-row">
        <div className="flex flex-1 gap-2">
          <Button
            type="submit"
            variant="primary"
            className="flex-1"
            onClick={(e) => handleSubmitWithMode(e, "save")}
          >
            {question ? "更新" : "新增"}
          </Button>
          {/* 人物問答 / 音樂問答：提供「新增並繼續」方便一次過輸入多條題目 */}
          {!question && (isPersonQuiz || isMusicQuiz) && (
            <Button
              type="submit"
              variant="secondary"
              className="flex-1"
              onClick={(e) => handleSubmitWithMode(e, "save-and-continue")}
            >
              新增並繼續
            </Button>
          )}
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          className="flex-1"
        >
          取消
        </Button>
      </div>
    </form>
  );
}

