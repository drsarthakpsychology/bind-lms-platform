import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { activePushTargets, dropPushTokens } from "./devices";
import { loadPrefsMany, type PushKind } from "./prefs";
import { postBatch, type ExpoMessage } from "./push-expo";
import { keepTickets } from "./push-receipts";

/**
 * Phone pushes that Expo did not take are kept here and sent again by the
 * cron (every 10 minutes, with the reminders), up to MAX_TRIES times, then
 * given up. Table: public.push_retry
 * (supabase/migrations_pending/2026_12_19_idempotency_and_job_runs.sql).
 * Before that step nothing is kept and nothing is retried (as before).
 *
 * Never the same notice twice:
 *   - only sends Expo clearly did not take are retried (push-expo.ts);
 *     a send that timed out is kept as "unsure" for the record and never
 *     sent again;
 *   - a row is claimed (waiting to sending, in one guarded update) before it
 *     is sent, so two cron runs at once cannot both send it;
 *   - a row whose retry stops half way stays "sending" and is not picked up
 *     again.
 * Never to the wrong person: at retry time each message goes out only if its
 * phone is still the active phone of the student it was written for, and
 * only if that student still has phone alerts (of that kind) switched on.
 * The bell notice itself is written before any push, so a push that is given
 * up loses only the phone alert, never the message.
 */
export const PUSH_RETRY_TABLE = "push_retry";
/** Retries after the first failed send. */
export const MAX_TRIES = 3;
/** A notice older than this is not worth a late phone alert ("session in 30 minutes"). */
export const MAX_AGE_MS = 60 * 60_000;
/** A reminder is about one moment ("Class in 30 minutes"): after this it would say the wrong thing. */
export const REMINDER_MAX_AGE_MS = 15 * 60_000;
/** Soonest a failed send is tried again. */
export const RETRY_GAP_MS = 5 * 60_000;
const ROWS_PER_RUN = 20;

type Db = ReturnType<typeof createAdminClient>;
type Fetch = typeof fetch;
type DbError = { code?: string; message?: string } | null | undefined;
type Row = { id: string; kind: string; messages: ExpoMessage[] | null; users: Record<string, string> | null; attempts: number; created_at: string };

function admin(): Db | null {
  try {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : null;
  } catch {
    return null;
  }
}

export function pushRetryTableMissing(e: DbError): boolean {
  if (!e) return false;
  return e.code === "42P01" || e.code === "PGRST205" || (/push_retry/.test(e.message ?? "") && /does not exist|schema cache|could not find/i.test(e.message ?? ""));
}

/**
 * Keep a batch that was not sent. `retry: false` keeps it for the record only
 * (a send that may have gone through). Never throws.
 */
export async function recordFailedPush(
  input: { kind: string; messages: readonly ExpoMessage[]; userOf: ReadonlyMap<string, string>; why: string; retry: boolean },
  given?: Db | null,
  now = Date.now(),
): Promise<void> {
  if (!input.messages.length) return;
  const db = given === undefined ? admin() : given;
  if (!db) return;
  try {
    const users: Record<string, string> = {};
    for (const m of input.messages) {
      const u = input.userOf.get(m.to);
      if (u) users[m.to] = u;
    }
    const at = new Date(now).toISOString();
    const { error } = await db.from(PUSH_RETRY_TABLE).insert({
      kind: input.kind,
      messages: input.messages,
      users,
      status: input.retry ? "waiting" : "unsure",
      attempts: 0,
      reason: input.why.slice(0, 200),
      created_at: at,
      updated_at: at,
      next_at: new Date(now + RETRY_GAP_MS).toISOString(),
    });
    if (error && !pushRetryTableMissing(error)) console.warn("push retry: failed send not kept:", error.code, error.message);
  } catch {
    /* a lost record must never break the notice */
  }
}

export type RetryReport = { ready: boolean; tried: number; sent: number; waiting: number; gaveUp: number; unsure: number };

/** Send again what waits. Called by the cron. Never throws. */
export async function retryFailedPushes(opts: { db?: Db | null; fetchImpl?: Fetch; now?: number; targets?: typeof activePushTargets; prefs?: typeof loadPrefsMany } = {}): Promise<RetryReport> {
  const report: RetryReport = { ready: false, tried: 0, sent: 0, waiting: 0, gaveUp: 0, unsure: 0 };
  const db = opts.db === undefined ? admin() : opts.db;
  if (!db || process.env.APP_PUSH_DISABLED === "1") return report;
  const now = opts.now ?? Date.now();
  const at = new Date(now).toISOString();
  const targetsOf = opts.targets ?? activePushTargets;
  const prefsOf = opts.prefs ?? loadPrefsMany;
  try {
    const { data, error } = await db
      .from(PUSH_RETRY_TABLE)
      .select("id, kind, messages, users, attempts, created_at")
      .eq("status", "waiting")
      .lte("next_at", at)
      .order("created_at", { ascending: true })
      .limit(ROWS_PER_RUN);
    if (error) return report;
    report.ready = true;
    const set = (id: string, values: Record<string, unknown>) => db.from(PUSH_RETRY_TABLE).update({ ...values, updated_at: at }).eq("id", id).eq("status", "sending");
    for (const row of (data ?? []) as Row[]) {
      const attempts = (Number(row.attempts) || 0) + 1;
      // Claim it: only one run may send this row.
      const claim = await db.from(PUSH_RETRY_TABLE).update({ status: "sending", attempts, updated_at: at }).eq("id", row.id).eq("status", "waiting").eq("attempts", row.attempts).select("id");
      if (claim.error || (claim.data ?? []).length !== 1) continue;
      const giveUp = async (reason: string) => {
        report.gaveUp++;
        await set(row.id, { status: "gave_up", reason });
      };
      if (now - Date.parse(row.created_at) > (row.kind === "reminders" ? REMINDER_MAX_AGE_MS : MAX_AGE_MS)) {
        await giveUp("too old to send");
        continue;
      }
      // Each message only to the phone that is still the active phone of the student it was
      // written for (a phone that has since moved to someone else gets nothing).
      const users = row.users ?? {};
      const ids = [...new Set(Object.values(users))];
      const active = new Set((await targetsOf(ids)).map((t) => `${t.userId}|${t.token}`));
      const mine = (row.messages ?? []).filter((m) => m && typeof m.to === "string" && Boolean(users[m.to]) && active.has(`${users[m.to]}|${m.to}`));
      if (!mine.length) {
        await giveUp("no active phone");
        continue;
      }
      // Preferences as they are now, the same rule as the first send (push.ts buildMessages).
      const prefs = await prefsOf(ids);
      const kind = row.kind as PushKind;
      const messages = mine.filter((m) => {
        const p = prefs.get(users[m.to]!);
        return !(p && (!p.push || (kind !== "reminders" && !p[kind])));
      });
      if (!messages.length) {
        await giveUp("phone alerts off");
        continue;
      }
      report.tried++;
      const userOf = new Map(Object.entries(users));
      const out = await postBatch(messages, userOf, opts.fetchImpl ?? fetch);
      if (out.state === "unsure") {
        report.unsure++;
        await set(row.id, { status: "unsure", reason: out.why.slice(0, 200) });
        continue;
      }
      const left = out.state === "taken" ? out.again : messages;
      if (out.state === "taken") {
        report.sent += out.accepted;
        if (out.dead.length) await dropPushTokens(out.dead);
        await keepTickets(out.tickets.filter((t) => t.userId), db, now);
      }
      if (!left.length) {
        await set(row.id, { status: "sent", reason: null });
      } else if (attempts >= MAX_TRIES) {
        await giveUp(out.state === "refused" ? out.why.slice(0, 200) : "still refused");
      } else {
        report.waiting++;
        await set(row.id, { status: "waiting", messages: left, reason: out.state === "refused" ? out.why.slice(0, 200) : "MessageRateExceeded", next_at: new Date(now + RETRY_GAP_MS).toISOString() });
      }
    }
    return report;
  } catch (e) {
    console.warn("push retry failed:", e instanceof Error ? e.message : e);
    return report;
  }
}

export type PushRetryCounts = { ready: boolean; waiting: number; sent: number; gaveUp: number; unsure: number };

/** For an admin page later: what happened to failed sends in the last days. */
export async function loadPushRetryCounts(days = 7, given?: Db | null, now = Date.now()): Promise<PushRetryCounts> {
  const out: PushRetryCounts = { ready: false, waiting: 0, sent: 0, gaveUp: 0, unsure: 0 };
  const db = given === undefined ? admin() : given;
  if (!db) return out;
  try {
    const { data, error } = await db.from(PUSH_RETRY_TABLE).select("status").gte("created_at", new Date(now - days * 86_400_000).toISOString()).limit(1000);
    if (error) return out;
    out.ready = true;
    for (const r of (data ?? []) as { status: string }[]) {
      if (r.status === "waiting" || r.status === "sending") out.waiting++;
      else if (r.status === "sent") out.sent++;
      else if (r.status === "gave_up") out.gaveUp++;
      else if (r.status === "unsure") out.unsure++;
    }
    return out;
  } catch {
    return out;
  }
}

/** Housekeeping: rows older than 14 days. Never throws. */
export async function prunePushRetry(db: Db | null = admin(), now = Date.now()): Promise<{ ready: boolean; error?: string }> {
  if (!db) return { ready: false };
  try {
    const { error } = await db.from(PUSH_RETRY_TABLE).delete().lt("created_at", new Date(now - 14 * 86_400_000).toISOString());
    if (!error) return { ready: true };
    return pushRetryTableMissing(error) ? { ready: false } : { ready: true, error: error.message };
  } catch (e) {
    return { ready: true, error: e instanceof Error ? e.message : "failed" };
  }
}
