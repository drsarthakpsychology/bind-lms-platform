import { describe, expect, it } from "vitest";
import { checkPlan } from "./check";
import { planOpd } from "./plan";
import { day, RULES, sessionsFor, student } from "./testkit";
import type { ChangeCode, EngineChange, EngineInput, EngineOutput, PlannedDay, Shift } from "./types";

/**
 * The checker must catch broken plans on its own, whatever the planner's
 * labels say. Each bad plan here is hand made and internally consistent
 * (schedule, change list and write list agree), and carries misleading labels.
 */
const today = "2027-03-01"; // Monday; hold to 3 Mar, new days from 3 Mar
const base: EngineInput = {
  today,
  seed: 1,
  rules: RULES,
  sessions: sessionsFor(today, 30, { morning: 1, evening: 1 }),
  students: [
    student("X", { required: 2, startDate: "2027-03-02", endDate: "2027-03-26", away: ["2027-03-05"], recentlyFreed: ["2027-03-06"] }),
    student("Y", { required: 1 }),
    student("H", { required: 1, priority: "high" }),
  ],
  current: [day("x10", "X", "2027-03-10"), day("x12", "X", "2027-03-12"), day("y02", "Y", "2027-03-02"), day("p15", "Y", "2027-03-15", "morning", { pinned: true })],
};

type Ins = { userId: string; date: string; batch?: Shift };

/** A consistent output with the given deletes and inserts, labelled as the caller likes. */
function fake(input: EngineInput, deletes: { id: string; code: ChangeCode; countsToBudget?: boolean }[], inserts: Ins[]): EngineOutput {
  const out = planOpd({ ...input, current: [] });
  const byId = new Map(input.current.map((d) => [d.id, d]));
  const del = new Set(deletes.map((d) => d.id));
  const schedule: PlannedDay[] = [
    ...input.current.filter((d) => d.date >= input.today && !del.has(d.id)).map((d): PlannedDay => ({ id: d.id, userId: d.userId, date: d.date, batch: d.batch, pinned: !!d.pinned, used: !!d.logged, state: "kept" })),
    ...inserts.map((x): PlannedDay => ({ id: null, userId: x.userId, date: x.date, batch: x.batch ?? "morning", pinned: false, used: false, state: "added" })),
  ];
  const changes: EngineChange[] = [
    ...deletes.map((d): EngineChange => {
      const row = byId.get(d.id)!;
      return { kind: "removed", userId: row.userId, code: d.code, from: { id: row.id, date: row.date, batch: row.batch }, to: null, forced: true, countsToBudget: d.countsToBudget ?? false, reason: "", facts: {} };
    }),
    ...inserts.map((x): EngineChange => ({ kind: "added", userId: x.userId, code: "added_need", from: null, to: { date: x.date, batch: x.batch ?? "morning" }, forced: false, countsToBudget: false, reason: "", facts: {} })),
  ];
  return { ...out, schedule, changes, apply: { deleteIds: deletes.map((d) => d.id), inserts: inserts.map((x) => ({ userId: x.userId, date: x.date, batch: x.batch ?? "morning" })) } };
}
const rulesOf = (input: EngineInput, o: EngineOutput) => [...new Set(checkPlan(input, o).map((v) => v.rule))].sort();

describe("checkPlan is an independent last gate", () => {
  it("accepts the engine's own plan and an empty plan", () => {
    expect(checkPlan(base, planOpd(base))).toEqual([]);
    expect(checkPlan(base, fake(base, [], []))).toEqual([]);
  });

  it("catches a removal wrongly labelled away", () => {
    expect(rulesOf(base, fake(base, [{ id: "x12", code: "removed_away" }], []))).toEqual(["removal", "short"]);
  });

  it("catches a removal wrongly labelled finished", () => {
    expect(rulesOf(base, fake(base, [{ id: "x12", code: "released_done" }], []))).toEqual(["removal", "short"]);
  });

  it("catches a budget bypass where the move says it does not count", () => {
    const tight = { ...base, students: base.students.map((s) => (s.userId === "X" ? { ...s, recentAutoMoves: 2 } : s)) };
    expect(rulesOf(tight, fake(tight, [{ id: "x12", code: "removed_shift", countsToBudget: false }], [{ userId: "X", date: "2027-03-08" }]))).toEqual(["budget"]);
  });

  it("catches an unforced later move labelled as a time of day change", () => {
    expect(rulesOf(base, fake(base, [{ id: "x10", code: "removed_shift" }], [{ userId: "X", date: "2027-03-19" }]))).toEqual(["later"]);
  });

  it("catches a move earlier by less than the smallest gain", () => {
    expect(rulesOf(base, fake(base, [{ id: "x10", code: "pulled_forward" }], [{ userId: "X", date: "2027-03-09" }]))).toEqual(["gain"]);
  });

  it("allows a later move when a higher priority student took that seat", () => {
    expect(rulesOf(base, fake(base, [{ id: "x10", code: "bumped_by_priority" }], [{ userId: "X", date: "2027-03-19" }, { userId: "H", date: "2027-03-10" }]))).toEqual([]);
  });

  it("accepts the priority excuse only for a High student with High priority seat taking on", () => {
    const pri = (bump: "off" | "high_only", taker: "high" | "normal"): EngineInput => ({
      ...base,
      rules: { ...RULES, bump },
      students: [student("L", { priority: "low", required: 1 }), student("T", { priority: taker, required: 1 })],
      current: [day("l10", "L", "2027-03-10")],
    });
    const takeover = (input: EngineInput) => rulesOf(input, fake(input, [{ id: "l10", code: "bumped_by_priority" }], [{ userId: "L", date: "2027-03-20" }, { userId: "T", date: "2027-03-10" }]));
    expect(takeover(pri("high_only", "normal"))).toEqual(["later"]);
    expect(takeover(pri("off", "normal"))).toEqual(["later"]);
    expect(takeover(pri("off", "high"))).toEqual(["later"]);
    expect(takeover(pri("high_only", "high"))).toEqual([]);
    // With a second seat on that session left free, there was no need to move L at all.
    const roomy = pri("high_only", "high");
    const two = { ...roomy, sessions: roomy.sessions.map((x) => (x.date === "2027-03-10" && x.batch === "morning" ? { ...x, seats: 2 } : x)) };
    expect(takeover(two)).toEqual(["later"]);
  });

  it("catches a day deleted and inserted again", () => {
    expect(rulesOf(base, fake(base, [{ id: "x12", code: "removed_seats_cut" }], [{ userId: "X", date: "2027-03-12" }]))).toContain("reinsert");
  });

  it("catches a day taken off inside the hold window with no reason", () => {
    expect(rulesOf(base, fake(base, [{ id: "y02", code: "removed_closed" }], [{ userId: "Y", date: "2027-03-04" }]))).toContain("hold");
  });

  it("catches a pinned day deleted", () => {
    expect(rulesOf(base, fake(base, [{ id: "p15", code: "removed_away" }], []))).toContain("apply");
  });

  it("catches each broken rule for a new day", () => {
    const one = (date: string, batch: Shift = "morning", userId = "X") => rulesOf(base, fake(base, [{ id: "x12", code: "pulled_forward" }], [{ userId, date, batch }]));
    expect(one("2027-03-07")).toContain("new_day"); // Sunday
    expect(one("2027-03-05")).toContain("new_day"); // away
    expect(one("2027-03-06")).toContain("new_day"); // freed lately
    expect(one("2027-03-29")).toContain("new_day"); // after end
    expect(one("2027-03-02")).toContain("new_day"); // inside the notice days
    expect(one("2027-03-08", "evening")).toContain("new_day"); // wrong time of day
    expect(one("2027-03-15")).toContain("seats"); // Y's pinned day fills it
    expect(one("2027-03-10")).toContain("one_a_day");
    expect(rulesOf(base, fake(base, [], [{ userId: "X", date: "2027-03-08" }]))).toContain("surplus");
    expect(rulesOf(base, fake(base, [], [{ userId: "Z", date: "2027-03-08" }]))).toContain("new_day");
  });

  it("catches a finished student left with a day", () => {
    const done = { ...base, students: base.students.map((s) => (s.userId === "X" ? { ...s, done: 2 } : s)) };
    expect(rulesOf(done, fake(done, [{ id: "x10", code: "released_done" }], []))).toEqual(["finished"]);
    expect(rulesOf(done, fake(done, [{ id: "x10", code: "released_done" }, { id: "x12", code: "released_done" }], []))).toEqual([]);
  });

  it("leaves a student with broken case numbers untouched", () => {
    const broken = { ...base, students: base.students.map((s) => (s.userId === "X" ? { ...s, required: Number.NaN } : s)) };
    expect(rulesOf(broken, fake(broken, [{ id: "x12", code: "released_done" }], []))).toEqual(["cannot_plan"]);
  });

  it("counts only the extra people on an overfull session as cut for seats", () => {
    // 2 seats, 3 people: one may be cut. Removing all three and moving them 10 to 12 days later is not allowed.
    const over: EngineInput = {
      ...base,
      sessions: base.sessions.map((x) => (x.date === "2027-03-10" && x.batch === "morning" ? { ...x, seats: 2 } : x)),
      students: [student("A", { required: 1 }), student("B", { required: 1 }), student("C", { required: 1 })],
      current: [day("a", "A", "2027-03-10"), day("b", "B", "2027-03-10"), day("c", "C", "2027-03-10")],
    };
    const all = fake(over, [{ id: "a", code: "removed_seats_cut" }, { id: "b", code: "removed_seats_cut" }, { id: "c", code: "removed_seats_cut" }], [
      { userId: "A", date: "2027-03-20" },
      { userId: "B", date: "2027-03-21" },
      { userId: "C", date: "2027-03-22" },
    ]);
    expect(checkPlan(over, all).filter((x) => x.rule === "later").map((x) => x.userId).length).toBe(2);
    // Cutting just one, given a later day, is fine.
    expect(checkPlan(over, fake(over, [{ id: "c", code: "removed_seats_cut" }], [{ userId: "C", date: "2027-03-22" }]))).toEqual([]);
  });

  it("lets only one of two days on the same date count as a second day", () => {
    // Today 1 Mar. W needs 3 visits and has two days on 2 Mar (inside the hold window). Losing both, with nothing back, is wrong.
    const dup: EngineInput = {
      ...base,
      students: [student("W", { required: 3, shift: "both" })],
      current: [day("w1", "W", "2027-03-02", "morning"), day("w2", "W", "2027-03-02", "evening")],
    };
    const both = rulesOf(dup, fake(dup, [{ id: "w1", code: "removed_duplicate" }, { id: "w2", code: "removed_duplicate" }], []));
    expect(both).toEqual(expect.arrayContaining(["hold", "removal", "short"]));
    // Losing one of them is allowed, but the student must be given another day when a seat is free.
    expect(rulesOf(dup, fake(dup, [{ id: "w2", code: "removed_duplicate" }], []))).toEqual(["short"]);
    expect(rulesOf(dup, fake(dup, [{ id: "w2", code: "removed_duplicate" }], [{ userId: "W", date: "2027-03-08" }, { userId: "W", date: "2027-03-09" }]))).toEqual([]);
  });

  it("catches a forced removal left unreplaced while a seat the student could use is free", () => {
    const away = { ...base, students: base.students.map((s) => (s.userId === "X" ? { ...s, away: ["2027-03-05", "2027-03-12"] } : s)) };
    expect(rulesOf(away, fake(away, [{ id: "x12", code: "removed_away" }], []))).toEqual(["short"]);
    expect(rulesOf(away, fake(away, [{ id: "x12", code: "removed_away" }], [{ userId: "X", date: "2027-03-08" }]))).toEqual([]);
  });

  it("checks kept days against the hard rules too", () => {
    const keep = (over: Partial<EngineInput>) => rulesOf({ ...base, ...over }, fake({ ...base, ...over }, [], []));
    const xWith = (o: Partial<EngineInput["students"][number]>) => ({ students: base.students.map((s) => (s.userId === "X" ? { ...s, ...o } : s)) });
    expect(keep(xWith({ leave: ["2027-03-12"] }))).toEqual(["kept"]);
    expect(keep({ holidays: ["2027-03-12"] })).toEqual(["kept"]);
    expect(keep({ cancelled: [{ date: "2027-03-12", batch: "morning" }] })).toEqual(["kept"]);
    expect(keep({ sessions: base.sessions.filter((x) => x.date !== "2027-03-12") })).toEqual(["kept"]);
    expect(keep(xWith({ endDate: "2027-03-11" }))).toEqual(["kept"]);
    expect(keep(xWith({ status: "on_hold" }))).toEqual(["kept"]);
    expect(keep(xWith({ status: "withdrawn" }))).toEqual(["kept"]);
    expect(keep(xWith({ startDate: "2027-03-11" }))).toEqual(["kept"]);
    expect(keep(xWith({ shift: "evening" }))).toEqual(["kept"]);
    // Inside the hold window (Y's day on 2 Mar): leave, closed and status still count; start and time of day do not.
    const yWith = (o: Partial<EngineInput["students"][number]>) => ({ students: base.students.map((s) => (s.userId === "Y" ? { ...s, ...o } : s)) });
    expect(keep(yWith({ leave: ["2027-03-02"] }))).toEqual(["kept"]);
    expect(keep({ holidays: ["2027-03-02"] })).toEqual(["kept"]);
    expect(keep(yWith({ status: "withdrawn" }))).toEqual(["kept"]);
    expect(keep(yWith({ startDate: "2027-03-03" }))).toEqual([]);
    // A pinned day is the admin's choice and is not judged.
    expect(keep({ holidays: ["2027-03-15"] })).toEqual([]);
  });

  it("catches a write list that does not match the schedule", () => {
    const o = fake(base, [{ id: "x12", code: "released_surplus" }], []);
    expect(rulesOf(base, { ...o, apply: { deleteIds: [], inserts: [] } })).toContain("apply");
  });
});
