/**
 * The shape of the server actions the OPD planner screens call, written out
 * here (structural types) so the screens never import server code and tests
 * can pass fakes. The page hands in the real actions.
 */
import type {
  ApiErrorCode,
  ClinicOpdAdminAwayRangeBody,
  ClinicOpdAdminAwayRangePatch,
  ClinicOpdAdminAwayRangeResult,
  ClinicMyOpdCases,
  ClinicOpdAdminPaper,
  ClinicOpdAdminPapers,
  ClinicOpdBoardRow,
  ClinicOpdDayActionBody,
  ClinicOpdDayActionResult,
  ClinicOpdEmailReminders,
  ClinicOpdEmailRemindersBody,
  ClinicOpdFileLink,
  ClinicOpdHistory,
  ClinicOpdOfflineCasesBody,
  ClinicOpdOldPapers,
  ClinicOpdPairBody,
  ClinicOpdPairResult,
  ClinicOpdPaperReviewBody,
  ClinicOpdRemoveOldPapersResult,
  ClinicOpdRules,
  ClinicOpdRulesBody,
  ClinicOpdRun,
  ClinicOpdStartRulesBody,
  ClinicOpdStudentPatch,
  ClinicOpdWhy,
  ClinicOpdAllocateBody,
  ClinicOpdDecideBody,
  ClinicOpdExtraCreateBody,
  ClinicOpdExtraPatchBody,
  ClinicOpdExtrasView,
  ClinicOpdReleaseBody,
} from "@/lib/app-api/contract";
import type { OpdStudentDetail } from "./board-logic";

export type ActionRes<T> = { ok: true; data: T } | { ok: false; code: ApiErrorCode; error: string; fields?: string[]; details?: Record<string, unknown> };

export type BoardActions = {
  planNow: (body: { cohortId: string; version: number }) => Promise<ActionRes<ClinicOpdRun>>;
  applyRun: (runId: string) => Promise<ActionRes<ClinicOpdRun>>;
  discardRun: (runId: string) => Promise<ActionRes<ClinicOpdRun>>;
  dayAction: (body: ClinicOpdDayActionBody) => Promise<ActionRes<ClinicOpdDayActionResult>>;
  patchStudent: (userId: string, body: ClinicOpdStudentPatch) => Promise<ActionRes<ClinicOpdBoardRow>>;
  why: (cohortId: string, userId: string, date: string, batch: string) => Promise<ActionRes<ClinicOpdWhy>>;
  history: (cohortId: string, q: { userId?: string | null; cursor?: string | null }) => Promise<ActionRes<ClinicOpdHistory>>;
  detail: (cohortId: string, userId: string) => Promise<ActionRes<OpdStudentDetail>>;
  addOffline: (body: ClinicOpdOfflineCasesBody) => Promise<ActionRes<{ cohortId: string; userId: string; ids: string[] }>>;
  /** Stretches of days away (optional: older pages and tests leave them out). */
  addRange?: (body: ClinicOpdAdminAwayRangeBody) => Promise<ActionRes<ClinicOpdAdminAwayRangeResult>>;
  patchRange?: (rangeId: string, body: ClinicOpdAdminAwayRangePatch) => Promise<ActionRes<ClinicOpdAdminAwayRangeResult>>;
  removeRange?: (rangeId: string, cohortId: string) => Promise<ActionRes<ClinicOpdAdminAwayRangeResult>>;
  /** Students who travel together (optional: older pages and tests leave them out). */
  linkPair?: (body: ClinicOpdPairBody) => Promise<ActionRes<ClinicOpdPairResult>>;
  unlinkPair?: (userId: string, cohortId: string) => Promise<ActionRes<ClinicOpdPairResult>>;
  /** Extra / voluntary days (optional: older pages and tests leave them out). */
  extras?: ExtrasActions;
};

/** Server actions for the "Extra days" tab (src/app/(dashboard)/admin/clinic/opd-board/extras-actions.ts). */
export type ExtrasActions = {
  list: (cohortId: string) => Promise<ActionRes<ClinicOpdExtrasView>>;
  create: (body: ClinicOpdExtraCreateBody) => Promise<ActionRes<ClinicOpdExtrasView>>;
  patch: (extraId: string, body: ClinicOpdExtraPatchBody) => Promise<ActionRes<ClinicOpdExtrasView>>;
  allocate: (extraId: string, body: ClinicOpdAllocateBody) => Promise<ActionRes<ClinicOpdExtrasView>>;
  release: (extraId: string, body: ClinicOpdReleaseBody) => Promise<ActionRes<ClinicOpdExtrasView>>;
  decide: (extraId: string, body: ClinicOpdDecideBody) => Promise<ActionRes<ClinicOpdExtrasView>>;
};

export type SettingsActions = {
  saveRules: (body: ClinicOpdRulesBody) => Promise<ActionRes<ClinicOpdRules>>;
  saveStartRules: (body: ClinicOpdStartRulesBody) => Promise<ActionRes<ClinicOpdRules>>;
};

export type EmailActions = {
  save: (body: ClinicOpdEmailRemindersBody) => Promise<ActionRes<ClinicOpdEmailReminders & { test?: { sent: boolean; reason: string | null } }>>;
};

export type PapersActions = {
  list: (q: { cohort?: string | null; student?: string | null; q?: string | null; from?: string | null; to?: string | null; state?: string | null; kind?: string | null; cursor?: string | null }) => Promise<ActionRes<ClinicOpdAdminPapers>>;
  review: (paperId: string, body: ClinicOpdPaperReviewBody) => Promise<ActionRes<ClinicOpdAdminPaper>>;
  link: (paperId: string, download?: boolean) => Promise<ActionRes<ClinicOpdFileLink>>;
  relink: (paperId: string, body: { caseId: string; reason?: string }) => Promise<ActionRes<ClinicOpdAdminPaper>>;
  casesOf: (cohortId: string, userId: string) => Promise<ActionRes<ClinicMyOpdCases>>;
  addOffline: (body: ClinicOpdOfflineCasesBody) => Promise<ActionRes<{ cohortId: string; userId: string; ids: string[] }>>;
  oldPapers: (cohortId: string) => Promise<ActionRes<ClinicOpdOldPapers>>;
  removeOld: (cohortId: string, confirmCount: number) => Promise<ActionRes<ClinicOpdRemoveOldPapersResult>>;
};

/** A failed action in one line that says what to do (the server's words, or a plain fallback). */
export function failText(r: { ok: false; code: string; error: string }): string {
  // "Database update" only when it really is missing; any other reason in the server's own words.
  if (r.code === "unavailable" && (!r.error || /database update/i.test(r.error))) return "OPD planning is not set up yet. It starts once the OPD planning database update is run.";
  return r.error || "That did not work. Reload the page and try again.";
}
