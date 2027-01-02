import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { abandon, finishUpload, listMyCases, looksLikePdf, myPaperFile, oldPapers, removableFrom, removeOldPapers, startUpload, sweepStuckUploads } from "./docs";
import { toSendOf } from "../case-count";
import { assertPaperKey, type PaperStore } from "./storage";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const STUDENT = "11111111-1111-4111-8111-111111111111";
const PEER = "44444444-4444-4444-8444-444444444444";
const CASE = "cacacaca-0000-4000-8000-000000000001";
const PEER_CASE = "cacacaca-0000-4000-8000-000000000002";
/** Monday 16 Nov 2026, 10:00 in India. */
const NOW = Date.parse("2026-11-16T04:30:00Z");
const PDF = new Uint8Array(Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF"));

function fakeStore() {
  const files = new Map<string, { bytes: Uint8Array; type: string }>();
  const signed: string[] = [];
  const store: PaperStore = {
    signPut: async (key) => (signed.push(key), `https://r2.example/put/${key}`),
    head: async (key) => (files.has(key) ? { size: files.get(key)!.bytes.length, contentType: files.get(key)!.type } : null),
    read: async (key, max) => files.get(key)?.bytes.subarray(0, max + 1) ?? null,
    remove: async (key) => void files.delete(key),
    signGet: async (key, name, download) => `https://r2.example/get/${key}?name=${name}&dl=${download}`,
  };
  return { store, files, signed };
}

const rec = (id: string, user: string, over: Record<string, unknown> = {}) => ({
  id, cohort_id: COHORT, user_id: user, source: "opd", assignment_id: null, slot: 1, case_date: "2026-11-13", label: null, completion: "completed", paper_due_on: "2026-11-15", created_at: "2026-11-13T10:00:00Z", ...over,
});

function db(missing: string[] = []) {
  return makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2" }],
      cohort_members: [
        { cohort_id: COHORT, user_id: STUDENT, added_at: "2026-11-01T00:00:00Z" },
        { cohort_id: COHORT, user_id: PEER, added_at: "2026-11-01T00:00:00Z" },
      ],
      clinic_opd_settings: [{ cohort_id: COHORT, doc_grace_days: 2, offline_doc_days: 14, paper_max_mb: 1, doc_kinds: ["case"] }],
      clinic_case_records: [rec(CASE, STUDENT), rec(PEER_CASE, PEER)],
      clinic_case_papers: [],
      clinic_opd_events: [],
    },
    missing,
    { clinic_case_papers: [["user_id", "client_id"], ["case_id", "kind", "version"]] },
  );
}

const CLIENT = "0f0f0f0f-0000-4000-8000-000000000001";

async function upload(d: ReturnType<typeof db>, s: ReturnType<typeof fakeStore>, bytes = PDF, type = "application/pdf", client = CLIENT) {
  const up = await startUpload(d, s.store, STUDENT, CASE, { kind: "case", clientId: client, bytes: bytes.length, name: "scan.pdf" }, NOW);
  const key = (d.tables.clinic_case_papers.find((p) => p.id === up.paperId) as { r2_key: string }).r2_key;
  s.files.set(key, { bytes, type });
  return up;
}

describe("case papers: upload", () => {
  it("lists my cases as overdue before a paper, then submitted and late after", async () => {
    const d = db();
    const s = fakeStore();
    const before = await listMyCases(d, STUDENT, null, NOW);
    expect(before.cases.map((c) => c.id)).toEqual([CASE]);
    expect(before.cases[0].papers[0]).toMatchObject({ kind: "case", state: "overdue", current: null });
    const up = await upload(d, s);
    expect(up).toMatchObject({ method: "PUT", headers: { "Content-Type": "application/pdf" }, maxBytes: 1024 * 1024 });
    expect(s.signed[0]).toMatch(/^opd-papers\/.+\.pdf$/);
    const r = await finishUpload(d, s.store, STUDENT, up.paperId, NOW);
    expect(r.paper).toMatchObject({ status: "submitted", late: true, version: 1 });
    expect(r.case.papers[0].state).toBe("submitted");
    expect((d.tables.clinic_case_papers[0] as { sha256: string }).sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("a repeat of the same upload or the same completion is safe", async () => {
    const d = db();
    const s = fakeStore();
    const up = await upload(d, s);
    const again = await startUpload(d, s.store, STUDENT, CASE, { kind: "case", clientId: CLIENT, bytes: PDF.length }, NOW);
    expect(again.paperId).toBe(up.paperId);
    expect(d.tables.clinic_case_papers).toHaveLength(1);
    const one = await finishUpload(d, s.store, STUDENT, up.paperId, NOW);
    const two = await finishUpload(d, s.store, STUDENT, up.paperId, NOW);
    expect(two).toEqual(one);
    expect(d.tables.clinic_opd_events).toHaveLength(1);
  });

  it("refuses a file that is not a PDF, and removes it", async () => {
    const d = db();
    const s = fakeStore();
    const up = await upload(d, s, new Uint8Array(Buffer.from("\x89PNG\r\n")));
    await expect(finishUpload(d, s.store, STUDENT, up.paperId, NOW)).rejects.toMatchObject({ code: "bad_request", message: "This is not a PDF. Scan it to PDF and try again." });
    expect(s.files.size).toBe(0);
    expect(d.tables.clinic_case_papers[0]).toMatchObject({ status: "abandoned" });
    const typed = await upload(d, s, PDF, "image/png", "0f0f0f0f-0000-4000-8000-000000000002");
    await expect(finishUpload(d, s.store, STUDENT, typed.paperId, NOW)).rejects.toMatchObject({ code: "bad_request" });
  });

  it("refuses an oversize file before and after the upload", async () => {
    const d = db();
    const s = fakeStore();
    await expect(startUpload(d, s.store, STUDENT, CASE, { kind: "case", clientId: CLIENT, bytes: 2 * 1024 * 1024 }, NOW)).rejects.toMatchObject({ code: "too_large", message: "This file is too big. The most is 1 MB." });
    const big = new Uint8Array(1024 * 1024 + 10);
    big.set(PDF);
    const up = await startUpload(d, s.store, STUDENT, CASE, { kind: "case", clientId: CLIENT, bytes: 100 }, NOW);
    s.files.set((d.tables.clinic_case_papers[0] as { r2_key: string }).r2_key, { bytes: big, type: "application/pdf" });
    await expect(finishUpload(d, s.store, STUDENT, up.paperId, NOW)).rejects.toMatchObject({ code: "too_large" });
  });

  it("a new version supersedes the old one, which is kept", async () => {
    const d = db();
    const s = fakeStore();
    const a = await upload(d, s);
    await finishUpload(d, s.store, STUDENT, a.paperId, NOW);
    const b = await upload(d, s, PDF, "application/pdf", "0f0f0f0f-0000-4000-8000-000000000003");
    const r = await finishUpload(d, s.store, STUDENT, b.paperId, NOW);
    expect(r.paper.version).toBe(2);
    expect(r.case.history.map((h) => h.status)).toEqual(["submitted", "superseded"]);
  });
});

describe("abandoning an upload", () => {
  it("removes the file only when the row was still uploading", async () => {
    const d = db();
    const s = fakeStore();
    const up = await upload(d, s);
    await finishUpload(d, s.store, STUDENT, up.paperId, NOW);
    const row = d.tables.clinic_case_papers[0] as { id: string; r2_key: string };
    // A late sweep or refusal racing a finished upload must not delete the handed-in file.
    expect(await abandon(d, s.store, row, NOW)).toBe(false);
    expect(s.files.size).toBe(1);
    expect(d.tables.clinic_case_papers[0]).toMatchObject({ status: "submitted" });
  });

  it("the sweep removes uploads stuck for a day", async () => {
    const d = db();
    const s = fakeStore();
    await upload(d, s);
    (d.tables.clinic_case_papers[0] as Record<string, unknown>).created_at = "2026-11-14T00:00:00Z";
    (d.tables.cohorts[0] as Record<string, unknown>).completed_at = "2026-11-15T00:00:00Z";
    expect(await sweepStuckUploads(d, s.store, NOW)).toEqual({ abandoned: 0 });
    (d.tables.cohorts[0] as Record<string, unknown>).completed_at = null;
    expect(await sweepStuckUploads(d, s.store, NOW)).toEqual({ abandoned: 1 });
    expect(s.files.size).toBe(0);
  });
});

describe("case papers: who can read", () => {
  it("a student cannot upload to, read or download another student's paper", async () => {
    const d = db();
    const s = fakeStore();
    await expect(startUpload(d, s.store, STUDENT, PEER_CASE, { kind: "case", clientId: CLIENT, bytes: 10 }, NOW)).rejects.toMatchObject({ code: "not_found" });
    const up = await upload(d, s);
    await finishUpload(d, s.store, STUDENT, up.paperId, NOW);
    await expect(myPaperFile(d, s.store, PEER, up.paperId, true, NOW)).rejects.toMatchObject({ code: "not_found" });
    await expect(finishUpload(d, s.store, PEER, up.paperId, NOW)).rejects.toMatchObject({ code: "not_found" });
    const mine = await myPaperFile(d, s.store, STUDENT, up.paperId, true, NOW);
    expect(mine.url).toContain("dl=true");
    expect(mine.expiresAt).toBe(new Date(NOW + 300_000).toISOString());
    expect((await listMyCases(d, PEER, null, NOW)).cases[0].history).toEqual([]);
  });

  it("only opd-papers keys can be signed", () => {
    expect(() => assertPaperKey("videos/lecture-1/master.m3u8")).toThrow();
    expect(() => assertPaperKey(`opd-papers/${COHORT}/${STUDENT}/${CASE}/../x.pdf`)).toThrow();
    expect(assertPaperKey(`opd-papers/${COHORT}/${STUDENT}/${CASE}/${CLIENT}.pdf`)).toBeTruthy();
  });

  it("looksLikePdf", () => {
    expect(looksLikePdf(PDF)).toBe(true);
    expect(looksLikePdf(new Uint8Array(Buffer.from("hello")))).toBe(false);
  });
});

describe("case papers before the SQL", () => {
  it("the list is empty and uploads answer 503", async () => {
    const d = db(["clinic_case_records", "clinic_case_papers"]);
    const s = fakeStore();
    expect((await listMyCases(d, STUDENT, null, NOW)).cases).toEqual([]);
    await expect(startUpload(d, s.store, STUDENT, CASE, { kind: "case", clientId: CLIENT, bytes: 10 }, NOW)).rejects.toMatchObject({ code: "unavailable" });
    expect(await sweepStuckUploads(d, s.store, NOW)).toEqual({ abandoned: 0 });
  });
});

describe("Remove old papers (Super Admin, 3 years after completion)", () => {
  const ADMIN = { id: "22222222-2222-4222-8222-222222222222", role: "admin" };
  async function withPaper(completedAt: string | null) {
    const d = db();
    const s = fakeStore();
    const up = await upload(d, s);
    await finishUpload(d, s.store, STUDENT, up.paperId, NOW);
    (d.tables.cohorts[0] as Record<string, unknown>).completed_at = completedAt;
    return { d, s, id: up.paperId };
  }

  it("keeps papers while the cohort runs and for 3 years after", async () => {
    expect(removableFrom("2023-11-15")).toBe("2026-11-15");
    expect(removableFrom("2024-02-29")).toBe("2027-03-01");
    const running = await withPaper(null);
    expect(await oldPapers(running.d, ADMIN, COHORT, NOW)).toMatchObject({ eligible: false, count: 1, removableFrom: null });
    await expect(removeOldPapers(running.d, running.s.store, ADMIN, COHORT, 1, NOW)).rejects.toMatchObject({ code: "conflict" });
    const recent = await withPaper("2024-01-10T00:00:00Z");
    await expect(removeOldPapers(recent.d, recent.s.store, ADMIN, COHORT, 1, NOW)).rejects.toMatchObject({ code: "conflict", message: expect.stringMatching(/from 2027-01-10/) });
  });

  it("counts every paper, not only the first page of answers", async () => {
    const { d } = await withPaper("2023-11-01T00:00:00Z");
    for (let i = 0; i < 1500; i++) d.tables.clinic_case_papers.push({ id: `x${String(i).padStart(5, "0")}`, cohort_id: COHORT, r2_key: "k", bytes: 1, status: "approved" });
    expect((await oldPapers(d, ADMIN, COHORT, NOW)).count).toBe(1501);
  });

  it("only the Super Admin, only with the count shown; files go, rows stay stamped", async () => {
    const { d, s, id } = await withPaper("2023-11-01T00:00:00Z");
    await expect(oldPapers(d, { id: "99999999-9999-4999-8999-999999999999", role: "view_admin" }, COHORT, NOW)).rejects.toMatchObject({ code: "forbidden" });
    expect(await oldPapers(d, ADMIN, COHORT, NOW)).toMatchObject({ eligible: true, count: 1 });
    await expect(removeOldPapers(d, s.store, ADMIN, COHORT, 5, NOW)).rejects.toMatchObject({ code: "conflict", details: { count: 1 } });
    expect(s.files.size).toBe(1);
    expect(await removeOldPapers(d, s.store, ADMIN, COHORT, 1, NOW)).toEqual({ removed: 1, failed: 0, left: 0 });
    expect(s.files.size).toBe(0);
    expect(d.tables.clinic_case_papers.find((p) => p.id === id)).toMatchObject({ status: "submitted", removed_at: expect.any(String) });
    await expect(myPaperFile(d, s.store, STUDENT, id, false, NOW)).rejects.toMatchObject({ code: "not_found" });
    expect((await oldPapers(d, ADMIN, COHORT, NOW)).count).toBe(0);
  });
});

describe("patient details inside the PDF", () => {
  async function typed(...lines: string[]) {
    const { PDFDocument, StandardFonts } = await import("pdf-lib");
    const d = await PDFDocument.create();
    const font = await d.embedFont(StandardFonts.Helvetica);
    const p = d.addPage();
    lines.forEach((l, i) => p.drawText(l, { x: 50, y: 700 - i * 20, size: 12, font }));
    return new Uint8Array(await d.save());
  }
  const facts = (d: ReturnType<typeof db>) => (d.tables.clinic_opd_events as { action: string; facts?: unknown }[]).filter((e) => e.action === "paper_uploaded").map((e) => e.facts);

  it("never stops or warns the student: it goes in at once, with a mark only the admin sees", async () => {
    const d = db();
    const s = fakeStore();
    const up = await upload(d, s, await typed("A long enough line about the case.", "Call 98765 43210"));
    expect((await finishUpload(d, s.store, STUDENT, up.paperId, NOW)).paper.status).toBe("submitted");
    expect(facts(d)).toEqual([{ check: { found: ["phone"], scan: false } }]);
  });

  it("a scan goes in and is marked for the admin", async () => {
    const d = db();
    const s = fakeStore();
    const up = await upload(d, s, await typed());
    expect((await finishUpload(d, s.store, STUDENT, up.paperId, NOW)).paper.status).toBe("submitted");
    expect(facts(d)).toEqual([{ check: { found: [], scan: true } }]);
  });
});

describe("a case added as checked", () => {
  it("is accepted without a PDF, also an older row with a last day; one may be added; sent back it asks", async () => {
    const d = db();
    Object.assign(d.tables.clinic_case_records[0]!, { source: "offline", completion: "verified", assignment_id: null, paper_due_on: "2026-01-01" });
    const mine = async () => (await listMyCases(d, STUDENT, COHORT, NOW)).cases.find((c) => c.source === "offline")!;
    expect(await mine()).toMatchObject({ paperDueOn: null, papers: [{ state: "approved", current: null }] });
    const row = (over = {}) => ({ id: "r", source: "offline", completion: "verified", paper_due_on: "2026-01-01", ...over });
    const owes = (records: ReturnType<typeof row>[], papers: { case_id: string; kind: string; status: string }[] = []) => toSendOf({ visits: [], records, papers, today: "2026-11-16" }).total;
    expect([owes([row()]), owes([row({ completion: "completed" })]), owes([row()], [{ case_id: "r", kind: "case", status: "changes_requested" }])]).toEqual([0, 1, 1]);
    const s = fakeStore();
    const up = await upload(d, s, PDF);
    await finishUpload(d, s.store, STUDENT, up.paperId, NOW);
    expect(await mine()).toMatchObject({ papers: [{ state: "submitted", current: { late: false } }] });
  });
});
