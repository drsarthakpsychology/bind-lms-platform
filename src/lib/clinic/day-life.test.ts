import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
const notice = vi.hoisted(() => ({ sent: vi.fn(async (_i: { userIds: string[]; title: string; text: string; link?: string }) => 1) }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: notice.sent, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import { readDayFacts } from "@/lib/points/data";
import { liveAttendance } from "./admin";
import { certAttendance, certStandings } from "./certificate-attendance";
import { loadBundle, trackerRow, type Db } from "./data";
import { adminReached, adminUndoTap, answerLeftWhen, dayTapSchema, getOpdDay, leftWhenSchema, opdPeople, tapDay } from "./day-life";
import { ADMIN, COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { liveDay } from "./session-leave";
import { getMyAttendance, getMyOpd } from "./student";
import { attendanceCsv } from "./tracking-view";
import { instant } from "./time";

const DAY = "2026-12-16"; // Wednesday, evening OPD 17:00 to 20:00
const at = (t: string, d = DAY) => instant(d, t);
const ist = (t: string, d = DAY) => new Date(at(t, d)).toISOString();
const [A, B, C] = [sid(0), sid(1), sid(2)];
const SES = "5e5e5e5e-0000-4000-8000-0000000000e1";
const asg = (u: string, date = DAY, batch = "evening") => ({ id: `${u}-${date}`, cohort_id: COHORT, user_id: u, date, batch, state: "published", kind: "regular" });
const cid = (n: number) => `tap-0000-${n}`;

type World = Db & { tables: Record<string, Record<string, unknown>[]>; log: { table: string; op: string }[]; unique: Record<string, string[][]> };
function world(extra: Record<string, Record<string, unknown>[]> = {}, missing: string[] = []): World {
  const db = seedOpd({
    settings: opdSettings({ engine_mode: "off" }),
    missing: ["clinic_opd_rounds", "clinic_online_marks", ...missing],
    extra: {
      clinic_sessions: [{ id: SES, title: "OPD evening", kind: "opd_evening", date: DAY, start_time: "17:00:00", end_time: "20:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: false }],
      clinic_opd_assignments: [asg(A), asg(B), asg(A, "2026-12-18"), asg(C, "2026-12-17")],
      clinic_opd_pairs: [A, B, C].map((u) => ({ cohort_id: COHORT, user_id: u, pair_id: "p" })),
      clinic_travel: [],
      clinic_teams: [{ id: "t1", cohort_id: COHORT, name: "Team 1", batch: "evening", archived_at: null }],
      clinic_team_members: [A, B].map((u) => ({ cohort_id: COHORT, user_id: u, team_id: "t1" })),
      clinic_phone_sharing: [],
      ...extra,
    },
  }) as unknown as World;
  db.unique.clinic_day_taps = [["cohort_id", "user_id", "day"]];
  for (const p of db.tables.profiles!) p.mobile_number = `900000000${String(p.name).slice(-1)}`;
  return db;
}
const reached = (n: number, tappedAt?: string) => ({ action: "reached" as const, date: DAY, clientId: cid(n), ...(tappedAt ? { tappedAt } : {}) });
const left = (n: number, tappedAt?: string) => ({ action: "left" as const, date: DAY, clientId: cid(n), ...(tappedAt ? { tappedAt } : {}) });
const late = (n: number, minutes: 10 | 20 | 30 = 20) => ({ action: "late" as const, minutes, date: DAY, clientId: cid(n) });
const undo = (n: number, what: "reached" | "left" | "late") => ({ action: "undo" as const, what, date: DAY, clientId: cid(n) });

beforeEach(() => notice.sent.mockClear());

describe("an admin says that a student has reached", () => {
  const body = { cohortId: COHORT, userId: A, date: DAY };
  it("shows that an admin marked it, can be taken back, and a new tap of the student is the student's own", async () => {
    const db = world();
    expect((await adminReached(db, body, ADMIN, at("17:10"))).day.reached).toEqual({ at: ist("17:10"), arrivedAt: ist("17:10"), byAdmin: true });
    expect((await getOpdDay(db, A, at("17:11"))).day!.reached).toMatchObject({ at: ist("17:10") });
    expect((await adminUndoTap(db, { ...body, what: "reached" }, at("17:12"))).day.reached).toBeNull();
    await tapDay(db, A, reached(1), at("17:15"));
    const own = (await opdPeople(db, [COHORT], DAY, "evening")).people[A]!.day!.reached;
    expect(own).toEqual({ at: ist("17:15"), arrivedAt: ist("17:15") });
    // The student's own time stays when an admin presses after it.
    expect((await adminReached(db, body, ADMIN, at("17:30"))).day.reached).toEqual(own);
    expect(db.log.filter((l) => l.op !== "select" && l.table !== "clinic_day_taps")).toEqual([]);
  });
  it("only on the day, only for who is planned, not on leave and not when it was cancelled", async () => {
    await expect(adminReached(world(), body, ADMIN, at("17:10", "2026-12-17"))).rejects.toMatchObject({ code: "conflict" });
    await expect(adminReached(world(), { ...body, userId: C }, ADMIN, at("17:10"))).rejects.toMatchObject({ code: "conflict" });
    const off = world();
    off.tables.clinic_sessions![0]!.status = "cancelled";
    await expect(adminReached(off, body, ADMIN, at("17:10"))).rejects.toMatchObject({ code: "conflict" });
    const leave = world({ clinic_leave_requests: [{ id: "l", cohort_id: COHORT, user_id: A, kind: "leave", status: "approved", session_ids: [SES], created_at: ist("08:00") }] });
    await expect(adminReached(leave, body, ADMIN, at("17:10"))).rejects.toMatchObject({ code: "conflict" });
  });
  it("before the column for who marked it: refused kindly and nothing is saved, and the list says so", async () => {
    const db = world();
    const live = await liveAttendance(db, SES, at("17:10"));
    expect(await liveDay(db, live, at("17:10"))).not.toHaveProperty("reachedOff");
    const from = db.from.bind(db);
    db.from = ((t: string) => {
      const q = from(t) as unknown as { select: (c: string) => unknown };
      const select = q.select.bind(q);
      q.select = (c) => (c === "reached_mark" ? { limit: async () => ({ data: null, error: { code: "42703", message: "column clinic_day_taps.reached_mark does not exist" } }) } : select(c));
      return q;
    }) as never;
    await expect(adminReached(db, body, ADMIN, at("17:10"))).rejects.toMatchObject({ code: "unavailable", message: expect.stringContaining("Not switched on yet"), details: { reason: "not_ready" } });
    expect(db.tables.clinic_day_taps ?? []).toEqual([]);
    expect(await liveDay(db, live, at("17:10"))).toMatchObject({ dayReady: true, reachedOff: true });
    // The student's own tap does not need it.
    expect((await tapDay(db, A, reached(1), at("17:15"))).day!.reached).toMatchObject({ at: ist("17:15") });
  });
  it("who marked it is saved in the same write as the mark", async () => {
    const db = world();
    await adminReached(db, body, ADMIN, at("17:10"));
    expect(db.log.filter((l) => l.op !== "select" && l.table === "clinic_day_taps")).toHaveLength(1);
    expect(db.tables.clinic_day_taps).toMatchObject([{ reached_at: ist("17:10"), reached_mark: { by: ADMIN, at: ist("17:10") } }]);
  });
});

describe("reached and left", () => {
  it("keeps the time of the tap and the time it arrived", async () => {
    const db = world();
    const r = await tapDay(db, A, reached(1, ist("16:52")), at("17:20"));
    expect(r.day!.reached).toEqual({ at: ist("16:52"), arrivedAt: ist("17:20"), undoUntil: ist("17:50") });
    const l = await tapDay(db, A, left(2, ist("19:58")), at("20:05"));
    expect(l.day!.left).toMatchObject({ at: ist("19:58"), arrivedAt: ist("20:05"), later: false });
    expect(db.tables.clinic_day_taps).toHaveLength(1);
  });

  it("the queue may send a tap again: nothing moves, and an old copy never brings back what was taken back", async () => {
    const db = world();
    await tapDay(db, A, reached(1), at("16:52"));
    await tapDay(db, A, reached(1), at("17:00"));
    expect((await tapDay(db, A, reached(9), at("17:01"))).day!.reached!.at).toBe(ist("16:52"));
    expect((await tapDay(db, A, undo(2, "reached"), at("17:05"))).day!.reached).toBeNull();
    expect((await tapDay(db, A, reached(1), at("17:06"))).day!.reached).toBeNull();
    // An undo sent again never takes back a new tap.
    await tapDay(db, A, reached(3), at("17:07"));
    expect((await tapDay(db, A, undo(2, "reached"), at("17:08"))).day!.reached!.at).toBe(ist("17:07"));
  });

  it("a phone with a wrong clock: a tap that arrives on the day counts from its arrival, and is not lost", async () => {
    const db = world();
    expect((await tapDay(db, A, reached(1, ist("09:00", "2026-12-13")), at("16:52"))).day!.reached!.at).toBe(ist("16:52"));
    expect((await tapDay(db, A, left(2, ist("09:00", "2026-12-20")), at("20:01"))).day!.left!.at).toBe(ist("20:01"));
  });

  it("two first taps in the same moment make one row", async () => {
    const db = world();
    await Promise.all([tapDay(db, A, reached(1), at("16:52")), tapDay(db, A, late(2), at("16:52")).catch(() => null)]);
    expect(db.tables.clinic_day_taps).toHaveLength(1);
    expect((await getOpdDay(db, A, at("16:53"))).day!.reached).not.toBeNull();
  });

  it("30 minutes by the server's clock, whatever the phone says; after that only the admin", async () => {
    const db = world();
    await tapDay(db, A, reached(1), at("17:00"));
    await expect(tapDay(db, A, { ...undo(2, "reached"), tappedAt: ist("17:05") }, at("17:31"))).rejects.toThrow(/Write to the admin/);
    expect((await getOpdDay(db, A, at("17:31"))).day!.reached!.undoUntil).toBeNull();
    const r = await adminUndoTap(db, { cohortId: COHORT, userId: A, date: DAY, what: "reached" }, at("19:00"));
    expect(r.day.reached).toBeNull();
  });

  it("only my own published day, only on that day, never a cancelled one", async () => {
    const db = world();
    await expect(tapDay(db, C, reached(1), at("17:00"))).rejects.toThrow(/no OPD on this day/);
    await expect(tapDay(db, A, { ...reached(1), date: "2026-12-18" }, at("17:00"))).rejects.toThrow(/on the day/);
    await expect(tapDay(db, A, reached(1), at("09:00", "2026-12-17"))).rejects.toThrow(/on the day/);
    // Tapped that day without internet: taken until noon of the next day.
    await expect(tapDay(db, A, reached(1, ist("16:52")), at("12:00", "2026-12-17"))).rejects.toThrow(/on the day/);
    expect((await tapDay(db, A, reached(1, ist("16:52")), at("08:00", "2026-12-17"))).day!.reached!.at).toBe(ist("16:52"));
    db.tables.clinic_sessions![0]!.status = "cancelled";
    await expect(tapDay(db, B, reached(1), at("17:00"))).rejects.toThrow(/cancelled/);
  });

  it("left needs reached, and reached cannot go while left stands", async () => {
    const db = world();
    await expect(tapDay(db, A, left(1), at("19:00"))).rejects.toThrow(/reached first/);
    await tapDay(db, A, reached(2), at("19:00"));
    await tapDay(db, A, left(3), at("19:10"));
    await expect(tapDay(db, A, undo(4, "reached"), at("19:11"))).rejects.toThrow(/left first/);
    expect((await tapDay(db, A, undo(5, "left"), at("19:12"))).day).toMatchObject({ left: null, reached: { at: ist("19:00") } });
  });
});

describe("running late", () => {
  it("one line to the admins, once; ends when they reach and comes back with an undo", async () => {
    const db = world();
    const r = await tapDay(db, A, late(1), at("16:40"));
    expect(r.day!.late).toMatchObject({ minutes: 20, newTime: "17:20" });
    await tapDay(db, A, late(1), at("16:41"));
    await tapDay(db, A, late(2), at("16:41"));
    // Who travels with them that day hears it too, also once.
    const to = (u: string) => notice.sent.mock.calls.map((c) => c[0]).filter((n) => n.userIds.includes(u));
    expect(to(B)).toHaveLength(1);
    expect(to(C)).toHaveLength(0);
    expect(to(ADMIN)).toHaveLength(1);
    expect(to(ADMIN)[0]).toMatchObject({ userIds: [ADMIN], text: "Student 0 is late for OPD and will reach at 5:20 pm.", link: `/admin/clinic/session/${SES}` });
    // After the start the minutes count from now.
    expect((await tapDay(db, A, late(3, 10), at("17:15"))).day!.late!.newTime).toBe("17:25");
    expect(to(ADMIN)).toHaveLength(2);
    expect((await tapDay(db, A, reached(4), at("17:24"))).day!.late).toBeNull();
    expect((await tapDay(db, A, undo(5, "reached"), at("17:25"))).day!.late!.newTime).toBe("17:25");
    await tapDay(db, A, undo(6, "late"), at("17:26"));
    expect(to(ADMIN)[2]!.title).toBe("Student 0 is on time after all");
  });

  it("an old message helps nobody: refused, and nobody is told", async () => {
    const db = world();
    await expect(tapDay(db, A, { ...late(1), tappedAt: ist("16:20") }, at("16:40"))).rejects.toThrow(/Call the clinic/);
    expect(notice.sent).not.toHaveBeenCalled();
  });

  it("only 10, 20 or 30", () => {
    expect(dayTapSchema.safeParse({ ...late(1), minutes: 15 }).success).toBe(false);
    expect(dayTapSchema.safeParse(late(1)).success).toBe(true);
  });
});

describe("the partner and the admin", () => {
  it("the partner of the same day sees reached and late; a number only after its owner saw the page, and only inside the team", async () => {
    const db = world();
    await tapDay(db, B, late(1), at("16:40"));
    let mine = (await getOpdDay(db, A, at("16:41"))).day!.partners;
    expect(mine).toEqual([{ name: "Student 1", reachedAt: null, late: { newTime: "17:20", at: ist("16:40") }, phone: null }]);
    db.tables.clinic_phone_sharing!.push({ user_id: B, share: false, told_at: "2026-12-01T00:00:00Z", hidden_at: null });
    await tapDay(db, B, reached(2), at("17:10"));
    mine = (await getOpdDay(db, A, at("17:11"))).day!.partners;
    expect(mine).toEqual([{ name: "Student 1", reachedAt: ist("17:10"), late: null, phone: "9000000001" }]);
    db.tables.clinic_team_members = db.tables.clinic_team_members!.filter((m) => m.user_id !== B);
    expect((await getOpdDay(db, A, at("17:11"))).day!.partners[0]!.phone).toBeNull();
  });

  it("the admin sees everything, also held up from an older app; the reason never reaches the partner", async () => {
    const db = world();
    db.tables.clinic_travel!.push({ cohort_id: COHORT, user_id: B, day: DAY, held_reason: "Family", held_time: "17:40:00", held_at: ist("16:30") });
    await tapDay(db, A, reached(1), at("16:52"));
    await tapDay(db, A, left(2), at("19:00"));
    const all = await opdPeople(db, [COHORT], DAY, "evening");
    expect(all.people[A]).toMatchObject({ assignmentId: `${A}-${DAY}`, day: { reached: { at: ist("16:52") }, left: { at: ist("19:00"), later: false }, late: null } });
    expect(all.people[B]!.day!.late).toEqual({ minutes: null, newTime: "17:40", reason: "Family", at: ist("16:30") });
    const seen = (await getOpdDay(db, A, at("19:01"))).day!.partners;
    expect(seen[0]!.late!.newTime).toBe("17:40");
    expect(JSON.stringify(seen)).not.toContain("Family");
  });
});

describe("When did you leave?", () => {
  it("asked in the evening only when left is missing, changeable until midnight", async () => {
    const db = world();
    await tapDay(db, A, reached(1), at("16:52"));
    expect((await getOpdDay(db, A, at("20:29"))).day!.question).toBeNull();
    const q = (await getOpdDay(db, A, at("20:30"))).day!.question!;
    expect(q).toMatchObject({ text: "When did you leave?", canSayNotThere: false, answer: null, until: ist("00:00", "2026-12-17") });
    expect(q.choices.map((c) => c.label)).toEqual(["7 pm", "7:30 pm", "8 pm", "8:15 pm"]);
    await expect(answerLeftWhen(db, A, { date: DAY, clientId: cid(2), notThere: true }, at("20:31"))).rejects.toThrow(/you have reached/);
    await expect(answerLeftWhen(db, A, { date: DAY, clientId: cid(3), leftAt: "16:00" }, at("20:31"))).rejects.toThrow(/after you reached/);
    let r = await answerLeftWhen(db, A, { date: DAY, clientId: cid(4), leftAt: "19:30" }, at("20:31"));
    expect(r.day!.left).toMatchObject({ at: ist("19:30"), later: true });
    expect(r.day!.question!.answer).toEqual({ leftAt: "19:30", notThere: false });
    r = await answerLeftWhen(db, A, { date: DAY, clientId: cid(5), leftAt: "20:00" }, at("23:00"));
    expect(r.day!.left!.at).toBe(ist("20:00"));
    expect((await getOpdDay(db, A, at("00:00", "2026-12-17"))).day).toBeNull();
    await expect(answerLeftWhen(db, A, { date: DAY, clientId: cid(6), leftAt: "20:00" }, at("00:10", "2026-12-17"))).rejects.toThrow(/on the day/);
    // The real tap was waiting for internet: it wins.
    r = await tapDay(db, A, left(7, ist("19:58")), at("07:00", "2026-12-17"));
    expect(r.day!.left).toMatchObject({ at: ist("19:58"), later: false });
  });

  it("not asked after a real tap or on approved leave; I did not go marks nobody absent", async () => {
    const db = world();
    await tapDay(db, A, reached(1), at("17:00"));
    await tapDay(db, A, left(2), at("19:58"));
    expect((await getOpdDay(db, A, at("21:00"))).day!.question).toBeNull();
    const r = await answerLeftWhen(db, B, { date: DAY, clientId: cid(3), notThere: true }, at("21:00"));
    expect(r.day).toMatchObject({ notThere: true, question: { answer: { notThere: true } } });
    expect(db.tables.clinic_attendance).toEqual([]);
    expect(db.tables.clinic_case_logs).toEqual([]);
    const off = world({ clinic_leave_requests: [{ id: "l", user_id: B, cohort_id: COHORT, kind: "leave", session_ids: [SES], status: "approved", created_at: ist("08:00") }] });
    expect((await getOpdDay(off, B, at("21:00"))).day!.question).toBeNull();
    expect(leftWhenSchema.safeParse({ date: DAY, clientId: cid(4) }).success).toBe(false);
  });
});

describe("before the database step", () => {
  it("the day still reads, every tap says not ready, and nothing is written", async () => {
    const db = world({}, ["clinic_day_taps"]);
    expect(await getOpdDay(db, A, at("21:00"))).toMatchObject({ ready: false, day: { batch: "evening", reached: null, question: null, partners: [{ name: "Student 1" }] } });
    for (const b of [reached(1), left(1), late(1), undo(1, "late")]) await expect(tapDay(db, A, b, at("16:59"))).rejects.toMatchObject({ code: "unavailable" });
    await expect(answerLeftWhen(db, A, { date: DAY, clientId: cid(1), leftAt: "20:00" }, at("21:00"))).rejects.toMatchObject({ code: "unavailable" });
    expect(await opdPeople(db, [COHORT], DAY, "evening")).toMatchObject({ ready: false, people: { [A]: { assignmentId: `${A}-${DAY}` } } });
    expect(notice.sent).not.toHaveBeenCalled();
    expect(db.log).toEqual([]);
  });
});

describe("never attendance", () => {
  /** Everything that counts, for one student. */
  async function counts(db: World, u: string, now: number) {
    const live = await liveAttendance(db, SES, now);
    return {
      attendance: await getMyAttendance(db, u, COHORT, now),
      opd: await getMyOpd(db, u, COHORT, now),
      tracker: trackerRow(await loadBundle(db, COHORT, undefined, { now }), { userId: u, name: null, roll: null }, DAY, now),
      live: { rows: live.rows, counts: live.counts },
      csv: attendanceCsv(live),
      certificate: [...(await certStandings(db, [u], now))],
      percent: await certAttendance(db, [u], now),
      points: await readDayFacts(db as never, "2026-12-14"),
    };
  }

  it("all taps and answers leave marks, counts, certificate and points exactly as they were", async () => {
    const db = world();
    for (const t of ["daily_case_results", "learn_progress", "case_attempts"]) db.tables[t] ??= [];
    const now = at("22:00");
    const [a, b] = [await counts(db, A, now), await counts(db, B, now)];
    db.log.length = 0;
    await tapDay(db, A, late(1), at("16:40"));
    await tapDay(db, A, reached(2), at("17:10"));
    await tapDay(db, A, left(3), at("19:00"));
    await tapDay(db, A, undo(4, "left"), at("19:05"));
    await answerLeftWhen(db, A, { date: DAY, clientId: cid(5), leftAt: "20:00" }, at("20:40"));
    await tapDay(db, B, reached(1), at("17:00"));
    await tapDay(db, B, undo(2, "reached"), at("17:01"));
    await answerLeftWhen(db, B, { date: DAY, clientId: cid(3), notThere: true }, at("21:00"));
    await adminUndoTap(db, { cohortId: COHORT, userId: A, date: DAY, what: "left" }, at("21:30"));
    expect(new Set(db.log.map((l) => l.table))).toEqual(new Set(["clinic_day_taps"]));
    expect(db.tables.clinic_attendance).toEqual([]);
    expect(await counts(db, A, now)).toEqual(a);
    expect(await counts(db, B, now)).toEqual(b);
    expect(a.points.filter((f) => f.kind === "attended")).toEqual([]);
  });

  it("no other code reads the taps, and this file writes nothing else", () => {
    const root = join(process.cwd(), "src");
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n)) files.push(p);
      }
    };
    walk(root);
    const has = (re: RegExp) => files.filter((f) => re.test(readFileSync(f, "utf8"))).map((f) => f.slice(root.length + 1)).sort();
    // The copy of my data, deleting a person, and the list of database steps name the table; none of them counts anything. The missing papers card shows the two times next to the name.
    expect(has(/clinic_day_taps/)).toEqual(["lib/clinic/day-life.ts", "lib/clinic/papers-missing.ts", "lib/course-end/data-tables.ts", "lib/ops/pending-steps.ts", "lib/people/removal.ts"]);
    // The OPD calendar shows them beside the marks; admin Today only shows the two times on the live OPD card.
    expect(has(/from "(@\/lib\/clinic|\.|\.\.)\/day-life"/)).toEqual(["app/api/app/v1/clinic/admin/opd/day/reached/route.ts", "app/api/app/v1/clinic/admin/opd/day/undo/route.ts", "app/api/app/v1/clinic/opd/day/left-when/route.ts", "app/api/app/v1/clinic/opd/day/route.ts", "lib/clinic/day-actions.ts", "lib/clinic/no-case-reached.ts",
      "lib/clinic/opd-days.ts", "lib/clinic/session-leave.ts", "lib/today/load.ts"]);
    const me = readFileSync(join(root, "lib/clinic/day-life.ts"), "utf8");
    expect(me).not.toMatch(/clinic_attendance|clinic_case_logs|clinic_case_records|clinic_case_papers/);
    const writes = [...me.matchAll(/from\("(\w+)"\)\s*\.(insert|update|upsert|delete)/g)].map((m) => m[1]);
    expect(new Set(writes)).toEqual(new Set(["clinic_day_taps"]));
  });
});
