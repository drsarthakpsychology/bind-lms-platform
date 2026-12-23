import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentApi } from "@/lib/auth/api-guard";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimitWrite } from "@/lib/rate-limit";
import { clientKey, insertOnce } from "@/lib/save/once";
import { authoredCoding } from "@/lib/practice/mse";
import { scoreMseAttemptServer, type MseAttemptCoding } from "@/lib/practice/mse-attempt";

export const runtime = "nodejs";

const payloadSchema = z.object({
  // Levels 1/2/4 carry a seed/db stimulus slug; Level 5 is session-based and
  // sends null (it references source_session_id instead).
  stimulus_id: z.string().min(1).nullable(),
  level: z.enum(["1", "2", "4", "5"]),
  domain: z.string().optional(),
  started_at: z.string().datetime({ offset: true }),
  completed_at: z.string().datetime({ offset: true }),
  // Ignored for scoring: the server re-derives score, expert and amber from
  // the raw answers (picked / labels / observations / fields) against the
  // stimulus's authoritative coding (kept so old clients still validate).
  score: z.number().min(0).max(1).optional(),
  tags: z.array(z.string()).optional(),
  labels: z.array(z.string()).optional(),
  observations: z.number().int().min(0).optional(),
  word_count: z.number().int().min(0).optional(),
  picked: z.array(z.string()).optional(),
  expert: z.array(z.string()).optional(),
  amber: z.array(z.string()).optional(),
  fields: z.record(z.string(), z.array(z.string())).optional(),
  source_session_id: z.string().uuid().optional(),
});

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * POST /api/practice/mse/attempt: persist a completed MSE level attempt.
 * The static seed stimuli (mse-* / obs-* / mse4-*) are upserted into
 * mse_stimuli keyed by slug (scripts/upsert-mse-stimuli.ts), so this resolves
 * the slug to the row uuid. Level 5 attempts (MSE from a live interview)
 * reference the sim session, not a stimulus, so stimulus_id stays null.
 * Owner-scoped; RLS on mse_attempts enforces it.
 */
export async function POST(req: Request) {
  const access = await requireStudentApi({ path: "/practice/mse", flag: "mse" });
  if (!access.ok) return access.response;
  const profile = access.profile;
  const user = profile;

  const allowed = await rateLimitWrite(`mse:attempt:${user.id}`, 60);
  if (!allowed) return NextResponse.json({ error: "slow down" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const admin = createAdminClient();

  // Level 5 attempts are session-based: no mse_stimulus row exists for them.
  const isSessionLevel = parsed.data.level === "5";

  // Resolve a seed slug (mse-1, obs-1, mse4-*), or an already-uuid id, to the
  // actual mse_stimuli row. The row also carries the authored expert_coding
  // the server scores against, so a client can never publish its own score
  // or its own expert/amber tags.
  let stimulusId: string | null = null;
  let coding: MseAttemptCoding | null = null;
  if (!isSessionLevel && parsed.data.stimulus_id) {
    const isUuid = UUID_RE.test(parsed.data.stimulus_id);
    const query = admin.from("mse_stimuli").select("id, slug, expert_coding");
    const { data: stimulus } = isUuid
      ? await query.eq("id", parsed.data.stimulus_id).maybeSingle()
      : await query.eq("slug", parsed.data.stimulus_id).maybeSingle();
    stimulusId = stimulus?.id ?? parsed.data.stimulus_id; // fall back; FK will catch if invalid
    const own = parsed.data.level === "2" ? authoredCoding((stimulus as { slug?: string } | null)?.slug ?? parsed.data.stimulus_id) : null;
    coding = own ?? ((stimulus?.expert_coding ?? null) as MseAttemptCoding | null);
  }

  // Score on the server only: the browser supplies the raw answers (picked,
  // labels, observations, fields), never the score or the expert/amber tags.
  const scored = scoreMseAttemptServer(
    parsed.data.level,
    coding,
    {
      observations: parsed.data.observations,
      labels: parsed.data.labels,
      picked: parsed.data.picked,
      wordCount: parsed.data.word_count,
      fields: parsed.data.fields,
    },
    parsed.data.score ?? null,
  );

  // The per-level detail (labels, observations, picked/expert/amber) rides in
  // the tags jsonb column; level/domain/window live in their own columns.
  // Written by the server only, for the signed-in student (2026_11_22_status.sql).
  // A phone retry of the same attempt is stored once (clientKey).
  const { error } = await insertOnce(admin, "mse_attempts", {
    user_id: user.id,
    stimulus_id: stimulusId,
    level: parsed.data.level,
    domain: parsed.data.domain ?? null,
    started_at: parsed.data.started_at,
    completed_at: parsed.data.completed_at,
    source_session_id: parsed.data.source_session_id ?? null,
    tags: {
      labels: parsed.data.labels ?? [],
      observations: parsed.data.observations ?? null,
      picked: parsed.data.picked ?? [],
      expert: scored.expert,
      amber: scored.amber,
    },
    score: scored.score,
  }, clientKey(req, body));

  if (error) {
    // If FK fails due to an unknown stimulus (not yet seeded), don't block the
    // student: an attempt is a check, not a test.
    if (error.code === "23503") {
      console.warn("[MSE attempt] FK violation on stimulus_id:", stimulusId);
      return NextResponse.json({ ok: true, warning: "stimulus not in DB; logged locally" });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
