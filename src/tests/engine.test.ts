import { describe, expect, it } from "vitest";
import { getCatalogs } from "@/core/engine/catalogs";
import { simulate } from "@/core/engine/simulate";
import { Decision, SimState } from "@/core/engine/types";

const catalogs = getCatalogs();

function createInitialState(): SimState {
  return {
    id: "scenario-test",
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

function decision<T extends Decision>(input: T): T {
  return input;
}

describe("simulate engine", () => {
  it("SAT updates credentials, money, and stress", () => {
    const start = createInitialState();

    const result = simulate(
      start,
      decision({
        id: "d1",
        yearIndex: 0,
        type: "TAKE_SAT",
        score: 1250,
        fee: 5000,
        studyStress: 6,
      }),
      catalogs,
    );

    expect(result.ok).toBe(true);
    expect(result.nextState.credentials.sat).toBe(1250);
    expect(result.nextState.money).toBe(195000);
    expect(result.nextState.stress).toBe(26);
  });

  it("IELTS updates credentials, money, and stress", () => {
    const start = createInitialState();

    const result = simulate(
      start,
      decision({
        id: "d2",
        yearIndex: 0,
        type: "TAKE_IELTS",
        score: 6.5,
        fee: 7000,
        studyStress: 5,
      }),
      catalogs,
    );

    expect(result.ok).toBe(true);
    expect(result.nextState.credentials.ielts).toBe(6.5);
    expect(result.nextState.money).toBe(193000);
    expect(result.nextState.stress).toBe(25);
  });

  it("university unlocks after meeting requirements", () => {
    const start = createInitialState();

    const satResult = simulate(
      start,
      decision({
        id: "d3",
        yearIndex: 0,
        type: "TAKE_SAT",
        score: 1300,
        fee: 5000,
        studyStress: 6,
      }),
      catalogs,
    );

    const ieltsResult = simulate(
      satResult.nextState,
      decision({
        id: "d4",
        yearIndex: 0,
        type: "TAKE_IELTS",
        score: 6.5,
        fee: 7000,
        studyStress: 5,
      }),
      catalogs,
    );

    expect(ieltsResult.ok).toBe(true);
    expect(ieltsResult.nextState.unlockedUniversityIds).toContain("chula");
    expect(ieltsResult.nextState.unlockedUniversityIds).toContain("mahidol");
  });

  it("APPLY_UNI fails when university is locked", () => {
    const start = createInitialState();

    const result = simulate(
      start,
      decision({
        id: "d5",
        yearIndex: 0,
        type: "APPLY_UNI",
        universityId: "chula",
        fee: 4000,
      }),
      catalogs,
    );

    expect(result.ok).toBe(false);
    expect(result.error?.code).toBe("UNI_LOCKED");
  });

  it("ADVANCE_YEAR increments age and applies tuition/living costs when enrolled", () => {
    const university = catalogs.universityById.cmu;

    const start: SimState = {
      ...createInitialState(),
      money: 600000,
      credentials: { sat: 1200 },
      applications: [{ universityId: "cmu", status: "submitted" }],
      enrollments: [
        {
          universityId: "cmu",
          majorId: "computer_science",
          startYearIndex: 0,
        },
      ],
      unlockedUniversityIds: ["cmu"],
      history: [
        {
          id: "seed-months",
          yearIndex: 0,
          type: "WORK_PART_TIME",
          monthlyIncome: 0,
          months: 12,
          stress: 0,
        },
      ],
    };

    const result = simulate(
      start,
      decision({
        id: "d6",
        yearIndex: 0,
        type: "ADVANCE_YEAR",
      }),
      catalogs,
    );

    expect(result.ok).toBe(true);
    expect(result.nextState.age).toBe(15);
    expect(result.nextState.yearIndex).toBe(1);
    expect(result.nextState.money).toBe(
      600000 - (university.tuitionPerYear + university.livingCostPerYear),
    );
  });

  it("WORK_PART_TIME increases money and stress", () => {
    const start = createInitialState();

    const result = simulate(
      start,
      decision({
        id: "d7",
        yearIndex: 0,
        type: "WORK_PART_TIME",
        monthlyIncome: 12000,
        months: 3,
        stress: 7,
      }),
      catalogs,
    );

    expect(result.ok).toBe(true);
    expect(result.nextState.money).toBe(236000);
    expect(result.nextState.stress).toBe(27);
  });

  it("blocks decisions when age month budget is exceeded", () => {
    const start: SimState = {
      ...createInitialState(),
      history: [
        {
          id: "seed-full",
          yearIndex: 0,
          type: "WORK_PART_TIME",
          monthlyIncome: 0,
          months: 12,
          stress: 0,
        },
      ],
    };

    const result = simulate(
      start,
      decision({
        id: "d8",
        yearIndex: 0,
        type: "TAKE_SAT",
        score: 1200,
        fee: 5000,
        studyStress: 5,
      }),
      catalogs,
    );

    expect(result.ok).toBe(false);
    expect(result.error?.code).toBe("MONTH_BUDGET_EXCEEDED");
  });

  it("DO_EXTRACURRICULAR adds fixed level score", () => {
    const start = createInitialState();

    const result = simulate(
      start,
      decision({
        id: "d9",
        yearIndex: 0,
        type: "DO_EXTRACURRICULAR",
        activity: "Robotics Olympiad",
        level: "2b",
      }),
      catalogs,
    );

    expect(result.ok).toBe(true);
    expect(result.nextState.extracurricularScore).toBe(7);
    expect(result.nextState.extracurriculars.length).toBe(1);
    expect(result.nextState.extracurriculars[0].level).toBe("2b");
  });
});
