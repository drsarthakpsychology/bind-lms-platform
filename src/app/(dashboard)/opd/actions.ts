"use server";

/**
 * The student's own OPD case papers on the website: my cases with their
 * papers, a private place to send one PDF (straight to storage), finishing the
 * upload (the server checks it is a PDF and not too big), opening my paper,
 * and taking back a paper nobody has opened yet. A student only ever acts for
 * themselves. Each answers { ok: true, data } or { ok: false, code, error }.
 */
import type { ApiErrorCode, ClinicMyOpdCases, ClinicOpdCase, ClinicOpdFileLink, ClinicOpdPaperDone, ClinicOpdPaperUpload } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { requireSession } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { clinicDb } from "@/lib/clinic/db";
import { finishUpload, listMyCases, myPaperFile, removeMyPaper, startUpload, uploadSchema } from "@/lib/clinic/papers/docs";
import { paperStore } from "@/lib/clinic/papers/storage";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { rateLimitWrite } from "@/lib/rate-limit";

export type MyPapersResult<T> = { ok: true; data: T } | { ok: false; code: ApiErrorCode; error: string };

const PLAIN: Partial<Record<ApiErrorCode, string>> = {
  unauthenticated: "Please sign in again, then upload.",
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
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message && e.message !== MESSAGE[e.code] ? e.message : (PLAIN[e.code] ?? e.message) };
    console.error("my opd papers failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: PLAIN.server_error! };
  }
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

export async function finishMyPaper(paperId: unknown): Promise<MyPapersResult<ClinicOpdPaperDone>> {
  return run((p) => finishUpload(clinicDb(), paperStore(), p.id, id(paperId, "That upload was not found. Upload the paper again."), Date.now()), true);
}

export async function myPaperLink(paperId: unknown): Promise<MyPapersResult<ClinicOpdFileLink>> {
  return run((p) => myPaperFile(clinicDb(), paperStore(), p.id, id(paperId, "That paper was not found."), false, Date.now()));
}

export async function takeBackMyPaper(paperId: unknown): Promise<MyPapersResult<ClinicOpdCase>> {
  return run((p) => removeMyPaper(clinicDb(), paperStore(), p.id, id(paperId, "That paper was not found."), Date.now()), true);
}
