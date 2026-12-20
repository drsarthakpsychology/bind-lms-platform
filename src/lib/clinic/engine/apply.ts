import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { ClinicOpdApplyRefusal, ClinicOpdDayActionBody, ClinicOpdDayUndo } from "@/lib/app-api/contract";
import { must, type Db } from "../data";
import type { ApplyArgs } from "../opd-store";
import { localDate, weekday } from "../time";
import { completedText, opdSettingsRaw, OPD_NOT_READY, opdStepMissing, cohortCompleted, softOpd } from "./guard";

/**
 * The one write path for OPD days: the database function clinic_opd_apply
 * (supabase/migrations_pending/2026_12_20_opd_adaptive.sql). One cohort, one
 * transaction, under a per-cohort lock, with the seats counted again inside it.
 * Planner runs and admin edits both go through here; admin edits never call
 * the planner first, so they work whatever the planner's state.
 */

export type ApplyStatus = "applied" | "stale" | "refused" | "conflict" | "over_seats" | "completed" | "no_settings" | "engine_off" | "not_ready" | "error";

export type ApplyResult = {
  ok: boolean;
  status: ApplyStatus;
  version?: number;
  rows?: { id?: string; user_id?: string; date?: string; batch?: "morning" | "evening"; why?: string }[];
  sessions?: { date: string; batch: "morning" | "evening"; used: number; seats: number }[];
  inserted?: number;
  deleted?: number;
  message?: string;
};

/** Any call of clinic_opd_apply. Never throws for a refusal; "not_ready" before the update. */
export async function callApply(db: Db, args: ApplyArgs | AdminApplyArgs): Promise<ApplyResult> {
  if (typeof db.rpc !== "function") return { ok: false, status: "not_ready" };
  const r = (await db.rpc("clinic_opd_apply", args as unknown as Record<string, unknown>)) as { data: unknown; error: { code?: string; message?: string } | null };
  if (r.error) {
    if (opdStepMissing(r.error)) return { ok: false, status: "not_ready" };
    console.error("clinic_opd_apply failed:", r.error.code, r.error.message);
    return { ok: false, status: "error", message: r.error.message ?? "error" };
  }
  const d = (r.data ?? {}) as Record<string, unknown>;
  const status = (typeof d.status === "string" ? d.status : "error") as ApplyStatus;
  return {
    ok: d.ok === true,
    status,
    version: typeof d.version === "number" ? d.version : undefined,
    rows: Array.isArray(d.rows) ? (d.rows as ApplyResult["rows"]) : undefined,
    sessions: Array.isArray(d.sessions) ? (d.sessions as ApplyResult["sessions"]) : undefined,
    inserted: typeof d.inserted === "number" ? d.inserted : undefined,
    deleted: typeof d.deleted === "number" ? d.deleted : undefined,
  };
}

/** Arguments of clinic_opd_apply for an admin edit. */
export type AdminApplyArgs = {
  p_cohort: string;
  p_version: number;
  p_origin: "admin";
  p_actor: string;
  p_run: null;
  p_delete: string[];
  p_insert: { user_id: string; date: string; batch: "morning" | "evening"; pinned?: boolean }[];
  p_pin: { id: string; pinned: boolean }[];
  p_events: Record<string, unknown>[];
  p_allow_over: boolean;
  p_input_hash: null;
  p_dirty_seen: null;
  p_mark_dirty: string;
};

const WHY: Record<string, string> = {
  not_found: "That OPD day was not found. Reload and try again.",
  not_published: "That OPD day is not published.",
  past: "Past OPD days stay as they were.",
  logged: "This day has a case log, so it stays.",
  has_cases: "This day has cases counted, so it stays.",
  attended: "The student came that day, so it stays.",
  protected: "This day is fixed by an admin.",
  bad_row: "Pick a date and morning or evening.",
  not_member: "This student is not in this cohort.",
  sunday: "There is no OPD on Sundays.",
  holiday: "That date is a holiday.",
  event_not_member: "This student is not in this cohort.",
};

/** A refused admin edit as an error with plain words and the details (ClinicOpdApplyRefusal). */
export function refusalError(r: ApplyResult, cohortName: string | null): ApiFail {
  const details: ClinicOpdApplyRefusal = {
    status: r.status as ClinicOpdApplyRefusal["status"],
    ...(r.rows ? { rows: r.rows.map((x) => ({ id: x.id, userId: x.user_id, date: x.date, batch: x.batch, why: x.why ?? "refused" })) } : {}),
    ...(r.sessions ? { sessions: r.sessions } : {}),
    ...(r.version !== undefined ? { version: r.version } : {}),
  };
  switch (r.status) {
    case "not_ready":
      return new ApiFail("unavailable", OPD_NOT_READY);
    case "stale":
      return new ApiFail("conflict", "The schedule just changed. Reload and try again.", details);
    case "over_seats":
      return new ApiFail("conflict", "This session is full. Confirm to add the student anyway.", details);
    case "conflict":
      return new ApiFail("conflict", "This student already has an OPD day on that date.", details);
    case "completed":
      return new ApiFail("conflict", completedText(cohortName), details);
    case "no_settings":
      return new ApiFail("conflict", "Set up OPD for this cohort first: seats and dates.", details);
    case "refused":
      return new ApiFail("conflict", WHY[r.rows?.[0]?.why ?? ""] ?? "That change is not allowed.", details);
    default:
      return new ApiFail("server_error", "The change was not saved. Nothing was changed. Try again.");
  }
}

type DayRow = { id: string; user_id: string; date: string; batch: "morning" | "evening"; pinned?: boolean | null; origin?: string | null };

async function dayOf(db: Db, cohortId: string, userId: string, date: string, batch: string): Promise<DayRow | null> {
  const rows = must(await db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("user_id", userId).eq("state", "published").eq("date", date), [] as DayRow[]);
  return rows.find((r) => r.batch === batch) ?? rows[0] ?? null;
}

/**
 * An admin's change to one student's OPD days: add, remove, move, pin, unpin,
 * fill (add on a free seat too close to fill by itself). Written with
 * origin "admin" (the planner never moves it), one history row with the reason,
 * and the cohort marked for re-planning. The caller has checked the permission.
 */
export async function adminDayAction(db: Db, body: ClinicOpdDayActionBody, actor: string, now: number): Promise<{ version: number; changed: number; undo?: ClinicOpdDayUndo | null; note?: string }> {
  const { cohortId, userId, date, batch } = body;
  const raw = await opdSettingsRaw(db, cohortId);
  if (!raw) throw new ApiFail("unavailable", OPD_NOT_READY);
  const c = await cohortCompleted(db, cohortId);
  if (c.completed) throw new ApiFail("conflict", completedText(c.name));
  const reason = body.reason?.trim().slice(0, 500) || null;
  // Someone no longer in the cohort: their leftover days can still be removed (the history row then names no member).
  const member = must(await db.from("cohort_members").select("user_id").eq("cohort_id", cohortId).eq("user_id", userId), [] as { user_id: string }[]).length > 0;
  const base = { user_id: member ? userId : null, entity: "assignment", auto: false, counts_to_budget: false, forced: false, reason, facts: {} };
  const args: AdminApplyArgs = {
    p_cohort: cohortId,
    p_version: body.version,
    p_origin: "admin",
    p_actor: actor,
    p_run: null,
    p_delete: [],
    p_insert: [],
    p_pin: [],
    p_events: [],
    p_allow_over: Boolean(body.allowOver),
    p_input_hash: null,
    p_dirty_seen: null,
    p_mark_dirty: "admin_edit",
  };
  const today = localDate(now);
  let removed: DayRow | null = null;
  let awayBefore: AwayRow | null = null;
  const needDay = async () => {
    const d = await dayOf(db, cohortId, userId, date, batch);
    if (!d) throw new ApiFail("not_found", "That OPD day was not found. Reload and try again.");
    return d;
  };
  switch (body.action) {
    case "add":
    case "fill": {
      if (date < today) throw new ApiFail("bad_request", "Pick today or a later day.", { fields: ["date"] });
      if (weekday(date) === 0) throw new ApiFail("bad_request", "There is no OPD on Sundays.", { fields: ["date"] });
      args.p_insert.push({ user_id: userId, date, batch });
      args.p_events.push({ ...base, action: "added", to_date: date, to_batch: batch, facts: { by: body.action } });
      break;
    }
    case "remove": {
      const d = await needDay();
      removed = d;
      if (body.blockDate) awayBefore = await awayRowOf(db, cohortId, userId, d.date);
      args.p_delete.push(d.id);
      args.p_events.push({
        ...base,
        action: "removed",
        assignment_id: d.id,
        from_date: d.date,
        from_batch: d.batch,
        facts: body.blockDate ? { blocked: true, ...(awayBefore?.kind === "away" ? { replacedAway: { reason: awayBefore.reason ?? null, createdBy: awayBefore.created_by ?? null } } : {}) } : {},
      });
      break;
    }
    case "restore": {
      // Undo of a remove: the same day back with its own pin and origin, and the block it made taken away.
      const r = body.restore;
      if (!r || r.userId !== userId || r.date !== date || r.batch !== batch) throw new ApiFail("bad_request", "This undo does not match the day. Reload and change it by hand.");
      if (date < today) throw new ApiFail("bad_request", "This day has passed, so it cannot be put back.", { fields: ["date"] });
      if (weekday(date) === 0) throw new ApiFail("bad_request", "There is no OPD on Sundays.", { fields: ["date"] });
      args.p_insert.push({ user_id: userId, date, batch, pinned: r.pinned });
      args.p_events.push({ ...base, action: "added", to_date: date, to_batch: batch, facts: { by: "undo", origin: r.origin } });
      args.p_allow_over = true;
      break;
    }
    case "move": {
      const to = body.toDate ?? date;
      const toBatch = body.toBatch ?? batch;
      if (to === date && toBatch === batch) throw new ApiFail("bad_request", "Pick a different day or time of day.", { fields: ["toDate"] });
      if (to < today) throw new ApiFail("bad_request", "Pick today or a later day.", { fields: ["toDate"] });
      if (weekday(to) === 0) throw new ApiFail("bad_request", "There is no OPD on Sundays.", { fields: ["toDate"] });
      const d = await needDay();
      args.p_delete.push(d.id);
      args.p_insert.push({ user_id: userId, date: to, batch: toBatch, pinned: Boolean(d.pinned) });
      args.p_events.push({ ...base, action: "moved", from_date: d.date, from_batch: d.batch, to_date: to, to_batch: toBatch, facts: { fromId: d.id } });
      break;
    }
    case "pin":
    case "unpin": {
      const d = await needDay();
      const pinned = body.action === "pin";
      if (Boolean(d.pinned) === pinned) return { version: Number(raw.plan_version ?? 0), changed: 0 };
      args.p_pin.push({ id: d.id, pinned });
      args.p_events.push({ ...base, action: pinned ? "pinned" : "unpinned", assignment_id: d.id, from_date: d.date, from_batch: d.batch, to_date: d.date, to_batch: d.batch });
      break;
    }
  }
  const r = await callApply(db, args);
  if (!r.ok) throw refusalError(r, c.name);
  const version = r.version ?? body.version + 1;
  const changed = (r.inserted ?? 0) + (r.deleted ?? 0) + args.p_pin.length;
  if (body.action === "restore" && body.restore) {
    const note = await restoreAfter(db, cohortId, userId, date, batch, body.restore, actor);
    return { version, changed, undo: null, ...(note ? { note } : {}) };
  }
  let blockMade = false;
  if (body.action === "remove" && body.blockDate) {
    // A block on a date the student marked away themselves keeps that mark in the history and in the undo.
    if (awayBefore?.kind !== "blocked") {
      const res = await db.from("clinic_opd_away").upsert({ cohort_id: cohortId, user_id: userId, date, kind: "blocked", reason, created_by: actor }, { onConflict: "cohort_id,user_id,date" });
      blockMade = !(res as { error?: unknown }).error;
    }
  }
  if (body.action === "remove" && removed) {
    const undo: ClinicOpdDayUndo = {
      userId,
      date: removed.date,
      batch: removed.batch,
      pinned: Boolean(removed.pinned),
      origin: originOf(removed.origin),
      unblock: blockMade,
      awayBefore: blockMade && awayBefore?.kind === "away" ? { reason: awayBefore.reason ?? null, createdBy: awayBefore.created_by ?? null } : null,
    };
    return { version, changed, undo };
  }
  return { version, changed };
}

type AwayRow = { kind: "away" | "blocked"; reason?: string | null; created_by?: string | null };

async function awayRowOf(db: Db, cohortId: string, userId: string, date: string): Promise<AwayRow | null> {
  const r = await db.from("clinic_opd_away").select("kind, reason, created_by").eq("cohort_id", cohortId).eq("user_id", userId).eq("date", date).maybeSingle();
  const row = softOpd(r as never, null as AwayRow | null);
  // A copy: the block written next must not change what was there before.
  return row ? { kind: row.kind, reason: row.reason ?? null, created_by: row.created_by ?? null } : null;
}

const ORIGINS = ["legacy", "round", "engine", "admin"] as const;
const originOf = (o: string | null | undefined): ClinicOpdDayUndo["origin"] => (ORIGINS as readonly string[]).includes(o ?? "") ? (o as ClinicOpdDayUndo["origin"]) : "admin";

export const RESTORE_NOTES = {
  origin: "Day put back. It now counts as set by hand, so the planner will not move it.",
  block: "Day put back; the blocked date could not be cleared. Remove it in Details only staff see.",
  away: "Day put back; the student's own away mark could not be put back. Add it in Details only staff see.",
} as const;

/**
 * After a restore was written (origin admin, the original pin): give the day back its own origin,
 * remove the block the remove made, and put back the student's own away mark it replaced. What was
 * blocked and replaced is read from the history the remove wrote, never from the browser. Answers
 * a plain line when a follow-up step did not work (the day itself is back either way).
 */
async function restoreAfter(db: Db, cohortId: string, userId: string, date: string, batch: string, r: ClinicOpdDayUndo, actor: string): Promise<string | null> {
  const notes: string[] = [];
  const failed = (res: unknown) => Boolean((res as { error?: unknown } | null)?.error);
  if (r.origin !== "admin") {
    const res = await db.from("clinic_opd_assignments").update({ origin: r.origin }).eq("cohort_id", cohortId).eq("user_id", userId).eq("date", date).eq("batch", batch).eq("state", "published").eq("origin", "admin");
    if (failed(res)) notes.push(RESTORE_NOTES.origin);
  }
  if (r.unblock) {
    // The remove's own history row says whether it made the block and whose away mark it replaced.
    const ev = (await db.from("clinic_opd_events").select("facts, created_at").eq("cohort_id", cohortId).eq("user_id", userId).eq("action", "removed").eq("from_date", date).order("created_at", { ascending: false }).limit(1)) as { data: { facts?: Record<string, unknown> | null }[] | null; error: unknown };
    const facts = (ev.data?.[0]?.facts ?? null) as { blocked?: boolean; replacedAway?: { reason?: string | null; createdBy?: string | null } } | null;
    if (failed(ev) || !facts?.blocked) {
      notes.push(RESTORE_NOTES.block);
    } else {
      const del = await db.from("clinic_opd_away").delete().eq("cohort_id", cohortId).eq("user_id", userId).eq("date", date).eq("kind", "blocked");
      if (failed(del)) notes.push(RESTORE_NOTES.block);
      else if (facts.replacedAway) {
        const put = await db
          .from("clinic_opd_away")
          .upsert({ cohort_id: cohortId, user_id: userId, date, kind: "away", reason: facts.replacedAway.reason ?? null, created_by: facts.replacedAway.createdBy ?? actor }, { onConflict: "cohort_id,user_id,date" });
        if (failed(put)) notes.push(RESTORE_NOTES.away);
      }
    }
  }
  return notes.length ? notes.join(" ") : null;
}
