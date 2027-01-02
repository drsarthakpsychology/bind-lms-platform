import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1 }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { decisionNotice, listPapers, relinkPaper, reviewerFile, reviewPaper, type PaperQuery } from "./review";
import type { PaperStore } from "./storage";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const STUDENT = "11111111-1111-4111-8111-111111111111";
const PEER = "44444444-4444-4444-8444-444444444444";
const ADMIN = "22222222-2222-4222-8222-222222222222";
const VIEW = "99999999-9999-4999-8999-999999999999";
const C1 = "cacacaca-0000-4000-8000-000000000001";
const C2 = "cacacaca-0000-4000-8000-000000000002";
const C3 = "cacacaca-0000-4000-8000-000000000003";
const P1 = "babababa-0000-4000-8000-000000000001";
const NOW = Date.parse("2026-11-16T04:30:00Z");

const store: PaperStore = {
  signPut: async () => "",
  head: async () => null,
  read: async () => null,
  remove: async () => undefined,
  signGet: async (key, _n, dl) => `https://r2.example/${key}?dl=${dl}`,
};
const rec = (id: string, user: string, due: string | null) => ({ id, cohort_id: COHORT, user_id: user, source: "opd", case_date: "2026-11-13", completion: "completed", paper_due_on: due, created_at: "2026-11-13T00:00:00Z" });

function db() {
  return makeTestDb({
    cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
    profiles: [
      { id: STUDENT, name: "Asha", roll_number: "R1" },
      { id: PEER, name: "Ravi", roll_number: "R2" },
      { id: ADMIN, name: "Owner", roll_number: null },
    ],
    clinic_opd_settings: [{ cohort_id: COHORT }],
    clinic_case_records: [rec(C1, STUDENT, "2026-11-15"), rec(C2, PEER, "2026-11-15"), rec(C3, STUDENT, "2026-11-20")],
    clinic_case_papers: [
      { id: P1, case_id: C1, cohort_id: COHORT, user_id: STUDENT, kind: "case", version: 1, r2_key: `opd-papers/${COHORT}/${STUDENT}/${C1}/${P1}.pdf`, status: "submitted", late: true, uploaded_at: "2026-11-16T03:00:00Z", bytes: 100 },
    ],
    clinic_opd_events: [],
    staff_permissions: [],
  });
}

const q = (over: Partial<PaperQuery> = {}): PaperQuery => ({ cohort: null, student: null, q: null, from: null, to: null, state: null, kind: null, cursor: null, ...over });
const owner = { id: ADMIN, role: "admin" };
const view = { id: VIEW, role: "view_admin" };

describe("papers review: list and filters", () => {
  it("lists papers and missing ones, with counts per quick filter", async () => {
    const r = await listPapers(db(), owner, q(), NOW);
    expect(r.papers.map((p) => p.id)).toEqual([P1]);
    expect(r.papers[0]).toMatchObject({ name: "Asha", late: true, caseDate: "2026-11-13" });
    expect(r.counts).toEqual({ missing: 1, late: 1, waiting: 1, accepted: 0, redo: 0 });
    expect(r.missing!.map((m) => [m.caseId, m.state])).toEqual([[C2, "overdue"], [C3, "pending"]]);
  });

  it("the same PDF again: marked with whose and of which day, the first one is not, and one without a fingerprint never", async () => {
    const d = db();
    const paper = (id: string, caseId: string, user: string, at: string, over = {}) => ({ ...d.tables.clinic_case_papers[0]!, id, case_id: caseId, user_id: user, uploaded_at: at, created_at: at, sha256: "aa", ...over });
    const day = (id: string, date: string) => (d.tables.clinic_case_records.find((r) => r.id === id)!.case_date = date);
    day(C2, "2026-11-12");
    day(C3, "2026-11-03");
    d.tables.clinic_case_papers = [paper("p1", C1, STUDENT, "2026-11-16T03:00:00Z"), paper("p2", C2, PEER, "2026-11-12T03:00:00Z")];
    const marks = async () => Object.fromEntries((await listPapers(d, owner, q(), NOW)).papers.map((p) => [p.id, p.check?.same]));
    expect(await marks()).toEqual({ p1: "The same file as Ravi’s of 12 November", p2: undefined });
    // Their own, on another day.
    d.tables.clinic_case_papers[1] = paper("p2", C3, STUDENT, "2026-11-04T03:00:00Z");
    expect(await marks()).toEqual({ p1: "The same file as on 3 November", p2: undefined });
    // Two cases of one day; not when that one was replaced (the papers were sent again in another order).
    day(C3, "2026-11-13");
    expect(await marks()).toEqual({ p1: "The same file as for another case of this day", p2: undefined });
    d.tables.clinic_case_papers[1] = paper("p2", C3, STUDENT, "2026-11-04T03:00:00Z", { status: "superseded" });
    expect((await marks()).p1).toBeUndefined();
    // The same case sent again, one that never arrived, another file, and old ones without a fingerprint.
    for (const other of [paper("p2", C1, STUDENT, "2026-11-04T03:00:00Z", { status: "superseded" }), paper("p2", C2, PEER, "2026-11-04T03:00:00Z", { status: "abandoned" }), paper("p2", C2, PEER, "2026-11-04T03:00:00Z", { sha256: "bb" })]) {
      d.tables.clinic_case_papers[1] = other;
      expect((await marks()).p1).toBeUndefined();
    }
    d.tables.clinic_case_papers = [paper("p1", C1, STUDENT, "2026-11-16T03:00:00Z", { sha256: null }), paper("p2", C2, PEER, "2026-11-12T03:00:00Z", { sha256: null })];
    expect(await marks()).toEqual({ p1: undefined, p2: undefined });
  });

  it("filters: missing, waiting, accepted, redo, late and the name search", async () => {
    const d = db();
    expect((await listPapers(d, owner, q({ state: "missing" }), NOW)).missing!.map((m) => m.caseId)).toEqual([C2]);
    expect((await listPapers(d, owner, q({ state: "missing" }), NOW)).papers).toEqual([]);
    expect((await listPapers(d, owner, q({ state: "waiting" }), NOW)).papers).toHaveLength(1);
    expect((await listPapers(d, owner, q({ state: "accepted" }), NOW)).papers).toHaveLength(0);
    expect((await listPapers(d, owner, q({ state: "late" }), NOW)).papers).toHaveLength(1);
    expect((await listPapers(d, owner, q({ q: "ravi" }), NOW)).missing!.map((m) => m.caseId)).toEqual([C2]);
    await expect(listPapers(d, owner, q({ state: "nonsense" }), NOW)).rejects.toMatchObject({ code: "bad_request" });
    await reviewPaper(d, owner, P1, { decision: "changes", note: "Page two is missing" }, NOW);
    expect((await listPapers(d, owner, q({ state: "redo" }), NOW)).papers).toHaveLength(1);
  });
});

describe("papers review: permission on every call", () => {
  it("a View Admin without the permission is refused everywhere; with it, allowed", async () => {
    const d = db();
    await expect(listPapers(d, view, q(), NOW)).rejects.toMatchObject({ code: "forbidden" });
    await expect(reviewerFile(d, store, view, P1, false, NOW)).rejects.toMatchObject({ code: "forbidden" });
    await expect(reviewPaper(d, view, P1, { decision: "approve" }, NOW)).rejects.toMatchObject({ code: "forbidden" });
    await expect(reviewPaper(d, { id: STUDENT, role: "student" }, P1, { decision: "approve" }, NOW)).rejects.toMatchObject({ code: "forbidden" });
    d.tables.staff_permissions.push({ user_id: VIEW, permission: "opd.papers.review", cohort_id: COHORT });
    expect((await listPapers(d, view, q(), NOW)).papers).toHaveLength(1);
    const link = await reviewerFile(d, store, view, P1, false, NOW);
    expect(link.url).toContain("dl=false");
    expect(d.tables.clinic_case_papers[0]).toMatchObject({ status: "under_review" });
    expect(d.tables.clinic_opd_events.map((e) => e.action)).toEqual(["paper_opened"]);
  });

  it("a grant for another cohort does not count", async () => {
    const d = db();
    d.tables.staff_permissions.push({ user_id: VIEW, permission: "opd.papers.review", cohort_id: "c0c0c0c0-0000-4000-8000-000000000009" });
    await expect(listPapers(d, view, q(), NOW)).rejects.toMatchObject({ code: "forbidden" });
  });
});

describe("papers review: decisions", () => {
  it("approve tells the student; changes and not accepted need a note", async () => {
    const d = db();
    const sent: { title: string; text: string; userIds: readonly string[] }[] = [];
    const notify = async (n: { title: string; text: string; userIds: readonly string[] }) => (sent.push(n), 1);
    await expect(reviewPaper(d, owner, P1, { decision: "reject" }, NOW, notify)).rejects.toMatchObject({ code: "bad_request" });
    const r = await reviewPaper(d, owner, P1, { decision: "approve" }, NOW, notify);
    expect(r).toMatchObject({ status: "approved", reviewer: "Owner" });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ userIds: [STUDENT], title: "Your case paper is approved" });
    await reviewPaper(d, owner, P1, { decision: "approve" }, NOW, notify);
    expect(sent).toHaveLength(1);
  });

  it("notices use plain words with no dashes", () => {
    const n = decisionNotice("changes", "case", "2026-11-13", "Signature missing \u2014 add it");
    expect(n.text).toBe("Your case paper for the case on Fri, 13 Nov needs changes. Signature missing, add it. Upload it again in OPD.".replace("Fri, 13 Nov", n.text.match(/on (.+?) needs/)![1]));
    expect(n.text).not.toMatch(/[\u2013\u2014]/);
  });

  it("relink moves a paper to another case of the same student only", async () => {
    const d = db();
    await expect(relinkPaper(d, owner, P1, { caseId: C2 }, NOW)).rejects.toMatchObject({ code: "not_found" });
    const r = await relinkPaper(d, owner, P1, { caseId: C3, reason: "Wrong case" }, NOW);
    expect(r.caseId).toBe(C3);
    expect(d.tables.clinic_case_papers[0]).toMatchObject({ case_id: C3, due_on: "2026-11-20" });
  });
});

describe("take back a decision on a paper that is not of an OPD day", () => {
  it("waits again without a note, the student is told, and the decision stays in the history", async () => {
    const d = db();
    Object.assign(d.tables.clinic_case_records.find((r) => r.id === d.tables.clinic_case_papers.find((p) => p.id === P1)!.case_id)!, { source: "offline", assignment_id: null });
    const told = vi.fn(async () => 1);
    await reviewPaper(d, owner, P1, { decision: "changes", note: "Page 2 is missing" }, NOW, told);
    await reviewPaper(d, owner, P1, { decision: "take_back" }, NOW, told);
    expect(d.tables.clinic_case_papers.find((p) => p.id === P1)).toMatchObject({ status: "submitted", review_note: null });
    expect(told).toHaveBeenLastCalledWith(expect.objectContaining({ title: "Your case paper is waiting again" }));
    await expect(reviewPaper(d, owner, P1, { decision: "take_back" }, NOW, told)).rejects.toMatchObject({ code: "conflict" });
  });
});
