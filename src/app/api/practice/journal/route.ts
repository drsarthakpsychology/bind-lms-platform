import { NextResponse } from "next/server";
import { requireStudentApi } from "@/lib/auth/api-guard";
import { isSupportVisit, JOURNAL_PRIVATE } from "@/lib/auth/support-visit";
import { createClient } from "@/lib/supabase/server";
import { rateLimitWrite } from "@/lib/rate-limit";
import { journalEntrySchema, saveJournalEntry } from "@/lib/journal/server";

export const runtime = "nodejs";

/**
 * POST /api/practice/journal: save a journal entry. Owner-only RLS. Sent twice
 * with the same id, it is one entry.
 */
export async function POST(req: Request) {
  const supabase = await createClient();
  const access = await requireStudentApi({ path: "/reflect", flag: "journal" });
  if (!access.ok) return access.response;
  if (await isSupportVisit()) return NextResponse.json({ error: JOURNAL_PRIVATE }, { status: 403 });
  const profile = access.profile;
  const user = profile;

  const allowed = await rateLimitWrite(`journal:${user.id}`, 30);
  if (!allowed) return NextResponse.json({ error: "slow down" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = journalEntrySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const id = await saveJournalEntry(supabase, user.id, parsed.data);
  if (!id) return NextResponse.json({ error: "not saved" }, { status: 500 });
  return NextResponse.json({ id });
}
