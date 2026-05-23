export default function AnalyzePage() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
      <div className="text-center max-w-md px-8">
        <span className="font-display text-2xl font-medium" style={{ color: "var(--ink)" }}>
          Recurrence
        </span>
        <p className="font-mono text-sm mt-4 mb-2" style={{ color: "var(--ink-muted)" }}>
          Live ingestion coming soon.
        </p>
        <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
          View the{" "}
          <a href="/demo" style={{ color: "var(--rust)" }}>
            interactive demo
          </a>{" "}
          while this is being built.
        </p>
      </div>
    </div>
  );
}
