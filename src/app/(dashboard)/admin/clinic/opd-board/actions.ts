"use server";

/**
 * Website server actions for the OPD planner screens that the engine's own
 * actions (src/lib/clinic/engine/actions.ts) do not cover: the week view, one
 * student's full details for the student panel, case papers (list, review,
 * open, relink, offline cases, remove old papers) and the reminder emails.
 *
 * Every action checks the session here and the permission inside the server
 * library it calls (Super Admin, or a View Admin with the granted permission).
 * Each answers { ok: true, data } or { ok: false, code, error } in plain words.
 */
import type { z } from "zod";

import type {
  ApiErrorCode,
  ClinicBatch,
  ClinicOpdAdminPapers,
  ClinicOpdEmailReminders,
  ClinicMyOpdCases,
  ClinicOpdFileLink,
  ClinicOpdOldPapers,
  ClinicOpdRemoveOldPapersResult,
} from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { requireAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { clinicDb } from "@/lib/clinic/db";
import { cohortStudents } from "@/lib/clinic/data";
import { OPD_NOT_READY } from "@/lib/clinic/engine/guard";
import { rangeView, readRanges, shown } from "@/lib/clinic/engine/away-ranges";
import { loadCohort } from "@/lib/clinic/engine/load";
import { oldPapers, removeOldPapers, studentCases } from "@/lib/clinic/papers/docs";
import { getReminders, putReminders, realSend, remindersSchema } from "@/lib/clinic/papers/email-reminders";
import { addOfflineCases, caseCorrectSchema, correctCase, offlineCasesSchema, requireStaff, staffCan } from "@/lib/clinic/papers/records";
import { listPapers, relinkPaper, relinkSchema, reviewPaper, reviewSchema, reviewerFile } from "@/lib/clinic/papers/review";
import { paperStore } from "@/lib/clinic/papers/storage";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { adminVisitCases, decideVisit, visitDecideSchema } from "@/lib/clinic/visit-cases";
import { isDate, localDate, mondayOf } from "@/lib/clinic/time";
import { rateLimitWrite } from "@/lib/rate-limit";

import { freeSlotsWithEligible, weekGrid, type FreeSlotStudent, type OpdFreeSlotsResult, type OpdStudentDetail, type OpdWeek } from "../_ui/board-logic";

export type OpdPageResult<T> = { ok: true; data: T } | { ok: false; code: ApiErrorCode; error: string; fields?: string[] };

/** Plain words that say what to do, for the codes whose default line does not. */
const WHAT_TO_DO: Partial<Record<ApiErrorCode, string>> = {
  bad_request: "Something you typed is not right. Check the fields and save again.",
  forbidden: "You do not have permission for this. Ask the Super Admin to give it to you.",
  rate_limited: "Too many changes in a short time. Wait a minute, then try again.",
  server_error: "That did not save because of a problem on our side. Nothing was changed. Try again in a minute.",
};

async function run<T>(fn: (p: Profile) => Promise<T>, limit?: string): Promise<OpdPageResult<T>> {
  try {
    const p = await requireAdmin();
    if (!p) return { ok: false, code: "forbidden", error: WHAT_TO_DO.forbidden! };
    if (limit && !(await rateLimitWrite(`web:${limit}:${p.id}`, 60))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) {
      const plain = e.message && e.message !== MESSAGE[e.code] ? e.message : (WHAT_TO_DO[e.code] ?? e.message);
      return { ok: false, code: e.code, error: plain, ...(Array.isArray(e.details?.fields) ? { fields: e.details.fields as string[] } : {}) };
    }
    console.error("opd page action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: WHAT_TO_DO.server_error! };
  }
}

function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const r = schema.safeParse(input);
  if (!r.success) throw new ApiFail("bad_request", undefined, { fields: [...new Set(r.error.issues.map((i) => i.path.join(".")).filter(Boolean))] });
  return r.data;
}
const uuid = (v: unknown, what = "That was not found. Reload the page."): string => {
  if (typeof v !== "string" || !isUuid(v)) throw new ApiFail("not_found", what);
  return v;
};
const who = (p: Profile) => ({ id: p.id, role: p.role });

/* ------------------------------------------------------------ planner */

/** The week view: each Monday to Saturday session of one week, its seats and who is on it. */
export async function opdWeek(cohortId: unknown, weekOf?: unknown): Promise<OpdPageResult<OpdWeek>> {
  return run(async () => {
    const id = uuid(cohortId);
    const now = Date.now();
    const loaded = await loadCohort(clinicDb(), id, now);
    if (!loaded) throw new ApiFail("unavailable", OPD_NOT_READY);
    const start = mondayOf(typeof weekOf === "string" && isDate(weekOf) ? weekOf : localDate(now));
    return weekGrid({
      start,
      today: loaded.input.today,
      sessions: loaded.input.sessions,
      days: loaded.assignments.map((a) => ({ userId: a.user_id, date: a.date, batch: a.batch, pinned: Boolean(a.pinned) || a.origin === "admin" })),
      names: loaded.names,
      holidays: loaded.input.holidays ?? [],
      cancelled: loaded.input.cancelled ?? [],
    });
  });
}

/** One student's days (past and coming), dates away and blocked, and the staff-only fields. */
export async function opdStudentDetail(cohortId: unknown, userId: unknown): Promise<OpdPageResult<OpdStudentDetail>> {
  return run(async () => {
    const cid = uuid(cohortId);
    const uid = uuid(userId);
    const loaded = await loadCohort(clinicDb(), cid, Date.now());
    if (!loaded) throw new ApiFail("unavailable", OPD_NOT_READY);
    const b = loaded.bundle;
    const logged = new Map(b.logs.filter((l) => l.user_id === uid).map((l) => [l.assignment_id, l]));
    const prof = b.profiles.find((p) => p.user_id === uid) ?? null;
    const ranges = await readRanges(clinicDb(), cid, uid).catch(() => null);
    const staff = b.staff.find((p) => p.user_id === uid) ?? null;
    const today = loaded.input.today;
    return {
      userId: uid,
      ...(ranges ? { ranges: ranges.filter(shown).map(rangeView) } : {}),
      days: loaded.assignments
        .filter((a) => a.user_id === uid)
        .map((a) => {
          const l = logged.get(a.id);
          return {
            id: a.id,
            date: a.date,
            batch: a.batch as ClinicBatch,
            pinned: Boolean(a.pinned),
            byAdmin: a.origin === "admin",
            past: a.date < today,
            logged: l ? { cases: l.cases, absent: l.absent } : null,
            attended: b.attended.has(a.id),
            extra: a.kind === "extra" ? true : undefined,
          };
        })
        .sort((x, y) => `${x.date}|${x.batch}`.localeCompare(`${y.date}|${y.batch}`)),
      // Single dates only: dates from a stretch are shown as the stretch.
      away: b.away.filter((a) => a.user_id === uid && a.kind === "away" && !a.range && a.date >= today).map((a) => a.date).sort(),
      blocked: b.away.filter((a) => a.user_id === uid && a.kind === "blocked" && a.date >= today).map((a) => a.date).sort(),
      priority: staff?.priority ?? "normal",
      note: staff?.note ?? null,
      casesPerVisit: staff?.cases_per_visit_override === null || staff?.cases_per_visit_override === undefined ? null : Number(staff.cases_per_visit_override),
      status: prof?.status ?? "active",
      durationKey: prof?.duration_key ?? null,
      durationWeeks: prof?.duration_weeks ?? null,
      shift: prof?.shift ?? null,
      startOverride: prof?.start_override ?? null,
      endOverride: prof?.end_override ?? null,
    };
  });
}

/** Free seats from tomorrow on, each with the students who can fill it ranked best fit first. */
export async function opdFreeSlots(cohortId: unknown): Promise<OpdPageResult<OpdFreeSlotsResult>> {
  return run(async () => {
    const id = uuid(cohortId);
    const loaded = await loadCohort(clinicDb(), id, Date.now());
    if (!loaded) throw new ApiFail("unavailable", OPD_NOT_READY);
    const today = loaded.input.today;
    // Seats in the planner's input already leave out strangers and today's missed visits, so used counts students only.
    const studentIds = new Set(loaded.names.keys());
    const used = new Map<string, number>();
    for (const a of loaded.assignments) {
      if (!studentIds.has(a.user_id)) continue;
      used.set(`${a.date}|${a.batch}`, (used.get(`${a.date}|${a.batch}`) ?? 0) + 1);
    }
    const assigned = new Map<string, Set<string>>();
    for (const d of loaded.input.current) (assigned.get(d.userId) ?? assigned.set(d.userId, new Set()).get(d.userId)!).add(d.date);
    const students: FreeSlotStudent[] = loaded.input.students.map((s) => ({
      userId: s.userId,
      name: loaded.names.get(s.userId)?.name ?? null,
      roll: loaded.names.get(s.userId)?.roll ?? null,
      status: s.status,
      shift: s.shift,
      startDate: s.startDate,
      endDate: s.endDate,
      away: [...new Set([...s.away, ...(s.leave ?? [])])],
      assignedDates: assigned.get(s.userId) ?? new Set<string>(),
    }));
    return freeSlotsWithEligible({ today, sessions: loaded.input.sessions, used, students });
  });
}

/* ------------------------------------------------------------- papers */

export type PapersQuery = { cohort?: string | null; student?: string | null; q?: string | null; from?: string | null; to?: string | null; state?: string | null; kind?: string | null; cursor?: string | null };

export async function opdPapers(q: PapersQuery): Promise<OpdPageResult<ClinicOpdAdminPapers>> {
  const s = (v: unknown, n = 80) => (typeof v === "string" && v ? v.slice(0, n) : null);
  return run((p) =>
    listPapers(clinicDb(), who(p), { cohort: idOrNull(s(q.cohort, 40)), student: idOrNull(s(q.student, 40)), q: s(q.q), from: s(q.from, 10), to: s(q.to, 10), state: s(q.state, 20), kind: s(q.kind, 10), cursor: s(q.cursor, 12) }, Date.now()),
  );
}

export async function opdReviewPaper(paperId: unknown, body: unknown) {
  return run((p) => reviewPaper(clinicDb(), who(p), uuid(paperId, "That paper was not found. Reload the page."), parse(reviewSchema, body), Date.now()), "opd-papers");
}

/** Case PDFs, one per OPD day. */
export async function opdVisitCases(cohortId?: string | null) {
  return run((p) => adminVisitCases(clinicDb(), who(p), typeof cohortId === "string" ? idOrNull(cohortId) : null, Date.now()));
}
/** Accept (cases counted, student present), send back with a reason, or take back. */
export async function opdDecideVisit(paperId: unknown, body: unknown) {
  return run((p) => decideVisit(clinicDb(), who(p), uuid(paperId, "That PDF was not found. Reload the page."), parse(visitDecideSchema, body), Date.now()), "opd-papers");
}

/** A 5 minute private link to open (or download) one paper. Opening a new paper marks it "under review". */
export async function opdPaperLink(paperId: unknown, download = false): Promise<OpdPageResult<ClinicOpdFileLink>> {
  return run((p) => reviewerFile(clinicDb(), paperStore(), who(p), uuid(paperId, "That paper was not found. Reload the page."), Boolean(download), Date.now()));
}

export async function opdRelinkPaper(paperId: unknown, body: unknown) {
  return run((p) => relinkPaper(clinicDb(), who(p), uuid(paperId, "That paper was not found. Reload the page."), parse(relinkSchema, body), Date.now()), "opd-papers");
}

/** One student's cases (to pick the case a paper belongs to, and to see offline cases). */
export async function opdCasesOf(cohortId: unknown, userId: unknown): Promise<OpdPageResult<ClinicMyOpdCases>> {
  return run(async (p) => {
    const cid = uuid(cohortId);
    const db = clinicDb();
    if (!(await staffCan(db, who(p), "opd.papers.review", cid)) && !(await staffCan(db, who(p), "opd.cases", cid))) throw new ApiFail("forbidden", WHAT_TO_DO.forbidden);
    return studentCases(clinicDb(), cid, uuid(userId), Date.now());
  });
}

export async function opdAddOfflineCases(body: unknown) {
  return run((p) => addOfflineCases(clinicDb(), who(p), parse(offlineCasesSchema, body), Date.now()), "opd-cases");
}

export async function opdCorrectCase(caseId: unknown, body: unknown) {
  return run(async (p) => {
    const r = await correctCase(clinicDb(), who(p), uuid(caseId, "That case was not found. Reload the page."), parse(caseCorrectSchema, body), Date.now());
    return { id: r.id };
  }, "opd-cases");
}

export async function opdOldPapers(cohortId: unknown): Promise<OpdPageResult<ClinicOpdOldPapers>> {
  return run((p) => oldPapers(clinicDb(), who(p), uuid(cohortId), Date.now()));
}

export async function opdRemoveOldPapers(cohortId: unknown, confirmCount: unknown): Promise<OpdPageResult<ClinicOpdRemoveOldPapersResult>> {
  return run((p) => {
    if (typeof confirmCount !== "number" || !Number.isInteger(confirmCount) || confirmCount < 0) throw new ApiFail("bad_request", "Reload the page to see how many papers can be removed.");
    return removeOldPapers(clinicDb(), paperStore(), who(p), uuid(cohortId), confirmCount, Date.now());
  }, "opd-papers");
}

/* ------------------------------------------------------- reminder emails */

export async function opdEmails(cohortId: unknown): Promise<OpdPageResult<ClinicOpdEmailReminders>> {
  return run(async (p) => {
    const cid = uuid(cohortId);
    await requireStaff(clinicDb(), who(p), "opd.settings", cid);
    return getReminders(clinicDb(), cid);
  });
}

export async function opdSaveEmails(body: unknown) {
  return run((p) => putReminders(clinicDb(), who(p), parse(remindersSchema, body), Date.now(), realSend(clinicDb())), "opd-settings");
}

/** The cohort's students for "fill the test email with this student's days" (names and rolls only). */
export async function opdEmailStudents(cohortId: unknown): Promise<OpdPageResult<{ userId: string; name: string | null; roll: string | null }[]>> {
  return run(async (p) => {
    const cid = uuid(cohortId);
    await requireStaff(clinicDb(), who(p), "opd.settings", cid);
    const people = await cohortStudents(clinicDb(), cid);
    return people.map((x) => ({ userId: x.userId, name: x.name, roll: x.roll })).sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
  });
}
