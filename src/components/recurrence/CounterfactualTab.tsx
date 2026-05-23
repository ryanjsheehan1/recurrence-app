"use client";

import type { Analysis } from "@/types";
import { LabelCaps, SectionRule } from "./Primitives";

export function CounterfactualTab({ data }: { data: Analysis }) {
  return (
    <div className="fade-up">
      <div className="mb-12">
        <LabelCaps>What Recurrence would have made visible</LabelCaps>
        <h1
          className="font-display text-4xl leading-tight mb-4 mt-1"
          style={{ letterSpacing: "-0.015em", color: "var(--ink)" }}
        >
          {data.counterfactual.headline}
        </h1>
        <p className="text-base max-w-2xl" style={{ color: "var(--ink-soft)" }}>
          The on-call engineers writing these postmortems sometimes noticed the recurrence themselves.
          What they lacked was a system that made the pattern authoritative, systematic, and visible to
          the people with budget to fix it. This is the counterfactual.
        </p>
      </div>

      {/* Vertical timeline */}
      <div className="relative pl-12 mb-16">
        <div
          className="absolute top-2 bottom-2"
          style={{ left: "0.75rem", width: "1px", background: "var(--border)" }}
        />

        {data.counterfactual.moments.map((moment, i) => (
          <div key={i} className="relative mb-12">
            {/* Dot */}
            <div
              className="absolute flex items-center justify-center rounded-full border-2"
              style={{
                left: "-3rem",
                top: "0.125rem",
                width: "1.5rem",
                height: "1.5rem",
                borderColor: "var(--rust)",
                background: "var(--paper)",
              }}
            >
              <span
                className="rounded-full"
                style={{ width: "0.5rem", height: "0.5rem", background: "var(--rust)" }}
              />
            </div>

            <div className="flex items-baseline gap-4 mb-3">
              <span className="font-mono text-sm font-semibold" style={{ color: "var(--ink)" }}>
                {moment.as_of}
              </span>
              <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                triggered by {moment.trigger}
              </span>
            </div>

            <div className="p-6 mb-3" style={{ background: "var(--paper-deep)" }}>
              <LabelCaps>Alert</LabelCaps>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
                {moment.alert}
              </p>
            </div>

            <div className="p-6 mb-3" style={{ background: "var(--rust-bg)" }}>
              <LabelCaps>Recommendation</LabelCaps>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
                {moment.recommendation}
              </p>
            </div>

            {moment.prevented.length > 0 && (
              <div>
                <LabelCaps>Incidents this would have informed</LabelCaps>
                <div className="flex flex-wrap gap-2 mt-2">
                  {moment.prevented.map((p) => (
                    <span
                      key={p}
                      className="font-mono text-xs px-3 py-1"
                      style={{ background: "var(--tan)", color: "var(--ink)" }}
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary + honest caveat */}
      <div className="p-8 mb-12" style={{ background: "var(--tan)" }}>
        <LabelCaps>Summary</LabelCaps>
        <p
          className="font-display text-xl leading-relaxed mb-6"
          style={{ color: "var(--ink)", fontStyle: "italic" }}
        >
          {data.counterfactual.summary}
        </p>
        <div
          className="pt-6"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <LabelCaps>The honest caveat</LabelCaps>
          <p className="leading-relaxed" style={{ color: "var(--ink-soft)" }}>
            {data.counterfactual.honest_caveat}
          </p>
        </div>
      </div>

      <div
        className="text-center pt-8"
        style={{ borderTop: "1px solid var(--border-soft)" }}
      >
        <p className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
          Recurrence v0.1 · portfolio demo · Built on synthetic Lattice corpus
        </p>
      </div>
    </div>
  );
}
