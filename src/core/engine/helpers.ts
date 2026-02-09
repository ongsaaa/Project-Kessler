import { SimDiff, SimState } from "./types";

export const THB_FORMATTER = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  maximumFractionDigits: 0,
});

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatMoney(value: number): string {
  return THB_FORMATTER.format(value);
}

export function cloneState(state: SimState): SimState {
  return {
    ...state,
    extracurriculars: state.extracurriculars.map((item) => ({ ...item })),
    credentials: { ...state.credentials },
    applications: state.applications.map((application) => ({ ...application })),
    enrollments: state.enrollments.map((enrollment) => ({ ...enrollment })),
    unlockedUniversityIds: [...state.unlockedUniversityIds],
    history: state.history.map((decision) => ({ ...decision })),
  };
}

export function createEmptyDiff(): SimDiff {
  return {
    moneyDelta: 0,
    stressDelta: 0,
    ageDelta: 0,
    yearDelta: 0,
    unlockedUniversityIdsAdded: [],
    warnings: [],
  };
}

export function computeDiff(
  previous: SimState,
  next: SimState,
  unlockedUniversityIdsAdded: string[],
  warnings: string[],
): SimDiff {
  return {
    moneyDelta: next.money - previous.money,
    stressDelta: next.stress - previous.stress,
    ageDelta: next.age - previous.age,
    yearDelta: next.yearIndex - previous.yearIndex,
    unlockedUniversityIdsAdded,
    warnings,
  };
}

export function normalizeWarnings(warnings: string[]): string[] {
  return Array.from(new Set(warnings));
}
