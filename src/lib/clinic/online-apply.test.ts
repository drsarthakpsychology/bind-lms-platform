import { describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ told: [] as string[], fail: new Set<string>() }));
vi.mock("@/lib/notify/clinic", () => ({
  notifyClinic: async (n: { userIds: string[] }) => {
    if (h.fail.has(n.userIds[0]!)) throw new Error("notices down");
    h.told.push(n.userIds[0]!);
    return 1;
  },
}));

import { applyDueMarks, tellDue } from "./online-apply";
import type { OnlineMarkRow } from "./online";
import type { AttendanceRow, SessionRow } from "./types";

const session = (id: string): SessionRow => ({ id, cohort_ids: ["c"], slot_id: null, date: "2026-11-14", start_time: "10:00:00", end_time: "12:00:00", kind: "class", title: id, place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null });
const mark = (id: string, sessionId: string, userId: string): OnlineMarkRow => ({ id, cohort_id: "c", session_id: sessionId, user_id: userId, session_date: "2026-11-14", source: "admin", request_id: null, batch_id: "b", reason: null, granted_by: "admin", applied_at: null, outcome: null, notified_at: null });
const NOW = Date.parse("2026-11-16T00:00:00Z");

describe("applying held marks in parts", () => {
  it("one claim and one insert for many marks, not round trips per mark", async () => {
    const sessions = new Map(["s1", "s2"].map((id) => [id, session(id)]));
    const marks = ["u1", "u2", "u3"].flatMap((u) => ["s1", "s2"].map((s) => mark(`${s}-${u}`, s, u)));
    const db = makeTestDb({ clinic_online_marks: marks.map((m) => ({ ...m })), clinic_attendance: [] }, [], { clinic_attendance: [["session_id", "user_id"]] });
    const att: AttendanceRow[] = [];
    const written = await applyDueMarks(db, marks, sessions, att, NOW);
    expect(written).toHaveLength(6);
    expect(att).toHaveLength(6);
    expect(db.log.filter((l) => l.table === "clinic_attendance" && l.op === "insert")).toHaveLength(1);
    expect(db.log.filter((l) => l.table === "clinic_online_marks" && l.op === "update")).toHaveLength(1);
    expect(marks.every((m) => m.outcome === "online" && m.applied_at)).toBe(true);
    // A second reader finds nothing left to do.
    db.log.length = 0;
    expect(await applyDueMarks(db, marks, sessions, att, NOW)).toHaveLength(0);
    expect(db.log).toHaveLength(0);
  });

  it("a scan in person landing at the same moment wins; only that one is left out", async () => {
    const sessions = new Map([["s1", session("s1")]]);
    const marks = [mark("m1", "s1", "u1"), mark("m2", "s1", "u2")];
    // The reader's list is stale: u2 scanned in after it was read.
    const scan = { id: "scan", session_id: "s1", user_id: "u2", in_at: "2026-11-14T04:35:00.000Z", out_at: null, in_method: "qr", out_method: null, note: null, marked_by: null };
    const db = makeTestDb({ clinic_online_marks: marks.map((m) => ({ ...m })), clinic_attendance: [scan] }, [], { clinic_attendance: [["session_id", "user_id"]] });
    const written = await applyDueMarks(db, marks, sessions, [], NOW);
    expect(written.map((w) => w.user_id)).toEqual(["u1"]);
    expect(marks.map((m) => m.outcome)).toEqual(["online", "in_person"]);
    expect(db.tables.clinic_attendance!.find((a) => a.user_id === "u2")).toMatchObject({ id: "scan", in_method: "qr" });
  });

  it("a part that fails to write is freed for the next reader", async () => {
    const sessions = new Map([["s1", session("s1")]]);
    const marks = [mark("m1", "s1", "u1")];
    const db = makeTestDb({ clinic_online_marks: marks.map((m) => ({ ...m })), clinic_attendance: [] });
    const real = db.from.bind(db);
    db.from = (t: string) => {
      const q = real(t);
      if (t !== "clinic_attendance") return q;
      return Object.assign(q, { insert: () => ({ select: () => Promise.resolve({ data: null, error: { code: "57014", message: "timeout" } }) }) });
    };
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await applyDueMarks(db, marks, sessions, [], NOW)).toHaveLength(0);
    expect(marks[0]).toMatchObject({ applied_at: null, outcome: null });
    expect(db.tables.clinic_online_marks![0]).toMatchObject({ applied_at: null, outcome: null });
  });
});

describe("telling students about Mark online", () => {
  const applied = (m: OnlineMarkRow): OnlineMarkRow => ({ ...m, applied_at: "2026-11-15T00:00:00.000Z", outcome: "online", created_at: "2026-11-15T00:00:00.000Z" });

  it("5000 marks: claimed in parts of at most 200 ids, one notice per student per action", async () => {
    h.told = [];
    h.fail = new Set();
    const sessions = new Map(Array.from({ length: 100 }, (_, i) => [`s${i}`, session(`s${i}`)] as const));
    const marks = Array.from({ length: 50 }, (_, u) => Array.from({ length: 100 }, (_, i) => applied(mark(`m${u}-${i}`, `s${i}`, `u${u}`)))).flat();
    expect(marks).toHaveLength(5000);
    const db = makeTestDb({ clinic_online_marks: marks.map((m) => ({ ...m })) });
    const real = db.from.bind(db);
    let biggest = 0;
    db.from = (t: string) => {
      const q = real(t);
      const inner = q.in.bind(q);
      return Object.assign(q, { in: (c: string, v: unknown[]) => ((biggest = Math.max(biggest, v.length)), inner(c, v)) });
    };
    expect(await tellDue(db, marks, sessions, NOW)).toBe(50);
    expect(biggest).toBeLessThanOrEqual(200);
    expect(new Set(h.told).size).toBe(50);
    expect(h.told).toHaveLength(50);
    expect(db.tables.clinic_online_marks!.every((m) => m.notified_at)).toBe(true);
    // Never twice.
    expect(await tellDue(db, marks, sessions, NOW)).toBe(0);
    expect(h.told).toHaveLength(50);
  });

  it("a notice that fails frees that student's marks, so the next read tries again", async () => {
    h.told = [];
    h.fail = new Set(["u2"]);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const sessions = new Map([["s1", session("s1")]]);
    const marks = [applied(mark("a", "s1", "u1")), applied(mark("b", "s1", "u2"))];
    const db = makeTestDb({ clinic_online_marks: marks.map((m) => ({ ...m })) });
    expect(await tellDue(db, marks, sessions, NOW)).toBe(1);
    expect(db.tables.clinic_online_marks!.find((m) => m.id === "b")!.notified_at).toBeNull();
    expect(marks[1]!.notified_at).toBeNull();
    h.fail = new Set();
    expect(await tellDue(db, marks, sessions, NOW)).toBe(1);
    expect(h.told).toEqual(["u1", "u2"]);
  });
});
