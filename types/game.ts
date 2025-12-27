export interface Team {
  id: string; // stable id (e.g. "A", "B"... or uuid)
  name: string;
}

export type ScoreActionKind = "ADD" | "SUBTRACT" | "BONUS";

export interface ScoreLogEntry {
  id: string; // uuid
  ts: string; // ISO string
  teamId: string;
  teamNameSnapshot: string;
  kind: ScoreActionKind;
  delta: number; // positive or negative
  note?: string;
}

export interface ScoringSettings {
  add: number; // default +10
  subtract: number; // default -10 (stored as negative or positive? we store positive magnitude, apply sign by kind)
  bonus: number; // default +5
}

export interface Settings {
  teams: Team[]; // 可配置的隊伍列表（預設3隊）
  scoring: ScoringSettings;
  allowNegative: boolean;
}

export interface GameState {
  scoresByTeamId: Record<string, number>;
  scoreLog: ScoreLogEntry[];
  usedQuestionIds: Record<string, boolean>;
  currentQuestionId?: string;
  showAnswer: boolean;
  // 搶答題模式：當前題目索引和題目列表
  rapidFireMode?: {
    questionIds: string[]; // 20題的ID列表
    currentIndex: number; // 當前是第幾題（0-19）
  };
}


