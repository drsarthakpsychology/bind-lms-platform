import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { createHash } from "node:crypto";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "./data";
import { opdStepMissing } from "./engine/guard";

/**
 * One change at a time to a batch's OPD days.
 *
 * Approve, Take back and the schedule's own repair read the days, change them and remember what
 * they changed. Two at the same moment would each see half of the other's change and a student
 * could lose a day for good. So each takes the batch's lock first: ONE row in clinic_opd_events
 * with a fixed id (the primary key lets only one in), deleted when done. A lock left behind by a
 * server that stopped is taken over after STALE_MS.
 *
 * Taking it again inside is free. Before the history table exists there is no lock (nothing is
 * remembered then either).
 */
const held = new AsyncLocalStorage<ReadonlySet<string>>();
const STALE_MS = 90_000;
const STEP_MS = 200;
const TRIES = 100;
type Err = { code?: string; message?: string } | null;

/** The same input always gives the same id (a valid uuid). */
export function fixedId(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
const lockId = (cohortId: string) => fixedId("opd-days-lock", cohortId);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const LOCK_BUSY = "Another change to this batch's OPD days is being saved. Try again in a moment.";

/** Runs `work` while nobody else changes this batch's OPD days. Refuses in plain words when the other one takes too long. */
export async function withDaysLock<T>(db: Db, cohortId: string, work: () => Promise<T>, tries = TRIES): Promise<T> {
  const mine = held.getStore() ?? new Set<string>();
  if (mine.has(cohortId)) return work();
  const id = lockId(cohortId);
  const token = crypto.randomUUID();
  let got = false;
  for (let i = 0; i < tries && !got; i++) {
    const at = new Date().toISOString();
    const { error } = (await db.from("clinic_opd_events").insert({ id, cohort_id: cohortId, user_id: null, entity: "cohort", action: "saving", auto: true, actor: null, reason: token, facts: {}, created_at: at, notified_at: at, emailed_at: at, email_key: "none" })) as { error: Err };
    if (!error) got = true;
    else if (error.code !== "23505") {
      if (opdStepMissing(error)) return work();
      throw new ApiFail("server_error", "The change could not be started. Try again.");
    } else {
      const other = ((await db.from("clinic_opd_events").select("reason, created_at").eq("id", id).maybeSingle()) as { data: { reason: string | null; created_at: string } | null }).data;
      if (other && Date.now() - Date.parse(other.created_at) > STALE_MS) await db.from("clinic_opd_events").delete().eq("id", id).eq("reason", other.reason);
      else await sleep(STEP_MS);
    }
  }
  if (!got) throw new ApiFail("conflict", LOCK_BUSY);
  try {
    return await held.run(new Set([...mine, cohortId]), work);
  } finally {
    const r = (await db.from("clinic_opd_events").delete().eq("id", id).eq("reason", token)) as { error: Err };
    if (r.error) console.error("opd days lock not released:", r.error.code, r.error.message);
  }
}
