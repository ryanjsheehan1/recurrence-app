import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--paper)" }}>
      {/* Nav */}
      <header
        className="px-8 py-5 flex items-center justify-between"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <span
          className="font-display text-2xl font-medium tracking-tight"
          style={{ color: "var(--ink)" }}
        >
          Recurrence
        </span>
        <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
          v0.1 · Reliability Intelligence
        </span>
      </header>

      {/* Hero */}
      <main className="flex-1 max-w-5xl mx-auto px-8 py-24 w-full">
        <div className="mb-4">
          <span className="label-caps">For VPs of Engineering and Directors of Platform</span>
        </div>
        <h1
          className="font-display mb-6"
          style={{
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: "var(--ink)",
            maxWidth: "18ch",
          }}
        >
          Why does this{" "}
          <span style={{ color: "var(--rust)", fontStyle: "italic" }}>
            keep happening?
          </span>
        </h1>

        <p
          className="text-xl leading-relaxed mb-4"
          style={{ color: "var(--ink-soft)", maxWidth: "52ch" }}
        >
          Your engineering org writes postmortems after every incident. The signal is there.
          The patterns are in the corpus. Nobody has time to read all of it and notice.
        </p>
        <p
          className="text-lg leading-relaxed mb-12"
          style={{ color: "var(--ink-muted)", maxWidth: "52ch" }}
        >
          Recurrence ingests your postmortem history, extracts structured signal from the
          unstructured prose, and surfaces the recurring failure families — with the prevention
          work that would stop them, and the executive memo to make the case.
        </p>

        {/* Mode cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <Link
            href="/demo"
            className="group block p-8 transition-all"
            style={{
              background: "var(--paper-deep)",
              border: "1px solid var(--border)",
              borderLeftWidth: "4px",
              borderLeftColor: "var(--rust)",
            }}
          >
            <div className="label-caps mb-3">Interactive demo</div>
            <h2 className="font-display text-2xl mb-3" style={{ color: "var(--ink)" }}>
              See Recurrence in action
            </h2>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "var(--ink-soft)" }}>
              18 synthetic postmortems from Lattice, a fictional grocery delivery company.
              Three embedded failure patterns. Pre-computed analysis so the demo loads instantly.
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
              {["18 postmortems", "3 patterns", "4 SEV-1s", "Reliability Memo"].map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-xs px-2 py-1"
                  style={{ background: "var(--tan)", color: "var(--ink-muted)" }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="font-mono text-sm" style={{ color: "var(--rust)" }}>
              View demo →
            </span>
          </Link>

          <Link
            href="/analyze"
            className="group block p-8 transition-all"
            style={{
              background: "var(--paper)",
              border: "1px solid var(--border)",
              borderLeftWidth: "4px",
              borderLeftColor: "var(--teal)",
            }}
          >
            <div className="label-caps mb-3">Live analysis</div>
            <h2 className="font-display text-2xl mb-3" style={{ color: "var(--ink)" }}>
              Analyze your own corpus
            </h2>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "var(--ink-soft)" }}>
              Paste or upload your postmortems — markdown or plain text. Claude extracts
              structured signal, identifies recurring patterns, and generates your Reliability Memo.
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
              {["Live LLM analysis", "Pattern detection", "Reliability Memo", "No account needed"].map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-xs px-2 py-1"
                  style={{ background: "var(--tan)", color: "var(--ink-muted)" }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="font-mono text-sm" style={{ color: "var(--teal)" }}>
              Start analyzing →
            </span>
          </Link>
        </div>

        {/* The three outputs */}
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: "3rem" }}>
          <div className="label-caps mb-6">What Recurrence produces</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: "01",
                title: "Incident knowledge graph",
                body: "Every postmortem becomes a structured record: services affected, root cause family, contributing factors, detection source, blast radius.",
              },
              {
                num: "02",
                title: "Pattern dashboard",
                body: "Incidents cluster by recurring root cause families. Drill into a cluster to see the contributing postmortems side by side — and the convergent fifth why.",
              },
              {
                num: "03",
                title: "Reliability Memo",
                body: "An AI-drafted, human-edited narrative for leadership. The artifact a Director brings to their VP, and a VP brings to their CTO.",
              },
            ].map(({ num, title, body }) => (
              <div key={num}>
                <div className="font-mono text-xs mb-3" style={{ color: "var(--rust)" }}>
                  {num}
                </div>
                <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>
                  {title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className="px-8 py-6 text-xs font-mono"
        style={{ borderTop: "1px solid var(--border-soft)", color: "var(--ink-muted)" }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span>
            Recurrence is not an incident response tool. Not an observability platform.
            Not a postmortem template. It sits downstream of all of those, in the gap between incidents.
          </span>
          <span>v0.1</span>
        </div>
      </footer>
    </div>
  );
}
