import { APP_DATA_VERSION, makeDefaultAppDataV1, STORAGE_KEY } from "@/data/defaults";
import type { AppDataV1, AnyAppData } from "@/types/appData";
import { isFiniteNumber } from "./validation";

function safeParseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function validateV1(v: unknown): v is AppDataV1 {
  if (!isRecord(v)) return false;
  if (v.version !== 1) return false;
  if (typeof v.updatedAt !== "string") return false;
  if (!Array.isArray(v.questions)) return false;
  if (!isRecord(v.settings)) return false;
  if (!isRecord(v.game)) return false;

  // Basic numeric sanity checks (avoid NaN propagation).
  const settings = v.settings as Record<string, unknown>;
  const scoring = settings.scoring as Record<string, unknown> | undefined;
  if (!isRecord(scoring)) return false;
  if (!isFiniteNumber(scoring.add)) return false;
  if (!isFiniteNumber(scoring.subtract)) return false;
  if (!isFiniteNumber(scoring.bonus)) return false;

  return true;
}

export function loadAppData(): AppDataV1 {
  if (typeof window === "undefined") return makeDefaultAppDataV1();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return makeDefaultAppDataV1();
  const parsed = safeParseJson(raw);

  // v1
  if (validateV1(parsed)) return parsed;

  // Unknown/corrupt: fall back safely.
  return makeDefaultAppDataV1();
}

export function saveAppData(data: AnyAppData) {
  if (typeof window === "undefined") return;
  const payload =
    data.version === APP_DATA_VERSION
      ? ({ ...data, updatedAt: new Date().toISOString() } as AnyAppData)
      : data;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearAppData() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}


