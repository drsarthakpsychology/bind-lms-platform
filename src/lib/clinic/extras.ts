import "server-only";
import type {
  ClinicBatch,
  ClinicOpdDecideBody,
  ClinicOpdExtra,
  ClinicOpdExtraCreateBody,
  ClinicOpdExtraPatchBody,
  ClinicOpdExtraSlotView,
  ClinicOpdExtraWithView,
  ClinicOpdExtrasView,
  ClinicOpdInterestStatus,
  ClinicMyOpdExtras,
} from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { tableMissing } from "@/lib/app-api/devices";
import { assertSandbox, cohortStudents, fetchAll, must, requireCohort, studentCohort, todayOf, type Db } from "./data";
import { requireCan, type Who } from "./perm";
import { cohortCompleted, completedText } from "./engine/guard";
import { weekday } from "./time";
import type { OpdAssignmentRow } from "./opd-store";

/**
 * OPD extra / voluntary days. Extra days are additional exposure: students say
 * they are interested, the admin alone writes the actual day (via the database
 * functions clinic_opd_allocate_extra and clinic_opd_release_extra in
 * supabase/migrations_pending/2026_12_22_opd_extras.sql). Before that file is
 * pasted every read answers `ready: false` and every write answers 503.
 */

export const EXTRAS_NOT_READY = "Extra days are not switched on yet. They start once the extra days database update is run.";

/* ---------------------------------------------------------------- rows */

export type ExtraRow = {
  id: string;
  cohort_id: string;
  title: string;
  note: string | null;
  status: "draft" | "open" | "closed";
  created_by: string | null;
  created_at: string;
  published_at: string | null;
  closed_at: string | null;
  closed_by: string | null;
};
export type ExtraSlotRow = { extra_id: string; date: string; batch: ClinicBatch; capacity: number };
export type ExtraInterestRow = { extra_id: string; user_id: string; cohort_id: string; status: ClinicOpdInterestStatus; created_at: string; decided_by: string | null; decided_at: string | null };

type DbError = { code?: string; message?: string } | null | undefined;
type Res<T> = { data: T | null; error: DbError };

/** A table, column or function of the extras step is not in the database yet. */
function extrasStepMissing(e: DbError): boolean {
  if (!e) return false;
  if (tableMissing(e) || e.code === "42703" || e.code === "PGRST202" || e.code === "PGRST204" || e.code === "42883") return true;
  return /clinic_opd_extras|clinic_opd_extra_slots|clinic_opd_extra_interests|extra_cases_count|extra_id|clinic_opd_allocate_extra|clinic_opd_release_extra/.test(e.message ?? "") && /does not exist|schema cache|could not find/i.test(e.message ?? "");
}

/** The rows, or null when the extras step is not in the database yet. */
function softExtras<T>(r: Res<T>, fallback: T): T | null {
  if (r.error && extrasStepMissing(r.error)) return null;
  return must(r as { data: T | null; error: { code?: string; message?: string } | null }, fallback);
}

/** True once the extras database step is in. */
export async function extrasReady(db: Db): Promise<boolean> {
  const r = await db.from("clinic_opd_extras").select("id").limit(1);
  if (r.error && extrasStepMissing(r.error)) return false;
  must(r, null);
  return true;
}

/* --------------------------------------------------------- pure rules */

/** An extra-day case counts toward the required total unless the student was switched to "stay separate". */
export function countsTogether(extraCasesCount: boolean | null | undefined): boolean {
  return extraCasesCount !== false;
}

/** A slot has room for one more when its used count is below capacity. */
export function slotHasRoom(capacity: number, used: number): boolean {
  return used < capacity;
}

/** How many published extra days sit on one slot. */
export function usedOf(slot: { date: string; batch: ClinicBatch }, allocations: readonly { date: string; batch: ClinicBatch }[]): number {
  return allocations.filter((a) => a.date === slot.date && a.batch === slot.batch).length;
}

/** The interest status after a student toggles "I'm interested". A decided row never changes. */
export function studentInterest(current: ClinicOpdInterestStatus | null, interested: boolean): ClinicOpdInterestStatus | null {
  if (interested) return current && current !== "withdrawn" ? current : "interested";
  return current === "interested" ? "withdrawn" : null;
}

/** Why a student cannot be put on an extra slot, or ok. Mirrors clinic_opd_allocate_extra's checks. */
export type ExtraRefusal = "not_member" | "not_active" | "past" | "sunday" | "holiday" | "away" | "conflict" | "no_slot" | "full";

export function extraRefusal(input: {
  today: string;
  date: string;
  member: boolean;
  active: boolean;
  awayDates: ReadonlySet<string>;
  holidays: ReadonlySet<string>;
  hasDay: boolean;
  hasSlot: boolean;
  room: boolean;
}): ExtraRefusal | null {
  if (!input.member) return "not_member";
  if (!input.active) return "not_active";
  if (input.date < input.today) return "past";
  if (weekday(input.date) === 0) return "sunday";
  if (input.holidays.has(input.date)) return "holiday";
  if (input.awayDates.has(input.date)) return "away";
  if (input.hasDay) return "conflict";
  if (!input.hasSlot) return "no_slot";
  if (!input.room) return "full";
  return null;
}

/** The plain words for a refusal from the database function (or the pure helper above). */
export function refusalLine(reason: ExtraRefusal | string): string {
  switch (reason) {
    case "closed":
      return "That extra day is not open for allocating.";
    case "completed":
      return completedText(null);
    case "past":
      return "That date has passed.";
    case "sunday":
      return "Sunday is not an OPD day.";
    case "holiday":
      return "That date is a holiday.";
    case "not_member":
      return "That student is not in this cohort.";
    case "not_active":
      return "That student is not active in OPD.";
    case "away":
      return "That student is away on that date.";
    case "no_slot":
      return "That date and time is not offered.";
    case "full":
      return "That slot is full.";
    case "conflict":
      return "That student already has a day on that date.";
    case "logged":
      return "Cases are already logged for that day.";
    case "has_cases":
      return "That day already has counted cases.";
    case "attended":
      return "That student already came for that day.";
    case "not_extra":
      return "That is not an extra day.";
    case "not_published":
      return "That day is not published.";
    default:
      return "That did not work. Reload and try again.";
  }
}

/* ------------------------------------------------------------- reads */

/** Every extra of a cohort with its slots, interests and written days; null before the database step. */
export async function loadExtras(db: Db, cohortId: string): Promise<{ extras: ExtraRow[]; slots: ExtraSlotRow[]; interests: ExtraInterestRow[]; allocations: OpdAssignmentRow[] } | null> {
  const extras = softExtras(await db.from("clinic_opd_extras").select("*").eq("cohort_id", cohortId).order("created_at", { ascending: false }), [] as ExtraRow[]);
  if (extras === null) return null;
  const ids = extras.map((e) => e.id);
  let slots: ExtraSlotRow[] = [];
  let interests: ExtraInterestRow[] = [];
  let allocations: OpdAssignmentRow[] = [];
  if (ids.length) {
    [slots, interests, allocations] = await Promise.all([
      fetchAll<ExtraSlotRow>(() => db.from("clinic_opd_extra_slots").select("*").in("extra_id", ids)),
      fetchAll<ExtraInterestRow>(() => db.from("clinic_opd_extra_interests").select("*").in("extra_id", ids)),
      fetchAll<OpdAssignmentRow>(() => db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("kind", "extra").eq("state", "published").in("extra_id", ids)),
    ]);
  }
  return { extras, slots, interests, allocations };
}

function toExtra(row: ExtraRow): ClinicOpdExtra {
  return { id: row.id, cohortId: row.cohort_id, title: row.title, note: row.note, status: row.status, createdAt: row.created_at, publishedAt: row.published_at, closedAt: row.closed_at, createdBy: row.created_by };
}

function viewOf(data: { extras: ExtraRow[]; slots: ExtraSlotRow[]; interests: ExtraInterestRow[]; allocations: OpdAssignmentRow[] }): ClinicOpdExtraWithView[] {
  const slotOf = new Map<string, ExtraSlotRow[]>();
  for (const s of data.slots) slotOf.set(s.extra_id, [...(slotOf.get(s.extra_id) ?? []), s]);
  const interestOf = new Map<string, ExtraInterestRow[]>();
  for (const i of data.interests) interestOf.set(i.extra_id, [...(interestOf.get(i.extra_id) ?? []), i]);
  const allocOf = new Map<string, OpdAssignmentRow[]>();
  for (const a of data.allocations) allocOf.set(a.extra_id ?? "", [...(allocOf.get(a.extra_id ?? "") ?? []), a]);
  return data.extras.map((e) => {
    const slots: ClinicOpdExtraSlotView[] = (slotOf.get(e.id) ?? [])
      .slice()
      .sort((a, b) => `${a.date}|${a.batch}`.localeCompare(`${b.date}|${b.batch}`))
      .map((s) => ({ date: s.date, batch: s.batch, capacity: s.capacity, used: usedOf(s, allocOf.get(e.id) ?? []) }));
    const list = interestOf.get(e.id) ?? [];
    const interests = { interested: 0, accepted: 0, declined: 0, withdrawn: 0 };
    for (const i of list) interests[i.status]++;
    const allocations = (allocOf.get(e.id) ?? []).map((a) => ({ extraId: e.id, userId: a.user_id, assignmentId: a.id, date: a.date, batch: a.batch }));
    return { ...toExtra(e), slots, interests, allocations };
  });
}

/* ------------------------------------------------------- admin reads */

/** GET /clinic/admin/opd/extras: the opportunities, their slots and interests, and the cohort's students. */
export async function extrasAdmin(db: Db, who: Who, cohort: string | null | undefined): Promise<ClinicOpdExtrasView> {
  const ready = await extrasReady(db);
  const cohortId = await requireCohort(db, cohort).catch(() => null);
  if (!cohortId) return { v: 1, ready, cohortId: null, canWrite: false, extras: [], students: [] };
  if (!ready) return { v: 1, ready: false, cohortId, canWrite: false, extras: [], students: [] };
  const data = await loadExtras(db, cohortId);
  if (data === null) return { v: 1, ready: false, cohortId, canWrite: false, extras: [], students: [] };
  const people = await cohortStudents(db, cohortId);
  const canWrite = await canSchedule(db, who, cohortId);
  return { v: 1, ready: true, cohortId, canWrite, extras: viewOf(data), students: people.map((p) => ({ userId: p.userId, name: p.name, roll: p.roll })) };
}

async function canSchedule(db: Db, who: Who, cohortId: string): Promise<boolean> {
  try {
    await requireCan(db, who, "opd.schedule", cohortId);
    return true;
  } catch {
    return false;
  }
}

/** The check every admin write passes: the schedule permission, test mode, not completed. */
async function writable(db: Db, who: Who, cohortId: string): Promise<void> {
  await requireCan(db, who, "opd.schedule", cohortId);
  await assertSandbox([cohortId]);
  const c = await cohortCompleted(db, cohortId);
  if (c.completed) throw new ApiFail("conflict", completedText(c.name));
}

async function loadExtra(db: Db, id: string): Promise<ExtraRow> {
  const res = await db.from("clinic_opd_extras").select("*").eq("id", id).maybeSingle();
  if (res.error && extrasStepMissing(res.error)) throw new ApiFail("unavailable", EXTRAS_NOT_READY);
  const row = must(res, null as ExtraRow | null);
  if (!row) throw new ApiFail("not_found", "That extra day was not found.");
  return row;
}

/* ------------------------------------------------------- admin writes */

/** POST /clinic/admin/opd/extras (the body carries `slots`, unlike the older paid-cases body). */
export async function createExtra(db: Db, who: Who, body: ClinicOpdExtraCreateBody, actor: string, now: number): Promise<ClinicOpdExtrasView> {
  const cohortId = await requireCohort(db, body.cohortId);
  await writable(db, who, cohortId);
  const at = new Date(now).toISOString();
  const id = crypto.randomUUID();
  const ins = await db.from("clinic_opd_extras").insert({ id, cohort_id: cohortId, title: body.title.trim(), note: body.note?.trim() || null, status: "draft", created_by: actor, created_at: at }).select("*").maybeSingle();
  if (ins.error && extrasStepMissing(ins.error)) throw new ApiFail("unavailable", EXTRAS_NOT_READY);
  const row = must(ins, null as ExtraRow | null);
  if (!row) throw new ApiFail("server_error", "That extra day did not save. Reload and try again.");
  await replaceSlots(db, id, body.slots);
  return extrasAdmin(db, who, cohortId);
}

async function replaceSlots(db: Db, extraId: string, slots: readonly { date: string; batch: ClinicBatch; capacity: number }[]): Promise<void> {
  if (!slots.length) return;
  must(await db.from("clinic_opd_extra_slots").delete().eq("extra_id", extraId), null);
  must(await db.from("clinic_opd_extra_slots").insert(slots.map((s) => ({ extra_id: extraId, date: s.date, batch: s.batch, capacity: s.capacity }))), null);
}

/** PATCH /clinic/admin/opd/extras/:id { action: open | close | edit, ... } */
export async function patchExtra(db: Db, who: Who, id: string, body: ClinicOpdExtraPatchBody, actor: string, now: number): Promise<ClinicOpdExtrasView> {
  const row = await loadExtra(db, id);
  await writable(db, who, row.cohort_id);
  const at = new Date(now).toISOString();
  switch (body.action) {
    case "open": {
      if (row.status === "open") break;
      must(await db.from("clinic_opd_extras").update({ status: "open", published_at: row.published_at ?? at }).eq("id", id), null);
      break;
    }
    case "close": {
      if (row.status === "closed") break;
      if (row.status !== "open") throw new ApiFail("conflict", "Open the extra day first, then close it.");
      must(await db.from("clinic_opd_extras").update({ status: "closed", closed_at: at, closed_by: actor }).eq("id", id), null);
      break;
    }
    case "edit": {
      if (row.status === "open") throw new ApiFail("conflict", "Close the extra day first, then change it.");
      const patch: Record<string, unknown> = {};
      if (body.title !== undefined) patch.title = body.title.trim();
      if (body.note !== undefined) patch.note = body.note?.trim() || null;
      if (Object.keys(patch).length) must(await db.from("clinic_opd_extras").update(patch).eq("id", id), null);
      if (body.slots !== undefined) await replaceSlots(db, id, body.slots);
      break;
    }
  }
  return extrasAdmin(db, who, row.cohort_id);
}

type RpcResult = { data: unknown; error: DbError };

function rpcOf(db: Db, fn: string, args: Record<string, unknown>): Promise<RpcResult> {
  if (typeof db.rpc !== "function") return Promise.resolve({ data: null, error: { code: "PGRST202", message: `function ${fn} does not exist` } });
  return db.rpc(fn, args) as Promise<RpcResult>;
}

function allocateResult(res: RpcResult): { ok: true; assignmentId: string } {
  if (res.error) {
    if (extrasStepMissing(res.error)) throw new ApiFail("unavailable", EXTRAS_NOT_READY);
    console.error("clinic_opd_allocate_extra failed:", res.error.code, res.error.message);
    throw new ApiFail("server_error");
  }
  const d = (res.data ?? {}) as Record<string, unknown>;
  if (d.ok !== true) {
    const status = typeof d.status === "string" ? d.status : "error";
    const code = status === "not_found" ? "not_found" : status === "conflict" || status === "full" || status === "closed" || status === "completed" ? "conflict" : "bad_request";
    throw new ApiFail(code, refusalLine(status));
  }
  return { ok: true, assignmentId: String(d.assignmentId ?? "") };
}

/** POST /clinic/admin/opd/extras/:id/allocate { userId, date, batch }: the admin writes an extra day. */
export async function allocateExtra(db: Db, who: Who, id: string, body: { userId: string; date: string; batch: ClinicBatch }, actor: string): Promise<ClinicOpdExtrasView> {
  const row = await loadExtra(db, id);
  await writable(db, who, row.cohort_id);
  allocateResult(await rpcOf(db, "clinic_opd_allocate_extra", { p_extra: id, p_user: body.userId, p_date: body.date, p_batch: body.batch, p_actor: actor }));
  return extrasAdmin(db, who, row.cohort_id);
}

/** POST /clinic/admin/opd/extras/:id/release { assignmentId }: take an extra day back. */
export async function releaseExtra(db: Db, who: Who, id: string, body: { assignmentId: string }, actor: string): Promise<ClinicOpdExtrasView> {
  const row = await loadExtra(db, id);
  await writable(db, who, row.cohort_id);
  const res = await rpcOf(db, "clinic_opd_release_extra", { p_assignment: body.assignmentId, p_actor: actor });
  if (res.error) {
    if (extrasStepMissing(res.error)) throw new ApiFail("unavailable", EXTRAS_NOT_READY);
    console.error("clinic_opd_release_extra failed:", res.error.code, res.error.message);
    throw new ApiFail("server_error");
  }
  const d = (res.data ?? {}) as Record<string, unknown>;
  if (d.ok !== true) {
    const status = typeof d.status === "string" ? d.status : "error";
    const code = status === "not_found" ? "not_found" : status === "conflict" || status === "logged" || status === "has_cases" || status === "attended" || status === "not_extra" || status === "not_published" ? "conflict" : "bad_request";
    throw new ApiFail(code, refusalLine(status));
  }
  return extrasAdmin(db, who, row.cohort_id);
}

/** POST /clinic/admin/opd/extras/:id/decide { userId, decision }: accept or decline a student's interest. */
export async function decideExtra(db: Db, who: Who, id: string, body: ClinicOpdDecideBody, actor: string, now: number): Promise<ClinicOpdExtrasView> {
  const row = await loadExtra(db, id);
  await writable(db, who, row.cohort_id);
  const status: ClinicOpdInterestStatus = body.decision === "accept" ? "accepted" : "declined";
  const at = new Date(now).toISOString();
  must(
    await db.from("clinic_opd_extra_interests").upsert({ extra_id: id, user_id: body.userId, cohort_id: row.cohort_id, status, decided_by: actor, decided_at: at, created_at: at }, { onConflict: "extra_id,user_id" }),
    null,
  );
  return extrasAdmin(db, who, row.cohort_id);
}

/* ------------------------------------------------------- student side */

/** GET /clinic/opd/extras: open opportunities, my interest, and my written extra days. */
export async function myExtras(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicMyOpdExtras> {
  const ready = await extrasReady(db);
  const c = await studentCohort(db, userId, cohort);
  if (!c) return { v: 1, ready, cohortId: null, opportunities: [] };
  if (!ready) return { v: 1, ready: false, cohortId: c.cohortId, opportunities: [] };
  const data = await loadExtras(db, c.cohortId);
  if (data === null) return { v: 1, ready: false, cohortId: c.cohortId, opportunities: [] };
  const today = todayOf(now);
  const opportunities = data.extras
    .filter((e) => e.status === "open")
    .map((e) => {
      const slots: ClinicOpdExtraSlotView[] = data.slots
        .filter((s) => s.extra_id === e.id)
        .sort((a, b) => `${a.date}|${a.batch}`.localeCompare(`${b.date}|${b.batch}`))
        .map((s) => ({ date: s.date, batch: s.batch, capacity: s.capacity, used: usedOf(s, data.allocations.filter((a) => a.extra_id === e.id)) }));
      const mine = data.interests.find((i) => i.extra_id === e.id && i.user_id === userId) ?? null;
      const myDays = data.allocations
        .filter((a) => a.extra_id === e.id && a.user_id === userId && a.date >= today)
        .map((a) => ({ assignmentId: a.id, date: a.date, batch: a.batch }))
        .sort((a, b) => `${a.date}|${a.batch}`.localeCompare(`${b.date}|${b.batch}`));
      return { id: e.id, title: e.title, note: e.note, status: e.status, myInterest: mine?.status ?? null, slots, myDays };
    });
  return { v: 1, ready: true, cohortId: c.cohortId, opportunities };
}

/** PUT /clinic/opd/extras/:id/interest { interested }: say I'm interested, or take it back. */
export async function setInterest(db: Db, userId: string, id: string, interested: boolean, now: number): Promise<ClinicMyOpdExtras> {
  const row = await loadExtra(db, id);
  const c = await studentCohort(db, userId, row.cohort_id);
  if (!c) throw new ApiFail("forbidden", "You are not in a cohort yet.");
  if (row.status !== "open") throw new ApiFail("conflict", "That extra day is closed.");
  const at = new Date(now).toISOString();
  const have = must(await db.from("clinic_opd_extra_interests").select("status").eq("extra_id", id).eq("user_id", userId).maybeSingle(), null as { status: ClinicOpdInterestStatus } | null);
  const next = studentInterest(have?.status ?? null, interested);
  if (next === "interested") {
    must(await db.from("clinic_opd_extra_interests").upsert({ extra_id: id, user_id: userId, cohort_id: row.cohort_id, status: "interested", created_at: at, decided_by: null, decided_at: null }, { onConflict: "extra_id,user_id" }), null);
  } else if (next === "withdrawn") {
    must(await db.from("clinic_opd_extra_interests").update({ status: "withdrawn", decided_by: null, decided_at: null }).eq("extra_id", id).eq("user_id", userId), null);
  }
  return myExtras(db, userId, row.cohort_id, now);
}
