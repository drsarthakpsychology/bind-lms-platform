import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/audit", () => ({ audit: async (db: { from: (t: string) => { insert: (r: unknown) => PromiseLike<unknown> } }, e: unknown) => void (await db.from("admin_audit_log").insert(e)) }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { BATCH_TABLES, BATCH_WARNING, deleteBatch, LOOSE_BATCH_ROWS, loadEndBatches, previewBatchDelete, previewStudentDelete } from "./end";
import { DELETE_PLAN, type RemovalDb } from "./removal";
import { REFUSE } from "./removal-rules";

const ME = { id: "me", role: "admin" as const, email: "me@x.in" };
let db: TestDb;
let client: RemovalDb;
let files: Set<string>;
let brokenFiles: Set<string>;
let auth: string[];

/** c1 is deleted. s1, s2: only in c1. both: also in c2. staff: an admin in c1. other: only in c2. */
beforeEach(() => {
  const people = [
    { id: "me", role: "admin", name: "Owner", email: "me@x.in", status: "active" },
    { id: "s1", role: "student", name: "Asha", email: "s1@x.in", status: "active" },
    { id: "s2", role: "student", name: "Ravi", email: "s2@x.in", status: "blocked", block_reason: "[removed]" },
    { id: "both", role: "student", name: "Bela", email: "both@x.in", status: "active" },
    { id: "staff", role: "view_admin", name: "Kiran", email: "staff@x.in", status: "active" },
    { id: "other", role: "student", name: "Dev", email: "other@x.in", status: "active" },
  ];
  const t: Record<string, Record<string, unknown>[]> = {
    profiles: people,
    cohorts: [{ id: "c1", name: "Cohort 1", status: "active", completed_at: null }, { id: "c2", name: "Cohort 2", status: "active", completed_at: null }],
    feature_flags: [{ key: "batch:c1", status: "off" }, { key: "batch:c2", status: "off" }],
  };
  // One row per person in every table a person leaves, and one per batch in every table a batch leaves.
  for (const p of DELETE_PLAN) for (const u of ["s1", "both", "other"]) (t[p.table] ??= []).push({ id: `${p.table}-${p.col}-${u}`, [p.col]: u, ...(p.table === "clinic_teams" ? {} : {}) });
  t.cohort_members = [["s1", "c1"], ["s2", "c1"], ["both", "c1"], ["both", "c2"], ["staff", "c1"], ["other", "c2"]].map(([user_id, cohort_id]) => ({ user_id, cohort_id }));
  for (const b of BATCH_TABLES) if (b !== "cohort_members") for (const c of ["c1", "c2"]) (t[b] ??= []).push({ id: `${b}-${c}`, cohort_id: c, user_id: "both" });
  for (const l of LOOSE_BATCH_ROWS) for (const c of ["c1", "c2"]) (t[l.table] ??= []).push({ id: `${l.table}-${c}`, cohort_id: c, user_id: "both", student_id: "both" });
  t.clinic_sessions = [{ id: "only", cohort_ids: ["c1"] }, { id: "shared", cohort_ids: ["c1", "c2"] }, { id: "theirs", cohort_ids: ["c2"] }];
  t.clinic_timetable_slots = [{ id: "slot1", cohort_ids: ["c1"] }, { id: "slot2", cohort_ids: ["c1", "c2"] }];
  t.clinic_attendance = [{ id: "a1", session_id: "only", user_id: "both" }, { id: "a2", session_id: "shared", user_id: "both" }, { id: "a3", session_id: "shared", user_id: "s1" }];
  t.clinic_case_papers = [{ id: "p1", user_id: "s1", cohort_id: "c1", r2_key: "papers/s1.pdf" }, { id: "p2", user_id: "both", cohort_id: "c1", r2_key: "papers/both-c1.pdf" }, { id: "p3", user_id: "both", cohort_id: "c2", r2_key: "papers/both-c2.pdf" }];
  t.credentials = [
    { id: "cr1", credential_id: "C1", user_id: "s1", cohort_id: "c1", type: "certificate", status: "issued", student_name: "Asha", pdf_storage_path: "certificates/s1.pdf" },
    { id: "cr2", credential_id: "C2", user_id: "both", cohort_id: "c1", type: "certificate", status: "issued", student_name: "Bela", pdf_storage_path: "certificates/both.pdf" },
  ];
  t.certificates = [];
  db = makeTestDb(t);
  files = new Set(["papers/s1.pdf", "papers/both-c1.pdf", "papers/both-c2.pdf", "certificates/s1.pdf", "certificates/both.pdf"]);
  brokenFiles = new Set();
  auth = [];
  client = {
    from: (x) => db.from(x),
    auth: { admin: { updateUserById: async (id: string) => (auth.push(id), { error: null }) } },
    storage: { from: () => ({ list: async () => ({ data: [], error: null }), remove: async () => ({ error: null }) }) },
  };
});
const drop = async (k: string) => {
  if (brokenFiles.has(k)) throw new Error("storage down");
  files.delete(k);
};
const opts = { deletePaperFile: drop, deleteCertificateFile: drop };
/** With the separate tick that the records of people who stay go too. */
const run = (o: object = {}) => deleteBatch(client, ME, "c1", " cohort 1 ", { ...opts, eraseStaying: true, ...o });
const member = (u: string) => db.tables.cohort_members!.filter((m) => m.user_id === u).map((m) => m.cohort_id);

describe("End and delete everything for good, a batch", () => {
  it("needs a Super Admin and the batch's name typed, and changes nothing without them", async () => {
    expect((await deleteBatch(client, { ...ME, role: "view_admin" }, "c1", "Cohort 1", opts)).error).toBe(REFUSE.notAllowed);
    expect((await deleteBatch(client, ME, "c1", "Cohort 2", opts)).error).toBe(REFUSE.nameMismatch);
    expect(db.log.filter((l) => l.op !== "select")).toEqual([]);
  });

  it("shows the counts first", async () => {
    const p = await previewBatchDelete(client, ME, "c1");
    expect(p).toMatchObject({ word: "Cohort 1", students: 2, stay: 2 });
    const n = Object.fromEntries((p as { counts: { label: string; n: number }[] }).counts.map((c) => [c.label, c.n]));
    // Bela's certificate stays; her paper from this batch goes with it.
    expect(n).toMatchObject({ Certificates: 1, "Case papers": 2, "Class and OPD sessions": 1 });
    expect(await previewStudentDelete(client, ME, "s1")).toMatchObject({ word: "Asha", students: 1, stay: 0 });
  });

  it("refuses, changing nothing, while a student who stays has attendance or cases here; the preview names them", async () => {
    const before = JSON.stringify(db.tables);
    expect(await previewBatchDelete(client, ME, "c1")).toMatchObject({ staying: [{ id: "both", name: "Bela", attendance: 1, cases: 1, logs: 1, papers: 1 }] });
    expect(await run({ eraseStaying: undefined })).toEqual({ error: REFUSE.stayingRecords, left: 0, done: false });
    // Someone who already moved to the other batch keeps their old records too.
    db.tables.cohort_members = db.tables.cohort_members!.filter((m) => !(m.user_id === "both" && m.cohort_id === "c1"));
    expect((await run({ eraseStaying: false })).error).toBe(REFUSE.stayingRecords);
    expect(db.log.filter((l) => l.op !== "select")).toEqual([]);
    expect(JSON.parse(before).clinic_case_records).toEqual(db.tables.clinic_case_records);
    expect(files.size).toBe(5);
  });

  it("needs no tick when nobody who stays has records here, and counts attendance, cases and logs for everyone", async () => {
    const n = Object.fromEntries(((await previewBatchDelete(client, ME, "c1")) as { counts: { label: string; n: number }[] }).counts.map((c) => [c.label, c.n]));
    // Attendance: Asha's row, her row in the shared session, and Bela's in this batch's own session.
    expect(n).toMatchObject({ "Attendance marks": db.tables.clinic_attendance!.filter((a) => a.user_id === "s1").length + 1, "Case records": 2, "Case logs": 2 });
    for (const t of ["clinic_case_records", "clinic_case_logs", "clinic_case_papers", "clinic_attendance"]) db.tables[t] = db.tables[t]!.filter((r) => r.user_id !== "both" || r.cohort_id === "c2" || r.session_id === "shared");
    expect(await previewBatchDelete(client, ME, "c1")).toMatchObject({ staying: [] });
    expect(await run({ eraseStaying: undefined })).toMatchObject({ done: true });
    expect(db.tables.clinic_attendance!.map((a) => a.id)).toEqual(["a2"]);
  });

  it("changes nothing when attendance cannot be read (only a missing table counts as none)", async () => {
    const from = client.from;
    client.from = (t) => (t === "clinic_case_records" ? { select: () => ({ eq: () => ({ order: () => ({ range: async () => ({ data: null, error: { code: "57014", message: "timeout" } }) }) }) }) } : from(t));
    expect((await run({ eraseStaying: undefined })).error).toMatch(/Nothing was changed/);
    expect(db.log.filter((l) => l.op !== "select")).toEqual([]);
  });

  it("with the tick, leaves nothing behind: no row of the batch or of its students, no file; people who stay keep their account and their other batch", async () => {
    expect(await run()).toEqual({ error: null, left: 0, done: true });
    expect(db.tables.cohorts!.map((c) => c.id)).toEqual(["c2"]);
    for (const [table, rows] of Object.entries(db.tables)) {
      if (table === "admin_audit_log") continue;
      expect(rows.filter((r) => r.cohort_id === "c1" || ((r.cohort_ids as string[] | undefined) ?? []).includes("c1")), `${table} still names the batch`).toEqual([]);
    }
    for (const p of DELETE_PLAN.filter((x) => !x.blank)) expect(db.tables[p.table]!.filter((r) => r[p.col] === "s1"), p.table).toEqual([]);
    for (const u of ["s1", "s2"]) expect(db.tables.profiles!.find((r) => r.id === u)).toMatchObject({ block_reason: "[deleted]", name: "Deleted account", email: null });
    expect(db.tables.credentials!.find((c) => c.id === "cr1")).toMatchObject({ status: "revoked", student_name: "Deleted account", pdf_storage_path: null });
    expect([...files].sort()).toEqual(["certificates/both.pdf", "papers/both-c2.pdf"]);
    expect(db.tables.feature_flags!.map((f) => f.key)).toEqual(["batch:c2"]);
    // Bela, who is also in Cohort 2, keeps her account, her certificate and what belongs to Cohort 2.
    expect(member("both")).toEqual(["c2"]);
    expect(db.tables.profiles!.find((r) => r.id === "both")).toMatchObject({ name: "Bela", status: "active" });
    expect(db.tables.credentials!.find((c) => c.id === "cr2")).toMatchObject({ status: "issued", cohort_id: null });
    expect(db.tables.clinic_attendance!.map((a) => a.id)).toEqual(["a2"]);
    expect(db.tables.clinic_sessions).toEqual([{ id: "shared", cohort_ids: ["c2"] }, { id: "theirs", cohort_ids: ["c2"] }]);
    // Staff are never deleted with a batch.
    expect(db.tables.profiles!.find((r) => r.id === "staff")).toMatchObject({ name: "Kiran", status: "active" });
    expect(auth.sort()).toEqual(["s1", "s2"]);
    expect(await loadEndBatches(client)).toEqual([{ id: "c2", name: "Cohort 2", ended: false, endedAt: null, people: 2 }]);
  });

  it("stops and goes on: ended at once, students a few at a time, the batch last", async () => {
    const first = await run({ until: 1 });
    expect(first).toEqual({ error: null, left: 2, done: false });
    expect(db.tables.cohorts!.find((c) => c.id === "c1")).toMatchObject({ status: "ended" });
    expect(member("s1")).toEqual(["c1"]);
    // Stopped here, Reopen still knows what the batch was.
    expect(db.tables.clinic_opd_events!.at(-1)).toMatchObject({ cohort_id: "c1", action: "completed", before: { status: "active" } });
    expect(await run()).toMatchObject({ done: true, left: 0 });
    // Pressing it once more finds nothing.
    expect((await run()).error).toMatch(/could not be found/);
  });

  it("a file that cannot be removed keeps the student in the batch, and the next run finishes", async () => {
    brokenFiles.add("papers/s1.pdf");
    expect(await run()).toMatchObject({ done: false, left: 1, warning: BATCH_WARNING });
    expect(member("s1")).toEqual(["c1"]);
    expect(db.tables.clinic_case_papers!.some((p) => p.id === "p1")).toBe(true);
    brokenFiles.clear();
    expect(await run()).toMatchObject({ done: true });
    expect(files.has("papers/s1.pdf")).toBe(false);
  });

  it("a file of someone who stays keeps the batch until it is gone", async () => {
    brokenFiles.add("papers/both-c1.pdf");
    expect(await run()).toMatchObject({ done: false, warning: BATCH_WARNING });
    expect(db.tables.cohorts!.some((c) => c.id === "c1")).toBe(true);
    brokenFiles.clear();
    expect(await run()).toMatchObject({ done: true });
  });

  it("changes nothing when it cannot read who is in another batch", async () => {
    db.missing.add("cohort_members");
    expect((await run()).error).toMatch(/Nothing was changed/);
    expect(db.tables.profiles!.every((p) => p.name !== "Deleted account")).toBe(true);
  });
});
