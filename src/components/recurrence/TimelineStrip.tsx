"use client";

import { useState } from "react";
import type { TimelineIncident } from "@/types";
import { PATTERN_COLOR, SEV_HEIGHT } from "@/data/analysis";

export function TimelineStrip({ incidents }: { incidents: TimelineIncident[] }) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="relative">
      <div className="flex items-end gap-1 h-20 mb-2">
        {incidents.map((inc) => (
          <div
            key={inc.id}
            className="sev-marker flex-1 relative"
            style={{
              height: `${SEV_HEIGHT[inc.severity]}px`,
              background: PATTERN_COLOR[inc.pattern ?? "null"],
              opacity: hovered && hovered !== inc.id ? 0.4 : 1,
            }}
            onMouseEnter={() => setHovered(inc.id)}
            onMouseLeave={() => setHovered(null)}
          >
            {hovered === inc.id && (
              <div
                className="absolute -top-14 left-1/2 -translate-x-1/2 px-3 py-2 text-xs whitespace-nowrap font-mono z-20"
                style={{ background: "var(--ink)", color: "var(--paper)" }}
              >
                <div className="font-semibold">{inc.id}</div>
                <div style={{ opacity: 0.8 }}>
                  {inc.date} · {inc.severity}
                </div>
                <div style={{ opacity: 0.8 }}>
                  {inc.pattern ? `Pattern ${inc.pattern}` : "One-off"}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div
        className="flex justify-between font-mono text-xs"
        style={{ color: "var(--ink-muted)" }}
      >
        <span>May 2025</span>
        <span>Dec 2025</span>
      </div>
    </div>
  );
}

export function TimelineLegend() {
  return (
    <div
      className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono mt-4"
      style={{ color: "var(--ink-soft)" }}
    >
      {[
        { key: "A", label: "Pattern A — POS adapter cascades" },
        { key: "B", label: "Pattern B — DB connection storms" },
        { key: "C", label: "Pattern C — Flag dependencies" },
        { key: "A+C", label: "Compound" },
        { key: "null", label: "One-off" },
      ].map(({ key, label }) => (
        <div key={key} className="flex items-center gap-2">
          <span
            className="inline-block w-3 h-3"
            style={{ background: PATTERN_COLOR[key] }}
          />
          {label}
        </div>
      ))}
    </div>
  );
}
