"use client";

import type { Analysis } from "@/types";
import { PATTERN_COLOR, SEV_COLOR } from "@/data/analysis";
import { LabelCaps, SectionRule } from "./Primitives";
import { TimelineStrip, TimelineLegend } from "./TimelineStrip";
import { CorpusHealthCard } from "./CorpusHealth";

export function OverviewTab({
  data,
  onViewPatterns,
}: {
  data: Analysis;
  onViewPatterns: () => void;
}) {
  return (
    <div className="fade-up">
      {/* Hero */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="md:col-span-2">
          <LabelCaps>The finding</LabelCaps>
          <h1
            className="font-display text-5xl leading-tight mb-4"
            style={{
              fontVariationSettings: '"opsz" 144',
              letterSpacing: "-0.015em",
              color: "var(--ink)",
            }}
          >
            {data.summary.headline}
          </h1>
          <p className="text-lg leading-relaxed max-w-xl" style={{ color: "var(--ink-soft)" }}>
            {data.summary.subhead}
          </p>
        </div>

        {/* The damning stat */}
        <div
          className="p-6 border-l-4"
          style={{ background: "var(--rust-bg)", borderColor: "var(--rust)" }}
        >
          <LabelCaps>The number that matters</LabelCaps>
          <div className="stat-num text-7xl mb-2" style={{ color: "var(--rust)" }}>
            4 / 4
          </div>
          <div className="text-sm leading-snug" style={{ color: "var(--ink-soft)" }}>
            SEV-1 incidents this year that were part of a recurring pattern.
            <span className="block mt-1" style={{ color: "var(--ink-muted)" }}>
              Zero SEV-1s were genuine one-offs.
            </span>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div
        className="grid grid-cols-4 gap-6 mb-12 pb-12"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        {[
          { val: data.summary.incidents_total, label: "Incidents total" },
          { val: data.summary.incidents_in_patterns, label: "In recurring patterns" },
          { val: data.patterns.length, label: "Patterns identified" },
          { val: data.summary.incidents_one_off, label: "Genuine one-offs", muted: true },
        ].map(({ val, label, muted }) => (
          <div key={label}>
            <div className="stat-num text-4xl" style={{ color: muted ? "var(--ink-muted)" : "var(--ink)" }}>
              {val}
            </div>
            <div className="label-caps mt-2">{label}</div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div className="mb-12">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <LabelCaps>Incident timeline</LabelCaps>
            <h2 className="font-display text-3xl" style={{ color: "var(--ink)" }}>
              All 18 incidents, eight months
            </h2>
          </div>
          <div className="text-xs font-mono" style={{ color: "var(--ink-muted)" }}>
            Bar height = severity · Color = pattern
          </div>
        </div>
        <TimelineStrip incidents={data.timeline} />
        <TimelineLegend />
      </div>

      <SectionRule />

      {/* Pattern cards */}
      <div className="mb-8">
        <LabelCaps>Recurring patterns</LabelCaps>
        <h2 className="font-display text-3xl mb-6" style={{ color: "var(--ink)" }}>
          The three things that keep happening
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.patterns.map((p) => (
            <div
              key={p.id}
              className="pattern-card p-6 cursor-pointer border"
              style={{
                background: "var(--paper)",
                borderColor: "var(--border)",
                borderLeftWidth: "4px",
                borderLeftColor: PATTERN_COLOR[p.id],
              }}
              onClick={onViewPatterns}
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                  PATTERN {p.id}
                </span>
                <span className="font-mono text-xs" style={{ color: PATTERN_COLOR[p.id] }}>
                  {p.trend.toUpperCase()}
                </span>
              </div>
              <div className="font-display text-xl leading-snug mb-2" style={{ color: "var(--ink)" }}>
                {p.short}
              </div>
              <div className="flex items-baseline gap-3 mb-4">
                <span className="stat-num text-4xl" style={{ color: PATTERN_COLOR[p.id] }}>
                  {p.count}
                </span>
                <span className="text-sm" style={{ color: "var(--ink-soft)" }}>
                  incidents
                </span>
              </div>
              <div className="flex gap-3 text-xs font-mono mb-3" style={{ color: "var(--ink-muted)" }}>
                <span>SEV-1: {p.severity["SEV-1"]}</span>
                <span>SEV-2: {p.severity["SEV-2"]}</span>
                <span>SEV-3: {p.severity["SEV-3"]}</span>
              </div>
              <div className="text-xs font-mono" style={{ color: "var(--ink-muted)" }}>
                Confidence: {Math.round(p.confidence * 100)}%
              </div>
              <div className="conf-bar mt-1">
                <div className="conf-bar-fill" style={{ width: `${p.confidence * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="text-xs mt-4 font-mono" style={{ color: "var(--ink-muted)" }}>
          Click any pattern to drill in →
        </div>
      </div>

      <SectionRule />

      {/* Corpus health */}
      <div className="mb-12">
        <CorpusHealthCard health={data.corpus_health} />
      </div>

      <SectionRule />

      {/* One-offs */}
      <div>
        <LabelCaps>Genuine one-offs</LabelCaps>
        <h2 className="font-display text-xl mb-4" style={{ color: "var(--ink)" }}>
          Incidents that aren't part of any pattern
        </h2>
        <p className="text-sm mb-6 max-w-2xl" style={{ color: "var(--ink-soft)" }}>
          Not every incident is a pattern. These five are real failures that happened to be isolated.
          Recurrence does not pretend otherwise.
        </p>
        <div className="space-y-2">
          {data.one_offs.map((inc) => (
            <div
              key={inc.id}
              className="flex items-baseline gap-4 py-2 text-sm"
              style={{ borderBottom: "1px solid var(--border-soft)" }}
            >
              <span className="font-mono w-20" style={{ color: "var(--ink-muted)" }}>
                {inc.id}
              </span>
              <span className="font-mono text-xs w-20" style={{ color: SEV_COLOR[inc.severity] }}>
                {inc.severity}
              </span>
              <span className="font-mono text-xs w-24" style={{ color: "var(--ink-muted)" }}>
                {inc.date}
              </span>
              <span className="flex-1" style={{ color: "var(--ink)" }}>
                {inc.summary}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
