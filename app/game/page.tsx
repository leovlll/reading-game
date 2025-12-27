"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { QuestionViewer } from "@/components/QuestionViewer";
import { Scoreboard } from "@/components/Scoreboard";
import { ScoreLog } from "@/components/ScoreLog";
import { useAppData } from "@/lib/appDataContext";

export default function GamePage() {
  const searchParams = useSearchParams();
  const { data, setCurrentQuestion } = useAppData();

  React.useEffect(() => {
    const questionId = searchParams.get("questionId");
    if (questionId) {
      // 檢查題目是否存在
      const questionExists = data.questions.some((q) => q.id === questionId);
      if (questionExists && questionId !== data.game.currentQuestionId) {
        setCurrentQuestion(questionId);
      }
    }
  }, [searchParams, data.questions, data.game.currentQuestionId, setCurrentQuestion]);

  return (
    <div className="grid gap-6">
      <QuestionViewer />
      <Scoreboard />
      <ScoreLog />
    </div>
  );
}


