import type { ExtractedPostmortem } from "@/types";

// In-memory session store. Replace with Supabase when persistence is needed.
const sessions = new Map<string, ExtractedPostmortem[]>();

export function sessionAdd(sessionId: string, pm: ExtractedPostmortem): void {
  const existing = sessions.get(sessionId) ?? [];
  sessions.set(sessionId, [...existing, pm]);
}

export function sessionGet(sessionId: string): ExtractedPostmortem[] {
  return sessions.get(sessionId) ?? [];
}

export function sessionClear(sessionId: string): void {
  sessions.delete(sessionId);
}
