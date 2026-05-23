import { NextRequest, NextResponse } from "next/server";
import { extractPostmortem } from "@/lib/claude";
import { sessionAdd, sessionGet } from "@/lib/session-store";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  const { ok, remaining } = checkRateLimit(ip);

  if (!ok) {
    return NextResponse.json(
      { error: "Rate limit reached. Try again in an hour." },
      { status: 429 }
    );
  }

  let body: { text?: string; sessionId?: string; index?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { text, sessionId, index = 1 } = body;

  if (!text || typeof text !== "string" || text.trim().length < 50) {
    return NextResponse.json(
      { error: "text must be at least 50 characters" },
      { status: 400 }
    );
  }

  if (!sessionId || typeof sessionId !== "string") {
    return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "API key not configured. Set ANTHROPIC_API_KEY in .env.local" },
      { status: 503 }
    );
  }

  try {
    const existing = sessionGet(sessionId);
    const pm = await extractPostmortem(text, existing.length + index);
    sessionAdd(sessionId, pm);

    return NextResponse.json(
      { postmortem: pm, remaining },
      { status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Extraction failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
