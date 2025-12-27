export type QuestionCategory =
  | "香港"
  | "其他"
  | "雷丁"
  | "影視娛樂"
  | "體育題"
  | "人物問答"
  | "音樂問答";

export type QuestionDifficulty =
  | "小一"
  | "小二"
  | "小三"
  | "小四"
  | "小五"
  | "小六";

export type QuestionType = "text" | "image" | "choice" | "audio" | "video" | "matching";

export interface Question {
  id: string; // uuid
  category: QuestionCategory;
  difficulty?: QuestionDifficulty; // 人物問答和音樂問答不需要難度
  type: QuestionType; // 題型
  question: string; // 題目文字
  answer: string; // 答案
  explanation?: string; // 解釋
  enabled: boolean; // 是否啟用
  
  // 題型特定欄位
  imageUrl?: string; // 圖片題：圖片 URL
  choices?: string[]; // 選擇題：選項（通常 4 個）
  audioUrl?: string; // 音樂題：音訊 URL
  videoUrl?: string; // 影片題：影片 URL
  matchingPairs?: { imageUrl: string; answer: string }[]; // 配對題：圖片和答案的配對（通常 4 組）
  
  // 已廢棄：人物問答不再使用 Set，保留此字段僅為向後兼容
  /** @deprecated 人物問答不再使用 Set，此字段將始終為 undefined */
  personQuizSet?: 1 | 2 | 3;
  
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}


