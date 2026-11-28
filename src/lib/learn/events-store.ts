import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { skillFromPath } from "@/lib/learn/model/skills";
import { recordAttempts } from "@/lib/learn/model/server";
import { attemptsFromEvents } from "@/lib/learn/model/events";
import { withRetry } from "@/lib/save/retry";
import { clientIdMissing } from "@/lib/save/once";

const event = z.object({
  type: z.enum(["widget", "game", "term", "level"]),
  kind: z.string().max(40),
  ok: z.boolean().optional(),
  score: z.number().min(0).max(1).optional(),
  prompt: z.string().max(200).optional(),
  skill: z.string().max(80).optional(),
  item: z.string().max(120).optional(),
  ms: z.number().int().min(0).max(3_600_000).optional(),
  /** Multiple choice only: what was picked and the right answer (feeds mix-ups; not stored in learn_events). */
  chosen: z.string().max(200).optional(),
  correct: z.string().max(200).optional(),
  at: z.string().datetime(),
});
export const learnEventsSchema = z.object({ events: z.array(event).max(50), path: z.string().max(300) });
export type LearnEventsBody = z.infer<typeof learnEventsSchema>;

/**
 * Store a batch of learning events for one student and feed the ones with a
 * result into the student model. Shared by /api/learn/events and /api/save.
 * Returns "ok", "retry" (the database did not take them) or "drop".
 *
 * `key`: the queued save's id (the outbox keeps it across retries). Each
 * event is stored under `<key>:<n>`, so a batch sent again after a lost answer
 * is stored once and fed to the model once. Without a key, or before the
 * client_id column exists (2026_11_28_integrity.sql), they are stored as before.
 */
export async function storeLearnEvents(userId: string, body: LearnEventsBody, key?: string | null): Promise<"ok" | "retry" | "drop"> {
  if (!body.events.length) return "ok";
  const fallbackSkill = skillFromPath(body.path);
  const rows = body.events.map((e) => ({
    user_id: userId,
    type: e.type,
    kind: e.kind,
    ok: e.ok ?? null,
    score: e.score ?? (e.ok === undefined ? null : e.ok ? 1 : 0),
    skill: e.skill ?? fallbackSkill,
    item: e.item ?? null,
    prompt: e.prompt ?? null,
    ms: e.ms ?? null,
    path: body.path.split("?")[0],
    created_at: e.at,
  }));
  let db: ReturnType<typeof createAdminClient>;
  try {
    db = createAdminClient();
  } catch {
    return "drop";
  }
  // Which of the events are new (all of them, unless a key shows some were stored before).
  let fresh: number[] = rows.map((_, i) => i);
  let { error } = key
    ? await (async () => {
        const keyed = rows.map((r, i) => ({ ...r, client_id: `${key}:${i}` }));
        const r = await withRetry(() => db.from("learn_events").upsert(keyed, { onConflict: "user_id,client_id", ignoreDuplicates: true }).select("client_id"));
        if (!r.error) {
          const stored = new Set(((r.data ?? []) as { client_id: string | null }[]).map((x) => x.client_id));
          fresh = fresh.filter((i) => stored.has(`${key}:${i}`));
        }
        return r;
      })()
    : await withRetry(() => db.from("learn_events").insert(rows));
  // The column (or its unique index, 42P10) is not there yet: store as before.
  if (key && error && (clientIdMissing(error) || error.code === "42P10")) ({ error } = await withRetry(() => db.from("learn_events").insert(rows)));
  if (error) {
    console.error("storeLearnEvents: learn_events write failed:", error.code, error.message);
    return "retry";
  }
  const attempts = attemptsFromEvents(
    fresh.map((i) => rows[i]!),
    fresh.map((i) => body.events[i]!),
  );
  if (attempts.length) await recordAttempts(userId, attempts);
  return "ok";
}
