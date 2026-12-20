import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { ClinicOpdApplyRefusal, ClinicOpdDayActionBody } from "@/lib/app-api/contract";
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
export async function adminDayAction(db: Db, body: ClinicOpdDayActionBody, actor: string, now: number): Promise<{ version: number; changed: number }> {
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
      args.p_delete.push(d.id);
      args.p_events.push({ ...base, action: "removed", assignment_id: d.id, from_date: d.date, from_batch: d.batch, facts: body.blockDate ? { blocked: true } : {} });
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
  if (body.action === "remove" && body.blockDate) {
    const blocked = softOpd(
      await db.from("clinic_opd_away").upsert({ cohort_id: cohortId, user_id: userId, date, kind: "blocked", reason, created_by: actor }, { onConflict: "cohort_id,user_id,date" }),
      null,
    );
    void blocked;
  }
  return { version: r.version ?? body.version + 1, changed: (r.inserted ?? 0) + (r.deleted ?? 0) + args.p_pin.length };
}
