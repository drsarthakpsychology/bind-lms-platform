import "server-only";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import { createHash } from "node:crypto";
import { z } from "zod";
import type { ClinicOpdOldPapers, ClinicOpdRemoveOldPapersResult } from "@/lib/app-api/contract";
import type { ClinicMyOpdCases, ClinicOpdCase, ClinicOpdFileLink, ClinicOpdPaper, ClinicOpdPaperDone, ClinicOpdPaperKind, ClinicOpdPaperUpload } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { must, studentCohort, type Db } from "../data";
import { isCheckedCase, paperDueOf } from "../case-count";
import { paperKey, paperState } from "../opd-store";
import { localDate } from "../time";
import {
  DEFAULT_PAPER_RULES,
  PAPERS_NOT_READY,
  assertCohortOpen,
  idleCohorts,
  logEvent,
  needStep,
  paperRules,
  soft,
  softAll,
  stepMissing,
  tooBigText,
  type CasePaperRow,
  type CaseRecordRow,
  type PaperRules,
  type Staff,
  isBeingRead,
} from "./records";
import { earlierOf, paperDecisions } from "./decisions";
import { lookInside, type PaperCheck } from "./look-inside";
import { backupFor } from "./relay-sign";
import { PAPER_CONTENT_TYPE, type PaperStore } from "./storage";

/**
 * Case papers: one scanned PDF per case (and an MMCQ paper when the cohort asks for it).
 *
 *   1. startUpload   makes a paper row (status uploading, next version, the app's clientId) and a
 *                    10 minute signed PUT link that only takes a PDF. A retry with the same clientId
 *                    gets the same row and a fresh link.
 *   2. the app or web sends the file straight to storage.
 *   3. finishUpload  the server checks the file is there, not over the size cap, starts like a PDF
 *                    and has the PDF content type; looks for patient details in its typed text;
 *                    stores its sha256; marks it submitted and the
 *                    older version superseded (kept, never deleted). Sending it again is safe.
 *   4. reading       always through the server: the owner of the paper (here) or a reviewer
 *                    (review.ts), a 5 minute signed link, and a history row.
 */

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

export const NOT_PDF = "This is not a PDF. Scan it to PDF and try again.";
export const NOT_ARRIVED = "The file did not arrive. Upload it again.";
export const UPLOAD_EXPIRED = "This upload has expired. Upload the paper again.";
const UPLOAD_SECONDS = 600;
const READ_SECONDS = 300;
const UPLOADED: readonly CasePaperRow["status"][] = ["submitted", "under_review", "approved", "changes_requested", "rejected"];

/**
 * The name the phone gives one upload, the same on every try. It is stored as a uuid. The website sends one; every
 * app build so far sends a name of its own ("wmk1x2-1-ab12cd34"), which was refused, so no PDF from the app could be
 * sent at all. Such a name is turned into its own uuid, always the same one.
 */
export const uploadIdSchema = z
  .string()
  .regex(/^[A-Za-z0-9-]{8,100}$/)
  .transform((v) => (z.string().uuid().safeParse(v).success ? v.toLowerCase() : uuidOf(v)));
function uuidOf(name: string): string {
  const h = createHash("sha256").update(`paper-upload:${name}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export const uploadSchema = z
  .object({
    kind: z.enum(["case", "mmcq", "other"]),
    clientId: uploadIdSchema,
    bytes: z.number().int().min(1).max(20 * 1024 * 1024),
    name: z.string().trim().max(200).optional(),
  })
  .strict();

/* ------------------------------------------------------------ views */

export function toPaper(p: CasePaperRow): ClinicOpdPaper {
  return {
    id: p.id,
    kind: p.kind,
    version: p.version,
    status: p.status,
    bytes: p.bytes ?? null,
    name: p.original_name ?? null,
    uploadedAt: p.uploaded_at ?? null,
    late: Boolean(p.late),
    reviewedAt: p.reviewed_at ?? null,
    reviewNote: p.review_note ?? null,
  };
}

const STANDS: Record<string, "accepted" | "sent_back" | "not_accepted"> = { approved: "accepted", changes_requested: "sent_back", rejected: "not_accepted" };

/** One case as the student (and the admin) sees it: a state per kind the cohort needs, and every version. */
export function caseView(rec: CaseRecordRow, papers: readonly CasePaperRow[], kinds: readonly ClinicOpdPaperKind[], today: string, now: number, decisions?: Awaited<ReturnType<typeof paperDecisions>>): ClinicOpdCase {
  const mine = papers.filter((p) => p.case_id === rec.id && p.status !== "uploading" && p.status !== "abandoned").sort((a, b) => b.version - a.version);
  const allKinds = [...new Set<ClinicOpdPaperKind>([...kinds, ...mine.map((p) => p.kind)])];
  return {
    id: rec.id,
    source: rec.source,
    completion: rec.completion,
    date: rec.case_date,
    label: rec.label ?? null,
    assignmentId: rec.assignment_id ?? null,
    paperDueOn: paperDueOf(rec),
    papers: allKinds.map((kind) => {
      const ofKind = mine.filter((p) => p.kind === kind);
      const found = ofKind.find((p) => UPLOADED.includes(p.status)) ?? null;
      // Opened a while ago and not decided: for the student it waits like any other, and can be changed.
      const current = found?.status === "under_review" && !isBeingRead(found, now) ? { ...found, status: "submitted" as const } : found;
      const state = current ? (current.status as Exclude<ReturnType<typeof paperState>, "pending" | "overdue">) : paperState(ofKind, paperDueOf(rec), today);
      // A checked case is accepted without a PDF: older apps then ask for nothing either.
      return { kind, state: isCheckedCase(rec) && state === "pending" ? "approved" : state, current: current ? toPaper(current) : null };
    }),
    history: mine.map(toPaper),
    ...(decisions ? { earlier: earlierOf(decisions, mine.map((p) => p.id), STANDS[mine.find((p) => UPLOADED.includes(p.status))?.status ?? ""] ?? null) } : {}),
  };
}

/** A student's counting cases in one cohort with their papers (empty before the SQL). */
export async function casesOf(db: Db, cohortId: string, userId: string, now: number, rules?: PaperRules): Promise<{ rules: PaperRules; cases: ClinicOpdCase[] } | null> {
  const r = rules ?? (await paperRules(db, cohortId));
  const recs = soft((await db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).eq("user_id", userId).order("case_date")) as Res<CaseRecordRow[]>, []);
  if (recs === null) return null;
  const live = recs.filter((x) => x.completion !== "void");
  const papers = live.length ? (soft((await db.from("clinic_case_papers").select("*").eq("user_id", userId).in("case_id", live.map((x) => x.id))) as Res<CasePaperRow[]>, []) ?? []) : [];
  const decisions = papers.length ? await paperDecisions(db, cohortId, userId) : undefined;
  const ordered = [...live].sort((a, b) => a.case_date.localeCompare(b.case_date) || (a.slot ?? 0) - (b.slot ?? 0) || a.created_at.localeCompare(b.created_at));
  return { rules: r, cases: ordered.map((x) => caseView(x, papers, r.kinds, localDate(now), now, decisions)) };
}

/** GET /clinic/opd/cases: my cases and what each still needs. */
export async function listMyCases(db: Db, userId: string, cohort: string | null, now: number): Promise<ClinicMyOpdCases> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return { v: 1, cohortId: null, maxBytes: DEFAULT_PAPER_RULES.maxBytes, kinds: DEFAULT_PAPER_RULES.kinds, cases: [] };
  const got = await casesOf(db, c.cohortId, userId, now);
  const rules = got?.rules ?? (await paperRules(db, c.cohortId));
  return { v: 1, cohortId: c.cohortId, maxBytes: rules.maxBytes, kinds: rules.kinds, cases: got?.cases ?? [] };
}

/** A case without paper details (file names, review notes, versions), for staff who may not review papers. */
export function withoutPaperDetails(c: ClinicOpdCase): ClinicOpdCase {
  return { ...c, papers: c.papers.map((p) => ({ kind: p.kind, state: p.state, current: null })), history: [], earlier: undefined };
}

/** One student's cases for the admin (same shape as the student's own list). 503 before the SQL. */
export async function studentCases(db: Db, cohortId: string, userId: string, now: number): Promise<ClinicMyOpdCases> {
  const got = await casesOf(db, cohortId, userId, now);
  if (!got) throw new ApiFail("unavailable", PAPERS_NOT_READY);
  return { v: 1, cohortId, maxBytes: got.rules.maxBytes, kinds: got.rules.kinds, cases: got.cases };
}

/** One case for the admin, after a correction (a voided case is shown too). */
export async function oneCase(db: Db, rec: CaseRecordRow, now: number): Promise<ClinicOpdCase> {
  const rules = await paperRules(db, rec.cohort_id);
  const papers = needStep((await db.from("clinic_case_papers").select("*").eq("case_id", rec.id)) as Res<CasePaperRow[]>, []);
  return caseView(rec, papers, rules.kinds, localDate(now), now);
}

/* ----------------------------------------------------------- upload */

async function ownCase(db: Db, userId: string, caseId: string): Promise<CaseRecordRow> {
  const rec = needStep((await db.from("clinic_case_records").select("*").eq("id", caseId).eq("user_id", userId).maybeSingle()) as Res<CaseRecordRow>, null as CaseRecordRow | null);
  // Another student's case answers exactly like a missing one.
  if (!rec || rec.completion === "void") throw new ApiFail("not_found", "That case was not found.");
  return rec;
}

/** POST /clinic/opd/cases/:id/papers/upload */
export async function startUpload(db: Db, store: PaperStore, userId: string, caseId: string, body: z.infer<typeof uploadSchema>, now: number): Promise<ClinicOpdPaperUpload> {
  const rec = await ownCase(db, userId, caseId);
  await assertCohortOpen(db, rec.cohort_id, true);
  const rules = await paperRules(db, rec.cohort_id);
  if (body.kind !== "other" && !rules.kinds.includes(body.kind)) throw new ApiFail("bad_request", "This paper is not needed for this case.");
  if (body.bytes > rules.maxBytes) throw new ApiFail("too_large", tooBigText(rules.maxBytes));
  const name = body.name?.trim() || null;
  if (name && !/\.pdf$/i.test(name)) throw new ApiFail("bad_request", NOT_PDF);

  const answer = async (row: CasePaperRow): Promise<ClinicOpdPaperUpload> => ({
    paperId: row.id,
    uploadUrl: await store.signPut(row.r2_key, PAPER_CONTENT_TYPE, UPLOAD_SECONDS),
    method: "PUT",
    headers: { "Content-Type": PAPER_CONTENT_TYPE },
    expiresAt: new Date(now + UPLOAD_SECONDS * 1000).toISOString(),
    maxBytes: rules.maxBytes,
    ...withBackup(row.id, now),
  });
  const byClient = async () => needStep((await db.from("clinic_case_papers").select("*").eq("user_id", userId).eq("client_id", body.clientId).maybeSingle()) as Res<CasePaperRow>, null as CasePaperRow | null);

  // A retry of the same upload: the same row, a fresh link.
  const again = await byClient();
  if (again) {
    if (again.case_id !== rec.id || again.kind !== body.kind) throw new ApiFail("bad_request", "That upload belongs to another paper. Try again.");
    if (again.status === "uploading") return answer(again);
    if (again.status === "abandoned") throw new ApiFail("conflict", UPLOAD_EXPIRED);
    throw new ApiFail("conflict", "This paper is already uploaded.", { paperId: again.id });
  }

  const all = needStep((await db.from("clinic_case_papers").select("*").eq("case_id", rec.id).eq("kind", body.kind)) as Res<CasePaperRow[]>, []);
  if (all.some((p) => p.status === "approved")) throw new ApiFail("conflict", "This paper is already approved.");
  if (all.some((p) => isBeingRead(p, now))) throw new ApiFail("conflict", "This paper is being reviewed now. Wait for the result.");
  let version = all.reduce((m, p) => Math.max(m, p.version), 0) + 1;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (version > 100) throw new ApiFail("conflict", "This paper was uploaded too many times. Ask the admin.");
    const id = crypto.randomUUID();
    const row = {
      id,
      case_id: rec.id,
      cohort_id: rec.cohort_id,
      user_id: userId,
      kind: body.kind,
      version,
      r2_key: paperKey(rec.cohort_id, userId, rec.id, id),
      original_name: name,
      status: "uploading",
      client_id: body.clientId,
      due_on: paperDueOf(rec),
      late: false,
    };
    const ins = (await db.from("clinic_case_papers").insert(row)) as Res<unknown>;
    if (!ins.error) return answer({ ...row, created_at: new Date(now).toISOString() } as unknown as CasePaperRow);
    if (stepMissing(ins.error)) throw new ApiFail("unavailable", PAPERS_NOT_READY);
    if (ins.error.code !== "23505") must(ins as never, null);
    // Two sends at once: the same clientId won, or another upload took this version.
    const won = await byClient();
    if (won) return answer(won);
    version += 1;
  }
  throw new ApiFail("conflict", "Another upload of this paper is under way. Try again.");
}

/** A student's own name on their work is not a patient's. Not known: the check is only stricter. */
async function ownName(db: Db, userId: string): Promise<string | null> {
  try {
    const r = (await db.from("profiles").select("name").eq("id", userId).maybeSingle()) as Res<{ name: string | null }>;
    return r.data?.name ?? null;
  } catch {
    return null;
  }
}

/** The second road, through this website, for phones that cannot reach the storage. */
function withBackup(paperId: string, now: number): Pick<ClinicOpdPaperUpload, "backup"> {
  const backup = backupFor(paperId, now);
  return backup ? { backup } : {};
}

/** True when the file starts like a PDF ("%PDF-" in the first 1024 bytes, as readers allow). */
export function looksLikePdf(bytes: Uint8Array): boolean {
  const head = Buffer.from(bytes.subarray(0, 1024)).toString("latin1");
  return head.includes("%PDF-");
}

/**
 * Mark an upload abandoned and remove its file (a refused or expired upload). The file is removed
 * only when this call changed the row: if another request finished it meanwhile, its file stays.
 */
export async function abandon(db: Db, store: PaperStore, p: Pick<CasePaperRow, "id" | "r2_key">, now: number): Promise<boolean> {
  const r = (await db.from("clinic_case_papers").update({ status: "abandoned", updated_at: new Date(now).toISOString() }).eq("id", p.id).eq("status", "uploading").select("id")) as Res<{ id: string }[]>;
  if (r.error || !(r.data ?? []).length) return false;
  await store.remove(p.r2_key).catch(() => undefined);
  return true;
}

/** What the server saw in an uploaded file. */
export type SeenFile = { size: number; sha256: string; check: PaperCheck };

/** Reads an uploaded file and says no only when it did not arrive, is not a PDF or is too big (owner, 2 Jan 2027: nothing inside is checked for the student; what was seen is only shown to the admin). Hands nothing in. */
export async function seeFile(db: Db, store: PaperStore, userId: string, p: CasePaperRow, now: number): Promise<SeenFile> {
  const rules = await paperRules(db, p.cohort_id);
  const head = await store.head(p.r2_key);
  if (!head || !head.size) throw new ApiFail("bad_request", NOT_ARRIVED);
  if (head.size > rules.maxBytes) {
    await abandon(db, store, p, now);
    throw new ApiFail("too_large", tooBigText(rules.maxBytes));
  }
  if (head.contentType && !/^application\/pdf\b/i.test(head.contentType)) {
    await abandon(db, store, p, now);
    throw new ApiFail("bad_request", NOT_PDF);
  }
  const bytes = await store.read(p.r2_key, rules.maxBytes);
  if (!bytes || !bytes.length) throw new ApiFail("bad_request", NOT_ARRIVED);
  if (bytes.length > rules.maxBytes) {
    await abandon(db, store, p, now);
    throw new ApiFail("too_large", tooBigText(rules.maxBytes));
  }
  if (!looksLikePdf(bytes)) {
    await abandon(db, store, p, now);
    throw new ApiFail("bad_request", NOT_PDF);
  }
  const check: PaperCheck = await lookInside(bytes, await ownName(db, userId));
  return { size: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex"), check };
}

/**
 * POST /clinic/opd/papers/:id/done: check the file and hand the paper in. Repeat-safe.
 * Only the kind of file and its size can stop it. What was seen inside is a mark for the admin (paperChecks).
 */
export async function finishUpload(db: Db, store: PaperStore, userId: string, paperId: string, now: number, seen?: SeenFile): Promise<ClinicOpdPaperDone> {
  const load = async () => needStep((await db.from("clinic_case_papers").select("*").eq("id", paperId).eq("user_id", userId).maybeSingle()) as Res<CasePaperRow>, null as CasePaperRow | null);
  const p = await load();
  if (!p) throw new ApiFail("not_found", "That paper was not found.");
  const today = localDate(now);
  const done = async (row: CasePaperRow): Promise<ClinicOpdPaperDone> => {
    const rec = await ownCase(db, userId, row.case_id);
    const papers = needStep((await db.from("clinic_case_papers").select("*").eq("case_id", rec.id)) as Res<CasePaperRow[]>, []);
    const rules = await paperRules(db, rec.cohort_id);
    return { paper: toPaper(row), case: caseView(rec, papers, rules.kinds, today, now) };
  };
  // Sent again after it was handed in: the same answer, nothing written.
  if (UPLOADED.includes(p.status)) return done(p);
  if (p.status !== "uploading") throw new ApiFail("conflict", UPLOAD_EXPIRED);
  await assertCohortOpen(db, p.cohort_id, true);

  const { size, sha256, check } = seen ?? (await seeFile(db, store, userId, p, now));
  const at = new Date(now).toISOString();
  const rec = await ownCase(db, userId, p.case_id);
  const due = paperDueOf(rec);
  const late = Boolean(due && today > due);

  // The older version of this paper is kept as superseded first (one live paper per case and kind).
  const older = needStep((await db.from("clinic_case_papers").select("id, status, updated_at").eq("case_id", p.case_id).eq("kind", p.kind)) as Res<Pick<CasePaperRow, "id" | "status" | "updated_at">[]>, []);
  if (older.some((o) => o.id !== p.id && (o.status === "approved" || isBeingRead(o, now)))) {
    await abandon(db, store, p, now);
    throw new ApiFail("conflict", "This paper was reviewed while you were uploading. Refresh to see it.");
  }
  const toSupersede = older.filter((o) => o.id !== p.id && ["submitted", "under_review", "changes_requested", "rejected"].includes(o.status)).map((o) => o.id);
  if (toSupersede.length) needStep(await db.from("clinic_case_papers").update({ status: "superseded", updated_at: at }).in("id", toSupersede).neq("status", "approved"), null);
  const upd = (await db
    .from("clinic_case_papers")
    .update({ status: "submitted", bytes: size, sha256, uploaded_at: at, late, due_on: due, updated_at: at })
    .eq("id", p.id)
    .eq("status", "uploading")) as Res<unknown>;
  if (upd.error?.code === "23505") throw new ApiFail("conflict", "Another upload of this paper just finished. Refresh to see it.");
  needStep(upd, null);
  const after = await load();
  if (!after) throw new ApiFail("not_found", "That paper was not found.");
  if (p.kind === "case") tellAdminsWaiting(db, { kind: "case_pdfs", cohortId: p.cohort_id, userId, what: "case PDF" });
  await logEvent(db, {
    cohort_id: p.cohort_id,
    user_id: userId,
    entity: "paper",
    entity_id: p.id,
    action: "paper_uploaded",
    actor: userId,
    after: { caseId: p.case_id, kind: p.kind, version: p.version, bytes: size, sha256, late },
    facts: { check },
  });
  return done(after);
}

/* ------------------------------------------------------------- read */

/** A short signed link to one paper. Callers check who may read it first. */
export async function signedPaperLink(db: Db, store: PaperStore, p: CasePaperRow, actor: string, download: boolean, now: number): Promise<ClinicOpdFileLink> {
  if (p.removed_at) throw new ApiFail("not_found", "This paper was removed after the keeping period.");
  if (!UPLOADED.includes(p.status) && p.status !== "superseded") throw new ApiFail("not_found", "That paper has no file yet.");
  const url = await store.signGet(p.r2_key, `${p.kind === "mmcq" ? "mmcq-paper" : "case-paper"}-v${p.version}.pdf`, download, READ_SECONDS);
  await logEvent(db, { cohort_id: p.cohort_id, user_id: p.user_id, entity: "paper", entity_id: p.id, action: download ? "paper_downloaded" : "paper_opened", actor });
  return { url, expiresAt: new Date(now + READ_SECONDS * 1000).toISOString() };
}

/** GET /clinic/opd/papers/:id/file: only the student who uploaded it. Anyone else gets "not found". */
export async function myPaperFile(db: Db, store: PaperStore, userId: string, paperId: string, download: boolean, now: number): Promise<ClinicOpdFileLink> {
  const p = needStep((await db.from("clinic_case_papers").select("*").eq("id", paperId).eq("user_id", userId).maybeSingle()) as Res<CasePaperRow>, null as CasePaperRow | null);
  if (!p) throw new ApiFail("not_found", "That paper was not found.");
  return signedPaperLink(db, store, p, userId, download, now);
}

/**
 * DELETE /clinic/opd/papers/:id: take back my own paper while nobody has opened it yet (status
 * submitted), for a wrong file. The file is removed; the row stays as "abandoned" (history).
 */
export async function removeMyPaper(db: Db, store: PaperStore, userId: string, paperId: string, now: number): Promise<ClinicOpdCase> {
  const p = needStep((await db.from("clinic_case_papers").select("*").eq("id", paperId).eq("user_id", userId).maybeSingle()) as Res<CasePaperRow>, null as CasePaperRow | null);
  if (!p) throw new ApiFail("not_found", "That paper was not found.");
  const rec = await ownCase(db, userId, p.case_id);
  if (p.status === "submitted") {
    await assertCohortOpen(db, p.cohort_id, true);
    const upd = (await db.from("clinic_case_papers").update({ status: "abandoned", updated_at: new Date(now).toISOString() }).eq("id", p.id).eq("status", "submitted")) as Res<unknown>;
    needStep(upd, null);
    await store.remove(p.r2_key).catch(() => undefined);
    await logEvent(db, { cohort_id: p.cohort_id, user_id: userId, entity: "paper", entity_id: p.id, action: "paper_removed", actor: userId, before: { status: "submitted", version: p.version } });
  } else if (p.status !== "abandoned") {
    throw new ApiFail("conflict", p.status === "uploading" ? "This upload is not finished." : "This paper is already being reviewed, so it cannot be removed.");
  }
  return oneCase(db, rec, now);
}

/* ----------------------------------------------------------- nightly */

/** Uploads never finished within a day are marked abandoned and their files removed. Quiet before the SQL. */
export async function sweepStuckUploads(db: Db, store: PaperStore, now: number): Promise<{ abandoned: number }> {
  const cutoff = new Date(now - 24 * 3_600_000).toISOString();
  const found = soft((await db.from("clinic_case_papers").select("*").eq("status", "uploading").lt("created_at", cutoff).limit(500)) as Res<CasePaperRow[]>, []) ?? [];
  // Completed and test cohorts are left as they are.
  const idle = found.length ? await idleCohorts(db) : new Set<string>();
  const rows = found.filter((p) => !idle.has(p.cohort_id));
  let abandoned = 0;
  for (const p of rows) if (await abandon(db, store, p, now)) abandoned++;
  return { abandoned };
}

/* --------------------------------------------------------- retention */

export const KEEP_YEARS = 3;
const NEEDS_UPDATE = "Removing old papers starts once the OPD papers database update is run.";

/** The first day papers may be removed: the completion date plus 3 years (29 Feb becomes 1 Mar). */
export function removableFrom(completedOn: string): string {
  const d = new Date(`${completedOn}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + KEEP_YEARS);
  return d.toISOString().slice(0, 10);
}

type CohortLite = { id: string; completed_at?: string | null; reopened_at?: string | null };

async function oldPapersState(db: Db, who: Staff, cohortId: string, now: number) {
  if (who.role !== "admin") throw new ApiFail("forbidden", "Only the Super Admin can remove old papers.");
  const c = must(await db.from("cohorts").select("*").eq("id", cohortId).maybeSingle(), null as CohortLite | null);
  if (!c) throw new ApiFail("not_found", "That cohort was not found.");
  const completed = c.completed_at && !(c.reopened_at && c.reopened_at > c.completed_at) ? c.completed_at : null;
  const from = completed ? removableFrom(localDate(Date.parse(completed))) : null;
  const eligible = Boolean(from && localDate(now) >= from);
  // Every page (a cohort can hold more papers than one answer returns).
  const rows = await softAll<Pick<CasePaperRow, "id" | "r2_key" | "bytes" | "removed_at">>(() => db.from("clinic_case_papers").select("id, r2_key, bytes, removed_at").eq("cohort_id", cohortId).is("removed_at", null).order("id"));
  if (rows === null) {
    // Which update is missing: the papers table itself, or only the removed stamp.
    const probe = (await db.from("clinic_case_papers").select("id").limit(1)) as Res<unknown>;
    throw new ApiFail("unavailable", probe.error && stepMissing(probe.error) ? PAPERS_NOT_READY : NEEDS_UPDATE);
  }
  return { completed, from, eligible, rows };
}

/** GET /clinic/admin/opd/papers/remove-old: what "Remove old papers" would remove. Super Admin only. */
export async function oldPapers(db: Db, who: Staff, cohortId: string, now: number): Promise<ClinicOpdOldPapers> {
  const s = await oldPapersState(db, who, cohortId, now);
  return { cohortId, completedAt: s.completed, removableFrom: s.from, eligible: s.eligible, count: s.rows.length, bytes: s.rows.reduce((n, p) => n + (p.bytes ?? 0), 0) };
}

/**
 * POST /clinic/admin/opd/papers/remove-old: delete the PDFs of a cohort completed more than 3 years
 * ago and stamp the rows removed (the rows stay). Never automatic. `confirmCount` must equal the
 * number the Super Admin was shown, so nothing unexpected is removed. Up to 500 per press; `left`
 * says how many remain.
 */
export async function removeOldPapers(db: Db, store: PaperStore, who: Staff, cohortId: string, confirmCount: number, now: number): Promise<ClinicOpdRemoveOldPapersResult> {
  const s = await oldPapersState(db, who, cohortId, now);
  if (!s.completed) throw new ApiFail("conflict", "This cohort is not completed, so its papers are kept.");
  if (!s.eligible) throw new ApiFail("conflict", `Papers are kept for ${KEEP_YEARS} years after the cohort is completed. They can be removed from ${s.from}.`);
  if (confirmCount !== s.rows.length) throw new ApiFail("conflict", `The number of papers is now ${s.rows.length}. Check it and confirm again.`, { count: s.rows.length });
  const at = new Date(now).toISOString();
  let removed = 0;
  let failed = 0;
  for (const p of s.rows.slice(0, 500)) {
    try {
      await store.remove(p.r2_key);
      needStep(await db.from("clinic_case_papers").update({ removed_at: at, removed_by: who.id, updated_at: at }).eq("id", p.id), null);
      removed++;
    } catch {
      failed++;
    }
  }
  await logEvent(db, { cohort_id: cohortId, user_id: null, entity: "paper", entity_id: null, action: "papers_removed", actor: who.id, facts: { removed, failed, keepYears: KEEP_YEARS } });
  return { removed, failed, left: s.rows.length - removed };
}
