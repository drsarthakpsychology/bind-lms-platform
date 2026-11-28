import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentApi } from "@/lib/auth/api-guard";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimitWrite } from "@/lib/rate-limit";
import { clientKey, insertOnce } from "@/lib/save/once";
import { FORMULATION_CASES } from "@/lib/practice/formulation-cases";

export const runtime = "nodejs";

const sortedFactorSchema = z.object({
  factorId: z.string().min(1),
  bucket: z.enum(["presenting", "predisposing", "precipitating", "perpetuating", "protective", "distractor"]).nullable(),
});

const schema = z.object({
  // Seed case slug (e.g. "form-1") for stages 1-3; null for Stage 4 (own
  // transcript), which references source_sim_session_id instead.
  case_id: z.string().min(1).nullable(),
  case_title: z.string().optional(),
  source_sim_session_id: z.string().uuid().optional(),
  sorted_factors: z.array(sortedFactorSchema),
  narrative: z.string(),
  diff: z.object({
    missing: z.array(z.string()),
    present: z.array(z.string()),
  }),
  score: z.number().min(0).max(1).optional(),
  started_at: z.string().datetime({ offset: true }),
  completed_at: z.string().datetime({ offset: true }),
});

/**
 * POST /api/practice/formulation/attempt: persist a completed Formulation
 * Forge pass. The seed case (static SEED_FORMULATION) is upserted into
 * formulation_cases keyed by slug on first write, so the FK resolves without
 * a separate seeding pass. Own-transcript attempts (Stage 4) are session-
 * based: case_id null, source_sim_session_id set. Owner-scoped; RLS on
 * formulation_attempts enforces it.
 */
export async function POST(req: Request) {
  const access = await requireStudentApi({ path: "/practice/formulation", flag: "formulation" });
  if (!access.ok) return access.response;
  const profile = access.profile;
  const user = profile;

  const allowed = await rateLimitWrite(`formulation:attempt:${user.id}`, 60);
  if (!allowed) return NextResponse.json({ error: "slow down" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const admin = createAdminClient();

  // Resolve the seed case slug → uuid; upsert the case row on first write so
  // the FK has a real target (the Forge runs on static content).
  let caseId: string | null = null;
  if (parsed.data.case_id) {
    const { data: existing } = await admin
      .from("formulation_cases")
      .select("id")
      .eq("slug", parsed.data.case_id)
      .maybeSingle();
    // Only the Forge's own cases may be created, under the server's title:
    // a student cannot publish a new case or rename one.
    const known = FORMULATION_CASES.find((c) => c.id === parsed.data.case_id);
    if (existing) {
      caseId = existing.id;
    } else if (!known) {
      return NextResponse.json({ error: "unknown case" }, { status: 404 });
    } else {
      const { data: created } = await admin
        .from("formulation_cases")
        .insert({
          slug: known.id,
          title: known.title,
          prompt: "Sort the factors into the 5P grid. Leave distractors out.",
          factors: [],
          distractors: [],
          model_answer: {},
          status: "published",
        })
        .select("id")
        .single();
      caseId = created?.id ?? parsed.data.case_id; // fall back; FK will catch if invalid
    }
  }

  // Written by the server only, for the signed-in student (2026_11_22_status.sql).
  // A phone retry of the same attempt is stored once (clientKey).
  const { error } = await insertOnce(admin, "formulation_attempts", {
    user_id: user.id,
    case_id: caseId,
    source_sim_session_id: parsed.data.source_sim_session_id ?? null,
    sorted_factors: parsed.data.sorted_factors,
    narrative: parsed.data.narrative,
    diff: parsed.data.diff,
    score: parsed.data.score ?? null,
    status: "complete",
    started_at: parsed.data.started_at,
    completed_at: parsed.data.completed_at,
  }, clientKey(req, body));

  if (error) {
    if (error.code === "23503") {
      console.warn("[Formulation attempt] FK violation on case_id:", caseId);
      return NextResponse.json({ ok: true, warning: "case not in DB; logged locally" });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
