import { Decision, SimState } from "../types";

export const MAX_YEAR_INDEX = 7;
export const MONTHS_PER_AGE = 12;
export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export interface YearAdvanceResult {
  ok: boolean;
  ageDelta: number;
  yearDelta: number;
  error?: {
    code: string;
    message: string;
  };
}

export function evaluateYearAdvance(state: SimState): YearAdvanceResult {
  if (state.yearIndex >= MAX_YEAR_INDEX) {
    return {
      ok: false,
      ageDelta: 0,
      yearDelta: 0,
      error: {
        code: "YEAR_LIMIT_REACHED",
        message: `Maximum age steps reached (${MAX_YEAR_INDEX + 1} slots).`,
      },
    };
  }

  return {
    ok: true,
    ageDelta: 1,
    yearDelta: 1,
  };
}

export function getDecisionMonthCost(decision: Decision): number {
  switch (decision.type) {
    case "WORK_PART_TIME":
      return Math.max(0, Math.floor(decision.months));
    case "ADVANCE_YEAR":
      return 0;
    default:
      return 1;
  }
}

export function calculateUsedMonthsForYear(history: Decision[], yearIndex: number): number {
  return history
    .filter((decision) => decision.yearIndex === yearIndex)
    .reduce((sum, decision) => sum + getDecisionMonthCost(decision), 0);
}
