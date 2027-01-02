import "server-only";
import { z } from "zod";
import type {
  ClinicOpdAdminPaper,
  ClinicOpdAdminPapers,
  ClinicOpdFileLink,
  ClinicOpdMissingPaper,
  ClinicOpdPaperFilter,
  ClinicOpdPaperKind,
} from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { adminCohort, assertSandbox, namesOf, type Db } from "../data";
import { isCheckedCase, paperDueOf } from "../case-count";
import { paperState } from "../opd-store";
import { noCasePageLink } from "../no-case-page";
import { noCaseOn } from "../no-case-read";
import { isDate, localDate } from "../time";
import { signedPaperLink, toPaper } from "./docs";
import {
  assertCohortOpen,
  logEvent,
  needStep,
  paperRules,
  requireStaff,
  softAll,
  PAPERS_NOT_READY,
  type CasePaperRow,
  type CaseRecordRow,
  type Staff,
} from "./records";
import { paperChecks } from "./look-inside";
import { sameFiles, withSame } from "./same-file";
import type { PaperStore } from "./storage";

/**
 * Reviewing case papers: the Super Admin, or a View Admin with "opd.papers.review" for the cohort.
 * The permission is checked on every call (list, open, download, decide). Each decision writes a
 * history row and tells the student in the app (bell and phone). No email.
 */

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

export const FILTERS: readonly ClinicOpdPaperFilter[] = ["missing", "late", "waiting", "accepted", "redo"];
const PAGE = 200;
/** Paper statuses shown in the list (older versions are in each case's history). */
const LISTED: readonly CasePaperRow["status"][] = ["submitted", "under_review", "approved", "changes_requested", "rejected"];
const DECIDABLE: readonly CasePaperRow["status"][] = ["submitted", "under_review", "approved", "changes_requested", "rejected"];

export const reviewSchema = z
  .object({
    decision: z.enum(["approve", "changes", "reject", "take_back"]),
    note: z.string().trim().max(500).optional(),
  })
  .strict();

export const relinkSchema = z.object({ caseId: z.string().uuid(), reason: z.string().trim().max(300).optional() }).strict();

export type PaperQuery = { cohort: string | null; student: string | null; q: string | null; from: string | null; to: string | null; state: string | null; kind: string | null; cursor: string | null };

/** Which quick filter a paper falls in (late is on top of its review state). */
export function filtersOf(p: Pick<CasePaperRow, "status" | "late">): ClinicOpdPaperFilter[] {
  const out: ClinicOpdPaperFilter[] = [];
  if (p.status === "submitted" || p.status === "under_review") out.push("waiting");
  if (p.status === "approved") out.push("accepted");
  if (p.status === "changes_requested" || p.status === "rejected") out.push("redo");
  if (p.late) out.push("late");
  return out;
}

/** Older names of the states still work as filters. */
function filterOf(state: string | null): ClinicOpdPaperFilter | null {
  if (!state) return null;
  const map: Record<string, ClinicOpdPaperFilter> = {
    missing: "missing",
    overdue: "missing",
    late: "late",
    waiting: "waiting",
    submitted: "waiting",
    under_review: "waiting",
    accepted: "accepted",
    approved: "accepted",
    redo: "redo",
    changes_requested: "redo",
    rejected: "redo",
  };
  const f = map[state];
  if (!f) throw new ApiFail("bad_request", "Unknown filter.");
  return f;
}

/** GET /clinic/admin/opd/papers */
export async function listPapers(db: Db, who: Staff, query: PaperQuery, now: number): Promise<ClinicOpdAdminPapers> {
  const { cohortId } = await adminCohort(db, query.cohort);
  if (!cohortId) throw new ApiFail("not_found", "Make a cohort first.");
  await requireStaff(db, who, "opd.papers.review", cohortId);
  const filter = filterOf(query.state);
  const kind = query.kind === "case" || query.kind === "mmcq" || query.kind === "other" ? (query.kind as ClinicOpdPaperKind) : null;
  const today = localDate(now);
  const rules = await paperRules(db, cohortId);

  const records = await softAll<CaseRecordRow>(() => db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).neq("completion", "void").order("id"));
  const papers = await softAll<CasePaperRow>(() => db.from("clinic_case_papers").select("*").eq("cohort_id", cohortId).order("id"));
  if (records === null || papers === null) throw new ApiFail("unavailable", PAPERS_NOT_READY);
  const recById = new Map(records.map((r) => [r.id, r]));

  // Papers still needed: per counting case and required kind, no file yet.
  // An OPD day needs one PDF: nothing is missing once the day is accepted or any of its cases has a file.
  const accepted = new Set((await softAll<{ assignment_id: string }>(() => db.from("clinic_case_logs").select("id, assignment_id").eq("cohort_id", cohortId).order("id")) ?? []).map((l) => l.assignment_id));
  const daySent = new Set(papers.filter((p) => LISTED.includes(p.status)).map((p) => recById.get(p.case_id)?.assignment_id).filter(Boolean));
  const dayListed = new Set<string>();
  const missingAll: Omit<ClinicOpdMissingPaper, "name" | "roll">[] = [];
  for (const r of records) {
    if (r.source === "opd" && r.assignment_id) {
      if (accepted.has(r.assignment_id) || daySent.has(r.assignment_id) || dayListed.has(r.assignment_id)) continue;
      dayListed.add(r.assignment_id);
    }
    if (isCheckedCase(r)) continue;
    for (const k of rules.kinds) {
      const ofKind = papers.filter((p) => p.case_id === r.id && p.kind === k);
      const state = paperState(ofKind, r.paper_due_on ?? null, today);
      if (state === "overdue" || state === "pending") missingAll.push({ caseId: r.id, userId: r.user_id, caseDate: r.case_date, caseSource: r.source, kind: k, dueOn: r.paper_due_on ?? null, state });
    }
  }
  const listed = papers.filter((p) => LISTED.includes(p.status) && recById.has(p.case_id));
  const counts = Object.fromEntries(FILTERS.map((f) => [f, 0])) as Record<ClinicOpdPaperFilter, number>;
  counts.missing = missingAll.filter((m) => m.state === "overdue").length;
  for (const p of listed) for (const f of filtersOf(p)) counts[f]++;

  const names = await namesOf(db, [...new Set([...listed.map((p) => p.user_id), ...missingAll.map((m) => m.userId)])]);
  const reviewers = await namesOf(db, [...new Set(listed.map((p) => p.reviewer_id).filter((x): x is string => Boolean(x)))]);
  const needle = query.q?.trim().toLowerCase() || null;
  const keep = (userId: string, caseDate: string) => {
    if (query.student && userId !== query.student) return false;
    if (query.from && isDate(query.from) && caseDate < query.from) return false;
    if (query.to && isDate(query.to) && caseDate > query.to) return false;
    if (needle) {
      const n = names.get(userId);
      if (!`${n?.name ?? ""} ${n?.roll ?? ""}`.toLowerCase().includes(needle)) return false;
    }
    return true;
  };

  const rows: ClinicOpdAdminPaper[] = filter === "missing"
    ? []
    : listed
        .filter((p) => (!filter || filtersOf(p).includes(filter)) && (!kind || p.kind === kind))
        .filter((p) => keep(p.user_id, recById.get(p.case_id)!.case_date))
        .sort((a, b) => String(b.uploaded_at ?? "").localeCompare(String(a.uploaded_at ?? "")) || a.id.localeCompare(b.id))
        .map((p) => {
          const r = recById.get(p.case_id)!;
          const n = names.get(p.user_id);
          return { ...toPaper(p), caseId: p.case_id, userId: p.user_id, name: n?.name ?? null, roll: n?.roll ?? null, caseDate: r.case_date, caseSource: r.source, dueOn: paperDueOf(r), reviewer: p.reviewer_id ? (reviewers.get(p.reviewer_id)?.name ?? null) : null };
        });
  const offset = Math.max(0, Number.parseInt(query.cursor ?? "0", 10) || 0);
  const page = rows.slice(offset, offset + PAGE);
  const ids = page.map((p) => p.id);
  const [checks, same] = await Promise.all([paperChecks(db, ids), sameFiles(db, ids)]);
  for (const p of page) {
    const check = withSame(checks.get(p.id), same.get(p.id));
    if (check) p.check = check;
  }
  const missing: ClinicOpdMissingPaper[] | undefined =
    filter === null || filter === "missing"
      ? missingAll
          .filter((m) => (filter === "missing" ? m.state === "overdue" : true) && (!kind || m.kind === kind) && keep(m.userId, m.caseDate))
          .sort((a, b) => String(a.dueOn ?? "9999").localeCompare(String(b.dueOn ?? "9999")) || a.caseDate.localeCompare(b.caseDate))
          .map((m) => ({ ...m, name: names.get(m.userId)?.name ?? null, roll: names.get(m.userId)?.roll ?? null }))
      : undefined;
  return { v: 1, cohortId, canReview: true, papers: page, cursor: offset + PAGE < rows.length ? String(offset + PAGE) : null, ...(missing ? { missing } : {}), counts };
}

async function loadPaper(db: Db, paperId: string): Promise<CasePaperRow> {
  const p = needStep((await db.from("clinic_case_papers").select("*").eq("id", paperId).maybeSingle()) as Res<CasePaperRow>, null as CasePaperRow | null);
  if (!p) throw new ApiFail("not_found", "That paper was not found.");
  return p;
}

/** GET /clinic/admin/opd/papers/:id/file: a reviewer opens or downloads. A new paper becomes "under review" and is closed for the student for a while. */
export async function reviewerFile(db: Db, store: PaperStore, who: Staff, paperId: string, download: boolean, now: number): Promise<ClinicOpdFileLink> {
  // "I got no case" has no PDF. Apps from before it open one all the same: they get a page with the student's words.
  const empty = await noCaseOn(db, paperId);
  if (empty) {
    await requireStaff(db, who, "opd.papers.review", empty.cohortId);
    return noCasePageLink(paperId, now);
  }
  const p = await loadPaper(db, paperId);
  await requireStaff(db, who, "opd.papers.review", p.cohort_id);
  const link = await signedPaperLink(db, store, p, who.id, download, now);
  // Open on the admin's screen: the student cannot change it for READING_MS. Opened again, the time starts anew.
  if (p.status === "submitted" || p.status === "under_review") {
    await db.from("clinic_case_papers").update({ status: "under_review", reviewer_id: who.id, updated_at: new Date(now).toISOString() }).eq("id", p.id).in("status", ["submitted", "under_review"]);
  }
  return link;
}

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
/** Student text never has en or em dashes. */
const plain = (s: string) => s.replace(/\s*[\u2013\u2014]\s*/g, ", ").trim();

/** The in-app notice the student gets for a decision. */
export function decisionNotice(decision: "approve" | "changes" | "reject", kind: ClinicOpdPaperKind, caseDate: string, note: string | null): { title: string; text: string } {
  const what = kind === "mmcq" ? "MMCQ paper" : "case paper";
  const day = fmtDay(caseDate);
  const why = note ? ` ${plain(note).replace(/[.\s]*$/, ".")}` : "";
  if (decision === "approve") return { title: `Your ${what} is approved`, text: `Your ${what} for the case on ${day} is approved.` };
  if (decision === "changes") return { title: `Your ${what} needs changes`, text: `Your ${what} for the case on ${day} needs changes.${why} Upload it again in OPD.` };
  return { title: `Your ${what} was not accepted`, text: `Your ${what} for the case on ${day} was not accepted.${why}` };
}

export type Notify = (input: { userIds: readonly string[]; title: string; text: string; sentBy: string | null; link?: string }) => Promise<number>;

/** POST /clinic/admin/opd/papers/:id/review: approve, ask for changes, or not accepted (a note is needed for the last two). */
export async function reviewPaper(db: Db, who: Staff, paperId: string, body: z.infer<typeof reviewSchema>, now: number, notify: Notify = notifyClinic): Promise<ClinicOpdAdminPaper> {
  const p = await loadPaper(db, paperId);
  await requireStaff(db, who, "opd.papers.review", p.cohort_id);
  await assertSandbox([p.cohort_id]);
  await assertCohortOpen(db, p.cohort_id);
  if (!DECIDABLE.includes(p.status)) throw new ApiFail("conflict", p.status === "superseded" ? "A newer version of this paper was uploaded. Review that one." : "This paper has no file yet.");
  const note = body.note?.trim() || null;
  const caseRec = needStep((await db.from("clinic_case_records").select("*").eq("id", p.case_id).maybeSingle()) as Res<CaseRecordRow>, null as CaseRecordRow | null);
  if (body.decision === "take_back") {
    if (p.status === "submitted" || p.status === "under_review") throw new ApiFail("conflict", "This paper is already waiting.");
    if (caseRec?.source === "opd" && caseRec.assignment_id) await (await import("../visit-cases")).takeVisitBack(db, who, p.id, now, notify);
    else await takePaperBack(db, who, p, caseRec, now, notify);
    return adminPaperView(db, await loadPaper(db, paperId), caseRec);
  }
  // The one PDF of an OPD day (23 Dec 2026) also counts the cases and the attendance: older app versions decide it here.
  const visits = await import("../visit-cases");
  if (await visits.isOpenVisitPaper(db, caseRec)) {
    if (body.decision === "approve") await visits.acceptFromOlder(db, who, p.id, now, notify);
    else await visits.sendVisitBack(db, who, p.id, note ?? undefined, now, notify);
    return adminPaperView(db, await loadPaper(db, paperId), caseRec);
  }
  if (body.decision !== "approve" && (await visits.sendAcceptedBack(db, who, p, caseRec, note ?? undefined, now, notify))) return adminPaperView(db, await loadPaper(db, paperId), caseRec);
  if (body.decision !== "approve" && !note) throw new ApiFail("bad_request", "Write a note for the student: what to change, or why it is not accepted.");
  const status = body.decision === "approve" ? "approved" : body.decision === "changes" ? "changes_requested" : "rejected";
  const was = p.status;
  const at = new Date(now).toISOString();
  const patch = { status, reviewer_id: who.id, reviewed_at: at, review_note: note, updated_at: at };
  const upd = (await db.from("clinic_case_papers").update(patch).eq("id", p.id).in("status", [...DECIDABLE])) as Res<unknown>;
  if (upd.error?.code === "23505") throw new ApiFail("conflict", "A newer version of this paper was uploaded. Review that one.");
  needStep(upd, null);
  const rec = caseRec;
  await logEvent(db, {
    cohort_id: p.cohort_id,
    user_id: p.user_id,
    entity: "paper",
    entity_id: p.id,
    action: body.decision === "approve" ? "paper_approved" : body.decision === "changes" ? "paper_changes" : "paper_rejected",
    actor: who.id,
    before: { status: was },
    after: { status },
    reason: note,
  });
  if (was !== status) {
    const n = decisionNotice(body.decision, p.kind, rec?.case_date ?? localDate(now), note);
    await notify({ userIds: [p.user_id], title: n.title, text: n.text, sentBy: who.id, link: "/opd?view=papers" }).catch(() => 0);
  }
  return adminPaperView(db, { ...p, ...patch } as CasePaperRow, rec);
}

/** Undo the decision on a paper that is not of an OPD day: it waits again, and the student hears that nothing is asked of them. */
async function takePaperBack(db: Db, who: Staff, p: CasePaperRow, rec: CaseRecordRow | null, now: number, notify: Notify): Promise<void> {
  const r = (await db.from("clinic_case_papers").update({ status: "submitted", reviewer_id: null, reviewed_at: null, review_note: null, updated_at: new Date(now).toISOString() }).eq("id", p.id).eq("status", p.status).select("id")) as Res<{ id: string }[]>;
  if (r.error?.code === "23505" || !needStep(r, []).length) throw new ApiFail("conflict", "This paper just changed. Reload the list.");
  await logEvent(db, { cohort_id: p.cohort_id, user_id: p.user_id, entity: "paper", entity_id: p.id, action: "paper_taken_back", actor: who.id, before: { status: p.status }, after: { status: "submitted" } });
  await notify({ userIds: [p.user_id], title: "Your case paper is waiting again", text: `Your paper for the case on ${fmtDay(rec?.case_date ?? localDate(now))} is looked at again. You do not have to send it again.`, sentBy: who.id, link: "/opd?view=papers" }).catch(() => 0);
}

/** One paper as the admin list shows it. */
export async function adminPaperView(db: Db, p: CasePaperRow, rec: CaseRecordRow | null): Promise<ClinicOpdAdminPaper> {
  const names = await namesOf(db, [p.user_id, ...(p.reviewer_id ? [p.reviewer_id] : [])]);
  return {
    ...toPaper(p),
    caseId: p.case_id,
    userId: p.user_id,
    name: names.get(p.user_id)?.name ?? null,
    roll: names.get(p.user_id)?.roll ?? null,
    caseDate: rec?.case_date ?? "",
    caseSource: rec?.source ?? "opd",
    dueOn: rec ? paperDueOf(rec) : null,
    reviewer: p.reviewer_id ? (names.get(p.reviewer_id)?.name ?? null) : null,
  };
}

/** POST /clinic/admin/opd/papers/:id/relink: the paper was put on the wrong case of the same student. */
export async function relinkPaper(db: Db, who: Staff, paperId: string, body: z.infer<typeof relinkSchema>, now: number): Promise<ClinicOpdAdminPaper> {
  const p = await loadPaper(db, paperId);
  // Moving a paper shows its details: the review permission, like every paper read.
  await requireStaff(db, who, "opd.papers.review", p.cohort_id);
  await assertSandbox([p.cohort_id]);
  await assertCohortOpen(db, p.cohort_id);
  if (p.case_id === body.caseId) return adminPaperView(db, p, needStep((await db.from("clinic_case_records").select("*").eq("id", p.case_id).maybeSingle()) as Res<CaseRecordRow>, null as CaseRecordRow | null));
  const target = needStep((await db.from("clinic_case_records").select("*").eq("id", body.caseId).maybeSingle()) as Res<CaseRecordRow>, null as CaseRecordRow | null);
  if (!target || target.user_id !== p.user_id || target.cohort_id !== p.cohort_id || target.completion === "void") throw new ApiFail("not_found", "That case was not found for this student.");
  const there = needStep((await db.from("clinic_case_papers").select("*").eq("case_id", target.id).eq("kind", p.kind)) as Res<CasePaperRow[]>, []);
  if (LISTED.includes(p.status) && there.some((x) => LISTED.includes(x.status) && x.status !== "rejected")) throw new ApiFail("conflict", "That case already has this paper.");
  const version = there.reduce((m, x) => Math.max(m, x.version), 0) + 1;
  const at = new Date(now).toISOString();
  needStep(await db.from("clinic_case_papers").update({ case_id: target.id, version, due_on: target.paper_due_on ?? null, updated_at: at }).eq("id", p.id), null);
  await logEvent(db, { cohort_id: p.cohort_id, user_id: p.user_id, entity: "paper", entity_id: p.id, action: "paper_relinked", actor: who.id, before: { caseId: p.case_id, version: p.version }, after: { caseId: target.id, version }, reason: body.reason ?? null });
  return adminPaperView(db, { ...p, case_id: target.id, version, due_on: target.paper_due_on ?? null }, target);
}
