"use client";

import { useState } from "react";
import type { Analysis } from "@/types";
import { OverviewTab } from "./OverviewTab";
import { PatternsTab } from "./PatternsTab";
import { CounterfactualTab } from "./CounterfactualTab";
import { ReliabilityMemoTab } from "./ReliabilityMemo";

type Tab = "overview" | "patterns" | "counterfactual" | "memo";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "patterns", label: "Patterns" },
  { id: "counterfactual", label: "What Recurrence Would Have Caught" },
  { id: "memo", label: "Reliability Memo" },
];

export function Dashboard({ data, isDemo = false }: { data: Analysis; isDemo?: boolean }) {
  const [tab, setTab] = useState<Tab>("overview");

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      {/* Header */}
      <header style={{ borderBottom: "1px solid var(--border)", background: "var(--paper)" }}>
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 md:py-6">
          <div className="flex items-baseline justify-between mb-1 gap-2">
            <div className="flex items-baseline gap-3 flex-shrink-0">
              <span
                className="font-display text-2xl md:text-3xl font-medium tracking-tight"
                style={{ color: "var(--ink)" }}
              >
                Recurrence
              </span>
              <span className="font-mono text-xs hidden sm:inline" style={{ color: "var(--ink-muted)" }}>
                {isDemo ? "demo build · " : ""}v0.1
              </span>
            </div>
            <div className="flex items-center gap-3 min-w-0">
              {isDemo && (
                <a
                  href="/analyze"
                  className="font-mono text-xs px-3 py-1.5 transition-colors flex-shrink-0"
                  style={{
                    border: "1px solid var(--rust)",
                    color: "var(--rust)",
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.background = "var(--rust)";
                    (e.target as HTMLElement).style.color = "var(--paper)";
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.background = "transparent";
                    (e.target as HTMLElement).style.color = "var(--rust)";
                  }}
                >
                  Try with your data →
                </a>
              )}
              <div className="font-mono text-xs hidden md:block truncate" style={{ color: "var(--ink-muted)" }}>
                {data.company} corpus · {data.corpus_window.start.slice(0, 7)} — {data.corpus_window.end.slice(0, 7)} · {data.summary.incidents_total} postmortems
              </div>
            </div>
          </div>
          <div className="text-sm mb-4 md:mb-6 max-w-2xl hidden sm:block" style={{ color: "var(--ink-soft)" }}>
            Reliability intelligence for engineering executives. Turns postmortem history into pattern recognition — and patterns into decisions.
          </div>
          <nav
            className="tab-nav flex"
            style={{ borderBottom: "1px solid var(--border)", marginBottom: "-1px" }}
          >
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                className={`tab-btn ${tab === id ? "active" : ""}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
        {tab === "overview" && (
          <OverviewTab data={data} onViewPatterns={() => setTab("patterns")} />
        )}
        {tab === "patterns" && <PatternsTab data={data} />}
        {tab === "counterfactual" && <CounterfactualTab data={data} />}
        {tab === "memo" && <ReliabilityMemoTab memo={data.reliability_memo} company={data.company} />}
      </main>
    </div>
  );
}
