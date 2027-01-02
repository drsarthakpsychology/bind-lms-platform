import type * as W from "@/api/contract";
import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";

import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import { withTries, type Picked } from "@/lecture/handin";
import { putPaper } from "./paper-road";
import { dateLabel } from "./logic";
import { noDash } from "./plan";
import { readEarlier } from "./requests";

/**
 * OPD case papers: one PDF per case (and an MMCQ paper when the cohort asks
 * for one). The student's cases come from the counts they state after each
 * visit and from offline cases the admin enters; each paper is uploaded
 * straight to private storage (a short-lived place the server gives), then
 * checked by the server ("done"). The admin side lists papers and missing
 * ones and reviews them one by one.
 *
 * The upload reuses the hand-in's sending (src/lecture/handin.ts): progress,
 * a stop only when no bytes move for 90 seconds, a few tries with short
 * waits, and a file that is sent stays sent, so Try again carries on.
 */

type Raw = Record<string, unknown>;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const day = (v: unknown): string | null => (typeof v === "string" && DATE.test(v) ? v : null);
function oneOf<T extends string>(v: unknown, list: readonly T[], d: T): T {
  return list.includes(v as T) ? (v as T) : d;
}

const KINDS = ["case", "mmcq", "other"] as const;
const SOURCES = ["opd", "offline", "admin"] as const;
const COMPLETIONS = ["completed", "verified", "void"] as const;
const STATES = ["pending", "overdue", "submitted", "under_review", "approved", "changes_requested", "rejected"] as const;
const PAPER_STATUSES = ["uploading", "submitted", "under_review", "approved", "changes_requested", "rejected", "superseded", "abandoned"] as const;
export const PAPER_FILTERS = ["missing", "late", "waiting", "accepted", "redo"] as const;
/** The most a paper may be when the server does not say (15 MB). */
export const DEFAULT_MAX_BYTES = 15 * 1024 * 1024;

/* ---------------------------------------------------------------- readers */

export function readPaper(v: unknown): W.ClinicOpdPaper | null {
  const r = obj(v);
  if (!str(r.id)) return null;
  return {
    id: str(r.id),
    kind: oneOf(r.kind, KINDS, "case"),
    version: Math.max(1, num(r.version, 1)),
    status: oneOf(r.status, PAPER_STATUSES, "submitted"),
    bytes: r.bytes === null || r.bytes === undefined ? null : num(r.bytes),
    name: strOr(r.name),
    uploadedAt: strOr(r.uploadedAt),
    late: bool(r.late),
    reviewedAt: strOr(r.reviewedAt),
    reviewNote: strOr(r.reviewNote) ? noDash(str(r.reviewNote)) : null,
  };
}

export function readCase(v: unknown): W.ClinicOpdCase | null {
  const r = obj(v);
  const date = day(r.date);
  if (!str(r.id) || !date) return null;
  return {
    id: str(r.id),
    source: oneOf(r.source, SOURCES, "opd"),
    completion: oneOf(r.completion, COMPLETIONS, "completed"),
    date,
    label: strOr(r.label) ? noDash(str(r.label)) : null,
    assignmentId: strOr(r.assignmentId),
    paperDueOn: day(r.paperDueOn),
    papers: arr<Raw>(r.papers).map((p) => ({ kind: oneOf(p.kind, KINDS, "case"), state: oneOf(p.state, STATES, "pending"), current: p.current ? readPaper(p.current) : null })),
    history: arr(r.history)
      .map(readPaper)
      .filter((x): x is W.ClinicOpdPaper => !!x),
    ...readEarlier(r.earlier),
  };
}

export type MyCases = W.ClinicMyOpdCases & { ready: boolean };
export function readMyCases(v: unknown): MyCases {
  const r = obj(v);
  return {
    ready: true,
    v: 1,
    cohortId: strOr(r.cohortId),
    maxBytes: num(r.maxBytes) > 0 ? num(r.maxBytes) : DEFAULT_MAX_BYTES,
    kinds: arr<unknown>(r.kinds).filter((k): k is W.ClinicOpdPaperKind => KINDS.includes(k as W.ClinicOpdPaperKind)),
    cases: arr(r.cases)
      .map(readCase)
      .filter((x): x is W.ClinicOpdCase => !!x && x.completion !== "void")
      .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1)),
  };
}
/** One student's cases for the admin (GET /clinic/admin/opd/cases): cases marked not done stay, so they can be counted again. Newest first. */
export function readAdminCases(v: unknown): W.ClinicOpdCase[] {
  return arr(obj(v).cases)
    .map(readCase)
    .filter((x): x is W.ClinicOpdCase => !!x)
    .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
}
/** POST /clinic/admin/opd/cases answers the new cases. */
export const readCaseList = (v: unknown): W.ClinicOpdCase[] => arr(v).map(readCase).filter((x): x is W.ClinicOpdCase => !!x);
export const noCases = (ready: boolean): MyCases => ({ ready, v: 1, cohortId: null, maxBytes: DEFAULT_MAX_BYTES, kinds: [], cases: [] });

function readBackup(v: unknown): Pick<W.ClinicOpdPaperUpload, "backup"> {
  const b = obj(v);
  return str(b.path).startsWith("/api/") && num(b.partBytes) > 0 ? { backup: { path: str(b.path), partBytes: num(b.partBytes) } } : {};
}

export function readUpload(v: unknown): W.ClinicOpdPaperUpload {
  const r = obj(v);
  const headers = Object.fromEntries(Object.entries(obj(r.headers)).filter(([, x]) => typeof x === "string")) as Record<string, string>;
  if (!str(r.paperId) || !str(r.uploadUrl)) throw new ApiFailure("server_error", "The upload could not start. Try again in a minute.", 0);
  return { paperId: str(r.paperId), uploadUrl: str(r.uploadUrl), method: "PUT", headers, expiresAt: str(r.expiresAt), maxBytes: num(r.maxBytes, DEFAULT_MAX_BYTES), ...readBackup(r.backup) };
}

export function readDone(v: unknown): W.ClinicOpdPaperDone {
  const r = obj(v);
  const paper = readPaper(r.paper);
  const c = readCase(r.case);
  if (!paper || !c) throw new ApiFailure("server_error", "The paper was sent, but the answer could not be read. Pull down to refresh.", 0);
  return { paper, case: c };
}

export function readLink(v: unknown): W.ClinicOpdFileLink {
  const r = obj(v);
  const url = str(r.url);
  if (!/^https:\/\//.test(url) && !url.startsWith("mock://")) throw new ApiFailure("server_error", "The paper could not be opened. Try again.", 0);
  return { url, expiresAt: str(r.expiresAt) };
}

/** What the server saw inside the PDF (nothing from an older server). */
export function readCheck(v: unknown): { check?: W.ClinicPaperCheck } {
  if (!v || typeof v !== "object") return {};
  const r = obj(v);
  return { check: { scan: bool(r.scan), found: arr<unknown>(r.found).filter((k): k is W.PatientDetailKind => k === "phone" || k === "email" || k === "id" || k === "name"), ...(str(r.same) ? { same: str(r.same) } : {}) } };
}
export function readAdminPaper(v: unknown): W.ClinicOpdAdminPaper | null {
  const p = readPaper(v);
  const r = obj(v);
  const caseDate = day(r.caseDate);
  if (!p || !str(r.caseId) || !str(r.userId) || !caseDate) return null;
  return { ...p, caseId: str(r.caseId), userId: str(r.userId), name: strOr(r.name), roll: strOr(r.roll), caseDate, caseSource: oneOf(r.caseSource, SOURCES, "opd"), dueOn: day(r.dueOn), reviewer: strOr(r.reviewer), ...readCheck(r.check) };
}

export type AdminPapers = W.ClinicOpdAdminPapers & { ready: true };
export function readAdminPapers(v: unknown): AdminPapers {
  const r = obj(v);
  const counts = r.counts && typeof r.counts === "object" ? obj(r.counts) : null;
  return {
    ready: true,
    v: 1,
    cohortId: str(r.cohortId),
    canReview: bool(r.canReview),
    papers: arr(r.papers)
      .map(readAdminPaper)
      .filter((x): x is W.ClinicOpdAdminPaper => !!x),
    cursor: strOr(r.cursor),
    missing: arr<Raw>(r.missing)
      .map((x) => {
        const caseDate = day(x.caseDate);
        if (!str(x.caseId) || !str(x.userId) || !caseDate) return null;
        return { caseId: str(x.caseId), userId: str(x.userId), name: strOr(x.name), roll: strOr(x.roll), caseDate, caseSource: oneOf(x.caseSource, SOURCES, "opd"), kind: oneOf(x.kind, KINDS, "case"), dueOn: day(x.dueOn), state: oneOf(x.state, STATES, "overdue") };
      })
      .filter((x): x is W.ClinicOpdMissingPaper => !!x),
    counts: counts ? (Object.fromEntries(PAPER_FILTERS.map((k) => [k, Math.max(0, num(counts[k]))])) as Record<W.ClinicOpdPaperFilter, number>) : undefined,
  };
}

/* ------------------------------------------------------------------ words */

export const KIND_NAME: Record<W.ClinicOpdPaperKind, string> = { case: "Case paper", mmcq: "MMCQ paper", other: "Other paper" };
export const FILTER_NAME: Record<W.ClinicOpdPaperFilter, string> = { waiting: "To review", missing: "Missing", late: "Late", redo: "To redo", accepted: "Approved" };

/** A paper still to upload (or upload again). */
export const needsUpload = (s: W.ClinicOpdPaperState): boolean => s === "pending" || s === "overdue" || s === "changes_requested" || s === "rejected";

/** The student's line for one paper. No dashes. */
export function paperLine(p: W.ClinicOpdCase["papers"][number], dueOn: string | null): string {
  const note = p.current?.reviewNote;
  switch (p.state) {
    case "pending":
      return dueOn ? `Due by ${dateLabel(dueOn)}` : "To upload";
    case "overdue":
      return "Late. Upload it as soon as you can.";
    case "submitted":
      return "Uploaded. Waiting for review.";
    case "under_review":
      return "Uploaded. Being reviewed.";
    case "approved":
      return "Approved";
    case "changes_requested":
      return note ? `Needs changes: ${note}` : "Needs changes";
    case "rejected":
      return note ? `Not accepted: ${note}` : "Not accepted";
  }
}

/** "Case on Tue 8 Dec" or "Done offline, Tue 8 Dec", with the admin's label when there is one. */
export function caseTitle(c: Pick<W.ClinicOpdCase, "date" | "label" | "source">): string {
  const when = dateLabel(c.date);
  if (c.label) return `${c.label}, ${when}`;
  return c.source === "opd" ? `Case on ${when}` : `Done offline, ${when}`;
}

export const mbOf = (bytes: number): number => Math.max(1, Math.round(bytes / (1024 * 1024)));
export const uploadButton = (k: W.ClinicOpdPaperKind, again: boolean): string => (again ? "Upload again" : k === "case" ? "Upload case paper (PDF)" : k === "mmcq" ? "Upload MMCQ paper (PDF)" : "Upload paper (PDF)");

/** A picked file, with the type the picker reported when it gave one. */
export type PickedPdf = Picked & { mimeType?: string | null };
export const UNREADABLE = "This file could not be read. Pick it again from Files.";

/** The file's real size when the picker gave none (read from the file itself); null when it still cannot be read. */
export function sizeOf(f: Picked): number | null {
  if (typeof f.size === "number" && f.size >= 0) return f.size;
  try {
    const file = new File(f.uri) as unknown as { size?: unknown; info?: () => { size?: unknown } };
    const n = typeof file.info === "function" ? file.info().size : file.size;
    return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : typeof file.size === "number" ? file.size : null;
  } catch {
    return null;
  }
}

/** Endings and types that are plainly something else. */
const OTHER_NAME = /\.(jpe?g|png|heic|heif|webp|gif|bmp|tiff?|docx?|pptx?|xlsx?|txt|zip|rar|mp[34]|mov|m4a)$/i;
const OTHER_TYPE = /^(image|video|audio|text)\/|word|excel|powerpoint|officedocument|zip/i;

/**
 * A picked file that cannot be a paper: the line to show, or null when fine.
 * Only a file that is plainly something else is refused here. Some phones hand
 * over a real PDF with no ".pdf" and no type (26 Dec 2026); the server looks
 * inside every file and has the last word.
 */
export function checkPdf(f: PickedPdf, maxBytes: number): string | null {
  const type = (f.mimeType ?? "").trim();
  const pdf = /\.pdf$/i.test(f.name.trim()) || /pdf/i.test(type);
  if (!pdf && (OTHER_NAME.test(f.name.trim()) || OTHER_TYPE.test(type))) return "This is not a PDF. Scan it to PDF and try again.";
  if (f.size === null) return UNREADABLE;
  if (f.size !== null && f.size > maxBytes) return `This file is too big. The most is ${mbOf(maxBytes)} MB.`;
  if (f.size === 0) return "This file is empty. Pick the PDF again.";
  return null;
}

/* ----------------------------------------------------------------- upload */

/**
 * One paper upload from the first press to the moment the server accepts it.
 * `clientId` is the same on every try (the server then gives the same paper,
 * never a second one); `sent` keeps a file that is fully sent, so Try again
 * only asks the server to check it. Picking another file starts a new job.
 */
export type PaperJob = { clientId: string; file: string | null; paperId: string | null; sent: boolean };
/** The server keeps `clientId` as a uuid: any other name was refused, and no PDF could be sent. */
export const newPaperJob = (): PaperJob => ({ clientId: Crypto.randomUUID(), file: null, paperId: null, sent: false });
/** The name as the server takes it: at most 200 letters and ending in .pdf, also when the phone gave a PDF without it. */
export const pdfName = (name: string): string => `${name.trim().replace(/\.pdf$/i, "").slice(0, 190) || "Case papers"}.pdf`;
/** "This paper is already uploaded": an earlier try arrived and only its answer was lost. The paper it became, else null. */
export const arrivedAs = (e: unknown): string | null => (e instanceof ApiFailure && e.code === "conflict" && typeof e.details.paperId === "string" ? e.details.paperId : null);
const fileKey = (caseId: string, kind: string, f: Picked) => `${caseId}|${kind}|${f.uri}|${f.name}|${f.size ?? ""}`;

/**
 * Sends one PDF for one case and kind. `onShare` hears how much is sent
 * (0 to 1, never backwards). Throws the server's own words on a refusal
 * (not a PDF, too big, closed), and a plain line when the connection fails.
 */
export async function uploadPaper(caseId: string, kind: W.ClinicOpdPaperKind, f: Picked, onShare: (share: number) => void, job: PaperJob, falseAlarm = false): Promise<W.ClinicOpdPaperDone> {
  const bytes = f.size;
  if (bytes === null) throw new ApiFailure("bad_request", UNREADABLE, 0);
  const key = fileKey(caseId, kind, f);
  if (job.file !== key) Object.assign(job, newPaperJob(), { file: key });
  let top = 0;
  const tell = (x: number) => {
    top = Math.max(top, Math.min(1, x));
    onShare(top);
  };
  if (!job.sent) {
    tell(0);
    await withTries(async () => {
      const prep = readUpload(await api.post<unknown>(`/clinic/opd/cases/${encodeURIComponent(caseId)}/papers/upload`, { kind, clientId: job.clientId, bytes, name: pdfName(f.name) } satisfies W.ClinicOpdPaperUploadBody));
      job.paperId = prep.paperId;
      await putPaper(f.uri, prep, (s) => tell(s * 0.95));
    });
    job.sent = true;
  }
  tell(0.95);
  const paperId = job.paperId!;
  const done = readDone(await withTries(() => api.post<unknown>(`/clinic/opd/papers/${encodeURIComponent(paperId)}/done`, { detailsRemoved: true, ...(falseAlarm ? { falseAlarm: true } : {}) })));
  tell(1);
  return done;
}
