"use client";

export const LabelCaps = ({ children }: { children: React.ReactNode }) => (
  <span className="label-caps">{children}</span>
);

export const SectionRule = () => (
  <div className="section-rule" />
);

export const PullQuote = ({ children }: { children: React.ReactNode }) => (
  <p className="pullquote">{children}</p>
);

export const Card = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`p-6 ${className}`}
    style={{ background: "var(--paper)", border: "1px solid var(--border-soft)" }}
  >
    {children}
  </div>
);
