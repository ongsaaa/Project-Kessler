"use client";

import { useEffect, useState } from "react";
import { useSimStore } from "@/store/useSimStore";
import { MessagesPanel } from "@/ui/panels/MessagesPanel";
import { StatePanel } from "@/ui/panels/StatePanel";
import { DecisionPalette } from "@/ui/timeline/DecisionPalette";
import { TimelineBoard } from "@/ui/timeline/TimelineBoard";

export function AppShell() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return window.localStorage.getItem("life-systems-sim:theme") === "dark";
  });
  const catalogs = useSimStore((state) => state.catalogs);
  const currentScenario = useSimStore((state) => state.currentScenario);
  const activeYearIndex = useSimStore((state) => state.activeYearIndex);
  const lastResult = useSimStore((state) => state.lastResult);
  const applyDecision = useSimStore((state) => state.applyDecision);
  const setActiveYearIndex = useSimStore((state) => state.setActiveYearIndex);
  const saveScenarioToLocalStorage = useSimStore((state) => state.saveScenarioToLocalStorage);
  const loadScenarioFromLocalStorage = useSimStore((state) => state.loadScenarioFromLocalStorage);
  const resetScenario = useSimStore((state) => state.resetScenario);
  const duplicateScenario = useSimStore((state) => state.duplicateScenario);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    window.localStorage.setItem("life-systems-sim:theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  const toggleTheme = () => {
    const nextIsDark = !isDarkMode;
    setIsDarkMode(nextIsDark);
  };

  return (
    <main className="mx-auto flex h-screen max-w-[1600px] flex-col overflow-hidden px-3 py-3 lg:px-4 lg:py-4">
      <header className="shrink-0 rounded-2xl border border-line bg-panel p-3 shadow-sm">
        <h1 className="text-xl font-bold">Life Systems Simulator</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={saveScenarioToLocalStorage}
            className="rounded bg-accent px-3 py-1.5 text-xs font-semibold text-white"
          >
            Save
          </button>
          <button
            type="button"
            onClick={loadScenarioFromLocalStorage}
            className="rounded border border-line bg-input px-3 py-1.5 text-xs font-semibold text-foreground"
          >
            Load
          </button>
          <button
            type="button"
            onClick={duplicateScenario}
            className="rounded border border-line bg-input px-3 py-1.5 text-xs font-semibold text-foreground"
          >
            Duplicate
          </button>
          <button
            type="button"
            onClick={resetScenario}
            className="rounded border border-line bg-input px-3 py-1.5 text-xs font-semibold text-foreground"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded border border-line bg-input px-3 py-1.5 text-xs font-semibold text-foreground"
          >
            {isDarkMode ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      <section className="mt-3 grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex min-h-0 flex-col gap-3">
          <div className="shrink-0">
            <TimelineBoard
              state={currentScenario}
              activeYearIndex={activeYearIndex}
              onSelectYear={setActiveYearIndex}
            />
          </div>
          <div className="min-h-0 flex-1">
            <DecisionPalette
              state={currentScenario}
              activeYearIndex={activeYearIndex}
              catalogs={catalogs}
              onApplyDecision={applyDecision}
            />
          </div>
        </div>

        <aside className="flex min-h-0 flex-col gap-3">
          <StatePanel state={currentScenario} catalogs={catalogs} />
          <div className="min-h-0 flex-1">
            <MessagesPanel result={lastResult} />
          </div>
        </aside>
      </section>
    </main>
  );
}
