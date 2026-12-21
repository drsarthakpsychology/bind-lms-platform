import { useQuery } from "@tanstack/react-query";

import type * as W from "@/api/contract";
import { newWriteKey } from "@/api/client";
import { api } from "@/auth";
import { cohortStore, clinicKeys } from "./api";
import { addDays, mondayOf, todayIST } from "./logic";
import { noCases, readAdminCases, readAdminPaper, readAdminPapers, readCase, readCaseList, readLink, readMyCases, type AdminPapers, type MyCases } from "./papers";
import { notSetUp, readBoard, readBoardRow, readCatchUp, readEmailReminders, readHistory, readMyPlan, readPairResult, readRange, readRules, readRun, readVisitLog, readWhy, type BoardState } from "./plan";
import { ApiFailure } from "@/api/errors";
import { obj } from "@/admin/safe";
import * as S from "./safe";
import { readListResult, readSummary } from "./opd-list";

/**
 * Calls and reads of adaptive OPD (the plan, availability, case papers, the
 * admin board, planner, student days and paper review). Student keys start
 * with "clinic" and admin keys with "admin", so the usual refresh after an
 * action brings every screen up to date. A missing database step (503) or an
 * older server (404) reads as `ready: false`: the screens then say calmly that
 * OPD planning is not set up yet.
 */
const enc = encodeURIComponent;
const get = (path: string, query?: Record<string, string | number | undefined>) => api.get<unknown>(path, query ? { query } : undefined);
async function soft<T>(read: () => Promise<T>, otherwise: T): Promise<T> {
  try {
    return await read();
  } catch (e) {
    if (notSetUp(e)) return otherwise;
    throw e;
  }
}

/* ---------------------------------------------------------------- student */

export const planKeys = { cases: [...clinicKeys.all, "opd-cases"] as const };

export const planQo = {
  cases: () => ({ queryKey: planKeys.cases, queryFn: () => soft<MyCases>(async () => readMyCases(await get("/clinic/opd/cases")), noCases(false)) }),
};
export const useMyCases = () => useQuery(planQo.cases());

export const planCalls = {
  /** My length and time of day (only while I may still set them) and my dates away. Answers the OPD page with the plan. */
  saveAvailability: async (body: W.ClinicOpdAvailabilityBody) => S.opdPage(await api.put<unknown>("/clinic/opd/availability", body)),
  /** Take back my own paper before anyone opens it (a wrong file). */
  takeBack: async (paperId: string) => readCase(await api.del<unknown>(`/clinic/opd/papers/${enc(paperId)}`)),
  /** A stretch of days I cannot come (from and to both included). Up to the most I may set counts at once; longer waits for the admin. */
  addRange: async (body: W.ClinicOpdAwayRangeBody) => rangeResult(await api.post<unknown>("/clinic/opd/away-ranges", body)),
  /** Take back my own stretch (a waiting one, or a counted one not started yet). */
  removeRange: async (id: string) => rangeResult(await api.del<unknown>(`/clinic/opd/away-ranges/${enc(id)}`)),
  /** A 5 minute private link to my own paper. */
  myFile: async (paperId: string) => readLink(await get(`/clinic/opd/papers/${enc(paperId)}/file`)),
};

function rangeResult(v: unknown): { range: W.ClinicOpdAwayRange | null; plan: W.ClinicMyOpdPlan | null } {
  const r = obj(v);
  return { range: r.range ? readRange(r.range) : null, plan: readMyPlan(r.plan) };
}
function adminRange(v: unknown): W.ClinicOpdAdminAwayRangeResult["range"] {
  const r = obj(obj(v).range);
  const g = readRange(r);
  if (!g || typeof r.userId !== "string") throw new ApiFailure("server_error", "The change was saved, but the answer could not be read. Pull down to refresh.", 0);
  return { ...g, userId: r.userId };
}

/* ------------------------------------------------------------------ admin */

const ak = (part: string, arg = "") => ["admin", "clinic", part, cohortStore.get().id ?? "", arg] as const;
const cq = (extra?: Record<string, string | number | undefined>) => ({ cohort: cohortStore.get().id ?? undefined, ...extra });

export type PaperQuery = { state?: W.ClinicOpdPaperFilter | ""; student?: string };

export const boardQo = {
  board: () => ({
    queryKey: ak("opd-board"),
    queryFn: async (): Promise<BoardState> => {
      try {
        return readBoard(await get("/clinic/admin/opd/board", cq()));
      } catch (e) {
        // The server's reason travels along, so "database update" words show only when that is the reason.
        if (notSetUp(e)) return { ready: false, cohortId: cohortStore.get().id, why: e instanceof ApiFailure && e.status !== 404 ? e.message : undefined };
        throw e;
      }
    },
  }),
  /** The published days around a week (seats and who is on each), for the week view and the student's days. */
  week: (monday: string) => ({ queryKey: ak("opd-week", monday), queryFn: async () => S.plan(await get("/clinic/admin/opd/plan", cq({ state: "published" }))) }),
  why: (userId: string, date: string, batch: W.ClinicBatch) => ({ queryKey: ak("opd-why", `${userId}:${date}:${batch}`), queryFn: async () => readWhy(await get("/clinic/admin/opd/why", cq({ user: userId, date, batch }))) }),
  history: (userId: string) => ({ queryKey: ak("opd-history", userId), queryFn: async () => readHistory(await get("/clinic/admin/opd/history", cq({ user: userId }))) }),
  /** The reminder emails of the cohort (null on an older server without them). */
  emails: () => ({ queryKey: ak("opd-emails"), queryFn: async () => {
    try {
      return readEmailReminders(await get("/clinic/admin/opd/email-reminders", cq()));
    } catch (e) {
      if (e instanceof ApiFailure && (e.code === "not_found" || e.code === "forbidden")) return null;
      throw e;
    }
  } }),
  /** One student's cases (offline ones too, and those marked not done). */
  cases: (userId: string) => ({ queryKey: ak("opd-cases", userId), queryFn: async () => readAdminCases(await get("/clinic/admin/opd/cases", cq({ student: userId }))) }),
  papers: (q: PaperQuery) => ({ queryKey: ak("opd-papers", JSON.stringify(q)), queryFn: () => soft<AdminPapers | { ready: false }>(async () => readAdminPapers(await get("/clinic/admin/opd/papers", cq({ state: q.state || undefined, student: q.student || undefined }))), { ready: false }) }),
};

export function useBoard() {
  cohortStore.use((s) => s.id);
  return useQuery({ ...boardQo.board(), placeholderData: (prev) => prev });
}
export function useOpdWeek(enabled = true) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...boardQo.week(mondayOf(todayIST())), enabled });
}
export function useWhy(userId: string, seat: W.ClinicOpdSeat | null) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...boardQo.why(userId, seat?.date ?? "", seat?.batch ?? "morning"), enabled: !!seat && !!userId });
}
export function useOpdHistory(userId: string) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...boardQo.history(userId), enabled: !!userId });
}
export function useOpdEmails(enabled = true) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...boardQo.emails(), enabled });
}
export function useStudentCases(userId: string, enabled = true) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...boardQo.cases(userId), enabled: enabled && !!userId });
}
export function useAdminPapers(q: PaperQuery) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...boardQo.papers(q), placeholderData: (prev) => prev });
}

export const boardCalls = {
  setMode: async (cohortId: string, mode: W.ClinicOpdEngineMode) => readRules(await api.patch<unknown>("/clinic/admin/opd/engine", { cohortId, mode } satisfies W.ClinicOpdRulesBody)),
  /** "Plan now": Show me first stores a proposal, On writes it. A refused plan writes nothing and says why. */
  planNow: async (cohortId: string, version: number) => readRun(await api.post<unknown>("/clinic/admin/opd/engine/run", { cohortId, version } satisfies W.ClinicOpdRunBody, { timeoutMs: 90_000 })),
  apply: async (runId: string) => readRun(await api.post<unknown>(`/clinic/admin/opd/engine/runs/${enc(runId)}/apply`, {}, { timeoutMs: 90_000 })),
  discard: async (runId: string) => readRun(await api.post<unknown>(`/clinic/admin/opd/engine/runs/${enc(runId)}/discard`, {})),
  day: async (body: W.ClinicOpdDayActionBody): Promise<W.ClinicOpdDayActionResult> => {
    const r = (await api.post<unknown>("/clinic/admin/opd/days", body)) as { version?: unknown; row?: unknown; undo?: unknown; note?: unknown } | null;
    const u = obj(r?.undo);
    // A remove answers how to put the day back exactly; an older server sends nothing (then no Undo).
    const undo: W.ClinicOpdDayUndo | null = typeof u.userId === "string" && typeof u.date === "string" && (u.batch === "morning" || u.batch === "evening") ? (u as unknown as W.ClinicOpdDayUndo) : null;
    return { version: typeof r?.version === "number" ? r.version : body.version + 1, row: r?.row ? readBoardRow(r.row) : null, undo, ...(typeof r?.note === "string" && r.note ? { note: r.note } : {}) };
  },
  /** Stretches of days away for a student: add (any length), change or approve / decline, remove (answers the stretch with the status it had, for Undo). */
  addRange: async (body: W.ClinicOpdAdminAwayRangeBody) => adminRange(await api.post<unknown>("/clinic/admin/opd/away-ranges", body)),
  patchRange: async (id: string, body: W.ClinicOpdAdminAwayRangePatch) => adminRange(await api.patch<unknown>(`/clinic/admin/opd/away-ranges/${enc(id)}`, body)),
  removeRange: async (id: string, cohortId: string) => adminRange(await api.del<unknown>(`/clinic/admin/opd/away-ranges/${enc(id)}`, { query: { cohort: cohortId } })),
  /** Link two to four students who travel together (admins only). Answers the group; also the Undo of an unlink. */
  linkPair: async (body: W.ClinicOpdPairBody) => readPairResult(await api.post<unknown>("/clinic/admin/opd/pairs", body)),
  /** Take one student out of their travel group. Answers the group as it was, so linking its members again is the Undo. */
  unlinkPair: async (userId: string, cohortId: string) => readPairResult(await api.del<unknown>(`/clinic/admin/opd/pairs/${enc(userId)}`, { query: { cohort: cohortId } })),
  /** Save the reminder email settings; `test: true` saves first, then sends one test. */
  saveEmails: async (body: W.ClinicOpdEmailRemindersBody) => readEmailReminders(await api.put<unknown>("/clinic/admin/opd/email-reminders", body)),
  student: async (userId: string, body: W.ClinicOpdStudentPatch) => readBoardRow(await api.patch<unknown>(`/clinic/admin/opd/students/${enc(userId)}`, body)),
  review: async (paperId: string, body: W.ClinicOpdPaperReviewBody) => api.post<unknown>(`/clinic/admin/opd/papers/${enc(paperId)}/review`, body),
  file: async (paperId: string) => readLink(await get(`/clinic/admin/opd/papers/${enc(paperId)}/file`)),
  /** Move a paper to another case of the same student (a wrong case). Answers the paper. */
  relink: async (paperId: string, body: W.ClinicOpdPaperRelinkBody) => {
    const p = readAdminPaper(await api.post<unknown>(`/clinic/admin/opd/papers/${enc(paperId)}/relink`, body));
    if (!p) throw new ApiFailure("server_error", "The paper was moved, but the answer could not be read. Pull down to refresh.", 0);
    return p;
  },
  /** The planner rules (any of them; the mode too). Answers all the rules. */
  saveRules: async (body: W.ClinicOpdRulesBody) => readRules(await api.patch<unknown>("/clinic/admin/opd/engine", body)),
  /** The OPD start date for each internship length (null: the cohort's OPD start date). */
  saveStartRules: async (body: W.ClinicOpdStartRulesBody) => readRules(await api.put<unknown>("/clinic/admin/opd/start-rules", body)),
  /** Cases a student did offline. One key per filled form, so a retry adds them once. Answers the new cases. */
  addOffline: async (body: Omit<W.ClinicOpdOfflineCasesBody, "clientId">, clientId = newWriteKey()) => readCaseList(await api.post<unknown>("/clinic/admin/opd/cases", { ...body, clientId } satisfies W.ClinicOpdOfflineCasesBody)),
  /** Correct one case: date, label, checked, or marked not done (a reason is needed) and back. */
  correctCase: async (caseId: string, body: W.ClinicOpdCaseCorrectBody) => {
    const c = readCase(await api.patch<unknown>(`/clinic/admin/opd/cases/${enc(caseId)}`, body));
    if (!c) throw new ApiFailure("server_error", "The case was saved, but the answer could not be read. Pull down to refresh.", 0);
    return c;
  },
  /** Correct how many cases a student took on one OPD day (a reason is needed). */
  correctLog: async (assignmentId: string, body: W.ClinicOpdCaseLogCorrectBody) => readVisitLog(await api.patch<unknown>(`/clinic/admin/opd/case-logs/${enc(assignmentId)}`, body)),
  /** Put students on the OPD list or take them off, by id or pasted emails. Super Admin. */
  setList: async (body: W.ClinicOpdListBody) => readListResult(await api.post<unknown>("/clinic/admin/opd/list", body)),
  /** How many students, on the list, filled and waiting. Super Admin. */
  prefsSummary: async (cohortId: string) => readSummary(await get("/clinic/admin/opd/prefs-clear", { cohort: cohortId })),
  /** Delete every student's OPD preferences (and days away of students on the list) and ask them again (typed cohort name; Undo for 5 minutes). Super Admin. */
  clearAllPrefs: async (body: W.ClinicOpdPrefsClearBody): Promise<W.ClinicOpdPrefsClearResult> => {
    const r = obj(await api.post<unknown>("/clinic/admin/opd/prefs-clear", body));
    return {
      cleared: typeof r.cleared === "number" ? r.cleared : 0,
      notified: typeof r.notified === "number" ? r.notified : 0,
      ...(typeof r.awayCleared === "number" ? { awayCleared: r.awayCleared } : {}),
      ...(typeof r.undoUntil === "string" && Number.isFinite(Date.parse(r.undoUntil)) ? { undoUntil: r.undoUntil } : {}),
      summary: readSummary(r.summary),
    };
  },
  /** Within 5 minutes of a clear: everything back, nobody told. Super Admin. */
  undoClearPrefs: async (cohortId: string): Promise<W.ClinicOpdPrefsUndoResult> => {
    const r = obj(await api.post<unknown>("/clinic/admin/opd/prefs-clear/undo", { cohortId } satisfies W.ClinicOpdPrefsUndoBody));
    return { restored: typeof r.restored === "number" ? r.restored : 0, summary: readSummary(r.summary) };
  },
  /** Give every case log of the cohort its case records (safe to repeat). Super Admin. */
  catchUp: async (cohortId: string) => readCatchUp(await api.post<unknown>("/clinic/admin/opd/case-logs/catch-up", {}, { query: { cohort: cohortId }, timeoutMs: 60_000 })),
};

/** The dates of the week view: Monday to Saturday of the week `weeks` from this one. */
export const weekDays = (weeks: number, today = todayIST()): string[] => Array.from({ length: 6 }, (_, i) => addDays(mondayOf(today), weeks * 7 + i));
