import { NextRequest, NextResponse } from "next/server";
import { analyzeCorpus } from "@/lib/claude";
import { sessionGet, sessionClear } from "@/lib/session-store";
import type { ExtractedPostmortem } from "@/types";

export async function POST(req: NextRequest) {
  let body: { sessionId?: string; postmortems?: ExtractedPostmortem[]; company?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { sessionId, postmortems: bodyPms, company } = body;

  // Accept postmortems either from session store or directly in request body
  let postmortems: ExtractedPostmortem[] = [];
  if (bodyPms && Array.isArray(bodyPms)) {
    postmortems = bodyPms;
  } else if (sessionId) {
    postmortems = sessionGet(sessionId);
  }

  if (postmortems.length < 2) {
    return NextResponse.json(
      { error: "Need at least 2 postmortems to identify patterns" },
      { status: 400 }
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "API key not configured. Set ANTHROPIC_API_KEY in .env.local" },
      { status: 503 }
    );
  }

  try {
    const analysis = await analyzeCorpus(postmortems, company);

    // Clean up session after successful analysis
    if (sessionId) sessionClear(sessionId);

    return NextResponse.json({ analysis }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
