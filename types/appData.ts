import type { Question } from "./question";
import type { GameState, Settings } from "./game";

export interface AppDataV1 {
  version: 1;
  updatedAt: string; // ISO string
  questions: Question[];
  settings: Settings;
  game: GameState;
}

export type AnyAppData = AppDataV1;


