"use client";

import { useState, useCallback, useId } from "react";
import type { ExtractedPostmortem, Analysis } from "@/types";
import { Dashboard } from "@/components/recurrence/Dashboard";
import { LabelCaps } from "@/components/recurrence/Primitives";

// Stable session ID for this browser tab
function useSessionId() {
  const id = useId();
  return `session-${id.replace(/:/g, "")}-${Date.now()}`;
}

// ── Types ─────────────────────────────────────────────────────────────────────

type Stage = "input" | "extracting" | "ready" | "analyzing" | "results" | "error";

interface ExtractedCard {
  pm: ExtractedPostmortem;
  status: "ok" | "error";
  error?: string;
}

// ── Severity badge ─────────────────────────────────────────────────────────────

function SevBadge({ sev }: { sev: string }) {
  const colors: Record<string, { bg: string; color: string }> = {
    "SEV-1": { bg: "var(--rust-bg)", color: "var(--rust)" },
    "SEV-2": { bg: "var(--tan)", color: "var(--warning)" },
    "SEV-3": { bg: "var(--paper-deep)", color: "var(--ink-soft)" },
  };
  const style = colors[sev] ?? colors["SEV-3"];
  return (
    <span
      className="font-mono text-xs px-2 py-0.5"
      style={{ background: style.bg, color: style.color }}
    >
      {sev}
    </span>
  );
}

// ── Extracted postmortem card ──────────────────────────────────────────────────

function ExtractedCard({ card, index }: { card: ExtractedCard; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const pm = card.pm;

  return (
    <div
      className="border"
      style={{ background: "var(--paper)", borderColor: "var(--border)" }}
    >
      <div
        className="flex items-start justify-between p-4 cursor-pointer gap-4"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className="font-mono text-xs mt-0.5 flex-shrink-0" style={{ color: "var(--ink-muted)" }}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <SevBadge sev={pm.severity} />
              <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                {pm.date}
              </span>
              {pm.services.slice(0, 2).map((s) => (
                <span
                  key={s}
                  className="font-mono text-xs px-1.5 py-0.5"
                  style={{ background: "var(--tan)", color: "var(--ink-soft)" }}
                >
                  {s}
                </span>
              ))}
            </div>
            <p className="text-sm leading-snug" style={{ color: "var(--ink)" }}>
              {pm.summary}
            </p>
          </div>
        </div>
        <span className="font-mono text-xs flex-shrink-0 mt-1" style={{ color: "var(--ink-muted)" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </div>

      {expanded && (
        <div
          className="px-4 pb-4 border-t"
          style={{ borderColor: "var(--border-soft)" }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div>
              <LabelCaps>Root cause family</LabelCaps>
              <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
                {pm.root_cause_family}
              </p>
            </div>
            <div>
              <LabelCaps>Blast radius</LabelCaps>
              <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
                {pm.blast_radius}
              </p>
            </div>
            {pm.contributing_factors.length > 0 && (
              <div>
                <LabelCaps>Contributing factors</LabelCaps>
                <ul className="text-sm space-y-0.5" style={{ color: "var(--ink-soft)" }}>
                  {pm.contributing_factors.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <LabelCaps>Metrics</LabelCaps>
              <div className="font-mono text-xs space-y-1" style={{ color: "var(--ink-muted)" }}>
                {pm.time_to_detect_minutes != null && (
                  <div>Detect: {pm.time_to_detect_minutes}m</div>
                )}
                {pm.time_to_resolve_minutes != null && (
                  <div>Resolve: {pm.time_to_resolve_minutes}m</div>
                )}
                <div>Five Whys: {pm.has_five_whys ? "yes" : "no"}</div>
                <div>Action items: {pm.action_items.length} ({pm.action_items.filter((a) => a.completed).length} done)</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Spinner ────────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <span
      className="inline-block w-3 h-3 border-2 rounded-full animate-spin"
      style={{ borderColor: "var(--rust) var(--rust-bg) var(--rust-bg) var(--rust-bg)" }}
    />
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function AnalyzePage() {
  const sessionId = useSessionId();

  const [stage, setStage] = useState<Stage>("input");
  const [text, setText] = useState("");
  const [company, setCompany] = useState("");
  const [cards, setCards] = useState<ExtractedCard[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [extractProgress, setExtractProgress] = useState("");

  const handleExtract = useCallback(async () => {
    const trimmed = text.trim();
    if (trimmed.length < 50) return;

    setStage("extracting");
    setExtractProgress("Extracting structure from postmortem…");

    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, sessionId, index: cards.length + 1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        setCards((prev) => [
          ...prev,
          { pm: {} as ExtractedPostmortem, status: "error", error: data.error },
        ]);
        setStage("ready");
        return;
      }

      setCards((prev) => [...prev, { pm: data.postmortem, status: "ok" }]);
      setText("");
      setStage("ready");
    } catch {
      setStage("ready");
      setErrorMsg("Network error. Check your connection.");
    }
  }, [text, sessionId, cards.length]);

  const handleAnalyze = useCallback(async () => {
    const validPms = cards.filter((c) => c.status === "ok").map((c) => c.pm);
    if (validPms.length < 2) return;

    setStage("analyzing");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postmortems: validPms, company: company || undefined }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error ?? "Analysis failed");
        setStage("error");
        return;
      }

      setAnalysis(data.analysis);
      setStage("results");
    } catch {
      setErrorMsg("Network error during analysis.");
      setStage("error");
    }
  }, [cards, company]);

  // ── Results view ────────────────────────────────────────────────────────────
  if (stage === "results" && analysis) {
    return <Dashboard data={analysis} />;
  }

  // ── Main ingestion UI ───────────────────────────────────────────────────────
  const validCount = cards.filter((c) => c.status === "ok").length;
  const isExtracting = stage === "extracting";
  const isAnalyzing = stage === "analyzing";
  const canAnalyze = validCount >= 2 && !isExtracting && !isAnalyzing;

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      {/* Header */}
      <header style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-4 md:py-6 flex items-baseline justify-between">
          <div className="flex items-baseline gap-3">
            <a href="/" className="font-display text-2xl font-medium" style={{ color: "var(--ink)" }}>
              Recurrence
            </a>
            <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>live analysis</span>
          </div>
          <a href="/demo" className="font-mono text-xs" style={{ color: "var(--rust)" }}>
            View demo →
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-8 py-10 md:py-14">
        {/* Intro */}
        <div className="mb-10">
          <LabelCaps>Your corpus</LabelCaps>
          <h1 className="font-display text-4xl md:text-5xl mb-4" style={{ color: "var(--ink)", fontVariationSettings: '"opsz" 144', letterSpacing: "-0.015em" }}>
            Paste your postmortems.
          </h1>
          <p className="text-lg" style={{ color: "var(--ink-soft)", maxWidth: "52ch" }}>
            Add postmortems one at a time — markdown or plain text. Claude extracts the
            structure. When you have 2 or more, run the pattern analysis.
          </p>
        </div>

        {/* Optional company name */}
        {cards.length === 0 && (
          <div className="mb-6">
            <label className="label-caps" htmlFor="company">
              Company / org name (optional)
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Acme Engineering"
              className="w-full px-3 py-2 text-sm mt-1 font-mono"
              style={{
                background: "var(--paper-deep)",
                border: "1px solid var(--border)",
                color: "var(--ink)",
                outline: "none",
              }}
            />
          </div>
        )}

        {/* Already extracted cards */}
        {cards.length > 0 && (
          <div className="mb-6 space-y-2">
            <div className="flex items-baseline justify-between mb-3">
              <LabelCaps>{validCount} postmortem{validCount !== 1 ? "s" : ""} extracted</LabelCaps>
              {validCount >= 2 && (
                <span className="font-mono text-xs" style={{ color: "var(--teal)" }}>
                  ready to analyze
                </span>
              )}
            </div>
            {cards.map((card, i) => (
              <ExtractedCard key={i} card={card} index={i} />
            ))}
          </div>
        )}

        {/* Textarea for new postmortem */}
        {stage !== "analyzing" && (
          <div className="mb-4">
            <label className="label-caps" htmlFor="postmortem-text">
              {cards.length === 0 ? "Paste your first postmortem" : "Add another postmortem"}
            </label>
            <textarea
              id="postmortem-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`## Incident: Payment gateway timeouts — 2025-03-14

**Severity:** SEV-2
**Duration:** 47 minutes

### What happened
The payments-service started returning 504s at 14:32 UTC...

### Root cause
A deploy to cart-service exhausted the shared connection pool...

### Action items
- [ ] Implement connection pool per-service isolation`}
              rows={14}
              disabled={isExtracting || isAnalyzing}
              className="w-full px-4 py-3 text-sm font-mono leading-relaxed resize-y mt-1"
              style={{
                background: "var(--paper-deep)",
                border: "1px solid var(--border)",
                color: "var(--ink)",
                outline: "none",
                opacity: isExtracting || isAnalyzing ? 0.5 : 1,
              }}
            />
          </div>
        )}

        {/* Extraction status */}
        {isExtracting && (
          <div className="flex items-center gap-2 mb-4 font-mono text-sm" style={{ color: "var(--ink-muted)" }}>
            <Spinner />
            {extractProgress}
          </div>
        )}

        {/* Error state */}
        {stage === "error" && errorMsg && (
          <div
            className="p-4 mb-4 font-mono text-sm"
            style={{ background: "var(--rust-bg)", color: "var(--rust)", border: "1px solid var(--rust)" }}
          >
            {errorMsg}
            <button
              className="underline ml-4"
              onClick={() => { setStage("ready"); setErrorMsg(""); }}
            >
              Try again
            </button>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* Extract button */}
          {!isAnalyzing && (
            <button
              onClick={handleExtract}
              disabled={text.trim().length < 50 || isExtracting}
              className="font-mono text-sm px-5 py-2.5 transition-colors"
              style={{
                background: text.trim().length >= 50 && !isExtracting ? "var(--rust)" : "var(--border)",
                color: text.trim().length >= 50 && !isExtracting ? "var(--paper)" : "var(--ink-muted)",
                cursor: text.trim().length >= 50 && !isExtracting ? "pointer" : "not-allowed",
              }}
            >
              {isExtracting ? "Extracting…" : "Extract postmortem →"}
            </button>
          )}

          {/* Analyze button */}
          {canAnalyze && (
            <button
              onClick={handleAnalyze}
              className="font-mono text-sm px-5 py-2.5 transition-colors"
              style={{
                background: "var(--teal)",
                color: "var(--paper)",
                cursor: "pointer",
              }}
            >
              Analyze {validCount} postmortems →
            </button>
          )}
        </div>

        {/* Analyzing state */}
        {isAnalyzing && (
          <div
            className="mt-8 p-6 border"
            style={{ background: "var(--paper-deep)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center gap-3 mb-3">
              <Spinner />
              <span className="font-mono text-sm" style={{ color: "var(--ink)" }}>
                Analyzing {validCount} postmortems for recurring patterns…
              </span>
            </div>
            <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
              Claude is reading the corpus as a corpus — looking for the signal that
              was invisible in any single postmortem.
            </p>
          </div>
        )}

        {/* Footer guidance */}
        {cards.length === 0 && stage !== "extracting" && (
          <div className="mt-12 pt-8" style={{ borderTop: "1px solid var(--border-soft)" }}>
            <LabelCaps>How it works</LabelCaps>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-4">
              {[
                {
                  step: "01",
                  title: "Paste each postmortem",
                  body: "Markdown, plain text, or copy-paste from Confluence or Notion. No special format needed.",
                },
                {
                  step: "02",
                  title: "Claude extracts structure",
                  body: "Severity, services, root cause family, Five Whys, action items — all pulled from the prose.",
                },
                {
                  step: "03",
                  title: "Pattern analysis runs",
                  body: "Once you have 2+ postmortems, Recurrence identifies recurring failure families and generates your Reliability Memo.",
                },
              ].map(({ step, title, body }) => (
                <div key={step}>
                  <div className="font-mono text-xs mb-2" style={{ color: "var(--rust)" }}>
                    {step}
                  </div>
                  <div className="font-display text-base mb-1" style={{ color: "var(--ink)" }}>
                    {title}
                  </div>
                  <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
                    {body}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs mt-8 font-mono" style={{ color: "var(--ink-muted)" }}>
              Your postmortems are sent to Anthropic&apos;s Claude API for analysis and are not stored on our servers.
              Requires ANTHROPIC_API_KEY to be configured.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
