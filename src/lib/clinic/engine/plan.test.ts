import { describe, expect, it } from "vitest";
import { addDays } from "../time";
import { checkPlan } from "./check";
import { changeReason, explainDay, hasDash } from "./explain";
import { EngineInputError, nextInput, planOpd } from "./plan";
import { day, daysOf, RULES, sessionsFor, student } from "./testkit";
import type { EngineInput } from "./types";

function plan(input: EngineInput) {
  const out = planOpd(input);
  expect(checkPlan(input, out)).toEqual([]);
  return out;
}

/* ------------------------------------------------------------------ owner brief, example 1 */
describe("worked example 1: two students finish 7 cases in 5 days", () => {
  const sessions = sessionsFor("2027-01-01", 45, { morning: 2 });
  const students = [
    student("A", { priority: "high", startDate: "2027-01-04", endDate: "2027-02-03" }),
    student("B", { priority: "high", startDate: "2027-01-04", endDate: "2027-02-03" }),
    student("C", { priority: "normal", startDate: "2027-01-04", endDate: "2027-03-03" }),
    student("D", { priority: "normal", startDate: "2027-01-04", endDate: "2027-03-03" }),
    student("E", { priority: "low", startDate: "2027-01-18", endDate: "2027-04-17" }),
  ];
  const first: EngineInput = { today: "2027-01-01", seed: 11, rules: RULES, sessions, students, current: [] };

  it("first plan: High first, then Normal, Lower from its start date", () => {
    const out = plan(first);
    const exp = ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09", "2027-01-11"];
    expect(daysOf(out.schedule, "A")).toEqual(exp);
    expect(daysOf(out.schedule, "B")).toEqual(exp);
    const cd = ["2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-18", "2027-01-19"];
    expect(daysOf(out.schedule, "C")).toEqual(cd);
    expect(daysOf(out.schedule, "D")).toEqual(cd);
    expect(daysOf(out.schedule, "E")).toEqual(["2027-01-20", "2027-01-21", "2027-01-22", "2027-01-23", "2027-01-25", "2027-01-26", "2027-01-27"]);
    expect(out.cannotFinish).toEqual([]);
  });

  it("after A and B log 7 cases by Friday, their days are freed and others move earlier", () => {
    const applied = nextInput(first, planOpd(first));
    // A and B log 2, 1, 2, 1, 1 on 4 to 8 Jan. Nothing else happened; a week has passed.
    const logs = ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08"];
    const current = applied.current.map((d) => ((d.userId === "A" || d.userId === "B") && logs.includes(d.date) ? { ...d, logged: true } : d));
    const input: EngineInput = {
      ...applied,
      today: "2027-01-08",
      current,
      students: applied.students.map((s) => ({ ...s, recentAutoMoves: 0, recentlyFreed: [], done: s.userId === "A" || s.userId === "B" ? 7 : 0 })),
    };
    const out = plan(input);
    // Only today's logged visit is left.
    expect(daysOf(out.schedule, "A")).toEqual(["2027-01-08"]);
    expect(daysOf(out.schedule, "B")).toEqual(["2027-01-08"]);
    expect(daysOf(out.schedule, "C")).toEqual(["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-18"]);
    expect(daysOf(out.schedule, "D")).toEqual(["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-18"]);
    expect(daysOf(out.schedule, "E")).toEqual(["2027-01-19", "2027-01-20", "2027-01-21", "2027-01-22", "2027-01-23", "2027-01-25", "2027-01-26"]);
    const released = out.changes.filter((c) => c.code === "released_done");
    expect(released.map((c) => `${c.userId} ${c.from?.date}`).sort()).toEqual(["A 2027-01-09", "A 2027-01-11", "B 2027-01-09", "B 2027-01-11"]);
    const pulled = out.changes.filter((c) => c.code === "pulled_forward");
    expect(pulled.map((c) => `${c.userId} ${c.from?.date} ${c.to?.date}`).sort()).toEqual(["C 2027-01-19 2027-01-11", "D 2027-01-19 2027-01-11", "E 2027-01-27 2027-01-19"]);
    // The seat C took was opened by A or B finishing; E's seat was opened by C or D moving on.
    for (const c of pulled.filter((x) => x.userId !== "E")) expect(c.facts.openedBy?.code).toBe("released_done");
    // Sat 9 Jan is too close to fill by itself.
    expect(out.free.find((f) => f.date === "2027-01-09")).toMatchObject({ free: 2, code: "too_close", text: "Sat 9 Jan, morning: 2 free. Too close to fill by itself." });
    expect(out.changes.find((c) => c.userId === "C" && c.code === "pulled_forward")!.reason).toBe(
      "Moved 8 days earlier, from Tue 19 Jan to Mon 11 Jan, morning. The seat opened because another student finished their cases.",
    );
    // Run again: nothing more to do.
    expect(planOpd(nextInput(input, out)).changes).toEqual([]);
  });
});

/* ------------------------------------------------------------------ owner brief, example 2 */
describe("worked example 2: a student moves from the 12th to the 8th", () => {
  const today = "2026-12-05";
  const dates = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"];
  const sessions = dates.map((date) => ({ date, batch: "morning" as const, seats: 1, open: true }));
  const fillers = ["2026-12-07", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15", "2026-12-17", "2026-12-18", "2026-12-19"];
  const input: EngineInput = {
    today,
    seed: 5,
    rules: { ...RULES, expectedCasesPerVisit: 2 },
    sessions,
    students: [
      student("R", { priority: "high", startDate: "2026-12-07", endDate: "2027-01-06", done: 5 }),
      student("P", { done: 7 }),
      student("Q", { done: 5, expectedCasesPerVisit: 2 }),
      student("S", { startDate: "2026-12-14", done: 5 }),
      ...fillers.map((_, i) => student(`F${i}`, { done: 7 })),
    ],
    current: [
      day("p8", "P", "2026-12-08"),
      day("r12", "R", "2026-12-12"),
      day("q16", "Q", "2026-12-16"),
      ...fillers.map((d, i) => day(`f${i}`, `F${i}`, d, "morning", { pinned: true })),
    ],
  };

  it("R moves 12 to 8, Q follows into the 12th, S is not given a day before its start", () => {
    const out = plan(input);
    expect(daysOf(out.schedule, "R")).toEqual(["2026-12-08"]);
    expect(daysOf(out.schedule, "Q")).toEqual(["2026-12-12"]);
    expect(daysOf(out.schedule, "S")).toEqual(["2026-12-16"]);
    const r = out.changes.find((c) => c.userId === "R")!;
    expect(r).toMatchObject({ kind: "moved", code: "pulled_forward", countsToBudget: true, facts: { gainDays: 4 } });
    expect(r.facts.runnersUp?.[0]).toEqual({ userId: "Q", decidedBy: "priority" });
    const why = explainDay(out, "R", { date: "2026-12-08", batch: "morning" }, (id) => ({ R: "Asha", Q: "Karan", P: "Ravi" })[id]);
    expect(why!.why[0]).toBe("Moved 4 days earlier, from Sat 12 Dec to Tue 8 Dec, morning. The seat opened because Ravi finished their cases.");
    expect(why!.others).toContain("Why not Karan: lower priority.");
    expect(why!.why).toContain("High priority.");
  });
});

/* ------------------------------------------------------------------ stability */
describe("stability", () => {
  const today = "2027-03-01"; // Monday
  const sessions = sessionsFor(today, 40, { morning: 1 });
  const base = (over: Partial<EngineInput> = {}): EngineInput => ({ today, seed: 1, rules: RULES, sessions, students: [], current: [], ...over });

  it("never moves a day inside the hold window, even for a big gain", () => {
    // X's day on Wed 3 Mar (inside the hold window) stays although Tue 2 Mar... is also inside. Use a later free seat.
    const input = base({ students: [student("X", { required: 2 })], current: [day("x1", "X", "2027-03-03"), day("x2", "X", "2027-03-20")] });
    const out = plan(input);
    expect(daysOf(out.schedule, "X")).toEqual(["2027-03-03", "2027-03-04"]);
    expect(out.changes).toHaveLength(1);
    expect(out.changes[0]).toMatchObject({ kind: "moved", from: { id: "x2" }, to: { date: "2027-03-04" } });
  });

  it("does not move a day for a gain smaller than the minimum", () => {
    const input = base({ students: [student("X", { required: 1 })], current: [day("x1", "X", "2027-03-04")], rules: { ...RULES, minGainDays: 2 } });
    // Wed 3 Mar is the earliest date a new day may be given: one day of gain only.
    expect(plan(input).changes).toEqual([]);
    expect(plan({ ...input, rules: { ...RULES, minGainDays: 1 } }).changes).toHaveLength(1);
  });

  it("respects the change limit for the week", () => {
    const input = base({
      students: [student("X", { required: 2, recentAutoMoves: 1 })],
      current: [day("x1", "X", "2027-03-20"), day("x2", "X", "2027-03-22")],
    });
    const out = plan(input);
    expect(out.changes.filter((c) => c.countsToBudget)).toHaveLength(1);
    expect(out.budgetUsed).toEqual({ X: 1 });
    const none = plan({ ...input, students: [student("X", { required: 2, recentAutoMoves: 2 })] });
    expect(none.changes).toEqual([]);
  });

  it("does not give back a date freed for the same student in the last 48 hours", () => {
    const input = base({ students: [student("X", { required: 1, recentlyFreed: ["2027-03-03", "2027-03-04"] })] });
    expect(daysOf(plan(input).schedule, "X")).toEqual(["2027-03-05"]);
  });

  it("frees a finished student's days at once, even inside the hold window", () => {
    const input = base({ students: [student("X", { required: 2, done: 2 })], current: [day("x1", "X", "2027-03-02"), day("x2", "X", "2027-03-10")] });
    const out = plan(input);
    expect(out.schedule).toEqual([]);
    expect(out.changes.map((c) => c.code)).toEqual(["released_done", "released_done"]);
    expect(out.changes[0]!.reason).toBe("All cases are done, so Tue 2 Mar is no longer needed.");
  });

  it("never moves or removes a pinned or admin day", () => {
    const input = base({
      students: [student("X", { required: 1, done: 1 }), student("Y", { required: 1 })],
      current: [day("x1", "X", "2027-03-20", "morning", { pinned: true }), day("y1", "Y", "2027-03-25", "morning", { origin: "admin" })],
    });
    const out = plan(input);
    expect(out.changes).toEqual([]);
    expect(out.schedule.map((d) => d.id)).toEqual(["x1", "y1"]);
  });

  it("never plans after the internship end, and says who cannot finish", () => {
    const input = base({ students: [student("X", { required: 7, endDate: "2027-03-06" })] });
    const out = plan(input);
    expect(daysOf(out.schedule, "X")).toEqual(["2027-03-03", "2027-03-04", "2027-03-05", "2027-03-06"]);
    expect(out.cannotFinish).toEqual([
      {
        userId: "X",
        code: "not_enough_days",
        lastDate: "2027-03-06",
        visitsNeeded: 7,
        visitsPlanned: 4,
        visitsShort: 3,
        casesShort: 3,
        reason: "There are not enough OPD days they can come before Sat 6 Mar, even if every seat were free. 3 visits short, about 3 cases.",
      },
    ]);
  });

  it("removes a day on approved leave, a holiday or a cancelled session, even inside the hold window, and gives a new one", () => {
    const input = base({
      students: [student("X", { required: 1, leave: ["2027-03-02"] }), student("Y", { required: 1 }), student("Z", { required: 1 })],
      holidays: ["2027-03-03"],
      cancelled: [{ date: "2027-03-04", batch: "morning" }],
      current: [day("x1", "X", "2027-03-02"), day("y1", "Y", "2027-03-03"), day("z1", "Z", "2027-03-04")],
    });
    const out = plan(input);
    const byUser = Object.fromEntries(out.changes.map((c) => [c.userId, c]));
    expect(byUser.X).toMatchObject({ kind: "moved", code: "removed_leave", forced: true, countsToBudget: false });
    expect(byUser.Y).toMatchObject({ kind: "moved", code: "removed_holiday" });
    expect(byUser.Z).toMatchObject({ kind: "moved", code: "removed_cancelled" });
    expect(byUser.Y!.reason).toMatch(/^Wed 3 Mar is a holiday\. There is no OPD that day\. New day: \w{3} \d+ Mar, morning\.$/);
    const newDays = out.changes.map((c) => c.to!.date).sort();
    expect(newDays).toEqual(["2027-03-05", "2027-03-06", "2027-03-08"]);
  });

  it("does not schedule a student whose start date has not come, even with free seats", () => {
    const out = plan(base({ students: [student("X", { startDate: "2027-04-30" })] }));
    expect(out.schedule).toEqual([]);
    expect(out.waiting).toEqual([{ userId: "X", code: "before_start", visitsShort: 7, text: "Starts on Fri 30 Apr" }]);
  });

  it("gives new days only from the notice date", () => {
    const out = plan(base({ students: [student("X", { required: 1 })], rules: { ...RULES, noticeDays: 4 } }));
    expect(daysOf(out.schedule, "X")).toEqual(["2027-03-05"]);
  });

  it("cuts seats before freeing surplus, so a day is never freed and given straight back", () => {
    // X needs 1 visit and holds 10 Mar (now over its seats because of a pinned day) and 15 Mar.
    const input = base({
      sessions: sessionsFor(today, 40, { morning: 1 }).map((x) => (x.date === "2027-03-10" ? { ...x, seats: 1 } : x)),
      rules: { ...RULES, changeBudget: 0 },
      students: [student("X", { required: 1 }), student("Y", { required: 1, done: 1 })],
      current: [day("x10", "X", "2027-03-10"), day("x15", "X", "2027-03-15"), day("y10", "Y", "2027-03-10", "morning", { pinned: true })],
    });
    const out = plan(input);
    expect(out.schedule.filter((d) => d.userId === "X").map((d) => d.id)).toEqual(["x15"]);
    expect(out.changes).toHaveLength(1);
    // X's day on the overfull session is a surplus day, so it is freed as surplus and nobody is cut.
    expect(out.changes[0]).toMatchObject({ kind: "removed", code: "released_surplus", from: { id: "x10" } });
    expect(out.apply.inserts).toEqual([]);
  });

  it("of two days on one date keeps the one on a session with room", () => {
    // 9 Mar morning has no seats, 9 Mar evening has 2. W needs 3 visits.
    const input = base({
      rules: { ...RULES, changeBudget: 0 },
      sessions: sessionsFor(today, 40, { morning: 0, evening: 2 }),
      students: [student("W", { required: 3, shift: "both" })],
      current: [day("wm", "W", "2027-03-09", "morning"), day("we", "W", "2027-03-09", "evening")],
    });
    const out = plan(input);
    expect(out.schedule.filter((d) => d.id).map((d) => d.id)).toEqual(["we"]);
    expect(out.changes.find((c) => c.from?.id === "wm")).toMatchObject({ code: "removed_duplicate" });
    expect(daysOf(out.schedule, "W")).toHaveLength(3);
  });

  it("frees a surplus day on an overfull session before cutting someone else for seats", () => {
    // 10 Mar has 1 seat and 2 people. X (High) has a spare day there; Z (Lower) has only that day.
    const input = base({
      rules: { ...RULES, changeBudget: 0 },
      students: [student("X", { priority: "high", required: 1 }), student("Z", { priority: "low", required: 1 })],
      current: [day("x10", "X", "2027-03-10"), day("x15", "X", "2027-03-15"), day("z10", "Z", "2027-03-10")],
    });
    const out = plan(input);
    expect(out.schedule.map((d) => d.id).sort()).toEqual(["x15", "z10"]);
    expect(out.changes).toHaveLength(1);
    expect(out.changes[0]).toMatchObject({ kind: "removed", userId: "X", code: "released_surplus", from: { id: "x10" } });
  });

  it("frees surplus days, latest first, when the student logged more cases than expected", () => {
    const input = base({
      rules: { ...RULES, changeBudget: 0 },
      students: [student("X", { required: 7, done: 5 })],
      current: [day("x1", "X", "2027-03-10"), day("x2", "X", "2027-03-11"), day("x3", "X", "2027-03-12"), day("x4", "X", "2027-03-13")],
    });
    const out = plan(input);
    expect(daysOf(out.schedule, "X")).toEqual(["2027-03-10", "2027-03-11"]);
    expect(out.changes.every((c) => c.code === "released_surplus")).toBe(true);
  });
});

/* ------------------------------------------------------------------ broken numbers */
describe("broken case numbers", () => {
  const today = "2027-03-01";
  const sessions = sessionsFor(today, 30, { morning: 2 });
  for (const required of [undefined, Number.NaN, -3, Number.POSITIVE_INFINITY]) {
    it(`never treats required = ${String(required)} as finished and leaves the days alone`, () => {
      const input: EngineInput = {
        today,
        seed: 1,
        rules: RULES,
        sessions,
        students: [student("X", { required: required as unknown as number, done: 7 }), student("Y", { required: 1 })],
        current: [day("x1", "X", "2027-03-02"), day("x2", "X", "2027-03-20"), day("x3", "X", "2027-03-21")],
      };
      const out = plan(input);
      expect(out.schedule.filter((d) => d.userId === "X").map((d) => d.id)).toEqual(["x1", "x2", "x3"]);
      expect(out.changes.filter((c) => c.userId === "X")).toEqual([]);
      expect(out.cannotPlan).toEqual([{ userId: "X", code: "required_missing", reason: "How many cases this student needs is missing or not a number. Their days were left as they are. Set the number of cases to plan them." }]);
      expect(out.waiting.map((w) => w.userId)).not.toContain("X");
    });
  }

  it("treats negative done and in flight counts as zero", () => {
    const input: EngineInput = { today, seed: 1, rules: RULES, sessions, students: [student("X", { required: 2, done: -5, inFlight: -1 })], current: [] };
    expect(daysOf(plan(input).schedule, "X")).toHaveLength(2);
  });

  it("keeps cases per visit within 0.5 to 10 and says so", () => {
    const input: EngineInput = { today, seed: 1, rules: { ...RULES, expectedCasesPerVisit: 0.01 }, sessions, students: [student("X", { required: 20, expectedCasesPerVisit: 100 }), student("Y", { required: 2 })], current: [] };
    const out = plan(input);
    expect(daysOf(out.schedule, "X")).toHaveLength(2); // 20 cases at 10 a visit
    expect(daysOf(out.schedule, "Y")).toHaveLength(4); // 2 cases at 0.5 a visit
    expect(out.problems.map((p) => p.code).sort()).toEqual(["cases_per_visit_limited", "cohort_cases_per_visit_limited"]);
    expect(out.problems.find((p) => p.code === "cases_per_visit_limited")!.text).toBe("This student's cases in one visit looked wrong, so 10 was used to plan. Check their case counts.");
  });
});

/* ------------------------------------------------------------------ input that cannot be planned */
describe("input with duplicates", () => {
  const ok: EngineInput = { today: "2027-03-01", seed: 1, rules: RULES, sessions: sessionsFor("2027-03-01", 7, { morning: 1 }), students: [student("X"), student("Y")], current: [day("a", "X", "2027-03-04")] };
  it("refuses the same student, session or day id twice, instead of picking one", () => {
    expect(() => planOpd({ ...ok, students: [...ok.students, student("X", { priority: "high" })] })).toThrow(new EngineInputError("OPD planning input refused: the same student more than once: X."));
    expect(() => planOpd({ ...ok, sessions: [...ok.sessions, { date: "2027-03-02", batch: "morning", seats: 9, open: true }] })).toThrow(/the same session more than once: 2027-03-02\|morning/);
    expect(() => planOpd({ ...ok, current: [...ok.current, day("a", "Y", "2027-03-05")] })).toThrow(/the same day id more than once: a/);
    expect(() => planOpd({ ...ok, today: "1 Mar" })).toThrow(EngineInputError);
    expect(() => planOpd(ok)).not.toThrow();
  });
});

/* ------------------------------------------------------------------ priority and teams */
describe("priority and teams", () => {
  const today = "2027-03-01";
  it("High priority takes a Lower student's seat outside the hold window only when the Lower one gets another day before their end", () => {
    const sessions = [
      { date: "2027-03-10", batch: "morning" as const, seats: 1, open: true },
      { date: "2027-03-12", batch: "evening" as const, seats: 1, open: true },
    ];
    const students = [student("H", { priority: "high", required: 1 }), student("L", { priority: "low", required: 1, shift: "both" })];
    const input: EngineInput = { today, seed: 1, rules: RULES, sessions, students, current: [day("l1", "L", "2027-03-10")] };
    const out = plan(input);
    expect(daysOf(out.schedule, "H")).toEqual(["2027-03-10"]);
    expect(daysOf(out.schedule, "L")).toEqual(["2027-03-12 evening"]);
    expect(out.changes.find((c) => c.userId === "L")).toMatchObject({ code: "bumped_by_priority", forced: true });
    expect(out.changes.find((c) => c.userId === "H")!.reason).toBe(
      "Needs 1 more visit. High priority, so Wed 10 Mar, morning was taken from another student, who was given another day and can still finish.",
    );
    // L cannot go anywhere before their end: H waits instead.
    const ends = plan({ ...input, students: [students[0]!, student("L", { priority: "low", required: 1, shift: "both", endDate: "2027-03-11" })] });
    expect(daysOf(ends.schedule, "L")).toEqual(["2027-03-10"]);
    expect(ends.waiting.map((w) => w.userId)).toEqual(["H"]);
    // Bump switched off: H waits.
    expect(daysOf(plan({ ...input, rules: { ...RULES, bump: "off" } }).schedule, "H")).toEqual([]);
  });

  describe("the High priority seat taking step on its own", () => {
    // One morning seat a day. H (High) needs 1 visit and can only come on 10 Mar.
    const sessions = ["2027-03-02", "2027-03-03", "2027-03-10", "2027-03-11", "2027-03-12"].map((date) => ({ date, batch: "morning" as const, seats: 1, open: true }));
    const H = student("H", { priority: "high", required: 1, away: ["2027-03-03", "2027-03-11", "2027-03-12"] });
    const mk = (over: Partial<EngineInput>): EngineInput => ({ today, seed: 1, rules: RULES, sessions, students: [H], current: [], ...over });

    it("takes the seat of a lower student and gives them the next free day before their end", () => {
      // No free day before 10 Mar, so nobody is simply pulled forward into a free seat.
      const noEarly = sessions.map((x) => (x.date === "2027-03-03" ? { ...x, seats: 0 } : x));
      const input = mk({ sessions: [...noEarly, { date: "2027-03-13", batch: "morning", seats: 1, open: true }], students: [{ ...H, away: [...H.away, "2027-03-13"] }, student("L", { priority: "low", required: 1 })], current: [day("l10", "L", "2027-03-10")] });
      const out = plan(input);
      expect(daysOf(out.schedule, "H")).toEqual(["2027-03-10"]);
      expect(daysOf(out.schedule, "L")).toEqual(["2027-03-11"]);
      expect(out.changes.find((c) => c.userId === "L")).toMatchObject({ kind: "moved", code: "bumped_by_priority", forced: true, countsToBudget: true });
      // When L has no other free day between their start and end, L keeps the seat and H waits.
      const ends = plan({ ...input, students: [input.students[0]!, student("L", { priority: "low", required: 1, startDate: "2027-03-10", endDate: "2027-03-10" })] });
      expect(daysOf(ends.schedule, "L")).toEqual(["2027-03-10"]);
      expect(ends.waiting.map((w) => w.userId)).toEqual(["H"]);
    });

    it("never takes a seat inside the hold window", () => {
      const input = mk({ sessions: sessions.map((x) => (x.date === "2027-03-02" ? { ...x, seats: 0 } : x)), students: [student("H", { priority: "high", required: 1, away: ["2027-03-10", "2027-03-11", "2027-03-12"] }), student("L", { priority: "low", required: 1 })], current: [day("l3", "L", "2027-03-03")] });
      const out = plan(input);
      expect(daysOf(out.schedule, "L")).toEqual(["2027-03-03"]);
      expect(out.waiting.map((w) => w.userId)).toEqual(["H"]);
    });

    it("does not take a seat from a student with no automatic moves left this week", () => {
      const input = mk({ students: [{ ...H, away: [...H.away, "2027-03-13"] }, student("L", { priority: "low", required: 1, recentAutoMoves: 2 })], current: [day("l10", "L", "2027-03-10")], sessions: [...sessions, { date: "2027-03-13", batch: "morning", seats: 1, open: true }] });
      const out = plan(input);
      expect(daysOf(out.schedule, "L")).toEqual(["2027-03-10"]);
      expect(out.waiting.map((w) => w.userId)).toEqual(["H"]);
    });

    it("picks the lower ranked of two possible students, and they can still finish", () => {
      const input = mk({
        sessions: [...sessions.map((x) => (x.date === "2027-03-03" ? { ...x, seats: 0 } : x)), { date: "2027-03-10", batch: "evening", seats: 1, open: true }, { date: "2027-03-13", batch: "morning", seats: 1, open: true }],
        students: [student("H", { priority: "high", required: 1, shift: "both", away: ["2027-03-03", "2027-03-11", "2027-03-12", "2027-03-13"] }), student("L", { priority: "low", required: 1, shift: "both" }), student("N", { priority: "normal", required: 1, shift: "both" })],
        current: [day("l10", "L", "2027-03-10", "evening"), day("n10", "N", "2027-03-10")],
      });
      const out = plan(input);
      expect(daysOf(out.schedule, "H")).toEqual(["2027-03-10 evening"]);
      expect(daysOf(out.schedule, "N")).toEqual(["2027-03-10"]);
      const moved = out.changes.find((c) => c.userId === "L")!;
      expect(moved).toMatchObject({ kind: "moved", code: "bumped_by_priority", from: { id: "l10" } });
      expect(out.cannotFinish).toEqual([]);
    });
  });

  it("puts team mates in the same session when it costs nobody anything", () => {
    const sessions = sessionsFor(today, 10, { morning: 3, evening: 3 });
    const input: EngineInput = {
      today,
      seed: 3,
      rules: RULES,
      sessions,
      students: [student("M", { required: 1, shift: "both", teamId: "t" }), student("N", { required: 1, shift: "evening", teamId: "t" })],
      current: [day("n1", "N", "2027-03-03", "evening", { pinned: true })],
    };
    expect(daysOf(plan(input).schedule, "M")).toEqual(["2027-03-03 evening"]);
  });

  it("does not seat a team mate where it would take the last seat someone else needs", () => {
    const sessions = [
      { date: "2027-03-03", batch: "morning" as const, seats: 1, open: true },
      { date: "2027-03-03", batch: "evening" as const, seats: 2, open: true },
    ];
    const input: EngineInput = {
      today,
      seed: 3,
      rules: RULES,
      sessions,
      students: [student("M", { required: 1, shift: "both", teamId: "t", priority: "high" }), student("O", { required: 1, shift: "evening" })],
      current: [day("n1", "N", "2027-03-03", "evening", { pinned: true })],
    };
    const out = plan({ ...input, students: [...input.students, student("N", { required: 1, shift: "evening", teamId: "t" })] });
    expect(daysOf(out.schedule, "M")).toEqual(["2027-03-03"]);
    expect(daysOf(out.schedule, "O")).toEqual(["2027-03-03 evening"]);
  });
});

/* ------------------------------------------------------------------ words */
describe("explain", () => {
  it("says why a seat stayed free, only as far as it is true", () => {
    const today = "2027-03-01";
    const sessions = [
      { date: "2027-03-02", batch: "morning" as const, seats: 1, open: true },
      { date: "2027-03-08", batch: "morning" as const, seats: 1, open: true },
      { date: "2027-03-09", batch: "morning" as const, seats: 1, open: true },
      { date: "2027-03-10", batch: "morning" as const, seats: 1, open: true },
    ];
    const input: EngineInput = {
      today,
      seed: 1,
      rules: { ...RULES, changeBudget: 0 },
      sessions,
      students: [
        student("Done", { required: 1, done: 1, away: ["2027-03-10"] }), // could come on 8 and 9 Mar, needs nothing
        student("Late", { required: 1, away: ["2027-03-08", "2027-03-10"] }), // has 20 Mar, no moves left, could come on 9 Mar
      ],
      current: [day("late", "Late", "2027-03-20")],
    };
    const out = plan({ ...input, sessions: [...sessions, { date: "2027-03-20", batch: "morning", seats: 1, open: true }] });
    const code = (date: string) => out.free.find((f) => f.date === date)?.code;
    expect(code("2027-03-02")).toBe("too_close");
    expect(code("2027-03-08")).toBe("nobody_needs");
    expect(code("2027-03-09")).toBe("held_back");
    expect(code("2027-03-10")).toBe("nobody_eligible");
    expect(out.free.find((f) => f.date === "2027-03-08")!.text).toBe("Mon 8 Mar, morning: 1 free. No one needs this day.");
  });

  it("only says the other student can still finish when the plan checked it", () => {
    const c = { kind: "moved" as const, code: "bumped_by_priority" as const, from: { id: "x", date: "2027-03-10", batch: "morning" as const }, to: { date: "2027-03-12", batch: "morning" as const } };
    expect(changeReason({ ...c, facts: {} })).toBe("Moved from Wed 10 Mar to Fri 12 Mar, morning to make room for a High priority student.");
    expect(changeReason({ ...c, facts: { otherCanFinish: true } })).toBe("Moved from Wed 10 Mar to Fri 12 Mar, morning to make room for a High priority student. This student can still finish too.");
  });

  it("has no dashes or jargon in the fixed wordings", () => {
    const s = changeReason({ kind: "removed", code: "removed_away", from: { id: "x", date: "2027-03-02", batch: "morning" }, to: null, facts: {} });
    expect(s).toBe("Away on Tue 2 Mar, so that day was taken off.");
    expect(hasDash(s)).toBe(false);
  });
});

/* ------------------------------------------------------------------ size */
describe("speed", () => {
  it("plans 150 students over 12 weeks well under a second", () => {
    const today = "2027-01-04";
    const sessions = sessionsFor(today, 84, { morning: 6, evening: 6 });
    const students = Array.from({ length: 150 }, (_, i) =>
      student(`s${String(i).padStart(3, "0")}`, {
        priority: (["high", "normal", "low"] as const)[i % 3],
        shift: (["morning", "evening", "both"] as const)[i % 3],
        startDate: addDays(today, (i % 3) * 14),
        endDate: addDays(today, 30 + (i % 3) * 30),
        away: [addDays(today, i % 40), addDays(today, (i * 7) % 60)],
        required: 7,
        done: i % 4,
        teamId: `t${i % 25}`,
      }),
    );
    const input: EngineInput = { today, seed: 9, rules: { ...RULES, expectedCasesPerVisit: 1 }, sessions, students, current: [] };
    const t0 = performance.now();
    const out = planOpd(input);
    const again = planOpd(nextInput(input, out));
    const ms = performance.now() - t0;
    expect(checkPlan(input, out)).toEqual([]);
    expect(again.changes).toEqual([]);
    expect(out.stats.added).toBeGreaterThan(500);
    expect(ms).toBeLessThan(1000);
  });
});
