import { clamp } from "../helpers";
import { ExtracurricularLevel } from "../types";

export const EXTRACURRICULAR_LEVEL_SCORES: Record<ExtracurricularLevel, number> = {
  "1a": 12,
  "1b": 10,
  "1c": 9,
  "1d": 8,
  "2a": 8,
  "2b": 7,
  "2c": 7,
  "2d": 6,
  "3a": 6,
  "3b": 5,
  "3c": 5,
  "3d": 4,
  "4a": 4,
  "4b": 3,
  "4c": 3,
  "4d": 3,
};

export const EXTRACURRICULAR_LEVELS = [
  "1a",
  "1b",
  "1c",
  "1d",
  "2a",
  "2b",
  "2c",
  "2d",
  "3a",
  "3b",
  "3c",
  "3d",
  "4a",
  "4b",
  "4c",
  "4d",
] as const satisfies readonly ExtracurricularLevel[];

const TOTAL_EXTRACURRICULAR_SCORE = EXTRACURRICULAR_LEVELS.reduce(
  (sum, level) => sum + EXTRACURRICULAR_LEVEL_SCORES[level],
  0,
);

if (TOTAL_EXTRACURRICULAR_SCORE !== 100) {
  throw new Error(
    `Extracurricular level scores must sum to 100 (actual ${TOTAL_EXTRACURRICULAR_SCORE}).`,
  );
}

export function getExtracurricularLevelScore(level: ExtracurricularLevel): number {
  return EXTRACURRICULAR_LEVEL_SCORES[level];
}

export function applyExtracurricularScore(
  currentScore: number,
  level: ExtracurricularLevel,
): {
  nextScore: number;
  added: number;
  capped: boolean;
} {
  const raw = getExtracurricularLevelScore(level);
  const nextScore = clamp(currentScore + raw, 0, 100);

  return {
    nextScore,
    added: nextScore - currentScore,
    capped: nextScore < currentScore + raw,
  };
}