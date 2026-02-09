"use client";

import { useState } from "react";
import {
  MAX_YEAR_INDEX,
  MONTH_NAMES,
  calculateUsedMonthsForYear,
} from "@/core/engine/rules/time";
import { SimState } from "@/core/engine/types";

interface TimelineBoardProps {
  state: SimState;
  activeYearIndex: number;
  onSelectYear: (yearIndex: number) => void;
}

export function TimelineBoard({
  state,
  activeYearIndex,
  onSelectYear,
}: TimelineBoardProps) {
  const [selectedMonthByYear, setSelectedMonthByYear] = useState<Record<number, number>>({});
  const baseAge = state.age - state.yearIndex;
  const slots = Array.from({ length: MAX_YEAR_INDEX + 1 }, (_, index) => ({
    index,
    age: baseAge + index,
    isActive: index === activeYearIndex,
    isCurrent: index === state.yearIndex,
    usedMonths: calculateUsedMonthsForYear(state.history, index),
  }));
  const activeSlot = slots.find((slot) => slot.index === activeYearIndex) ?? slots[0];
  const activeMonthIndex =
    selectedMonthByYear[activeYearIndex] ?? Math.min(activeSlot.usedMonths, MONTH_NAMES.length - 1);

  return (
    <section className="w-full px-2 py-1">
      <div className="w-full">
        <div className="grid w-full grid-cols-8 items-start gap-2 py-1">
          {slots.map((slot) => (
            <button
              key={slot.index}
              type="button"
              onClick={() => onSelectYear(slot.index)}
              className={[
                "text-left font-mono text-3xl leading-none transition-colors lg:text-4xl",
                slot.isActive ? "text-foreground" : "text-soft opacity-70 hover:opacity-90",
                slot.isActive ? "underline decoration-2 underline-offset-4" : "",
              ].join(" ")}
              aria-label={`Age ${slot.age}`}
            >
              {slot.age}
            </button>
          ))}
        </div>

        <div className="mt-1 grid w-full grid-cols-12 gap-1 py-1 text-[10px] leading-none">
          {MONTH_NAMES.map((month, monthIndex) => {
            const isUsed = monthIndex < activeSlot.usedMonths;
            const isSelected = monthIndex === activeMonthIndex;
            return (
              <button
                key={`${activeSlot.index}-${month}`}
                type="button"
                onClick={() =>
                  setSelectedMonthByYear((prev) => ({
                    ...prev,
                    [activeYearIndex]: monthIndex,
                  }))
                }
                className={[
                  "rounded px-1 py-1 text-center font-mono transition-colors",
                  isUsed ? "text-foreground" : "text-soft",
                  isSelected ? "bg-muted" : "",
                ].join(" ")}
              >
                {month}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
