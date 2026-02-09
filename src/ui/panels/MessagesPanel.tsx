"use client";

import { formatMoney } from "@/core/engine/helpers";
import { SimResult } from "@/core/engine/types";

interface MessagesPanelProps {
  result: SimResult | null;
}

function messageStyle(type: "info" | "warning" | "error"): string {
  if (type === "error") {
    return "border-red-200 bg-red-50 text-red-900";
  }

  if (type === "warning") {
    return "border-amber-200 bg-amber-50 text-amber-900";
  }

  return "border-line bg-input text-foreground";
}

export function MessagesPanel({ result }: MessagesPanelProps) {
  if (!result) {
    return (
      <section className="h-full rounded-2xl border border-line bg-panel p-3 shadow-sm">
        <h2 className="mb-2 text-base font-semibold">Messages</h2>
        <p className="text-sm text-soft">No decisions applied yet.</p>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-line bg-panel p-3 shadow-sm">
      <h2 className="mb-3 shrink-0 text-base font-semibold">Messages</h2>

      <div className="mb-3 shrink-0 rounded-md border border-line p-2 text-xs text-soft">
        <p>
          Delta: money {formatMoney(result.diff.moneyDelta)}, stress {result.diff.stressDelta >= 0 ? "+" : ""}
          {result.diff.stressDelta}, age {result.diff.ageDelta >= 0 ? "+" : ""}
          {result.diff.ageDelta}, step {result.diff.yearDelta >= 0 ? "+" : ""}
          {result.diff.yearDelta}
        </p>
        {result.diff.unlockedUniversityIdsAdded.length > 0 ? (
          <p>Unlocked now: {result.diff.unlockedUniversityIdsAdded.join(", ")}</p>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {result.messages.map((message, index) => (
          <article
            key={`${message.title}-${index}`}
            className={`rounded-md border p-2 text-xs ${messageStyle(message.type)}`}
          >
            <h3 className="font-semibold">{message.title}</h3>
            <p>{message.body}</p>
          </article>
        ))}
      </div>

      {result.error ? (
        <p className="mt-3 shrink-0 text-xs font-semibold text-red-700">Error Code: {result.error.code}</p>
      ) : null}
    </section>
  );
}
