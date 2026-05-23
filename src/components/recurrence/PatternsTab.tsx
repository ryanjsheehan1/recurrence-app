"use client";

import { useState } from "react";
import type { Analysis } from "@/types";
import { PATTERN_COLOR } from "@/data/analysis";
import { PatternDetail } from "./PatternDetail";

export function PatternsTab({ data }: { data: Analysis }) {
  const [activePattern, setActivePattern] = useState("A");
  const pattern = data.patterns.find((p) => p.id === activePattern)!;

  return (
    <div>
      <div
        className="flex gap-2 mb-10 pb-1"
        style={{ borderBottom: "1px solid var(--border-soft)" }}
      >
        {data.patterns.map((p) => (
          <button
            key={p.id}
            className="px-5 py-2 text-sm transition-all"
            style={{
              background: activePattern === p.id ? PATTERN_COLOR[p.id] : "transparent",
              color: activePattern === p.id ? "var(--paper)" : "var(--ink-soft)",
              fontWeight: activePattern === p.id ? 500 : 400,
            }}
            onClick={() => setActivePattern(p.id)}
          >
            <span className="font-mono text-xs mr-2 opacity-75">{p.id}</span>
            {p.short}
          </button>
        ))}
      </div>
      <PatternDetail pattern={pattern} />
    </div>
  );
}
