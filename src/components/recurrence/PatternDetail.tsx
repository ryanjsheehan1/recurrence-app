"use client";

import type { Pattern } from "@/types";
import { PATTERN_COLOR, SEV_COLOR, LATTICE_ANALYSIS } from "@/data/analysis";
import { LabelCaps, PullQuote, SectionRule } from "./Primitives";

export function PatternDetail({ pattern }: { pattern: Pattern }) {
  const color = PATTERN_COLOR[pattern.id];

  return (
    <div className="fade-up">
      {/* Header */}
      <div className="mb-8 pb-8" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-baseline gap-4 mb-2">
          <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
            PATTERN {pattern.id}
          </span>
          <span className="font-mono text-xs" style={{ color }}>
            {pattern.trend.toUpperCase()} · {pattern.first} → {pattern.last}
          </span>
        </div>
        <h1
          className="font-display text-4xl leading-tight mb-4"
          style={{ letterSpacing: "-0.015em", color: "var(--ink)" }}
        >
          {pattern.name}
        </h1>
        <p className="leading-relaxed max-w-3xl" style={{ color: "var(--ink-soft)" }}>
          {pattern.root_cause}
        </p>

        <div className="grid grid-cols-4 gap-6 mt-8">
          {[
            { val: pattern.count, label: "Incidents" },
            { val: pattern.severity["SEV-1"], label: "SEV-1 count" },
            { val: `${Math.round(pattern.confidence * 100)}%`, label: "Confidence" },
            { val: pattern.ids.length, label: "Postmortems" },
          ].map(({ val, label }) => (
            <div key={label}>
              <div className="stat-num text-3xl" style={{ color: label === "Incidents" ? color : "var(--ink)" }}>
                {val}
              </div>
              <div className="label-caps mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Convergent fifth-why */}
      {pattern.convergent_fifth_why && (
        <div className="mb-12">
          <LabelCaps>The convergent fifth why</LabelCaps>
          <h2
            className="font-display text-3xl leading-tight mb-2"
            style={{ color: "var(--ink)" }}
          >
            {pattern.convergent_fifth_why.headline}
          </h2>
          <p className="mb-8 max-w-3xl" style={{ color: "var(--ink-soft)" }}>
            {pattern.convergent_fifth_why.sub}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
            {pattern.convergent_fifth_why.items.map((item) => (
              <div
                key={item.id}
                className="p-5 border-l-2"
                style={{
                  borderColor: color,
                  background: "var(--paper-deep)",
                }}
              >
                <div
                  className="flex items-baseline justify-between mb-3 pb-3"
                  style={{ borderBottom: "1px solid var(--border-soft)" }}
                >
                  <span className="font-mono text-xs font-semibold" style={{ color: "var(--ink)" }}>
                    {item.id}
                  </span>
                  <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                    {item.date}
                  </span>
                </div>
                <PullQuote>"{item.quote}"</PullQuote>
              </div>
            ))}
          </div>
          <p className="text-xs mt-3 italic max-w-2xl" style={{ color: "var(--ink-muted)" }}>
            Each fifth-level answer is reasonable in isolation. Read in sequence, they document the same
            organizational failure being recorded {pattern.convergent_fifth_why.items.length} times.
          </p>
        </div>
      )}

      {/* Pattern B — temporal correlation */}
      {pattern.temporal_correlation && (
        <div className="mb-12">
          <LabelCaps>Temporal correlation</LabelCaps>
          <h2
            className="font-display text-3xl leading-tight mb-2"
            style={{ color: "var(--ink)" }}
          >
            {pattern.temporal_correlation.headline}
          </h2>
          <p className="mb-8 max-w-3xl" style={{ color: "var(--ink-soft)" }}>
            {pattern.temporal_correlation.sub}
          </p>

          <div className="space-y-4">
            {pattern.temporal_correlation.pairs.map((pair, i) => (
              <div key={i} className="p-5" style={{ background: "var(--paper-deep)" }}>
                <div className="mb-2">
                  <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                    {pair.incident}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="font-mono px-3 py-1" style={{ background: "var(--tan)", color: "var(--ink)" }}>
                    {pair.cause}
                  </span>
                  <span style={{ color: "var(--ink-muted)" }}>→</span>
                  <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                    {pair.gap} later
                  </span>
                  <span style={{ color: "var(--ink-muted)" }}>→</span>
                  <span className="font-mono px-3 py-1" style={{ background: color, color: "var(--paper)" }}>
                    {pair.victim}
                  </span>
                  <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
                    latency spike
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs mt-3 italic max-w-2xl" style={{ color: "var(--ink-muted)" }}>
            Every incident has a different victim and a different cause. That is why this pattern is
            invisible from any single postmortem. Recurrence finds it by correlating across the corpus.
          </p>
        </div>
      )}

      {/* Pattern C — temporal signature */}
      {pattern.temporal && (
        <div className="mb-12">
          <LabelCaps>Temporal signature</LabelCaps>
          <h2
            className="font-display text-3xl leading-tight mb-2"
            style={{ color: "var(--ink)" }}
          >
            {pattern.temporal.headline}
          </h2>
          <p className="mb-8 max-w-3xl" style={{ color: "var(--ink-soft)" }}>
            {pattern.temporal.interpretation}
          </p>

          <div className="grid grid-cols-2 gap-6">
            <div className="p-6" style={{ background: "var(--paper-deep)" }}>
              <LabelCaps>By day of week</LabelCaps>
              {(() => {
                const days = [
                  { label: "Mon", val: 0 },
                  { label: "Tue", val: 1 },
                  { label: "Wed", val: 0 },
                  { label: "Thu", val: 0 },
                  { label: "Fri", val: 0 },
                  { label: "Sat", val: 1 },
                  { label: "Sun", val: 3 },
                ];
                return (
                  <div className="flex items-end gap-2 h-32 mt-4">
                    {days.map((d) => (
                      <div key={d.label} className="flex-1 flex flex-col items-center justify-end">
                        <div className="font-mono text-xs mb-1" style={{ color: "var(--ink)" }}>
                          {d.val || ""}
                        </div>
                        <div
                          className="w-full"
                          style={{
                            height: `${d.val * 28}px`,
                            minHeight: "4px",
                            background: d.val > 0 ? color : "var(--border-soft)",
                          }}
                        />
                        <div className="font-mono text-xs mt-2" style={{ color: "var(--ink-muted)" }}>
                          {d.label}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="p-6" style={{ background: "var(--paper-deep)" }}>
              <LabelCaps>By traffic window</LabelCaps>
              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-sm" style={{ color: "var(--ink)" }}>
                      Peak-traffic windows
                    </span>
                    <span className="font-mono text-sm" style={{ color: "var(--ink)" }}>
                      {pattern.temporal.peak}
                    </span>
                  </div>
                  <div className="h-3" style={{ background: "var(--border-soft)" }}>
                    <div
                      className="h-full"
                      style={{
                        width: "100%",
                        background: color,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-sm" style={{ color: "var(--ink-muted)" }}>
                      Off-peak
                    </span>
                    <span className="font-mono text-sm" style={{ color: "var(--ink-muted)" }}>
                      {pattern.temporal.offpeak}
                    </span>
                  </div>
                  <div className="h-3" style={{ background: "var(--border-soft)" }} />
                </div>
                <p className="text-xs italic" style={{ color: "var(--ink-muted)" }}>
                  Every Pattern C incident hit during a peak-traffic window. Zero during off-peak.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shared signals + Actions */}
      <div className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-12">
        <div>
          <LabelCaps>Shared signals</LabelCaps>
          <h3 className="font-display text-2xl mb-4" style={{ color: "var(--ink)" }}>
            What the incidents have in common
          </h3>
          <ul className="space-y-3">
            {pattern.shared_signals.map((sig, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
                <span className="font-mono text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{sig}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <LabelCaps>Recommended actions</LabelCaps>
          <h3 className="font-display text-2xl mb-4" style={{ color: "var(--ink)" }}>
            What Recurrence would prioritize
          </h3>
          <div className="space-y-5">
            {pattern.actions.map((a, i) => (
              <div key={i} className="border-l-2 pl-4" style={{ borderColor: color }}>
                <div className="font-medium mb-1" style={{ color: "var(--ink)" }}>
                  {a.title}
                </div>
                <div className="text-xs mb-1" style={{ color: "var(--ink-muted)" }}>
                  <span className="label-caps inline">Basis</span>{" "}
                  {a.basis}
                </div>
                <div className="text-xs italic" style={{ color: "var(--ink-soft)" }}>
                  {a.impact}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Incident list */}
      <div>
        <LabelCaps>Incidents in this pattern</LabelCaps>
        <div className="mt-3 space-y-2">
          {pattern.ids.map((id) => {
            const inc = LATTICE_ANALYSIS.timeline.find((t) => t.id === id);
            if (!inc) return null;
            return (
              <div
                key={id}
                className="flex items-baseline gap-4 py-2 text-sm"
                style={{ borderBottom: "1px solid var(--border-soft)" }}
              >
                <span className="font-mono w-20" style={{ color }}>
                  {inc.id}
                </span>
                <span className="font-mono text-xs w-20" style={{ color: SEV_COLOR[inc.severity] }}>
                  {inc.severity}
                </span>
                <span className="font-mono text-xs w-24" style={{ color: "var(--ink-muted)" }}>
                  {inc.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
