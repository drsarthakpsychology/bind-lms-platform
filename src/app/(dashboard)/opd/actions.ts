"use server";

/**
 * The student's own OPD case papers on the website: my cases with their
 * papers, a private place to send one PDF (straight to storage), finishing the
 * upload (the server checks it is a PDF and not too big), opening my paper,
 * and taking back a paper nobody has opened yet. A student only ever acts for
 * themselves. Each answers { ok: true, data } or { ok: false, code, error }.
 */
import { revalidatePath } from "next/cache";

import type { ApiErrorCode, ClinicMyOpdCases, ClinicMyVisitCases, ClinicOpdCase, ClinicOpdFileLink, ClinicOpdPaperDone, ClinicOpdPaperUpload, ClinicVisitCase } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { requireSession } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { clinicDb } from "@/lib/clinic/db";
import { myOpdPlanCard, removeMyOpdAwayRange, saveMyOpdAvailability, saveMyOpdAwayRange } from "@/lib/clinic/engine/actions";
import { NO_CASE_MAX, noCaseSchema, sendNoCase, takeBackNoCase } from "@/lib/clinic/no-case";
import { finishUpload, listMyCases, myPaperFile, removeMyPaper, startUpload, uploadSchema } from "@/lib/clinic/papers/docs";
import { paperStore } from "@/lib/clinic/papers/storage";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { myVisitCases, sendVisit, startVisitUpload, visitSendSchema, visitUploadSchema } from "@/lib/clinic/visit-cases";
import { patientIn, type PatientDetail } from "@/lib/privacy/patient-details";
import { rateLimitWrite } from "@/lib/rate-limit";
import { askDoubt } from "../doubts/actions";

export type MyPapersResult<T> = { ok: true; data: T } | { ok: false; code: ApiErrorCode; error: string; /** What in the file seems to name a patient: the student may say it is a false alarm. */ patient?: PatientDetail[]; /** Which case of the day the answer is about. */ caseNo?: number };

const PLAIN: Partial<Record<ApiErrorCode, string>> = {
  unauthenticated: "Please log in again, then upload.",
  rate_limited: "Too many uploads in a short time. Wait a minute, then try again.",
  server_error: "That did not work because of a problem on our side. Try again in a minute.",
  bad_request: "Something about this file is not right. Pick the PDF again.",
};

async function run<T>(fn: (p: Profile) => Promise<T>, limit = false): Promise<MyPapersResult<T>> {
  try {
    const p = await requireSession();
    if (!p) return { ok: false, code: "unauthenticated", error: PLAIN.unauthenticated! };
    if (limit && !(await rateLimitWrite(`web:clinic-papers:${p.id}`, 30))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message && e.message !== MESSAGE[e.code] ? e.message : (PLAIN[e.code] ?? e.message), ...patientIn(e.details), ...(typeof e.details?.caseNo === "number" ? { caseNo: e.details.caseNo } : {}) };
    console.error("my opd papers failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: PLAIN.server_error! };
  }
}

/** After a save the OPD page and Home show the new state (also after Back). */
function fresh(): void {
  revalidatePath("/opd");
  revalidatePath("/dashboard");
}

const id = (v: unknown, what: string) => {
  if (typeof v !== "string" || !isUuid(v)) throw new ApiFail("not_found", what);
  return v;
};

export async function myOpdCases(cohortId?: string | null): Promise<MyPapersResult<ClinicMyOpdCases>> {
  return run((p) => listMyCases(clinicDb(), p.id, typeof cohortId === "string" ? idOrNull(cohortId) : null, Date.now()));
}

export async function startMyPaper(caseId: unknown, body: unknown): Promise<MyPapersResult<ClinicOpdPaperUpload>> {
  return run((p) => {
    const b = uploadSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request");
    return startUpload(clinicDb(), paperStore(), p.id, id(caseId, "That case was not found. Reload the page."), b.data, Date.now());
  }, true);
}

/** `detailsRemoved`: the tick that the patient's details are not in the PDF. Nothing is handed in without it. */
export async function finishMyPaper(paperId: unknown, detailsRemoved: unknown): Promise<MyPapersResult<ClinicOpdPaperDone>> {
  const r = await run((p) => {
    if (detailsRemoved !== true) throw new ApiFail("bad_request", "Remove the patient's details from the PDF, then tick the box.");
    return finishUpload(clinicDb(), paperStore(), p.id, id(paperId, "That upload was not found. Upload the paper again."), Date.now());
  }, true);
  if (r.ok) fresh();
  return r;
}

export async function myPaperLink(paperId: unknown): Promise<MyPapersResult<ClinicOpdFileLink>> {
  return run((p) => myPaperFile(clinicDb(), paperStore(), p.id, id(paperId, "That paper was not found."), false, Date.now()));
}

export async function takeBackMyPaper(paperId: unknown): Promise<MyPapersResult<ClinicOpdCase>> {
  const r = await run((p) => removeMyPaper(clinicDb(), paperStore(), p.id, id(paperId, "That paper was not found."), Date.now()), true);
  if (r.ok) fresh();
  return r;
}

/** My OPD days up to today and the cases and PDF I sent for each. */
export async function myVisits(cohortId?: string | null): Promise<MyPapersResult<ClinicMyVisitCases>> {
  return run((p) => myVisitCases(clinicDb(), p.id, typeof cohortId === "string" ? idOrNull(cohortId) : null, Date.now()));
}

/** A private place for the PDF of one case of an OPD day. */
export async function startMyVisit(assignmentId: unknown, body: unknown): Promise<MyPapersResult<ClinicOpdPaperUpload>> {
  return run((p) => {
    const b = visitUploadSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request");
    return startVisitUpload(clinicDb(), paperStore(), p.id, id(assignmentId, "That OPD day was not found. Reload the page."), b.data, Date.now());
  }, true);
}

/** The number of cases and the uploaded PDF of each, together. */
export async function sendMyVisit(assignmentId: unknown, body: unknown): Promise<MyPapersResult<ClinicVisitCase>> {
  const r = await run((p) => {
    const b = visitSendSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request", (body as { detailsRemoved?: unknown } | null)?.detailsRemoved === true ? "Write how many cases you took, from 1 to 20, and add one PDF for each." : "Remove the patient's details from the PDF, then tick the box.");
    return sendVisit(clinicDb(), paperStore(), p.id, id(assignmentId, "That OPD day was not found. Reload the page."), b.data, Date.now());
  }, true);
  if (r.ok) fresh();
  return r;
}

/** "I didn't get a case": no PDF, only what happened. */
export async function sendMyNoCase(assignmentId: unknown, body: unknown): Promise<MyPapersResult<ClinicVisitCase>> {
  const r = await run((p) => {
    const b = noCaseSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request", `Write at most ${NO_CASE_MAX} letters.`);
    return sendNoCase(clinicDb(), p.id, id(assignmentId, "That OPD day was not found. Reload the page."), b.data, Date.now());
  }, true);
  if (r.ok) fresh();
  return r;
}
export async function takeBackMyNoCase(assignmentId: unknown): Promise<MyPapersResult<ClinicVisitCase>> {
  const r = await run((p) => takeBackNoCase(clinicDb(), p.id, id(assignmentId, "That OPD day was not found. Reload the page."), Date.now()), true);
  if (r.ok) fresh();
  return r;
}

/** My planned OPD days (null before the OPD planning update or when I am in no cohort). */
export async function myOpdPlan() {
  return myOpdPlanCard();
}

/** Save my availability (the action refreshes the OPD page and Home itself). */
export async function saveMyAvailability(body: unknown) {
  return saveMyOpdAvailability(body);
}

/** A stretch of days away (up to 31 days at once; longer waits for the admin). Refreshes itself. */
export async function saveMyAwayStretch(body: unknown) {
  return saveMyOpdAwayRange(body);
}

/** Take back my stretch while it waits or before it starts. */
export async function removeMyAwayStretch(rangeId: unknown) {
  return removeMyOpdAwayRange(rangeId);
}

/**
 * "Problem filling this? Tell the admin": a private concern through the
 * existing Doubts system (only the student and the VIBHA team see it), with
 * the subject filled in.
 */
export async function tellAdminOpdProblem(text: unknown): Promise<{ error: string | null }> {
  const body = typeof text === "string" ? text.trim().slice(0, 2000) : "";
  if (body.length < 3) return { error: "Write a few words about the problem." };
  const r = await askDoubt({ title: "OPD form problem", body, markAs: "complaint" });
  return { error: r.error ?? null };
}
