"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Catalogs } from "@/core/engine/catalogs";
import { getUniversityLockReasons } from "@/core/engine/rules/eligibility";
import {
  MAX_YEAR_INDEX,
  MONTHS_PER_AGE,
  calculateUsedMonthsForYear,
} from "@/core/engine/rules/time";
import {
  EXTRACURRICULAR_LEVELS,
  EXTRACURRICULAR_LEVEL_SCORES,
} from "@/core/engine/rules/extracurricular";
import { DecisionDraft, SimState } from "@/core/engine/types";

interface DecisionPaletteProps {
  state: SimState;
  activeYearIndex: number;
  catalogs: Catalogs;
  onApplyDecision: (decision: DecisionDraft) => void;
}

type DecisionChoice = DecisionDraft["type"];

const DECISION_OPTIONS: Array<{ value: DecisionChoice; label: string }> = [
  { value: "TAKE_SAT", label: "Take SAT" },
  { value: "TAKE_IELTS", label: "Take IELTS" },
  { value: "APPLY_UNI", label: "Apply University" },
  { value: "ENROLL", label: "Enroll" },
  { value: "DO_EXTRACURRICULAR", label: "Extracurricular" },
  { value: "WORK_PART_TIME", label: "Work Part-time" },
  { value: "ADVANCE_YEAR", label: "Advance Age" },
];

export function DecisionPalette({
  state,
  activeYearIndex,
  catalogs,
  onApplyDecision,
}: DecisionPaletteProps) {
  const [selectedDecision, setSelectedDecision] = useState<DecisionChoice>("TAKE_SAT");
  const [isDecisionMenuOpen, setIsDecisionMenuOpen] = useState(false);
  const decisionMenuRef = useRef<HTMLDivElement | null>(null);

  const [satScore, setSatScore] = useState(1220);
  const [satFee, setSatFee] = useState(5200);
  const [satStress, setSatStress] = useState(7);

  const [ieltsScore, setIeltsScore] = useState(6.5);
  const [ieltsFee, setIeltsFee] = useState(7200);
  const [ieltsStress, setIeltsStress] = useState(6);

  const [selectedUniversityId, setSelectedUniversityId] = useState(catalogs.universities[0]?.id ?? "");
  const [applicationFee, setApplicationFee] = useState(
    catalogs.universities[0]?.applicationFeeDefault ?? 3000,
  );

  const [selectedEnrollUniversityId, setSelectedEnrollUniversityId] = useState("");
  const [selectedMajorId, setSelectedMajorId] = useState(catalogs.majors[0]?.id ?? "");
  const [ecActivity, setEcActivity] = useState("Community Initiative");
  const [ecLevel, setEcLevel] = useState<(typeof EXTRACURRICULAR_LEVELS)[number]>("4d");

  const [workMonthlyIncome, setWorkMonthlyIncome] = useState(12000);
  const [workMonths, setWorkMonths] = useState(3);
  const [workStress, setWorkStress] = useState(8);

  const isCurrentAgeSelected = activeYearIndex === state.yearIndex;
  const usedMonthsCurrentAge = calculateUsedMonthsForYear(state.history, state.yearIndex);
  const remainingMonthsCurrentAge = Math.max(0, MONTHS_PER_AGE - usedMonthsCurrentAge);

  const applyTarget = catalogs.universityById[selectedUniversityId];
  const applyLockReasons = applyTarget
    ? getUniversityLockReasons(applyTarget, state.credentials)
    : ["Select a university"];
  const applyLocked = applyLockReasons.length > 0;

  const unlockedUniversities = useMemo(
    () =>
      catalogs.universities.filter((university) =>
        state.unlockedUniversityIds.includes(university.id),
      ),
    [catalogs.universities, state.unlockedUniversityIds],
  );

  const effectiveEnrollUniversityId = unlockedUniversities.some(
    (university) => university.id === selectedEnrollUniversityId,
  )
    ? selectedEnrollUniversityId
    : (unlockedUniversities[0]?.id ?? "");

  const hasSubmittedApplicationForEnroll = state.applications.some(
    (application) =>
      application.universityId === effectiveEnrollUniversityId &&
      (application.status === "submitted" || application.status === "accepted"),
  );

  const applyDecision = (decision: DecisionDraft) => {
    if (!isCurrentAgeSelected) {
      return;
    }

    onApplyDecision(decision);
  };

  const actionDisabled =
    !isCurrentAgeSelected ||
    (selectedDecision === "APPLY_UNI" && applyLocked) ||
    (selectedDecision === "ENROLL" &&
      (unlockedUniversities.length === 0 ||
        !effectiveEnrollUniversityId ||
        !hasSubmittedApplicationForEnroll)) ||
    (selectedDecision === "DO_EXTRACURRICULAR" && ecActivity.trim().length === 0) ||
    (selectedDecision === "ADVANCE_YEAR" &&
      (state.yearIndex >= MAX_YEAR_INDEX || remainingMonthsCurrentAge > 0)) ||
    (selectedDecision !== "ADVANCE_YEAR" &&
      (selectedDecision === "WORK_PART_TIME" ? workMonths : 1) > remainingMonthsCurrentAge);

  const actionLabel = DECISION_OPTIONS.find((option) => option.value === selectedDecision)?.label ?? "Apply";
  const fieldClass =
    "w-full rounded-md border border-line bg-input px-2 py-2 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent";
  const numberFieldClass =
    "rounded-md border border-line bg-input px-2 py-1 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent";

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!decisionMenuRef.current?.contains(target)) {
        setIsDecisionMenuOpen(false);
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const onSubmit = () => {
    switch (selectedDecision) {
      case "TAKE_SAT":
        applyDecision({
          type: "TAKE_SAT",
          score: satScore,
          fee: satFee,
          studyStress: satStress,
        });
        break;
      case "TAKE_IELTS":
        applyDecision({
          type: "TAKE_IELTS",
          score: ieltsScore,
          fee: ieltsFee,
          studyStress: ieltsStress,
        });
        break;
      case "APPLY_UNI":
        applyDecision({
          type: "APPLY_UNI",
          universityId: selectedUniversityId,
          fee: applicationFee,
        });
        break;
      case "ENROLL":
        applyDecision({
          type: "ENROLL",
          universityId: effectiveEnrollUniversityId,
          majorId: selectedMajorId,
        });
        break;
      case "DO_EXTRACURRICULAR":
        applyDecision({
          type: "DO_EXTRACURRICULAR",
          activity: ecActivity,
          level: ecLevel,
        });
        break;
      case "WORK_PART_TIME":
        applyDecision({
          type: "WORK_PART_TIME",
          monthlyIncome: workMonthlyIncome,
          months: workMonths,
          stress: workStress,
        });
        break;
      case "ADVANCE_YEAR":
        applyDecision({ type: "ADVANCE_YEAR" });
        break;
      default:
        break;
    }
  };

  return (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-line bg-panel p-4 shadow-sm">
      <header className="shrink-0">
        <h2 className="text-base font-semibold">Choices</h2>
        <p className="mt-1 text-xs text-soft">
          {usedMonthsCurrentAge}/{MONTHS_PER_AGE} months used ({remainingMonthsCurrentAge} left)
        </p>
        {!isCurrentAgeSelected ? (
          <p className="mt-1 text-xs text-warning">Only current position is editable.</p>
        ) : null}
      </header>

      <div className="mt-3 shrink-0">
        <label className="mb-1 block text-xs font-medium text-soft">Decision</label>
        <div className="relative" ref={decisionMenuRef}>
          <button
            type="button"
            className={`${fieldClass} flex items-center justify-between`}
            onClick={() => setIsDecisionMenuOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={isDecisionMenuOpen}
          >
            <span>{actionLabel}</span>
            <span className={`text-soft transition-transform ${isDecisionMenuOpen ? "rotate-180" : ""}`}>
              v
            </span>
          </button>

          {isDecisionMenuOpen ? (
            <div className="absolute z-30 mt-1 w-full rounded-md border border-line bg-panel p-1 shadow-lg">
              <div className="max-h-56 overflow-y-auto">
                {DECISION_OPTIONS.map((option) => {
                  const isActive = option.value === selectedDecision;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={[
                        "block w-full rounded px-2 py-2 text-left text-sm transition-colors",
                        isActive ? "bg-accent text-white" : "text-foreground hover:bg-muted",
                      ].join(" ")}
                      onClick={() => {
                        setSelectedDecision(option.value);
                        setIsDecisionMenuOpen(false);
                      }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-soft">
          Uses {selectedDecision === "WORK_PART_TIME" ? workMonths : selectedDecision === "ADVANCE_YEAR" ? 0 : 1} month(s)
        </p>
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl border border-line p-3">
        {selectedDecision === "TAKE_SAT" ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium">Score</label>
              <input
                className={`${numberFieldClass} w-24 text-center font-mono`}
                type="number"
                min={400}
                max={1600}
                value={satScore}
                onChange={(event) => setSatScore(Number(event.target.value || 0))}
              />
            </div>
            <label className="block text-xs">Fee (THB)</label>
            <input
              className={fieldClass}
              type="number"
              min={0}
              value={satFee}
              onChange={(event) => setSatFee(Number(event.target.value || 0))}
            />
            <label className="block text-xs">Study Stress</label>
            <input
              className="w-full"
              type="range"
              min={0}
              max={25}
              value={satStress}
              onChange={(event) => setSatStress(Number(event.target.value || 0))}
            />
          </div>
        ) : null}

        {selectedDecision === "TAKE_IELTS" ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium">Score</label>
              <input
                className={`${numberFieldClass} w-20 text-center font-mono`}
                type="number"
                min={0}
                max={9}
                step={0.5}
                value={ieltsScore}
                onChange={(event) => setIeltsScore(Number(event.target.value || 0))}
              />
            </div>
            <label className="block text-xs">Fee (THB)</label>
            <input
              className={fieldClass}
              type="number"
              min={0}
              value={ieltsFee}
              onChange={(event) => setIeltsFee(Number(event.target.value || 0))}
            />
            <label className="block text-xs">Study Stress</label>
            <input
              className="w-full"
              type="range"
              min={0}
              max={25}
              value={ieltsStress}
              onChange={(event) => setIeltsStress(Number(event.target.value || 0))}
            />
          </div>
        ) : null}

        {selectedDecision === "APPLY_UNI" ? (
          <div className="space-y-3">
            <label className="block text-xs">University</label>
            <select
              className={fieldClass}
              value={selectedUniversityId}
              onChange={(event) => {
                const universityId = event.target.value;
                setSelectedUniversityId(universityId);
                setApplicationFee(catalogs.universityById[universityId]?.applicationFeeDefault ?? 0);
              }}
            >
              {catalogs.universities.map((university) => {
                const reasons = getUniversityLockReasons(university, state.credentials);
                const suffix = reasons.length > 0 ? ` (Locked: ${reasons.join(", ")})` : "";

                return (
                  <option key={university.id} value={university.id}>
                    {university.name}
                    {suffix}
                  </option>
                );
              })}
            </select>
            <label className="block text-xs">Application Fee (THB)</label>
            <input
              className={fieldClass}
              type="number"
              min={0}
              value={applicationFee}
              onChange={(event) => setApplicationFee(Number(event.target.value || 0))}
            />
            {applyLocked ? (
              <p className="text-xs text-warning">{applyLockReasons.join(". ")}</p>
            ) : (
              <p className="text-xs text-emerald-700">Requirements met.</p>
            )}
          </div>
        ) : null}

        {selectedDecision === "ENROLL" ? (
          <div className="space-y-3">
            <label className="block text-xs">Unlocked University</label>
            <select
              className={fieldClass}
              value={effectiveEnrollUniversityId}
              onChange={(event) => setSelectedEnrollUniversityId(event.target.value)}
              disabled={unlockedUniversities.length === 0}
            >
              {unlockedUniversities.length === 0 ? (
                <option value="">No unlocked universities</option>
              ) : (
                unlockedUniversities.map((university) => (
                  <option key={university.id} value={university.id}>
                    {university.name}
                  </option>
                ))
              )}
            </select>

            <label className="block text-xs">Major</label>
            <select
              className={fieldClass}
              value={selectedMajorId}
              onChange={(event) => setSelectedMajorId(event.target.value)}
            >
              {catalogs.majors.map((major) => (
                <option key={major.id} value={major.id}>
                  {major.name}
                </option>
              ))}
            </select>

            {!hasSubmittedApplicationForEnroll && effectiveEnrollUniversityId ? (
              <p className="text-xs text-warning">Submit an application first.</p>
            ) : null}
          </div>
        ) : null}

        {selectedDecision === "DO_EXTRACURRICULAR" ? (
          <div className="space-y-3">
            <label className="block text-xs">Activity</label>
            <input
              className={fieldClass}
              type="text"
              maxLength={80}
              value={ecActivity}
              onChange={(event) => setEcActivity(event.target.value)}
            />
            <label className="block text-xs">Level</label>
            <select
              className={fieldClass}
              value={ecLevel}
              onChange={(event) =>
                setEcLevel(event.target.value as (typeof EXTRACURRICULAR_LEVELS)[number])
              }
            >
              {EXTRACURRICULAR_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level.toUpperCase()} (+{EXTRACURRICULAR_LEVEL_SCORES[level]})
                </option>
              ))}
            </select>
            <p className="text-xs text-soft">Current EC score: {state.extracurricularScore}/100</p>
          </div>
        ) : null}

        {selectedDecision === "WORK_PART_TIME" ? (
          <div className="space-y-3">
            <label className="block text-xs">Monthly Income (THB)</label>
            <input
              className={fieldClass}
              type="number"
              min={0}
              value={workMonthlyIncome}
              onChange={(event) => setWorkMonthlyIncome(Number(event.target.value || 0))}
            />
            <label className="block text-xs">Months</label>
            <input
              className={fieldClass}
              type="number"
              min={1}
              max={Math.max(1, remainingMonthsCurrentAge)}
              value={workMonths}
              onChange={(event) => setWorkMonths(Number(event.target.value || 0))}
            />
            <label className="block text-xs">Stress Increase</label>
            <input
              className={fieldClass}
              type="number"
              min={0}
              max={40}
              value={workStress}
              onChange={(event) => setWorkStress(Number(event.target.value || 0))}
            />
          </div>
        ) : null}

        {selectedDecision === "ADVANCE_YEAR" ? (
          <div className="space-y-2 text-sm text-foreground">
            <p>Move to the next age.</p>
            <p className="text-xs text-soft">
              Requires 12/12 months used at the current age. If enrolled, annual tuition and living costs are applied during this step.
            </p>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        disabled={actionDisabled}
        onClick={onSubmit}
        className="mt-3 shrink-0 rounded bg-accent px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {actionLabel}
      </button>
    </section>
  );
}
