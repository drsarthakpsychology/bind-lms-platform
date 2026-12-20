import { describe, expect, it } from "vitest";
import { checkPlan } from "./check";
import { planOpd } from "./plan";
import { day, RULES, sessionsFor, student } from "./testkit";
import type { EngineInput, EngineOutput, PlannedDay } from "./types";

/** The checker must catch a broken plan, or the property tests prove nothing. */
describe("checkPlan catches broken plans", () => {
  const today = "2027-03-01";
  const input: EngineInput = {
    today,
    seed: 1,
    rules: RULES,
    sessions: sessionsFor(today, 20, { morning: 1 }),
    students: [student("X", { required: 2, startDate: "2027-03-04", endDate: "2027-03-12", away: ["2027-03-05"], recentlyFreed: ["2027-03-06"] }), student("Y", { required: 1 })],
    current: [day("y1", "Y", "2027-03-02"), day("p1", "Y", "2027-03-15", "morning", { pinned: true })],
  };
  const good = planOpd(input);
  const withDay = (d: Partial<PlannedDay>): EngineOutput => {
    const extra: PlannedDay = { id: null, userId: "X", date: "2027-03-09", batch: "morning", pinned: false, used: false, state: "added", ...d };
    return { ...good, schedule: [...good.schedule, extra], apply: { ...good.apply, inserts: [...good.apply.inserts, { userId: extra.userId, date: extra.date, batch: extra.batch }] } };
  };
  const rules = (o: EngineOutput) => [...new Set(checkPlan(input, o).map((v) => v.rule))];

  it("accepts the engine's own plan", () => {
    expect(checkPlan(input, good)).toEqual([]);
  });
  it("finds each kind of broken rule", () => {
    expect(rules(withDay({ date: "2027-03-07" }))).toContain("new_day"); // Sunday
    expect(rules(withDay({ date: "2027-03-03" }))).toContain("new_day"); // before start
    expect(rules(withDay({ date: "2027-03-05" }))).toContain("new_day"); // away
    expect(rules(withDay({ date: "2027-03-06" }))).toContain("new_day"); // freed lately
    expect(rules(withDay({ date: "2027-03-13" }))).toContain("new_day"); // after end
    expect(rules(withDay({ batch: "evening" }))).toContain("new_day"); // wrong time, no session
    const xDay = good.schedule.find((d) => d.userId === "X")!;
    expect(rules(withDay({ date: xDay.date, userId: "Y" }))).toContain("seats");
    expect(rules(withDay({ date: xDay.date }))).toContain("one_a_day");
    expect(rules(withDay({ date: "2027-03-11" }))).toContain("surplus");
    const noHeld = { ...good, schedule: good.schedule.filter((d) => d.id !== "y1"), apply: { ...good.apply, deleteIds: ["y1"] } };
    expect(rules(noHeld)).toContain("hold");
    const noPin = { ...good, schedule: good.schedule.filter((d) => d.id !== "p1"), apply: { ...good.apply, deleteIds: ["p1"] } };
    expect(rules(noPin)).toEqual(expect.arrayContaining(["pinned", "apply"]));
  });
  it("finds a move over the change limit or under the smallest gain", () => {
    const tight: EngineInput = { ...input, students: input.students.map((s) => ({ ...s, recentAutoMoves: 2 })) };
    const moved: EngineOutput = {
      ...good,
      changes: [{ kind: "moved", userId: "X", code: "pulled_forward", from: { id: "z", date: "2027-03-10", batch: "morning" }, to: { date: "2027-03-09", batch: "morning" }, forced: false, countsToBudget: true, reason: "", facts: {} }],
    };
    const found = [...new Set(checkPlan(tight, moved).map((v) => v.rule))];
    expect(found).toEqual(expect.arrayContaining(["budget", "gain"]));
  });
});
