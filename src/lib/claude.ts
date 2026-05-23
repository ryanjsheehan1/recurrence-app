import Anthropic from "@anthropic-ai/sdk";
import type { ExtractedPostmortem, Analysis, Severity } from "@/types";

function getClient(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set");
  return new Anthropic({ apiKey: key });
}

// ── Extraction ────────────────────────────────────────────────────────────────

const EXTRACT_SYSTEM = `You are a reliability intelligence system that extracts structured data from postmortem documents.

Given a postmortem document (markdown or plain text), extract structured fields and return ONLY a valid JSON object — no commentary, no markdown fences, just the raw JSON.

The JSON must match this schema exactly:
{
  "id": string,                          // short slug like "PM-001"
  "raw_text": string,                    // full original text, unchanged
  "date": string,                        // ISO date YYYY-MM-DD of the incident
  "severity": "SEV-1" | "SEV-2" | "SEV-3",
  "services": string[],                  // service/system names affected
  "root_cause_family": string,           // 1-2 sentences: the failure mode family, not the specific incident
  "contributing_factors": string[],      // factors that contributed
  "time_to_detect_minutes": number | null,
  "time_to_resolve_minutes": number | null,
  "has_five_whys": boolean,
  "five_whys_fifth_answer": string | null,  // the final "why" answer if Five Whys present
  "action_items": [{"text": string, "completed": boolean}],
  "blast_radius": string,               // 1 sentence: scope of customer/business impact
  "summary": string                     // 1-2 sentences: what happened
}

Rules:
- Only include information explicitly stated in the document
- If a field cannot be determined, use null for nullable fields or empty array for arrays
- For severity: infer from P0/P1/SEV-1/SEV-2 language, or from impact description
- For root_cause_family: describe the failure MODE (e.g. "Configuration change without integration testing"), not the specific incident
- Be conservative: "we suspect" does not mean "confirmed"`;

export async function extractPostmortem(
  text: string,
  index: number
): Promise<ExtractedPostmortem> {
  const client = getClient();

  const msg = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2048,
    system: EXTRACT_SYSTEM,
    messages: [
      {
        role: "user",
        content: `Extract structured data from this postmortem. Use id "PM-${String(index).padStart(3, "0")}".\n\n${text}`,
      },
    ],
  });

  const raw = (msg.content[0] as { type: string; text: string }).text.trim();
  const json = JSON.parse(raw) as ExtractedPostmortem;
  json.raw_text = text;
  return json;
}

// ── Pattern Analysis ──────────────────────────────────────────────────────────

const ANALYZE_SYSTEM = `You are a reliability intelligence system that analyzes a corpus of postmortem data to identify recurring failure patterns.

Given a list of extracted postmortems as JSON, identify recurring patterns and produce a structured analysis. Return ONLY valid JSON — no commentary, no markdown fences.

A "pattern" is 2 or more incidents sharing the same underlying root cause family — the same type of failure, even if surface manifestations differ.

The JSON must match this schema:
{
  "company": string,                    // infer from postmortems or use "Your Organization"
  "corpus_window": {
    "start": string,                    // ISO date of earliest incident
    "end": string                       // ISO date of latest incident
  },
  "summary": {
    "incidents_total": number,
    "incidents_in_patterns": number,
    "incidents_one_off": number,
    "sev1_count": number,
    "sev1_in_patterns": number,
    "sev1_one_off": number,
    "headline": string,                 // e.g. "Three recurring patterns account for 11 of 14 incidents."
    "subhead": string                   // 1-2 sentence description of the key finding
  },
  "timeline": [
    {
      "id": string,
      "date": string,
      "severity": "SEV-1" | "SEV-2" | "SEV-3",
      "pattern": string | null          // pattern letter "A", "B", "C" or null for one-off
    }
  ],
  "patterns": [
    {
      "id": string,                     // "A", "B", "C", etc.
      "name": string,                   // short name e.g. "Config-change cascades"
      "short": string,                  // 3-5 word description
      "count": number,
      "ids": string[],                  // incident IDs in this pattern
      "first": string,                  // ISO date of first incident
      "last": string,                   // ISO date of last incident
      "severity": {"SEV-1": number, "SEV-2": number, "SEV-3": number},
      "confidence": number,             // 0.0-1.0 confidence this is a real pattern
      "trend": "accelerating" | "steady" | "declining",
      "root_cause": string,             // 2-3 sentence root cause analysis
      "convergent_fifth_why": null,
      "services": {},                   // record of service name → incident count
      "shared_signals": string[],       // 3-5 signals all incidents share
      "actions": [
        {
          "title": string,
          "basis": string,              // why this action addresses the root cause
          "impact": string             // what incidents it would prevent
        }
      ]
    }
  ],
  "one_offs": [
    {
      "id": string,
      "summary": string,
      "severity": "SEV-1" | "SEV-2" | "SEV-3",
      "date": string
    }
  ],
  "counterfactual": {
    "headline": string,
    "moments": [
      {
        "as_of": string,               // ISO date when pattern would have been flagged
        "trigger": string,             // what triggered the alert
        "alert": string,               // what Recurrence would have surfaced
        "recommendation": string,      // what it would have recommended
        "prevented": string[]          // incident IDs that would have been prevented
      }
    ],
    "summary": string,
    "honest_caveat": string           // always include: "Whether the engineering organization would have acted on those escalations is a separate question. Recurrence surfaces patterns. It does not fix culture."
  },
  "corpus_health": {
    "score": number,                  // 0-100 based on postmortem quality
    "postmortem_count": number,
    "five_whys_coverage": number,     // count with five whys
    "five_whys_pct": number,          // percentage
    "detection_time_coverage": number, // count with detection time
    "action_item_completion_pct": number,
    "sev1_five_whys_pct": number,
    "assessment": "Strong" | "Moderate" | "Weak",
    "gaps": string[]                  // 2-4 specific gaps found
  },
  "reliability_memo": {
    "period": string,                 // e.g. "Jan – Dec 2025"
    "prepared_for": string,           // "VP Engineering"
    "executive_summary": string,      // 3-4 sentences, key findings
    "sections": [
      {
        "title": string,
        "content": string
      }
    ],
    "recommended_investments": [
      {
        "title": string,
        "rationale": string,
        "impact": string
      }
    ],
    "closing": string
  }
}`;

export async function analyzeCorpus(
  postmortems: ExtractedPostmortem[],
  company?: string
): Promise<Analysis> {
  const client = getClient();

  const corpusJson = JSON.stringify(
    postmortems.map((pm) => ({
      id: pm.id,
      date: pm.date,
      severity: pm.severity,
      services: pm.services,
      root_cause_family: pm.root_cause_family,
      contributing_factors: pm.contributing_factors,
      time_to_detect_minutes: pm.time_to_detect_minutes,
      has_five_whys: pm.has_five_whys,
      five_whys_fifth_answer: pm.five_whys_fifth_answer,
      action_items: pm.action_items,
      blast_radius: pm.blast_radius,
      summary: pm.summary,
    })),
    null,
    2
  );

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 8192,
    system: ANALYZE_SYSTEM,
    messages: [
      {
        role: "user",
        content: `Analyze this corpus of ${postmortems.length} postmortems${company ? ` from ${company}` : ""}. Identify all recurring patterns.\n\n${corpusJson}`,
      },
    ],
  });

  const raw = (msg.content[0] as { type: string; text: string }).text.trim();
  // Strip markdown code fences if Claude includes them despite instructions
  const cleaned = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  return JSON.parse(cleaned) as Analysis;
}
