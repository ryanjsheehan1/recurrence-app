"use client";

import type { CorpusHealth } from "@/types";
import { LabelCaps } from "./Primitives";

function HealthBar({ value, max = 100, color = "var(--teal)" }: { value: number; max?: number; color?: string }) {
  return (
    <div className="conf-bar mt-1">
      <div
        className="conf-bar-fill"
        style={{ width: `${(value / max) * 100}%`, background: color }}
      />
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const color =
    score >= 80 ? "var(--teal)" : score >= 60 ? "var(--warning)" : "var(--rust)";
  const label =
    score >= 80 ? "Good" : score >= 60 ? "Moderate" : "Needs Attention";

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="stat-num text-5xl" style={{ color }}>
        {score}
      </div>
      <div className="font-mono text-xs mt-1" style={{ color }}>
        {label}
      </div>
      <div className="label-caps mt-1" style={{ textAlign: "center" }}>
        Corpus health
      </div>
    </div>
  );
}

export function CorpusHealthCard({ health }: { health: CorpusHealth }) {
  return (
    <div
      className="p-6 border"
      style={{ borderColor: "var(--border)", background: "var(--paper-deep)" }}
    >
      <LabelCaps>Corpus health</LabelCaps>
      <h3 className="font-display text-xl mb-6" style={{ color: "var(--ink)" }}>
        How well-structured is the input data?
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <ScoreRing score={health.score} />

        <div className="md:col-span-2 space-y-4">
          <div>
            <div className="flex justify-between font-mono text-xs mb-1" style={{ color: "var(--ink-soft)" }}>
              <span>Five Whys coverage</span>
              <span>{health.five_whys_coverage}/{health.postmortem_count} postmortems ({health.five_whys_pct}%)</span>
            </div>
            <HealthBar value={health.five_whys_pct} color={health.five_whys_pct >= 80 ? "var(--teal)" : "var(--warning)"} />
          </div>

          <div>
            <div className="flex justify-between font-mono text-xs mb-1" style={{ color: "var(--ink-soft)" }}>
              <span>SEV-1 Five Whys coverage</span>
              <span>{health.sev1_five_whys_pct}%</span>
            </div>
            <HealthBar value={health.sev1_five_whys_pct} />
          </div>

          <div>
            <div className="flex justify-between font-mono text-xs mb-1" style={{ color: "var(--ink-soft)" }}>
              <span>Detection time documented</span>
              <span>{health.detection_time_coverage}/{health.postmortem_count} (100%)</span>
            </div>
            <HealthBar value={100} />
          </div>

          <div>
            <div className="flex justify-between font-mono text-xs mb-1" style={{ color: "var(--ink-soft)" }}>
              <span>Action item completion rate</span>
              <span>{health.action_item_completion_pct}%</span>
            </div>
            <HealthBar
              value={health.action_item_completion_pct}
              color={health.action_item_completion_pct >= 60 ? "var(--teal)" : "var(--rust)"}
            />
          </div>
        </div>
      </div>

      {health.gaps.length > 0 && (
        <div className="mt-6 pt-6" style={{ borderTop: "1px solid var(--border-soft)" }}>
          <LabelCaps>Coverage gaps</LabelCaps>
          <ul className="space-y-2 mt-2">
            {health.gaps.map((gap, i) => (
              <li key={i} className="flex gap-3 text-sm" style={{ color: "var(--ink-soft)" }}>
                <span className="font-mono text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{gap}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs mt-4 italic" style={{ color: "var(--ink-muted)" }}>
            Pattern detection confidence scales with postmortem quality. Gaps above represent areas where Recurrence's analysis may undercount recurring patterns.
          </p>
        </div>
      )}
    </div>
  );
}
