"use client";

import { create } from "zustand";
import { getCatalogs, type Catalogs } from "@/core/engine/catalogs";
import { EXTRACURRICULAR_LEVELS } from "@/core/engine/rules/extracurricular";
import { MAX_YEAR_INDEX } from "@/core/engine/rules/time";
import { simulate } from "@/core/engine/simulate";
import {
  Decision,
  DecisionDraft,
  ExtracurricularLevel,
  SimMessage,
  SimResult,
  SimState,
} from "@/core/engine/types";

const STORAGE_KEY = "life-systems-sim:scenario";
const catalogs = getCatalogs();

function createInitialScenario(id: string): SimState {
  return {
    id,
    age: 14,
    yearIndex: 0,
    money: 200000,
    stress: 20,
    extracurricularScore: 0,
    extracurriculars: [],
    credentials: {},
    applications: [],
    enrollments: [],
    unlockedUniversityIds: [],
    history: [],
  };
}

function createDecisionFromDraft(state: SimState, draft: DecisionDraft): Decision {
  const base = {
    id: `${state.id}-d${state.history.length + 1}`,
    yearIndex: state.yearIndex,
  };

  switch (draft.type) {
    case "TAKE_SAT":
      return { ...base, ...draft };
    case "TAKE_IELTS":
      return { ...base, ...draft };
    case "APPLY_UNI":
      return { ...base, ...draft };
    case "ENROLL":
      return { ...base, ...draft };
    case "DO_EXTRACURRICULAR":
      return { ...base, ...draft };
    case "WORK_PART_TIME":
      return { ...base, ...draft };
    case "ADVANCE_YEAR":
      return { ...base, ...draft };
    default:
      return { ...base, type: "ADVANCE_YEAR" };
  }
}

function getLoadFailureResult(reason: string): SimResult {
  return {
    ok: false,
    nextState: createInitialScenario("scenario-1"),
    diff: {
      moneyDelta: 0,
      stressDelta: 0,
      ageDelta: 0,
      yearDelta: 0,
      unlockedUniversityIdsAdded: [],
      warnings: [],
    },
    messages: [
      {
        type: "warning",
        title: "Load failed",
        body: reason,
      },
    ],
    error: {
      code: "LOAD_FAILED",
      message: reason,
    },
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isExtracurricularLevel(value: unknown): value is ExtracurricularLevel {
  return typeof value === "string" && EXTRACURRICULAR_LEVELS.includes(value as ExtracurricularLevel);
}

function isValidScenario(value: unknown): value is SimState {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.age === "number" &&
    typeof value.yearIndex === "number" &&
    typeof value.money === "number" &&
    typeof value.stress === "number" &&
    (typeof value.extracurricularScore === "number" ||
      value.extracurricularScore === undefined) &&
    (Array.isArray(value.extracurriculars) || value.extracurriculars === undefined) &&
    isObject(value.credentials) &&
    Array.isArray(value.applications) &&
    Array.isArray(value.enrollments) &&
    Array.isArray(value.unlockedUniversityIds) &&
    Array.isArray(value.history)
  );
}

function normalizeScenario(parsed: SimState): SimState {
  const normalizedExtracurriculars = Array.isArray(parsed.extracurriculars)
    ? parsed.extracurriculars
        .filter(
          (item): item is { activity: string; level: ExtracurricularLevel; score: number } =>
            isObject(item) &&
            typeof item.activity === "string" &&
            isExtracurricularLevel(item.level) &&
            typeof item.score === "number",
        )
        .map((item) => ({ ...item }))
    : [];

  return {
    ...parsed,
    age: parsed.age,
    extracurricularScore:
      typeof parsed.extracurricularScore === "number" ? parsed.extracurricularScore : 0,
    extracurriculars: normalizedExtracurriculars,
  };
}

function messageResult(
  state: SimState,
  type: SimMessage["type"],
  title: string,
  body: string,
): SimResult {
  return {
    ok: true,
    nextState: state,
    diff: {
      moneyDelta: 0,
      stressDelta: 0,
      ageDelta: 0,
      yearDelta: 0,
      unlockedUniversityIdsAdded: [],
      warnings: [],
    },
    messages: [{ type, title, body }],
  };
}

interface SimStore {
  catalogs: Catalogs;
  currentScenario: SimState;
  activeYearIndex: number;
  lastResult: SimResult | null;
  scenarioCounter: number;
  applyDecision: (draft: DecisionDraft) => void;
  setActiveYearIndex: (yearIndex: number) => void;
  resetScenario: () => void;
  saveScenarioToLocalStorage: () => void;
  loadScenarioFromLocalStorage: () => void;
  duplicateScenario: () => void;
}

export const useSimStore = create<SimStore>((set, get) => ({
  catalogs,
  currentScenario: createInitialScenario("scenario-1"),
  activeYearIndex: 0,
  lastResult: null,
  scenarioCounter: 1,

  applyDecision: (draft) => {
    set((storeState) => {
      const decision = createDecisionFromDraft(storeState.currentScenario, draft);
      const result = simulate(storeState.currentScenario, decision, storeState.catalogs);

      if (!result.ok) {
        return { lastResult: result };
      }

      return {
        currentScenario: result.nextState,
        activeYearIndex: result.nextState.yearIndex,
        lastResult: result,
      };
    });
  },

  setActiveYearIndex: (yearIndex) => {
    set({ activeYearIndex: Math.max(0, Math.min(MAX_YEAR_INDEX, yearIndex)) });
  },

  resetScenario: () => {
    set((storeState) => {
      const reset = createInitialScenario(storeState.currentScenario.id);
      return {
        currentScenario: reset,
        activeYearIndex: 0,
        lastResult: messageResult(
          reset,
          "info",
          "Scenario reset",
          "Timeline reset to the default starting state.",
        ),
      };
    });
  },

  saveScenarioToLocalStorage: () => {
    const scenario = get().currentScenario;

    if (typeof window === "undefined") {
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenario));

    set({
      lastResult: messageResult(
        scenario,
        "info",
        "Scenario saved",
        "Scenario snapshot stored in your browser localStorage.",
      ),
    });
  },

  loadScenarioFromLocalStorage: () => {
    if (typeof window === "undefined") {
      return;
    }

    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      set({ lastResult: getLoadFailureResult("No saved scenario found in localStorage.") });
      return;
    }

    try {
      const parsed = JSON.parse(raw) as unknown;

      if (!isValidScenario(parsed)) {
        set({
          lastResult: getLoadFailureResult("Saved data is malformed and cannot be loaded."),
        });
        return;
      }

      const normalizedScenario = normalizeScenario(parsed);

      set({
        currentScenario: normalizedScenario,
        activeYearIndex: normalizedScenario.yearIndex,
        lastResult: messageResult(
          normalizedScenario,
          "info",
          "Scenario loaded",
          "Scenario restored from localStorage.",
        ),
      });
    } catch {
      set({
        lastResult: getLoadFailureResult("Saved data is corrupted and cannot be parsed."),
      });
    }
  },

  duplicateScenario: () => {
    set((storeState) => {
      const nextCounter = storeState.scenarioCounter + 1;
      const duplicated: SimState = {
        ...storeState.currentScenario,
        id: `scenario-${nextCounter}`,
        extracurriculars: storeState.currentScenario.extracurriculars.map((item) => ({ ...item })),
        credentials: { ...storeState.currentScenario.credentials },
        applications: storeState.currentScenario.applications.map((application) => ({
          ...application,
        })),
        enrollments: storeState.currentScenario.enrollments.map((enrollment) => ({
          ...enrollment,
        })),
        unlockedUniversityIds: [...storeState.currentScenario.unlockedUniversityIds],
        history: storeState.currentScenario.history.map((decision) => ({ ...decision })),
      };

      return {
        currentScenario: duplicated,
        scenarioCounter: nextCounter,
        lastResult: messageResult(
          duplicated,
          "info",
          "Scenario duplicated",
          `Created ${duplicated.id} from the current timeline state.`,
        ),
      };
    });
  },
}));
