import type { Analysis } from "@/types";

export const LATTICE_ANALYSIS: Analysis = {
  company: "Lattice",
  corpus_window: { start: "2025-05-01", end: "2025-12-21" },
  summary: {
    incidents_total: 18,
    incidents_in_patterns: 13,
    incidents_one_off: 5,
    sev1_count: 4,
    sev1_in_patterns: 4,
    sev1_one_off: 0,
    headline: "Three recurring failure patterns account for 13 of 18 incidents.",
    subhead:
      "Each pattern was documented across multiple postmortems but never surfaced as a pattern. The convergence is visible only when reading the corpus as a corpus.",
  },
  timeline: [
    { id: "PM-001", date: "2025-05-14", severity: "SEV-2", pattern: "A" },
    { id: "PM-002", date: "2025-05-22", severity: "SEV-3", pattern: null },
    { id: "PM-003", date: "2025-06-08", severity: "SEV-1", pattern: "C" },
    { id: "PM-004", date: "2025-06-19", severity: "SEV-2", pattern: "B" },
    { id: "PM-005", date: "2025-07-03", severity: "SEV-2", pattern: null },
    { id: "PM-006", date: "2025-07-12", severity: "SEV-2", pattern: "C" },
    { id: "PM-007", date: "2025-07-28", severity: "SEV-3", pattern: "A" },
    { id: "PM-008", date: "2025-08-04", severity: "SEV-2", pattern: null },
    { id: "PM-009", date: "2025-08-17", severity: "SEV-2", pattern: "B" },
    { id: "PM-010", date: "2025-08-31", severity: "SEV-1", pattern: "C" },
    { id: "PM-011", date: "2025-09-10", severity: "SEV-3", pattern: null },
    { id: "PM-012", date: "2025-09-22", severity: "SEV-2", pattern: "A" },
    { id: "PM-013", date: "2025-10-05", severity: "SEV-2", pattern: "C" },
    { id: "PM-014", date: "2025-10-19", severity: "SEV-3", pattern: null },
    { id: "PM-015", date: "2025-11-02", severity: "SEV-2", pattern: "B" },
    { id: "PM-016", date: "2025-11-23", severity: "SEV-1", pattern: "C" },
    { id: "PM-017", date: "2025-12-08", severity: "SEV-2", pattern: "A" },
    { id: "PM-018", date: "2025-12-21", severity: "SEV-1", pattern: "A+C" },
  ],
  patterns: [
    {
      id: "A",
      name: "Config-change cascades through pos-integration",
      short: "POS adapter cascades",
      count: 5,
      ids: ["PM-001", "PM-007", "PM-012", "PM-017", "PM-018"],
      first: "2025-05-14",
      last: "2025-12-21",
      severity: { "SEV-1": 1, "SEV-2": 3, "SEV-3": 1 },
      confidence: 0.92,
      trend: "accelerating",
      root_cause:
        "Changes to retailer-specific adapters in pos-integration are tested against a single mock POS fixture rather than against real retailer behavior. Each retailer's POS has idiosyncratic response patterns that diverge from the mock. Adapter changes pass internal tests, then fail in production for the specific retailer whose behavior was unmodeled.",
      convergent_fifth_why: {
        headline:
          "Every Pattern A incident's fifth-level “why” converges on the same organizational failure.",
        sub: "Retailer-specific integration test infrastructure has been repeatedly recommended in postmortems. It has never been funded.",
        items: [
          {
            id: "PM-001",
            date: "May 14",
            quote:
              "We don’t have integration test infrastructure that runs against real retailer POS systems. Building it has been in the backlog for over a year.",
          },
          {
            id: "PM-007",
            date: "Jul 28",
            quote: "Same root issue as PM-001 in May.",
          },
          {
            id: "PM-017",
            date: "Dec 8",
            quote:
              "This is the fourth postmortem this year recommending we build it. The recommendation has not been funded.",
          },
          {
            id: "PM-018",
            date: "Dec 21",
            quote:
              "This is a question for engineering leadership, not for this postmortem.",
          },
        ],
      },
      services: {
        "pos-integration": 5,
        "inventory-sync": 5,
        "catalog-service": 5,
      },
      shared_signals: [
        "All incidents involve a retailer-specific adapter change within 72 hours prior.",
        "All surface as customer-facing inventory issues, not internal alerting.",
        "Time-to-detect averages 61 minutes vs. corpus median of 19 minutes.",
        "Four of five action-item recommendations for integration tests remain incomplete.",
      ],
      actions: [
        {
          title: "Fund retailer-specific integration test infrastructure",
          basis: "Recommended in 4 of 5 Pattern A postmortems; never funded.",
          impact: "Would have prevented or shortened 3 of 5 Pattern A incidents.",
        },
        {
          title: "Add per-retailer inventory-freshness anomaly monitoring",
          basis: "Mentioned as in-progress in PM-012; status unclear as of PM-017.",
          impact: "Reduces time-to-detect from hours to minutes.",
        },
      ],
    },
    {
      id: "C",
      name: "Feature-flag dependencies cascade during high-traffic windows",
      short: "Flag dependency failures",
      count: 5,
      ids: ["PM-003", "PM-006", "PM-010", "PM-013", "PM-016", "PM-018"],
      first: "2025-06-08",
      last: "2025-11-23",
      severity: { "SEV-1": 3, "SEV-2": 2, "SEV-3": 0 },
      confidence: 0.94,
      trend: "accelerating",
      root_cause:
        "Feature flags have implicit dependencies on other flags. These dependencies are documented in team wikis but not enforced in code. Engineers promoting flags don’t know all dependencies. Engineers rolling back unrelated flags don’t know which dependent flags they break.",
      convergent_fifth_why: {
        headline:
          "Every Pattern C incident’s fifth-level “why” converges on the same unfunded platform work.",
        sub: "Flag-dependency validation has been an open platform ticket for nine months. It has been deprioritized every quarter.",
        items: [
          {
            id: "PM-003",
            date: "Jun 8",
            quote:
              "The feature-flag service doesn’t validate dependencies between flags. Building that validation has been an open platform ticket since at least last quarter.",
          },
          {
            id: "PM-010",
            date: "Aug 31",
            quote:
              "Same root issue as PM-003 in June and PM-006 in July.",
          },
          {
            id: "PM-013",
            date: "Oct 5",
            quote:
              "The work to build it has been deprioritized in every quarterly planning cycle since at least March.",
          },
          {
            id: "PM-016",
            date: "Nov 23",
            quote:
              "We don’t have a good answer to this question. That is the actual incident.",
          },
        ],
      },
      temporal: {
        headline:
          "Pattern C incidents disproportionately occur on weekends and at peak-traffic windows.",
        weekend: 4,
        weekday: 1,
        peak: 5,
        offpeak: 0,
        interpretation:
          "Flag misconfigurations are latent during low traffic. Incidents trigger when traffic volume exposes the misconfiguration. Flags promoted Friday afternoon detonate Sunday evening.",
      },
      services: {
        "feature-flags": 5,
        "cart-service": 2,
        "notifications-service": 2,
        "pricing-service": 1,
        "assignment-service": 1,
        "catalog-service": 1,
      },
      shared_signals: [
        "All incidents involve two or more flags with an undeclared dependency.",
        "All have a flag at 100% while a required companion is at a different rollout %.",
        "Four of five occur on weekends or holiday evenings.",
        "Every Pattern C postmortem recommends flag-dependency validation; none have been completed.",
      ],
      actions: [
        {
          title: "Build flag-dependency validation; block promotion above lowest-rollout dependency",
          basis: "Recommended in all 5 Pattern C postmortems.",
          impact: "Would have prevented all 5 Pattern C incidents.",
        },
        {
          title: "Block flag promotions above 25% outside business hours",
          basis: "4 of 5 incidents detonated on weekends after Friday promotions.",
          impact: "Pattern catches 24–48 hours earlier when on-call response is faster.",
        },
      ],
    },
    {
      id: "B",
      name: "Shared database connection pool contention",
      short: "DB connection storms",
      count: 3,
      ids: ["PM-004", "PM-009", "PM-015"],
      first: "2025-06-19",
      last: "2025-11-02",
      severity: { "SEV-1": 0, "SEV-2": 3, "SEV-3": 0 },
      confidence: 0.81,
      trend: "steady",
      root_cause:
        "Multiple services share a single primary Postgres connection pool with no per-service reservation. When any service deploys with elevated replica counts, or runs an unscheduled batch job, it can exhaust the pool and starve unrelated services. The cause and the effect live in different services.",
      temporal_correlation: {
        headline:
          "The cause and the effect are separated in the service graph but adjacent in time.",
        sub: "Catching this requires temporal correlation across the corpus. No two incidents have the same victim or cause service — which is why this pattern is invisible from any individual postmortem.",
        pairs: [
          {
            victim: "cart-service",
            cause: "assignment-service (deploy)",
            gap: "6 min",
            incident: "PM-004",
          },
          {
            victim: "payments-service",
            cause: "analytics-pipeline (backfill)",
            gap: "4 min",
            incident: "PM-009",
          },
          {
            victim: "consumer-api",
            cause: "payments-service (deploy)",
            gap: "8 min",
            incident: "PM-015",
          },
        ],
      },
      convergent_fifth_why: null,
      services: {
        "consumer-api": 1,
        "cart-service": 1,
        "payments-service": 2,
        "assignment-service": 1,
        "analytics-pipeline": 1,
      },
      shared_signals: [
        "All involve services sharing the primary Postgres connection pool.",
        "Each has a different victim service — invisible from same-service postmortem review.",
        "Each has a triggering event in a different service 4–8 minutes before the latency spike.",
        "Diagnosis time exceeded resolution time in all three incidents.",
      ],
      actions: [
        {
          title: "Move toward per-service connection isolation or fair-share allocation",
          basis: "Recommended in PM-015; architectural discussion scheduled and rescheduled twice.",
          impact: "Would prevent cause/effect propagation across services.",
        },
        {
          title: "Add cross-service database load dashboard with deploy/batch overlays",
          basis: "Each incident’s diagnosis would have been dramatically faster.",
          impact: "Reduces time-to-resolve from 38–75 minutes to under 15 minutes.",
        },
      ],
    },
  ],
  one_offs: [
    {
      id: "PM-002",
      summary: "Memory leak in tracking-service from Redis library upgrade",
      severity: "SEV-3",
      date: "2025-05-22",
    },
    {
      id: "PM-005",
      summary: "Stripe third-party outage",
      severity: "SEV-2",
      date: "2025-07-03",
    },
    {
      id: "PM-008",
      summary: "Stale ML predictions from misconfigured cache TTL",
      severity: "SEV-2",
      date: "2025-08-04",
    },
    {
      id: "PM-011",
      summary: "Certificate rotation didn’t propagate to one AZ",
      severity: "SEV-3",
      date: "2025-09-10",
    },
    {
      id: "PM-014",
      summary: "AWS us-west-2 brief AZ networking degradation",
      severity: "SEV-3",
      date: "2025-10-19",
    },
  ],
  counterfactual: {
    headline:
      "If Recurrence had been deployed at the start of this corpus, it would have surfaced Pattern A as a recurring failure family by July 28 — five months before the Christmas catastrophe.",
    moments: [
      {
        as_of: "2025-07-28",
        trigger: "PM-007",
        alert:
          "Pattern detected: 2 incidents in pos-integration involving retailer adapter changes within 11 weeks. Both involved silent inventory issues caught by customer-facing symptoms. Both action items recommend retailer integration testing.",
        recommendation:
          "Escalate retailer integration test infrastructure to Q3 priority. Implement inventory-freshness monitoring per retailer in the interim.",
        prevented: ["PM-012", "PM-017", "PM-018 (Pattern A contribution)"],
      },
      {
        as_of: "2025-08-31",
        trigger: "PM-010",
        alert:
          "Pattern detected: 3 incidents involving feature-flag dependencies, all on weekends or peak-traffic windows. All SEV-1 or SEV-2. All converge on flag-dependency validation as the unfunded root fix.",
        recommendation:
          "Block feature-flag promotions above 25% outside business hours until flag-dependency validation ships. Fund flag-dependency validation as P0 platform work.",
        prevented: ["PM-013", "PM-016", "PM-018 (Pattern C contribution)"],
      },
      {
        as_of: "2025-11-02",
        trigger: "PM-015",
        alert:
          "Pattern detected: 3 incidents over 4 months involving shared database connection pool contention. Different victim services, different cause services, same underlying architectural issue.",
        recommendation:
          "Add cross-service database load dashboard with deploy/batch-job overlays. Schedule architectural decision on per-service connection isolation.",
        prevented: [],
      },
    ],
    summary:
      "By December 21, Recurrence would have escalated retailer integration testing five months earlier, flag-dependency validation four months earlier, and connection pool isolation seven weeks earlier.",
    honest_caveat:
      "Whether the engineering organization would have acted on those escalations is a separate question. Recurrence surfaces patterns. It does not fix culture.",
  },
  corpus_health: {
    score: 68,
    postmortem_count: 18,
    five_whys_coverage: 9,
    five_whys_pct: 50,
    detection_time_coverage: 18,
    action_item_completion_pct: 22,
    sev1_five_whys_pct: 100,
    assessment: "Moderate",
    gaps: [
      "Only 50% of postmortems include structured Five Whys — SEV-2 and SEV-3 coverage is inconsistent.",
      "Action item completion rate is low (22%). Items are assigned but not tracked to resolution.",
      "Root cause classification is informal. Terms like 'deploy issue' and 'database issue' describe symptoms, not causes — which complicates pattern clustering.",
      "Pattern B incidents lack structured analysis depth despite recurring at the same rate as Patterns A and C.",
    ],
  },
  reliability_memo: {
    period: "May – December 2025",
    prepared_for: "VP Engineering",
    executive_summary:
      "Three recurring failure patterns account for 13 of 18 incidents over the past eight months. All four SEV-1 incidents this year were pattern incidents — none were genuine one-offs. The Christmas catastrophe (PM-018) was the direct result of two unaddressed patterns compounding on the highest-traffic day of the year. The prevention investments that would have stopped it were recommended in postmortems as early as May.",
    sections: [
      {
        title: "Pattern A: POS Adapter Cascades",
        content:
          "Five incidents over eight months, accelerating. Every incident traced to retailer-specific adapter changes tested against a single internal mock rather than real retailer POS behavior. The pattern was noted explicitly by the on-call engineer as early as PM-007 (July). Four postmortems recommended the same fix. None of those recommendations were funded. PM-018 (Christmas) was the fifth recurrence — and the most severe.",
      },
      {
        title: "Pattern C: Feature-Flag Dependency Failures",
        content:
          "Five incidents including three SEV-1s, with a clear temporal signature: four of five detonated on weekends or holiday evenings after flags were promoted on Friday afternoon. The root cause — flags with dependencies that are documented but not enforced in code — was identified in the first incident (PM-003, June). The platform ticket to fix it was open for nine months. PM-016 (Thanksgiving) and PM-018 (Christmas) are what nine months of deferral looks like.",
      },
      {
        title: "Pattern B: Database Connection Storms",
        content:
          "Three incidents over five months, steady. Harder to see because the cause and the effect live in different services — when one service deploys with elevated replica counts, it exhausts the shared Postgres connection pool and starves unrelated services. Each incident presented as a latency problem in a service that had done nothing wrong. Diagnosis took longer than resolution in all three cases because there is no cross-service visibility into connection pool utilization.",
      },
    ],
    recommended_investments: [
      {
        title: "Retailer integration test infrastructure (Pattern A)",
        rationale:
          "Recommended in four consecutive postmortems. The fix is well-understood and scoped: integration tests covering real behavior from the top-10 retailers by order volume.",
        impact:
          "Would have prevented or shortened at least three of the five Pattern A incidents, including PM-018's catalog failure component.",
      },
      {
        title: "Flag-dependency validation in the feature-flag service (Pattern C)",
        rationale:
          "An open platform ticket for nine months. The implementation is not architecturally complex — block any flag from being promoted above its lowest-rollout dependency.",
        impact:
          "Would have prevented all five Pattern C incidents, including the Thanksgiving and Christmas SEV-1s.",
      },
      {
        title: "Cross-service connection pool dashboard (Pattern B)",
        rationale:
          "Not a fix to the underlying architecture — a diagnostic tool that makes the pattern visible in real time so the next incident is caught in minutes rather than after the deployment completes.",
        impact:
          "Reduces average Pattern B time-to-resolve from 58 minutes to under 15.",
      },
    ],
    closing:
      "The postmortems were written. The patterns were documented, in some cases by engineers who explicitly named the recurrence. What was missing was a system that read the corpus as a corpus — and made the convergence visible before the Christmas incident made it undeniable.",
  },
};

export const PATTERN_COLOR: Record<string, string> = {
  A: "#8c3a2a",
  B: "#2d5959",
  C: "#a86028",
  "A+C": "#5e2419",
  null: "#b8ada0",
};

export const SEV_COLOR: Record<string, string> = {
  "SEV-1": "#8c3a2a",
  "SEV-2": "#c47750",
  "SEV-3": "#9da89e",
};

export const SEV_HEIGHT: Record<string, number> = {
  "SEV-1": 56,
  "SEV-2": 40,
  "SEV-3": 24,
};
