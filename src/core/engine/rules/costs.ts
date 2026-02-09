import { Catalogs } from "../catalogs";
import { EnrollmentRecord, SimState } from "../types";

export interface EnrollmentYearlyCost {
  enrollment: EnrollmentRecord;
  universityName: string;
  majorName: string;
  tuition: number;
  living: number;
  totalCost: number;
  stressDelta: number;
}

export interface AdvanceYearCostSummary {
  totalCost: number;
  totalStress: number;
  breakdown: EnrollmentYearlyCost[];
}

function isEnrollmentActiveForYear(
  enrollment: EnrollmentRecord,
  currentYearIndex: number,
  durationYears: number,
): boolean {
  const endYearExclusive = enrollment.startYearIndex + durationYears;
  return currentYearIndex >= enrollment.startYearIndex && currentYearIndex < endYearExclusive;
}

export function calculateAdvanceYearCosts(state: SimState, catalogs: Catalogs): AdvanceYearCostSummary {
  const breakdown: EnrollmentYearlyCost[] = [];

  for (const enrollment of state.enrollments) {
    const university = catalogs.universityById[enrollment.universityId];
    const major = catalogs.majorById[enrollment.majorId];

    if (!university || !major) {
      continue;
    }

    if (!isEnrollmentActiveForYear(enrollment, state.yearIndex, major.durationYears)) {
      continue;
    }

    const tuition = university.tuitionPerYear;
    const living = university.livingCostPerYear;

    breakdown.push({
      enrollment,
      universityName: university.name,
      majorName: major.name,
      tuition,
      living,
      totalCost: tuition + living,
      stressDelta: Math.max(8, major.baseStressPerYear),
    });
  }

  const totalCost = breakdown.reduce((sum, item) => sum + item.totalCost, 0);
  const totalStress = breakdown.reduce((sum, item) => sum + item.stressDelta, 0);

  return {
    totalCost,
    totalStress,
    breakdown,
  };
}