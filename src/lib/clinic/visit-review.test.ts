import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { certAttendance } from "./certificate-attendance";
import { finishUpload, startUpload } from "./papers/docs";
import { correctCaseLog } from "./papers/records";
import { reviewPaper } from "./papers/review";
import type { PaperStore } from "./papers/storage";
import { getMyOpd, submitCaseLog } from "./student";
import { acceptVisit, adminVisitCases, decideVisit, myVisitCases, sendVisit, startVisitUpload, takeVisitBack } from "./visit-cases";

/** The day's PDF, against what older apps (304) send and what can change between looking and accepting. */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const S = "11111111-1111-4111-8111-111111111111";
const ADMIN = { id: "aaaaaaaa-0000-4000-8000-000000000001", role: "admin" };
const DAY = "a5a5a5a5-0000-4000-8000-000000000001";
const NOW = Date.parse("2026-11-13T05:30:00Z");
const PDF = new Uint8Array(Buffer.from("%PDF-1.7\n%%EOF"));
const id = (n: number, caseNo = 1) => `eeeeeeee-0000-4000-8000-${String(caseNo).padStart(4, "0")}0000000${n}`;
type Row = Record<string, unknown>;

function world(over: Record<string, Row[]> = {}) {
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [{ id: S, name: "Asha", roll_number: "R1", role: "student", email: "a@example.com" }],
      cohort_members: [{ cohort_id: COHORT, user_id: S, added_at: "2026-11-01T00:00:00Z" }],
      clinic_sessions: [],
      clinic_opd_assignments: [{ id: DAY, cohort_id: COHORT, user_id: S, date: "2026-11-13", batch: "morning", state: "published", source: "new", published_at: null }],
      clinic_case_quotas: [{ user_id: S, cohort_id: COHORT, base: 8 }],
      clinic_attendance: [],
      clinic_case_logs: [],
      clinic_opd_events: [],
      ...over,
    },
    ["clinic_opd_rounds", "clinic_online_marks", "clinic_online_requests"],
    { clinic_attendance: [["session_id", "user_id"]], clinic_opd_events: [["id"]], clinic_sessions: [["id"]] },
  );
  const files = new Map<string, Uint8Array>();
  const store: PaperStore = {
    signPut: async (key) => `https://r2.example/${key}`,
    head: async (key) => (files.has(key) ? { size: files.get(key)!.length, contentType: "application/pdf" } : null),
    read: async (key) => files.get(key) ?? null,
    remove: async (key) => void files.delete(key),
    signGet: async (key) => `https://r2.example/get/${key}`,
  };
  const t = () => db.tables as Record<string, Row[]>;
  const arrive = (url: string, bytes = PDF) => void files.set(url.replace("https://r2.example/", ""), bytes);
  const send = async (cases: number, client = 1, now = NOW) => {
    const paperIds: string[] = [];
    for (let n = 1; n <= cases; n++) {
      const up = await startVisitUpload(db, store, S, DAY, { clientId: id(client, n), bytes: PDF.length, name: `${client} ${n}.pdf`, caseNo: n }, now);
      arrive(up.uploadUrl, new Uint8Array(Buffer.from(`%PDF-1.7\n${client} ${n}\n%%EOF`)));
      paperIds.push(up.paperId);
    }
    await sendVisit(db, store, S, DAY, { paperIds, cases, detailsRemoved: true }, now);
    return paperIds[0]!;
  };
  /** The older app: the number first, then one PDF for each case. */
  const old = async (cases: number) => {
    const v = await submitCaseLog(db, S, { assignmentId: DAY, cases }, NOW);
    const out: string[] = [];
    for (const [i, caseId] of (v.caseIds ?? []).entries()) {
      const up = await startUpload(db, store, S, caseId, { kind: "case", clientId: id(i + 1), bytes: PDF.length, name: `case ${i + 1}.pdf` }, NOW + i * 1000);
      arrive(up.uploadUrl);
      await finishUpload(db, store, S, up.paperId, NOW + i * 1000);
      out.push(up.paperId);
    }
    return { v, papers: out };
  };
  return { db, store, t, send, old, done: async () => (await getMyOpd(db, S, COHORT, NOW)).quota.done, live: () => t().clinic_case_records!.filter((r) => r.completion !== "void").length };
}

describe("the number of cases from an older app", () => {
  it("only waits: nothing counts until the admin accepts, and every PDF of the day shows", async () => {
    const w = world();
    const { papers } = await w.old(2);
    expect(await w.done()).toBe(0);
    expect(w.t().clinic_case_logs).toEqual([]);
    const row = (await adminVisitCases(w.db, ADMIN, COHORT, NOW)).waiting[0]!;
    expect(row).toMatchObject({ cases: 2, state: "waiting" });
    expect(row.files!.map((f) => f.name)).toEqual(["case 1.pdf", "case 2.pdf"]);
    await acceptVisit(w.db, ADMIN, papers[1]!, NOW, undefined, 2);
    expect(await w.done()).toBe(2);
    expect(w.t().clinic_case_papers!.map((p) => p.status)).toEqual(["approved", "approved"]);
    // Taken back from the other PDF of the same day: all of it waits again.
    await takeVisitBack(w.db, ADMIN, papers[1]!, NOW);
    expect(w.t().clinic_case_papers!.map((p) => p.status)).toEqual(["submitted", "submitted"]);
    expect(await w.done()).toBe(0);
  });

  it("never changes an accepted day", async () => {
    const w = world();
    const p = await w.send(3);
    await acceptVisit(w.db, ADMIN, p, NOW, undefined, 3);
    await expect(submitCaseLog(w.db, S, { assignmentId: DAY, cases: 5 }, NOW)).rejects.toThrow("already accepted this day with 3 cases");
    await expect(submitCaseLog(w.db, S, { assignmentId: DAY, cases: 0, absent: true }, NOW)).rejects.toThrow("already accepted");
    // The same number again (a retry) is the same answer.
    expect((await submitCaseLog(w.db, S, { assignmentId: DAY, cases: 3 }, NOW)).log).toMatchObject({ cases: 3 });
    expect([await w.done(), w.live()]).toEqual([3, 3]);
  });
});

describe("a day counted before the PDF rule, never accepted", () => {
  /** 3 cases counted when the student wrote them; its records have no paper due date (the catch-up made them). */
  const legacy = (source = "student") => {
    const w = world({
      clinic_case_logs: [{ id: "old", assignment_id: DAY, user_id: S, cohort_id: COHORT, date: "2026-11-13", cases: 3, absent: false, note: null, source, updated_at: "2026-11-13T04:00:00Z" }],
      clinic_case_records: [1, 2, 3].map((slot) => ({ id: `cccccccc-0000-4000-8000-00000000000${slot}`, cohort_id: COHORT, user_id: S, source: "opd", assignment_id: DAY, log_id: "old", slot, case_date: "2026-11-13", completion: "completed", void_reason: null, paper_due_on: null })),
    });
    return w;
  };
  const waiting = async (w: ReturnType<typeof world>) => (await adminVisitCases(w.db, ADMIN, COHORT, NOW)).waiting;

  it("3 to 2 is the student's new number: the admin sees 2, and accepting counts 2", async () => {
    const w = legacy();
    const p = await w.send(2);
    expect(await waiting(w)).toMatchObject([{ cases: 2, state: "waiting" }]);
    expect([await w.done(), w.live()]).toEqual([0, 2]);
    await acceptVisit(w.db, ADMIN, p, NOW, undefined, 2);
    expect(await w.done()).toBe(2);
    await expect(submitCaseLog(w.db, S, { assignmentId: DAY, cases: 1 }, NOW)).rejects.toThrow("already accepted this day with 2 cases");
  });

  it("also after Send back", async () => {
    const w = legacy();
    const p = await w.send(3);
    await decideVisit(w.db, ADMIN, p, { decision: "send_back", note: "Count again" }, NOW);
    await w.send(2, 2, NOW + 2000);
    expect(await waiting(w)).toMatchObject([{ cases: 2, state: "waiting" }]);
  });

  it("three PDFs from an older app, then two new ones: the lower number stands", async () => {
    const w = legacy();
    await w.old(3);
    await w.send(2, 9, NOW + 10_000);
    expect(await waiting(w)).toMatchObject([{ cases: 2 }]);
  });

  it("an older app that sends only the number: the PDF is asked for, and the day is not missed", async () => {
    const w = legacy();
    const later = NOW + 3 * 24 * 3_600_000;
    await submitCaseLog(w.db, S, { assignmentId: DAY, cases: 2 }, later);
    expect(w.t().clinic_case_logs).toEqual([]);
    expect(w.t().clinic_leave_requests ?? []).toEqual([]);
    expect((await myVisitCases(w.db, S, COHORT, later)).visits[0]).toMatchObject({ state: "to_send", canSend: true });
  });

  it("a number the admin set by hand stays, and the message says that", async () => {
    const w = legacy("admin");
    await expect(submitCaseLog(w.db, S, { assignmentId: DAY, cases: 2 }, NOW)).rejects.toThrow("The admin set this day to 3 cases");
    expect(await w.done()).toBe(3);
  });
});

describe("the number the admin saw", () => {
  it("Accept says the number and is refused when the student changed it", async () => {
    const w = world();
    const p = await w.send(2);
    await submitCaseLog(w.db, S, { assignmentId: DAY, cases: 4 }, NOW);
    await expect(decideVisit(w.db, ADMIN, p, { decision: "accept", cases: 2 }, NOW)).rejects.toThrow("changed the number of cases to 4");
    await expect(decideVisit(w.db, ADMIN, p, { decision: "accept" }, NOW)).rejects.toThrow("Reload the list");
    expect(await w.done()).toBe(0);
    await decideVisit(w.db, ADMIN, p, { decision: "accept", cases: 4 }, NOW);
    expect(await w.done()).toBe(4);
  });

  it("Approve from an older app shows the number first; the next tap counts exactly that number", async () => {
    const w = world();
    const p = await w.send(2);
    const approve = (now = NOW) => reviewPaper(w.db, ADMIN, p, { decision: "approve" }, now);
    await expect(approve()).rejects.toThrow("The student wrote 2 cases for");
    expect([await w.done(), w.t().clinic_attendance!.length]).toEqual([0, 0]);
    // Changed in between: the new number is shown, not counted.
    await submitCaseLog(w.db, S, { assignmentId: DAY, cases: 6 }, NOW);
    await expect(approve(NOW + 1000)).rejects.toThrow("The student wrote 6 cases for");
    expect(await w.done()).toBe(0);
    expect((await approve(NOW + 2000)).status).toBe("approved");
    expect([await w.done(), w.t().clinic_attendance!.length]).toEqual([6, 1]);
  });

  it("Approve from an older app: a PDF that came after the first tap is read before the next one counts", async () => {
    const w = world();
    const { papers } = await w.old(2);
    // It lists each PDF on its own, so the first case may be named though the second came later.
    const approve = (now: number) => reviewPaper(w.db, ADMIN, papers[0]!, { decision: "approve" }, now);
    await expect(approve(NOW + 5000)).rejects.toThrow("The student wrote 2 cases for");
    w.t().clinic_case_papers![1]!.uploaded_at = new Date(NOW + 6000).toISOString();
    await expect(approve(NOW + 7000)).rejects.toThrow("newer PDF");
    expect(await w.done()).toBe(0);
    expect((await approve(NOW + 8000)).status).toBe("approved");
    expect(await w.done()).toBe(2);
  });

  it("the student said absent, then sent a PDF: accepting counts it; absent set by an admin stays", async () => {
    const w = world();
    await submitCaseLog(w.db, S, { assignmentId: DAY, cases: 0, absent: true }, NOW);
    const p = await w.send(2);
    await expect(reviewPaper(w.db, ADMIN, p, { decision: "approve" }, NOW)).rejects.toThrow("2 cases");
    await reviewPaper(w.db, ADMIN, p, { decision: "approve" }, NOW + 1000);
    expect(await w.done()).toBe(2);
    const x = world();
    const q = await x.send(2);
    x.t().clinic_case_logs!.push({ id: "l", assignment_id: DAY, user_id: S, cohort_id: COHORT, date: "2026-11-13", cases: 0, absent: true, note: null, source: "admin" });
    await expect(acceptVisit(x.db, ADMIN, q, NOW, undefined, 2)).rejects.toThrow("marked this student absent");
    expect(x.t().clinic_case_logs).toMatchObject([{ absent: true, cases: 0 }]);
    expect([x.t().clinic_attendance, x.t().clinic_sessions]).toEqual([[], []]);
    expect(x.t().clinic_case_papers![0]!.status).toBe("submitted");
  });

  it("once the admin opened the PDF the student cannot change the number", async () => {
    const w = world();
    const p = await w.send(2);
    w.t().clinic_case_papers![0]!.status = "under_review";
    await expect(startVisitUpload(w.db, w.store, S, DAY, { clientId: id(5, 3), bytes: 20, caseNo: 3 }, NOW)).rejects.toThrow("The admin is looking");
    await expect(sendVisit(w.db, w.store, S, DAY, { paperIds: [p], cases: 1, detailsRemoved: true }, NOW)).rejects.toThrow("The admin is looking");
    await expect(submitCaseLog(w.db, S, { assignmentId: DAY, cases: 5 }, NOW)).rejects.toThrow("The admin is looking");
    expect(w.live()).toBe(2);
  });
});

describe("taking an accepted day back", () => {
  it("Ask for changes from an older app undoes the cases and the attendance, like Send back", async () => {
    const w = world();
    const p = await w.send(2);
    await acceptVisit(w.db, ADMIN, p, NOW, undefined, 2);
    expect(w.t().clinic_attendance).toHaveLength(1);
    await expect(reviewPaper(w.db, ADMIN, p, { decision: "changes" }, NOW)).rejects.toThrow("Write what the student has to fix");
    expect(await w.done()).toBe(2);
    const told: string[] = [];
    await reviewPaper(w.db, ADMIN, p, { decision: "changes", note: "Page 2 is blank" }, NOW, async (n) => told.push(n.title));
    expect(await w.done()).toBe(0);
    expect(w.t().clinic_attendance).toEqual([]);
    expect((await myVisitCases(w.db, S, COHORT, NOW)).visits[0]).toMatchObject({ state: "sent_back", note: "Page 2 is blank", canSend: true });
    expect(told).toEqual(["Fix your OPD case PDF"]);
  });

  it("a count the admin corrected by hand stays, and it says so", async () => {
    const w = world();
    const p = await w.send(2);
    await acceptVisit(w.db, ADMIN, p, NOW, undefined, 2);
    await correctCaseLog(w.db, ADMIN, DAY, { cases: 5, reason: "Three more seen" }, NOW + 60_000);
    const r = await takeVisitBack(w.db, ADMIN, p, NOW + 120_000);
    expect(r.message).toContain("corrected by hand since, so 5 cases still count");
    expect(await w.done()).toBe(5);
    expect(w.t().clinic_attendance).toEqual([]);
  });

  it("the OPD session Accept made is one for the day, and goes when nobody is on it", async () => {
    const w = world();
    const p = await w.send(2);
    await acceptVisit(w.db, ADMIN, p, NOW, undefined, 2);
    const made = w.t().clinic_sessions!.map((s) => s.id);
    expect(made).toHaveLength(1);
    await takeVisitBack(w.db, ADMIN, p, NOW);
    expect(w.t().clinic_sessions).toEqual([]);
    await acceptVisit(w.db, ADMIN, p, NOW, undefined, 2);
    expect(w.t().clinic_sessions!.map((s) => s.id)).toEqual(made);
    // Someone else is marked on it by now: it stays.
    w.t().clinic_attendance!.push({ id: "z", session_id: made[0], user_id: "someone", in_at: "2026-11-13T02:30:00Z" });
    await takeVisitBack(w.db, ADMIN, p, NOW);
    expect(w.t().clinic_sessions).toHaveLength(1);
    // Nothing of the lock stays behind.
    expect(w.t().clinic_opd_events!.some((e) => e.action === "saving")).toBe(false);
  });
});

describe("a certificate uses its own batch", () => {
  it("the attendance and the number of the batch it is for, never the newer batch's", async () => {
    const B2 = "c0c0c0c0-0000-4000-8000-000000000002";
    const cls = (sid: string, cohort: string) => ({ id: sid, cohort_ids: [cohort], slot_id: null, date: "2026-11-10", start_time: "10:00:00", end_time: "12:00:00", kind: "class", title: "Class", compulsory: true, status: "scheduled", origin: "one_off" });
    const w = world({
      cohorts: [{ id: COHORT, name: "Batch 1" }, { id: B2, name: "Batch 2" }],
      cohort_members: [{ cohort_id: COHORT, user_id: S, added_at: "2026-10-01T00:00:00Z" }, { cohort_id: B2, user_id: S, added_at: "2026-11-01T00:00:00Z" }],
      clinic_opd_assignments: [],
      clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, holidays: [], attendance_min: 60 }, { cohort_id: B2, seats: {}, holidays: [], attendance_min: 90 }],
      clinic_sessions: [cls("s1", COHORT), cls("s2", B2)],
      clinic_attendance: [{ id: "a", session_id: "s1", user_id: S, in_at: "2026-11-10T04:30:00Z", out_at: "2026-11-10T06:30:00Z" }],
    });
    expect(await certAttendance(w.db, [S], NOW, COHORT)).toMatchObject({ min: { [S]: 60 }, percent: { [S]: 100 } });
    expect(await certAttendance(w.db, [S], NOW, B2)).toMatchObject({ min: { [S]: 90 }, percent: { [S]: 0 } });
  });
});
