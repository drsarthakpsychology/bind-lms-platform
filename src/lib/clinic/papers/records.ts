import "server-only";
import type { AssignmentRow } from "../types";
import { z } from "zod";
import { tableMissing } from "@/lib/app-api/devices";
import { isHiddenAccount } from "@/lib/people/hidden";
import { isTestCohort } from "@/lib/test-mode/rules";
import { ApiFail } from "@/lib/app-api/respond";
import { assertSandbox, must, type Db } from "../data";
import { casesOnDay } from "../case-count";
import { paperDueOn, type PaperStatus } from "../opd-store";
import { isDate, localDate } from "../time";

/**
 * Case records: one row per case a student took (supabase/migrations_pending/2026_12_20_opd_adaptive.sql,
 * clinic_case_records). They are the one count of "cases done":
 *   opd      made from a visit's stated count (submitCaseLog), slots 1..N, so a log sent twice never
 *            makes duplicates (unique (assignment_id, slot));
 *   offline  entered by an admin for work done before the app (students only upload papers for them);
 *   admin    a missing case added by an admin.
 *
 * Works quietly before the SQL is pasted: every read here is soft (stepMissing), so the case log
 * keeps working exactly as before and the new admin writes answer 503 with plain words.
 *
 * Also home to the helpers the other papers files share (soft reads, staff permissions, the
 * completed-cohort guard, history rows).
 */

export const PAPERS_NOT_READY = "Case papers are not switched on yet. They start once the OPD planning database update is run.";

type DbError = { code?: string; message?: string } | null | undefined;
type Res<T> = { data: T | null; error: DbError };

const STEP_NAMES =
  /clinic_case_records|clinic_case_papers|clinic_opd_email_settings|clinic_opd_email_sends|clinic_opd_events|clinic_opd_students|staff_permissions|doc_grace_days|offline_doc_days|paper_max_mb|doc_kinds|completed_at|reopened_at|corrected_by|corrected_at|correction_reason/;

/** A table or column of the OPD papers step is not in the database yet. */
export function stepMissing(e: DbError): boolean {
  if (!e) return false;
  const msg = e.message ?? "";
  return tableMissing(e) || e.code === "42703" || e.code === "PGRST204" || (STEP_NAMES.test(msg) && /does not exist|schema cache|could not find/i.test(msg));
}

/** The rows, or null when the papers step is not in the database yet. Other errors throw as usual. */
export function soft<T>(r: Res<T>, fallback: T): T | null {
  if (r.error && stepMissing(r.error)) return null;
  return must(r as never, fallback);
}

/** Like soft(), but a missing step answers 503 with plain words (for writes and the screens that need the step). */
export function needStep<T>(r: Res<T>, fallback: T): T {
  if (r.error && stepMissing(r.error)) throw new ApiFail("unavailable", PAPERS_NOT_READY);
  return must(r as never, fallback);
}

/** Every row of a query, 1000 at a time; null when the step is missing. */
export async function softAll<T>(build: () => { range: (a: number, b: number) => PromiseLike<Res<T[]>> }): Promise<T[] | null> {
  const out: T[] = [];
  for (let from = 0; from < 50_000; from += 1000) {
    const page = soft(await build().range(from, from + 999), [] as T[]);
    if (page === null) return null;
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

/**
 * How long a PDF stays closed for the student after an admin opened it. Opening marks it "under review"; if nobody
 * decides, the student can change a wrong file again after this time. Opening it again starts the time anew.
 */
export const READING_MS = 30 * 60_000;
export const isBeingRead = (p: { status: string; updated_at?: string | null }, now: number): boolean => p.status === "under_review" && now - Date.parse(p.updated_at ?? "") < READING_MS;

/* ------------------------------------------------------------ rows */

export type CaseSource = "opd" | "offline" | "admin";
export type CaseRecordRow = {
  id: string;
  cohort_id: string;
  user_id: string;
  source: CaseSource;
  assignment_id: string | null;
  log_id: string | null;
  slot: number | null;
  entry_id: string | null;
  case_date: string;
  label: string | null;
  completion: "completed" | "verified" | "void";
  verified_by: string | null;
  verified_at: string | null;
  remarks: string | null;
  void_reason: string | null;
  voided_by: string | null;
  voided_at: string | null;
  paper_due_on: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
export type CasePaperRow = {
  id: string;
  case_id: string;
  cohort_id: string;
  user_id: string;
  kind: "case" | "mmcq" | "other";
  version: number;
  r2_key: string;
  bytes: number | null;
  sha256: string | null;
  original_name: string | null;
  status: PaperStatus;
  client_id: string | null;
  due_on: string | null;
  late: boolean;
  uploaded_at: string | null;
  reviewer_id: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  /** Set when the file was removed after the keeping period (2026_12_20_opd_papers_extra.sql). */
  removed_at?: string | null;
  created_at: string;
  updated_at: string;
};

/** Paper statuses that mean a file was uploaded and kept (a case with one is never voided by itself). */
export const KEPT_PAPER: readonly PaperStatus[] = ["submitted", "under_review", "approved", "changes_requested", "rejected", "superseded"];

/* ------------------------------------------------------- settings */

export type PaperRules = { graceDays: number; offlineDays: number; maxBytes: number; kinds: ("case" | "mmcq")[] };
export const DEFAULT_PAPER_RULES: PaperRules = { graceDays: 3, offlineDays: 14, maxBytes: 15 * 1024 * 1024, kinds: ["case"] };

/** The cohort's paper rules (due days, size cap, kinds). Defaults before the SQL is pasted. */
export async function paperRules(db: Db, cohortId: string): Promise<PaperRules> {
  const r = (await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as Res<Record<string, unknown>>;
  const row = r.error ? null : r.data;
  const num = (v: unknown, d: number, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d);
  const kinds = Array.isArray(row?.doc_kinds) ? (row!.doc_kinds as string[]).filter((k): k is "case" | "mmcq" => k === "case" || k === "mmcq") : [];
  return {
    graceDays: num(row?.doc_grace_days, DEFAULT_PAPER_RULES.graceDays, 0, 14),
    offlineDays: num(row?.offline_doc_days, DEFAULT_PAPER_RULES.offlineDays, 1, 90),
    maxBytes: num(row?.paper_max_mb, 15, 1, 20) * 1024 * 1024,
    kinds: kinds.length ? kinds : DEFAULT_PAPER_RULES.kinds,
  };
}

/** "This file is too big. The most is 15 MB." */
export const tooBigText = (maxBytes: number) => `This file is too big. The most is ${Math.round(maxBytes / (1024 * 1024))} MB.`;

/* ----------------------------------------------------- permissions */

export type Staff = { id: string; role?: string | null };
export type StaffPermission = "opd.papers.review" | "opd.schedule" | "opd.cases" | "opd.settings" | "cohorts.manage";
export const NO_PERMISSION = "You do not have permission for this. Ask the Super Admin to give it to you.";

/**
 * Stopgap until WP3's src/lib/clinic/perm.ts (`can(me, permission, cohortId)`) lands: that one
 * replaces staffCan and requireStaff, with the same rule.
 *
 * May this person do this for the cohort? The Super Admin always; a View Admin with the permission
 * for that cohort or for every cohort (supabase/migrations_pending/2026_12_20_opd_permissions.sql).
 * Anyone else never. Before that SQL is pasted only the Super Admin can.
 */
export async function staffCan(db: Db, who: Staff, perm: StaffPermission, cohortId: string): Promise<boolean> {
  if (who.role === "admin") return true;
  if (who.role !== "view_admin") return false;
  const r = (await db.from("staff_permissions").select("permission, cohort_id").eq("user_id", who.id).eq("permission", perm)) as Res<{ permission: string; cohort_id: string | null }[]>;
  if (r.error) {
    if (!stepMissing(r.error)) console.error("staff permissions:", r.error.code, r.error.message);
    return false;
  }
  return (r.data ?? []).some((g) => g.permission === perm && (g.cohort_id === null || g.cohort_id === undefined || g.cohort_id === cohortId));
}

/** May this person approve the cases of a session shared by these cohorts? */
export async function mayApprove(db: Db, who: Staff, cohortIds: readonly string[]): Promise<boolean> {
  for (const c of cohortIds) if (!(await staffCan(db, who, "opd.papers.review", c))) return false;
  return cohortIds.length > 0;
}

export async function requireStaff(db: Db, who: Staff, perm: StaffPermission, cohortId: string): Promise<void> {
  if (!(await staffCan(db, who, perm, cohortId))) throw new ApiFail("forbidden", NO_PERMISSION);
}

/* ------------------------------------------------- who gets mail */

export type AccountLite = { role?: string | null; status?: string | null; expires_at?: string | null; email?: string | null; is_test?: boolean | null };

/**
 * A real student who can be written to: role student, not blocked or paused, access not ended,
 * not a test or robot account. The same rule as src/lib/clinic/round-reminders.ts (role, blocked,
 * hidden) and src/lib/reminders/run.ts (blocked, paused, expires_at); no shared helper existed.
 */
export function reachableStudent(p: AccountLite, now: number): boolean {
  if (p.role !== "student") return false;
  if (p.status === "blocked" || p.status === "paused") return false;
  if (p.expires_at && Date.parse(p.expires_at) <= now) return false;
  return !isHiddenAccount(p);
}

/* ------------------------------------------------- cohort guard */

type CohortState = { id: string; name?: string | null; is_test?: boolean | null; completed_at?: string | null; reopened_at?: string | null };

/** Completed (and not reopened since). */
export function isCompleted(c: Pick<CohortState, "completed_at" | "reopened_at"> | null | undefined): boolean {
  return Boolean(c?.completed_at && !(c.reopened_at && c.reopened_at > c.completed_at));
}

/**
 * A completed cohort is view only until it is reopened. Quiet before the SQL (no completed column).
 * `forStudent` gives the student's plain words instead of the admin's.
 */
export async function assertCohortOpen(db: Db, cohortId: string, forStudent = false): Promise<void> {
  const r = (await db.from("cohorts").select("*").eq("id", cohortId).maybeSingle()) as Res<CohortState>;
  const c = r.error ? null : r.data;
  if (!isCompleted(c)) return;
  throw new ApiFail("conflict", forStudent ? "Your batch has ended, so OPD can no longer be changed. Ask the admin if something is missing." : `${c!.name?.trim() || "This batch"} has ended. Reopen the batch to make changes.`);
}

/** Cohorts the hourly jobs leave alone: completed ones and test ones. */
export async function idleCohorts(db: Db): Promise<Set<string>> {
  const r = (await db.from("cohorts").select("*")) as Res<CohortState[]>;
  return new Set((r.data ?? []).filter((c) => isCompleted(c) || isTestCohort(c)).map((c) => c.id));
}

/** The student is a member of the cohort, else not found (never says who is where). */
export async function assertMember(db: Db, cohortId: string, userId: string): Promise<void> {
  const r = must(await db.from("cohort_members").select("user_id").eq("cohort_id", cohortId).eq("user_id", userId).maybeSingle(), null as { user_id: string } | null);
  if (!r) throw new ApiFail("not_found", "That student is not in this cohort.");
}

/* ---------------------------------------------------- history */

export type EventInput = {
  cohort_id: string;
  user_id: string | null;
  entity: "case" | "paper" | "email";
  entity_id: string | null;
  action: string;
  actor: string | null;
  assignment_id?: string | null;
  before?: unknown;
  after?: unknown;
  reason?: string | null;
  facts?: Record<string, unknown>;
};

/** One OPD history row. Never blocks or fails the action that made it. */
export async function logEvent(db: Db, e: EventInput): Promise<void> {
  try {
    const r = (await db.from("clinic_opd_events").insert({
      cohort_id: e.cohort_id,
      user_id: e.user_id,
      entity: e.entity,
      entity_id: e.entity_id,
      assignment_id: e.assignment_id ?? null,
      action: e.action.slice(0, 40),
      auto: false,
      actor: e.actor,
      before: e.before ?? null,
      after: e.after ?? null,
      reason: e.reason ? e.reason.slice(0, 500) : null,
      facts: e.facts ?? {},
    })) as Res<unknown>;
    if (r.error && !stepMissing(r.error)) console.warn("opd history:", r.error.code, r.error.message);
  } catch (err) {
    console.warn("opd history:", err instanceof Error ? err.message : err);
  }
}

/** Mark the cohort for re-planning (the planner reads dirty_at). Quiet when the step is missing. */
export async function markDirty(db: Db, cohortId: string, reason: string, now: number): Promise<void> {
  try {
    const r = (await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as Res<{ dirty_reasons?: string[] | null }>;
    if (r.error || !r.data || !("dirty_reasons" in r.data)) return;
    const reasons = [...new Set([...(r.data.dirty_reasons ?? []), reason])].slice(-50);
    await db.from("clinic_opd_settings").update({ dirty_at: new Date(now).toISOString(), dirty_reasons: reasons }).eq("cohort_id", cohortId);
  } catch {
    // Re-planning is also triggered weekly; a missed mark is never fatal.
  }
}

/* ---------------------------------------------- log to records */

/** Why a case was voided when its visit's stated count went down (only these are restored when it goes up again). */
export const LOG_VOID = "Case count lowered";

export type RecordSyncPlan = {
  /** Slots to add. */
  insert: number[];
  /** Records voided by an earlier lower count, to count again. */
  restore: string[];
  /** Records beyond the new count, to void. */
  void: string[];
  /** Records beyond the new count that already have a paper: the change is refused. */
  blocked: string[];
};

/**
 * Make a visit's records match its stated count `n`: slots 1..n count, higher slots do not.
 * A record an admin voided on purpose stays void. A record with a paper is never voided here.
 */
export function planRecordSync(records: readonly Pick<CaseRecordRow, "id" | "slot" | "completion" | "void_reason">[], papered: ReadonlySet<string>, n: number): RecordSyncPlan {
  const plan: RecordSyncPlan = { insert: [], restore: [], void: [], blocked: [] };
  const bySlot = new Map<number, (typeof records)[number]>();
  for (const r of records) if (typeof r.slot === "number") bySlot.set(r.slot, r);
  for (let slot = 1; slot <= n; slot++) {
    const r = bySlot.get(slot);
    if (!r) plan.insert.push(slot);
    else if (r.completion === "void" && r.void_reason === LOG_VOID) plan.restore.push(r.id);
  }
  // Too many count: the last ones go. (One an admin marked not done leaves a gap, so slots are counted, not compared.)
  const live = records.filter((r) => r.completion !== "void").sort((a, b) => (a.slot ?? Infinity) - (b.slot ?? Infinity));
  for (const r of live.slice(Math.max(0, n - plan.insert.length - plan.restore.length))) {
    if (papered.has(r.id)) plan.blocked.push(r.id);
    else plan.void.push(r.id);
  }
  return plan;
}

export function blockedText(count: number, who: "student" | "admin"): string {
  const lead = count === 1 ? "One of these cases already has a paper." : "Some of these cases already have papers.";
  return who === "student" ? `${lead} Ask the admin to correct the count.` : `${lead} Link those papers to another case first.`;
}

/** The records of one visit and which of them have a kept paper. Null before the SQL is pasted. */
export async function loadRecordSync(db: Db, assignmentId: string): Promise<{ records: CaseRecordRow[]; papered: Set<string> } | null> {
  const records = soft((await db.from("clinic_case_records").select("*").eq("assignment_id", assignmentId)) as Res<CaseRecordRow[]>, []);
  if (records === null) return null;
  const papered = new Set<string>();
  if (records.length) {
    const papers = soft((await db.from("clinic_case_papers").select("case_id, status").in("case_id", records.map((r) => r.id))) as Res<Pick<CasePaperRow, "case_id" | "status">[]>, []);
    for (const p of papers ?? []) if (KEPT_PAPER.includes(p.status)) papered.add(p.case_id);
  }
  return { records, papered };
}

export type SyncContext = { cohortId: string; userId: string; assignmentId: string; logId: string | null; date: string; dueOn: string | null; actor: string | null };

/** Write a sync plan. Repeat-safe: a slot added at the same time by another send is kept once. Answers the visit's counting record ids. */
export async function applyRecordSync(db: Db, plan: RecordSyncPlan, ctx: SyncContext, now: number): Promise<string[]> {
  const at = new Date(now).toISOString();
  if (plan.insert.length) {
    const rows = plan.insert.map((slot) => ({
      cohort_id: ctx.cohortId,
      user_id: ctx.userId,
      source: "opd",
      assignment_id: ctx.assignmentId,
      log_id: ctx.logId,
      slot,
      case_date: ctx.date,
      paper_due_on: ctx.dueOn,
      created_by: ctx.actor,
    }));
    const r = (await db.from("clinic_case_records").insert(rows)) as Res<unknown>;
    if (r.error) {
      if (r.error.code !== "23505") must(r as never, null);
      // Another send made some of them: add the rest one by one.
      for (const row of rows) {
        const one = (await db.from("clinic_case_records").insert(row)) as Res<unknown>;
        if (one.error && one.error.code !== "23505") must(one as never, null);
      }
    }
  }
  if (plan.restore.length) {
    must(await db.from("clinic_case_records").update({ completion: "completed", void_reason: null, voided_by: null, voided_at: null, updated_at: at }).in("id", plan.restore), null);
  }
  if (plan.void.length) {
    must(await db.from("clinic_case_records").update({ completion: "void", void_reason: LOG_VOID, voided_by: ctx.actor, voided_at: at, updated_at: at }).in("id", plan.void).neq("completion", "void"), null);
  }
  const after = needStep((await db.from("clinic_case_records").select("*").eq("assignment_id", ctx.assignmentId)) as Res<CaseRecordRow[]>, []);
  return after
    .filter((r) => r.completion !== "void")
    .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
    .map((r) => r.id);
}

/** How many of these cases still need their case paper (none uploaded yet, or asked to be redone). */
export async function papersStillDue(db: Db, caseIds: readonly string[]): Promise<number> {
  if (!caseIds.length) return 0;
  const papers = soft((await db.from("clinic_case_papers").select("case_id, kind, status").in("case_id", [...caseIds])) as Res<Pick<CasePaperRow, "case_id" | "kind" | "status">[]>, []) ?? [];
  const done = new Set(papers.filter((p) => p.kind === "case" && ["submitted", "under_review", "approved"].includes(p.status)).map((p) => p.case_id));
  return caseIds.filter((id) => !done.has(id)).length;
}

/* ---------------------------------------------------- offline cases */

const text = (n: number) => z.string().trim().max(n);
const uuid = z.string().uuid();
const date = z.string().refine(isDate, "date");

export const offlineCasesSchema = z
  .object({
    cohortId: uuid,
    userId: uuid,
    count: z.number().int().min(1).max(50).optional(),
    cases: z.array(z.object({ date, label: text(80).optional(), remarks: text(500).optional() }).strict()).min(1).max(50).optional(),
    verified: z.boolean().optional(),
    remarks: text(500).optional(),
    reason: text(300).optional(),
    clientId: z.string().regex(/^[A-Za-z0-9_.:-]{8,100}$/).optional(),
  })
  .strict()
  .refine((b) => Boolean(b.count) !== Boolean(b.cases?.length), { message: "Give either a number of cases or one row per case." });

export const caseCorrectSchema = z
  .object({
    date: date.optional(),
    label: text(80).nullable().optional(),
    remarks: text(500).nullable().optional(),
    verified: z.boolean().optional(),
    void: z.boolean().optional(),
    reason: text(300).optional(),
  })
  .strict();

export const caseLogCorrectSchema = z.object({ cases: z.number().int().min(0).max(50), absent: z.boolean().optional(), present: z.literal(true).optional(), reason: z.string().trim().min(1).max(300) }).strict();

const OFFLINE_NOTE = "Done offline";

/**
 * Add cases a student did before the app (offline). Admins only (Super Admin, or a View Admin with
 * "opd.cases"). The student then uploads a paper for each, due `offline_doc_days` after today.
 * Answers the new record ids.
 */
export async function addOfflineCases(db: Db, who: Staff, body: z.infer<typeof offlineCasesSchema>, now: number): Promise<{ cohortId: string; userId: string; ids: string[] }> {
  await requireStaff(db, who, "opd.cases", body.cohortId);
  await assertSandbox([body.cohortId]);
  await assertCohortOpen(db, body.cohortId);
  await assertMember(db, body.cohortId, body.userId);
  const today = localDate(now);
  const rules = await paperRules(db, body.cohortId);
  const due = paperDueOn("offline", today, { doc_grace_days: rules.graceDays, offline_doc_days: rules.offlineDays });
  const items = body.cases?.length ? body.cases : Array.from({ length: body.count ?? 0 }, () => ({ date: today, label: undefined, remarks: undefined }));
  if (items.some((c) => c.date > today)) throw new ApiFail("bad_request", "A case date cannot be in the future.");
  const at = new Date(now).toISOString();
  const entryId = crypto.randomUUID();
  const rows = items.map((c) => ({
    id: crypto.randomUUID(),
    cohort_id: body.cohortId,
    user_id: body.userId,
    source: "offline",
    entry_id: entryId,
    case_date: c.date,
    label: c.label?.trim() || null,
    remarks: c.remarks?.trim() || body.remarks?.trim() || null,
    completion: body.verified ? "verified" : "completed",
    verified_by: body.verified ? who.id : null,
    verified_at: body.verified ? at : null,
    // Checked by an admin: accepted as it is, no PDF is asked for.
    paper_due_on: body.verified ? null : due,
    created_by: who.id,
  }));
  needStep((await db.from("clinic_case_records").insert(rows)) as Res<unknown>, null);
  await logEvent(db, {
    cohort_id: body.cohortId,
    user_id: body.userId,
    entity: "case",
    entity_id: entryId,
    action: "case_added",
    actor: who.id,
    after: { count: rows.length, source: "offline", verified: Boolean(body.verified), dueOn: body.verified ? null : due },
    reason: body.reason ?? OFFLINE_NOTE,
  });
  await markDirty(db, body.cohortId, "offline_cases", now);
  return { cohortId: body.cohortId, userId: body.userId, ids: rows.map((r) => r.id) };
}

/** Correct one case: date, label, remarks, checked, or mark it not done (a reason is needed) and back. */
export async function correctCase(db: Db, who: Staff, caseId: string, body: z.infer<typeof caseCorrectSchema>, now: number): Promise<CaseRecordRow> {
  const found = needStep((await db.from("clinic_case_records").select("*").eq("id", caseId).maybeSingle()) as Res<CaseRecordRow>, null as CaseRecordRow | null);
  // A copy: the write below must not change what was read.
  const rec = found ? { ...found } : null;
  if (!rec) throw new ApiFail("not_found", "That case was not found.");
  await requireStaff(db, who, "opd.cases", rec.cohort_id);
  await assertSandbox([rec.cohort_id]);
  await assertCohortOpen(db, rec.cohort_id);
  const today = localDate(now);
  const at = new Date(now).toISOString();
  const patch: Record<string, unknown> = {};
  if (body.date !== undefined) {
    if (body.date > today) throw new ApiFail("bad_request", "A case date cannot be in the future.");
    if (rec.source === "opd" && rec.assignment_id) throw new ApiFail("bad_request", "This case belongs to an OPD day. Correct that day's case count instead.");
    patch.case_date = body.date;
  }
  if (body.label !== undefined) patch.label = body.label?.trim() || null;
  if (body.remarks !== undefined) patch.remarks = body.remarks?.trim() || null;
  if (body.verified !== undefined && rec.completion !== "void") {
    patch.completion = body.verified ? "verified" : "completed";
    patch.verified_by = body.verified ? who.id : null;
    patch.verified_at = body.verified ? at : null;
    // Not checked any more: now a PDF is asked for, and one that was added as checked has no last day yet.
    if (!body.verified && rec.source !== "opd" && !rec.paper_due_on) {
      const rules = await paperRules(db, rec.cohort_id);
      patch.paper_due_on = paperDueOn("offline", today, { doc_grace_days: rules.graceDays, offline_doc_days: rules.offlineDays });
    }
  }
  if (body.void === true && rec.completion !== "void") {
    if (!body.reason?.trim()) throw new ApiFail("bad_request", "Say why this case is marked not done.");
    const papers = soft((await db.from("clinic_case_papers").select("id, status").eq("case_id", rec.id)) as Res<Pick<CasePaperRow, "id" | "status">[]>, []) ?? [];
    if (papers.some((p) => KEPT_PAPER.includes(p.status) && p.status !== "superseded")) throw new ApiFail("conflict", blockedText(1, "admin"));
    Object.assign(patch, { completion: "void", void_reason: body.reason.trim().slice(0, 300), voided_by: who.id, voided_at: at });
  } else if (body.void === false && rec.completion === "void") {
    Object.assign(patch, { completion: rec.verified_at ? "verified" : "completed", void_reason: null, voided_by: null, voided_at: null });
  }
  if (!Object.keys(patch).length) return rec;
  patch.updated_at = at;
  needStep(await db.from("clinic_case_records").update(patch).eq("id", rec.id), null);
  const after = { ...rec, ...patch } as CaseRecordRow;
  const action = patch.completion === "void" ? "case_void" : "case_corrected";
  await logEvent(db, {
    cohort_id: rec.cohort_id,
    user_id: rec.user_id,
    entity: "case",
    entity_id: rec.id,
    action,
    actor: who.id,
    before: pick(rec, Object.keys(patch)),
    after: pick(after, Object.keys(patch)),
    reason: body.reason ?? null,
  });
  if ("completion" in patch) {
    if ((rec.completion === "void") !== (after.completion === "void")) await countFollows(db, rec, after.completion === "void" ? -1 : 1, who.id, body.reason ?? null, at);
    await markDirty(db, rec.cohort_id, "case_corrected", now);
  }
  return after;
}

/** One case of an accepted OPD day marked not done (or back): the day's number, which every screen counts, follows. */
async function countFollows(db: Db, rec: CaseRecordRow, by: 1 | -1, actor: string, reason: string | null, at: string): Promise<void> {
  if (rec.source !== "opd" || !rec.assignment_id) return;
  const log = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", rec.assignment_id).maybeSingle(), null as LogLite | null);
  if (!log || log.absent) return;
  const cases = Math.max(0, casesOnDay(log) + by);
  must(await db.from("clinic_case_logs").update({ cases, updated_at: at }).eq("assignment_id", rec.assignment_id), null);
  await logEvent(db, { cohort_id: rec.cohort_id, user_id: rec.user_id, entity: "case", entity_id: log.id ?? null, assignment_id: rec.assignment_id, action: "case_count", actor, before: { cases: log.cases }, after: { cases }, reason });
}

function pick(row: Record<string, unknown>, keys: readonly string[]): Record<string, unknown> {
  return Object.fromEntries(keys.filter((k) => k !== "updated_at").map((k) => [k, row[k] ?? null]));
}

type AssignmentLite = { id: string; cohort_id: string; user_id: string; date: string; state: string };
type LogLite = { id?: string; assignment_id: string; cases: number; absent: boolean; note: string | null };

/** An admin corrects a visit's stated count (audited). The records follow the new count. */
export async function correctCaseLog(db: Db, who: Staff, assignmentId: string, body: z.infer<typeof caseLogCorrectSchema>, now: number): Promise<{ cohortId: string; userId: string }> {
  const a = must(await db.from("clinic_opd_assignments").select("*").eq("id", assignmentId).eq("state", "published").maybeSingle(), null as AssignmentLite | null);
  if (!a) throw new ApiFail("not_found", "That OPD day was not found.");
  await requireStaff(db, who, "opd.cases", a.cohort_id);
  await assertSandbox([a.cohort_id]);
  await assertCohortOpen(db, a.cohort_id);
  const today = localDate(now);
  if (a.date > today) throw new ApiFail("bad_request", "This OPD day has not happened yet.");
  const sync = await loadRecordSync(db, a.id);
  if (!sync) throw new ApiFail("unavailable", PAPERS_NOT_READY);
  const absent = Boolean(body.absent);
  const n = absent ? 0 : body.cases;
  const plan = planRecordSync(sync.records, sync.papered, n);
  if (plan.blocked.length) throw new ApiFail("conflict", blockedText(plan.blocked.length, "admin"));
  // "Was there", with cases but no accepted PDF: refused before anything is written, when the batch asks for papers first.
  if (body.present && n > 0 && who.role === "admin") {
    const { assertPapersForDay } = await import("../papers-first");
    await assertPapersForDay(db, a);
  }
  const before = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", a.id).maybeSingle(), null as LogLite | null);
  const at = new Date(now).toISOString();
  const base = { assignment_id: a.id, user_id: a.user_id, cohort_id: a.cohort_id, date: a.date, cases: n, absent, note: before?.note ?? null, updated_at: at };
  let r = (await db
    .from("clinic_case_logs")
    .upsert({ ...base, source: "admin", corrected_by: who.id, corrected_at: at, correction_reason: body.reason.slice(0, 300) }, { onConflict: "assignment_id" })
    .select("id")
    .maybeSingle()) as Res<{ id: string }>;
  if (r.error && stepMissing(r.error)) r = (await db.from("clinic_case_logs").upsert(base, { onConflict: "assignment_id" }).select("id").maybeSingle()) as Res<{ id: string }>;
  const log = must(r as never, null as { id: string } | null);
  const rules = await paperRules(db, a.cohort_id);
  await applyRecordSync(db, plan, { cohortId: a.cohort_id, userId: a.user_id, assignmentId: a.id, logId: log?.id ?? before?.id ?? null, date: a.date, dueOn: paperDueOn("opd", a.date, { doc_grace_days: rules.graceDays, offline_doc_days: rules.offlineDays }), actor: who.id }, now);
  await logEvent(db, {
    cohort_id: a.cohort_id,
    user_id: a.user_id,
    entity: "case",
    entity_id: log?.id ?? null,
    assignment_id: a.id,
    action: "case_count",
    actor: who.id,
    before: before ? { cases: before.cases, absent: before.absent } : null,
    after: { cases: n, absent },
    reason: body.reason,
  });
  // Cases and attendance are one thing: the admin was asked, and said the student was there.
  // 0 cases and "was there": no patient came that day, and the student is present (owner, 26 Dec 2026).
  if (body.present && !absent && who.role === "admin") {
    const { presentWithCount } = await import("../visit-cases");
    await presentWithCount(db, a as unknown as AssignmentRow, who.id, now, n ? undefined : "0 cases that day");
  }
  await markDirty(db, a.cohort_id, "case_count", now);
  return { cohortId: a.cohort_id, userId: a.user_id };
}

/* ------------------------------------------------------- catch-up */

export type CatchUpReport = { ok: boolean; logs: number; added: number; restored: number; voided: number; blocked: number; note?: string };

/**
 * One-time (and repeat-safe) catch-up: every case log gets its records, so the records match the logs
 * at deploy (logs sent between the SQL paste and this code going live). Like the SQL backfill, these
 * records get no paper due date (cases logged before papers existed are never "overdue"). A record
 * with a paper is never voided.
 */
export async function catchUpRecords(db: Db, cohortId: string | null, now: number): Promise<CatchUpReport> {
  const logs = await softAll<{ id: string; assignment_id: string; cohort_id: string; user_id: string; date: string; cases: number; absent: boolean }>(() => {
    const q = db.from("clinic_case_logs").select("id, assignment_id, cohort_id, user_id, date, cases, absent");
    return (cohortId ? q.eq("cohort_id", cohortId) : q).order("id");
  });
  const records = await softAll<CaseRecordRow>(() => {
    const q = db.from("clinic_case_records").select("*").eq("source", "opd");
    return (cohortId ? q.eq("cohort_id", cohortId) : q).order("id");
  });
  if (logs === null || records === null) return { ok: true, logs: 0, added: 0, restored: 0, voided: 0, blocked: 0, note: "case papers are not switched on yet" };
  const papers =
    (await softAll<Pick<CasePaperRow, "case_id" | "status">>(() => {
      const q = db.from("clinic_case_papers").select("case_id, status");
      return (cohortId ? q.eq("cohort_id", cohortId) : q).order("case_id");
    })) ?? [];
  const papered = new Set(papers.filter((p) => KEPT_PAPER.includes(p.status)).map((p) => p.case_id));
  // Completed and test cohorts are left as they are.
  const idle = await idleCohorts(db);
  const byAssignment = new Map<string, CaseRecordRow[]>();
  for (const r of records) if (r.assignment_id) byAssignment.set(r.assignment_id, [...(byAssignment.get(r.assignment_id) ?? []), r]);
  const report: CatchUpReport = { ok: true, logs: logs.length, added: 0, restored: 0, voided: 0, blocked: 0 };
  for (const l of logs) {
    if (idle.has(l.cohort_id)) continue;
    const plan = planRecordSync(byAssignment.get(l.assignment_id) ?? [], papered, l.absent ? 0 : l.cases);
    report.blocked += plan.blocked.length;
    if (!plan.insert.length && !plan.restore.length && !plan.void.length) continue;
    await applyRecordSync(db, plan, { cohortId: l.cohort_id, userId: l.user_id, assignmentId: l.assignment_id, logId: l.id, date: l.date, dueOn: null, actor: null }, now);
    report.added += plan.insert.length;
    report.restored += plan.restore.length;
    report.voided += plan.void.length;
  }
  return report;
}
