import { Catalogs } from "./catalogs";
import {
  cloneState,
  computeDiff,
  createEmptyDiff,
  formatMoney,
  normalizeWarnings,
} from "./helpers";
import {
  computeUnlockedUniversityIds,
  getNewlyUnlockedUniversityIds,
  getUniversityLockReasons,
} from "./rules/eligibility";
import { calculateAdvanceYearCosts } from "./rules/costs";
import {
  applyExtracurricularScore,
  getExtracurricularLevelScore,
} from "./rules/extracurricular";
import { applyStressDelta } from "./rules/stress";
import {
  MONTHS_PER_AGE,
  calculateUsedMonthsForYear,
  evaluateYearAdvance,
  getDecisionMonthCost,
} from "./rules/time";
import { Decision, SimMessage, SimResult, SimState } from "./types";

function failResult(state: SimState, code: string, message: string): SimResult {
  return {
    nextState: cloneState(state),
    diff: createEmptyDiff(),
    messages: [
      {
        type: "error",
        title: "Decision blocked",
        body: message,
      },
    ],
    ok: false,
    error: {
      code,
      message,
    },
  };
}

function finalizeSuccess(
  previousState: SimState,
  nextState: SimState,
  decision: Decision,
  catalogs: Catalogs,
  messages: SimMessage[],
  warnings: string[],
): SimResult {
  const refreshedUnlocked = computeUnlockedUniversityIds(catalogs.universities, nextState.credentials);
  const unlockedAdded = getNewlyUnlockedUniversityIds(nextState.unlockedUniversityIds, refreshedUnlocked);

  nextState.unlockedUniversityIds = refreshedUnlocked;
  nextState.history.push(decision);

  if (unlockedAdded.length > 0) {
    messages.push({
      type: "info",
      title: "University unlocked",
      body: `${unlockedAdded.length} university option(s) unlocked after your latest credentials update.`,
    });
  }

  const dedupedWarnings = normalizeWarnings(warnings);
  for (const warning of dedupedWarnings) {
    messages.push({
      type: "warning",
      title: "Warning",
      body: warning,
    });
  }

  return {
    nextState,
    diff: computeDiff(previousState, nextState, unlockedAdded, dedupedWarnings),
    messages,
    ok: true,
  };
}

export function simulate(state: SimState, decision: Decision, catalogs: Catalogs): SimResult {
  const nextState = cloneState(state);
  const messages: SimMessage[] = [];
  const warnings: string[] = [];
  const usedMonthsThisAge = calculateUsedMonthsForYear(nextState.history, nextState.yearIndex);
  const monthCost = getDecisionMonthCost(decision);

  if (decision.type !== "ADVANCE_YEAR") {
    if (decision.type === "WORK_PART_TIME" && (!Number.isInteger(decision.months) || decision.months < 1)) {
      return failResult(
        state,
        "INVALID_MONTHS",
        "Part-time work months must be a positive whole number.",
      );
    }

    if (usedMonthsThisAge + monthCost > MONTHS_PER_AGE) {
      const remaining = MONTHS_PER_AGE - usedMonthsThisAge;
      return failResult(
        state,
        "MONTH_BUDGET_EXCEEDED",
        `Only ${remaining} month(s) left at age ${nextState.age}. This action needs ${monthCost} month(s).`,
      );
    }
  }

  switch (decision.type) {
    case "TAKE_SAT": {
      nextState.credentials.sat = decision.score;
      nextState.money -= decision.fee;
      nextState.stress = applyStressDelta(nextState.stress, decision.studyStress);

      messages.push({
        type: "info",
        title: "SAT recorded",
        body: `SAT ${decision.score} saved. Fee ${formatMoney(decision.fee)} deducted and stress changed by +${decision.studyStress}.`,
      });

      break;
    }

    case "TAKE_IELTS": {
      nextState.credentials.ielts = decision.score;
      nextState.money -= decision.fee;
      nextState.stress = applyStressDelta(nextState.stress, decision.studyStress);

      messages.push({
        type: "info",
        title: "IELTS recorded",
        body: `IELTS ${decision.score} saved. Fee ${formatMoney(decision.fee)} deducted and stress changed by +${decision.studyStress}.`,
      });

      break;
    }

    case "APPLY_UNI": {
      const university = catalogs.universityById[decision.universityId];
      if (!university) {
        return failResult(state, "UNIVERSITY_NOT_FOUND", `Unknown university id '${decision.universityId}'.`);
      }

      const unlockedIds = computeUnlockedUniversityIds(catalogs.universities, nextState.credentials);
      if (!unlockedIds.includes(decision.universityId)) {
        const reasons = getUniversityLockReasons(university, nextState.credentials).join("; ");
        const detail = reasons ? ` Requirements not met: ${reasons}.` : "";
        return failResult(
          state,
          "UNI_LOCKED",
          `Cannot apply to ${university.name} because it is still locked.${detail}`,
        );
      }

      const existingApplication = nextState.applications.find(
        (application) =>
          application.universityId === decision.universityId && application.status !== "rejected",
      );

      if (existingApplication) {
        return failResult(
          state,
          "APPLICATION_EXISTS",
          `Application already exists for ${university.name} with status '${existingApplication.status}'.`,
        );
      }

      nextState.money -= decision.fee;
      nextState.applications.push({
        universityId: decision.universityId,
        status: "submitted",
      });

      messages.push({
        type: "info",
        title: "Application submitted",
        body: `Applied to ${university.name}. Application fee ${formatMoney(decision.fee)} deducted.`,
      });

      break;
    }

    case "ENROLL": {
      const university = catalogs.universityById[decision.universityId];
      const major = catalogs.majorById[decision.majorId];

      if (!university) {
        return failResult(state, "UNIVERSITY_NOT_FOUND", `Unknown university id '${decision.universityId}'.`);
      }

      if (!major) {
        return failResult(state, "MAJOR_NOT_FOUND", `Unknown major id '${decision.majorId}'.`);
      }

      const unlockedIds = computeUnlockedUniversityIds(catalogs.universities, nextState.credentials);
      if (!unlockedIds.includes(decision.universityId)) {
        return failResult(
          state,
          "UNI_LOCKED",
          `Cannot enroll in ${university.name} because requirements are not met.`,
        );
      }

      const hasSubmittedApplication = nextState.applications.some(
        (application) =>
          application.universityId === decision.universityId &&
          (application.status === "submitted" || application.status === "accepted"),
      );

      if (!hasSubmittedApplication) {
        return failResult(
          state,
          "APPLICATION_REQUIRED",
          `Enrollment requires at least a submitted application for ${university.name}.`,
        );
      }

      const alreadyEnrolled = nextState.enrollments.some(
        (enrollment) =>
          enrollment.universityId === decision.universityId && enrollment.majorId === decision.majorId,
      );

      if (alreadyEnrolled) {
        return failResult(
          state,
          "ENROLLMENT_EXISTS",
          `Already enrolled in ${major.name} at ${university.name}.`,
        );
      }

      nextState.enrollments.push({
        universityId: decision.universityId,
        majorId: decision.majorId,
        startYearIndex: nextState.yearIndex,
      });

      messages.push({
        type: "info",
        title: "Enrollment started",
        body: `Enrolled in ${major.name} at ${university.name}. MVP rule: submitted application is treated as enrollment-eligible.`,
      });

      break;
    }

    case "DO_EXTRACURRICULAR": {
      const activity = decision.activity.trim();
      if (!activity) {
        return failResult(
          state,
          "INVALID_EC_ACTIVITY",
          "Extracurricular action requires a non-empty activity name.",
        );
      }

      const fixedScore = getExtracurricularLevelScore(decision.level);
      const scoreUpdate = applyExtracurricularScore(nextState.extracurricularScore, decision.level);

      nextState.extracurricularScore = scoreUpdate.nextScore;
      nextState.extracurriculars.push({
        activity,
        level: decision.level,
        score: fixedScore,
      });

      messages.push({
        type: "info",
        title: "Extracurricular logged",
        body: `${activity} (${decision.level}) added ${scoreUpdate.added} point(s). EC score is now ${nextState.extracurricularScore}/100.`,
      });

      if (scoreUpdate.capped) {
        warnings.push("Extracurricular score capped at 100");
      }

      break;
    }

    case "WORK_PART_TIME": {
      const income = decision.monthlyIncome * decision.months;
      nextState.money += income;
      nextState.stress = applyStressDelta(nextState.stress, decision.stress);

      messages.push({
        type: "info",
        title: "Part-time work completed",
        body: `Earned ${formatMoney(income)} over ${decision.months} month(s). Stress changed by +${decision.stress}.`,
      });

      break;
    }

    case "ADVANCE_YEAR": {
      if (usedMonthsThisAge < MONTHS_PER_AGE) {
        const remaining = MONTHS_PER_AGE - usedMonthsThisAge;
        return failResult(
          state,
          "MONTHS_NOT_COMPLETED",
          `You need ${remaining} more month(s) at age ${nextState.age} before advancing.`,
        );
      }

      const yearAdvance = evaluateYearAdvance(nextState);
      if (!yearAdvance.ok) {
        return failResult(
          state,
          yearAdvance.error?.code ?? "YEAR_ADVANCE_FAILED",
          yearAdvance.error?.message ?? "Cannot advance age step.",
        );
      }

      const costs = calculateAdvanceYearCosts(nextState, catalogs);

      nextState.money -= costs.totalCost;
      nextState.stress = applyStressDelta(nextState.stress, costs.totalStress);
      nextState.age += yearAdvance.ageDelta;
      nextState.yearIndex += yearAdvance.yearDelta;

      if (costs.totalCost > 0) {
        messages.push({
          type: "info",
          title: "Study costs applied",
          body: `Paid ${formatMoney(costs.totalCost)} for enrolled study and living costs.`,
        });
      } else {
        messages.push({
          type: "info",
          title: "Advanced with no tuition",
          body: "No active enrollment at this age step, so no tuition/living deduction was applied.",
        });
      }

      messages.push({
        type: "info",
        title: "Age advanced",
        body: `Moved to age ${nextState.age}.`,
      });

      if (nextState.money < 0) {
        warnings.push("Debt incurred");
      }

      break;
    }

    default:
      return failResult(state, "UNKNOWN_DECISION", "Unsupported decision type.");
  }

  if (decision.type !== "ADVANCE_YEAR") {
    const usedMonthsAfterAction = usedMonthsThisAge + monthCost;
    messages.push({
      type: "info",
      title: "Month usage updated",
      body: `Age ${nextState.age} now has ${usedMonthsAfterAction}/${MONTHS_PER_AGE} month(s) used.`,
    });
  }

  return finalizeSuccess(state, nextState, decision, catalogs, messages, warnings);
}
