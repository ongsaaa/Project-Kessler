"use client";

import { Catalogs } from "@/core/engine/catalogs";
import { formatMoney } from "@/core/engine/helpers";
import { MONTHS_PER_AGE, calculateUsedMonthsForYear } from "@/core/engine/rules/time";
import { SimState } from "@/core/engine/types";

interface StatePanelProps {
  state: SimState;
  catalogs: Catalogs;
}

export function StatePanel({ state, catalogs }: StatePanelProps) {
  const usedMonthsCurrentAge = calculateUsedMonthsForYear(state.history, state.yearIndex);
  const enrollmentSummary =
    state.enrollments.length === 0
      ? "No active enrollments."
      : state.enrollments
          .map((enrollment) => {
            const university = catalogs.universityById[enrollment.universityId];
            const major = catalogs.majorById[enrollment.majorId];
            return `${university?.name ?? enrollment.universityId} - ${major?.name ?? enrollment.majorId}`;
          })
          .join(" | ");

  return (
    <section className="shrink-0 rounded-2xl border border-line bg-panel p-3 shadow-sm">
      <h2 className="mb-3 text-base font-semibold">State</h2>

      <div className="space-y-1 text-sm">
        <p className="font-mono text-xs text-soft">{state.id}</p>
        <p className="font-semibold">{formatMoney(state.money)}</p>
        <p>{state.stress}/100 stress</p>
        <p>{usedMonthsCurrentAge}/{MONTHS_PER_AGE} months used</p>
        <p>EC {state.extracurricularScore}/100</p>
        <p>
          SAT {state.credentials.sat ?? "-"} | IELTS {state.credentials.ielts ?? "-"}
        </p>
        <p>{state.unlockedUniversityIds.length} universities unlocked</p>
        <p className="text-xs text-soft">{enrollmentSummary}</p>
      </div>
    </section>
  );
}
