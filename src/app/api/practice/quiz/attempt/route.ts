import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentApi } from "@/lib/auth/api-guard";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimitWrite } from "@/lib/rate-limit";
import { clientKey, insertOnce } from "@/lib/save/once";

export const runtime = "nodejs";

const schema = z.object({
  itemId: z.string().min(1).max(100),
  chosen: z.number().int(),
  correct: z.boolean(),
});

/**
 * POST /api/practice/quiz/attempt: persist one quiz answer on reveal so
 * /admin/triage can surface low-confidence quiz areas (per item, per user).
 * Written with the server key for the signed-in student only, rate-limited; failures are silent (a check, not a test).
 */
export async function POST(req: Request) {
  const access = await requireStudentApi();
  if (!access.ok) return access.response;
  const profile = access.profile;
  const user = profile;

  const allowed = await rateLimitWrite(`quiz:attempt:${user.id}`, 120);
  if (!allowed) return NextResponse.json({ error: "slow down" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  // Written by the server only: students cannot add their own attempts directly (2026_11_22_status.sql).
  // A phone retry of the same answer is stored once (clientKey).
  const { error } = await insertOnce(createAdminClient(), "quiz_attempts", {
    user_id: user.id,
    item_id: parsed.data.itemId,
    chosen: parsed.data.chosen,
    correct: parsed.data.correct,
  }, clientKey(req, body));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
