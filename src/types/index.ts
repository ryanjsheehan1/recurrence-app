export type Severity = "SEV-1" | "SEV-2" | "SEV-3";
export type PatternId = "A" | "B" | "C" | "A+C" | null;
export type Trend = "accelerating" | "steady" | "declining";

export interface TimelineIncident {
  id: string;
  date: string;
  severity: Severity;
  pattern: PatternId;
}

export interface FifthWhyItem {
  id: string;
  date: string;
  quote: string;
}

export interface ConvergentFifthWhy {
  headline: string;
  sub: string;
  items: FifthWhyItem[];
}

export interface TemporalCorrelationPair {
  victim: string;
  cause: string;
  gap: string;
  incident: string;
}

export interface TemporalCorrelation {
  headline: string;
  sub: string;
  pairs: TemporalCorrelationPair[];
}

export interface TemporalSignature {
  headline: string;
  weekend: number;
  weekday: number;
  peak: number;
  offpeak: number;
  interpretation: string;
}

export interface RecommendedAction {
  title: string;
  basis: string;
  impact: string;
}

export interface Pattern {
  id: string;
  name: string;
  short: string;
  count: number;
  ids: string[];
  first: string;
  last: string;
  severity: Record<Severity, number>;
  confidence: number;
  trend: Trend;
  root_cause: string;
  convergent_fifth_why: ConvergentFifthWhy | null;
  temporal_correlation?: TemporalCorrelation;
  temporal?: TemporalSignature;
  services: Record<string, number>;
  shared_signals: string[];
  actions: RecommendedAction[];
}

export interface OneOffIncident {
  id: string;
  summary: string;
  severity: Severity;
  date: string;
}

export interface CounterfactualMoment {
  as_of: string;
  trigger: string;
  alert: string;
  recommendation: string;
  prevented: string[];
}

export interface Counterfactual {
  headline: string;
  moments: CounterfactualMoment[];
  summary: string;
  honest_caveat: string;
}

export interface CorpusHealth {
  score: number;
  postmortem_count: number;
  five_whys_coverage: number;
  five_whys_pct: number;
  detection_time_coverage: number;
  action_item_completion_pct: number;
  sev1_five_whys_pct: number;
  assessment: string;
  gaps: string[];
}

export interface ReliabilityMemoSection {
  title: string;
  content: string;
}

export interface ReliabilityMemo {
  period: string;
  prepared_for: string;
  executive_summary: string;
  sections: ReliabilityMemoSection[];
  recommended_investments: Array<{ title: string; rationale: string; impact: string }>;
  closing: string;
}

export interface Analysis {
  company: string;
  corpus_window: { start: string; end: string };
  summary: {
    incidents_total: number;
    incidents_in_patterns: number;
    incidents_one_off: number;
    sev1_count: number;
    sev1_in_patterns: number;
    sev1_one_off: number;
    headline: string;
    subhead: string;
  };
  timeline: TimelineIncident[];
  patterns: Pattern[];
  one_offs: OneOffIncident[];
  counterfactual: Counterfactual;
  corpus_health: CorpusHealth;
  reliability_memo: ReliabilityMemo;
}

export interface ExtractedPostmortem {
  id: string;
  raw_text: string;
  date: string;
  severity: Severity;
  services: string[];
  root_cause_family: string;
  contributing_factors: string[];
  time_to_detect_minutes: number | null;
  time_to_resolve_minutes: number | null;
  has_five_whys: boolean;
  five_whys_fifth_answer: string | null;
  action_items: Array<{ text: string; completed: boolean }>;
  blast_radius: string;
  summary: string;
}
