import { describe, expect, it } from "vitest";
import { checkPlan } from "./check";
import { nextInput, planOpd } from "./plan";
import { RULES, day, sessionsFor, student } from "./testkit";
import type { EngineInput, EngineStudent } from "./types";

/**
 * Students who travel together (owner, 20 Dec): an admin links them, the
 * planner keeps them on the same OPD session whenever it can, and when it
 * cannot it says why. Preference only: the checker does not enforce it.
 */

const MON = "2027-01-04";
const TUE = "2027-01-05";

/** Mon and Tue mornings, 2 seats each. A started first, X second, B last (so A, X, B is the order without pairs). */
function cohort(over: Partial<Record<"A" | "X" | "B", Partial<EngineStudent>>> = {}, seats = 2): EngineInput {
  return {
    today: "2027-01-01",
    seed: 7,
    rules: { ...RULES, holdDays: 0, noticeDays: 0 },
    sessions: sessionsFor(MON, 2, { morning: seats }),
    students: [
      student("A", { required: 1, startDate: "2026-12-01", ...over.A }),
      student("X", { required: 1, startDate: "2026-12-10", ...over.X }),
      student("B", { required: 1, startDate: "2026-12-20", ...over.B }),
    ],
    current: [],
  };
}
const dateOf = (input: EngineInput, u: string) => planOpd(input).schedule.find((d) => d.userId === u)?.date;

describe("travel pairs", () => {
  it("puts linked students on the same session when it costs nobody at risk or of higher priority a seat", () => {
    const plain = cohort();
    expect([dateOf(plain, "A"), dateOf(plain, "X"), dateOf(plain, "B")]).toEqual([MON, MON, TUE]);

    const paired = cohort({ A: { pairId: "p1" }, B: { pairId: "p1" } });
    const out = planOpd(paired);
    expect(checkPlan(paired, out)).toEqual([]);
    expect([dateOf(paired, "A"), dateOf(paired, "B"), dateOf(paired, "X")]).toEqual([MON, MON, TUE]);
    expect(out.pairSplits).toEqual([]);
    // The admin "why" says what decided it for the student who moved to Tuesday.
    const why = out.why[`B|${MON}|morning`];
    expect(why?.facts.runnersUp?.find((r) => r.userId === "X")?.decidedBy).toBe("pair");
    // Run again on its own result: nothing changes.
    expect(planOpd(nextInput(paired, out)).changes).toEqual([]);
  });

  it("never puts a travel partner ahead of a higher priority student, and says why they split", () => {
    const input = cohort({ A: { pairId: "p1" }, B: { pairId: "p1" }, X: { priority: "high" } });
    const out = planOpd(input);
    expect(checkPlan(input, out)).toEqual([]);
    expect(dateOf(input, "X")).toBe(MON);
    expect(dateOf(input, "A")).toBe(MON);
    expect(dateOf(input, "B")).toBe(TUE);
    expect(out.pairSplits).toEqual([
      { pairId: "p1", date: MON, batch: "morning", together: ["A"], apart: [{ userId: "B", code: "enough_days", text: "already has every day they need" }] },
      { pairId: "p1", date: TUE, batch: "morning", together: ["B"], apart: [{ userId: "A", code: "enough_days", text: "already has every day they need" }] },
    ]);
  });

  it("never puts a travel partner ahead of a student at risk of not finishing", () => {
    // X can only come on Monday (internship ends then): at risk.
    const input = cohort({ A: { pairId: "p1" }, B: { pairId: "p1" }, X: { endDate: MON } });
    expect(dateOf(input, "X")).toBe(MON);
    expect(dateOf(input, "B")).toBe(TUE);
  });

  it("splits them when one is away, and says so", () => {
    const input = cohort({ A: { pairId: "p1" }, B: { pairId: "p1", away: [MON] } });
    const out = planOpd(input);
    expect(dateOf(input, "A")).toBe(MON);
    expect(dateOf(input, "B")).toBe(TUE);
    const mon = out.pairSplits.find((s) => s.date === MON)!;
    expect(mon.apart).toEqual([{ userId: "B", code: "away", text: "is away that day" }]);
  });

  it("never pulls a day forward away from a travel partner", () => {
    const fri = "2027-01-08";
    const base: EngineInput = {
      today: "2027-01-01",
      seed: 2,
      rules: { ...RULES, holdDays: 0, noticeDays: 0, minGainDays: 2, changeBudget: 2 },
      sessions: sessionsFor(MON, 5, { morning: 0 }).map((s) => (s.date === MON ? { ...s, seats: 1 } : s.date === fri ? { ...s, seats: 2 } : s)),
      students: [student("A", { required: 1 }), student("B", { required: 1, away: [MON] })],
      current: [day("a", "A", fri), day("b", "B", fri)],
    };
    // Not linked: A's Friday moves to the free Monday seat.
    expect(planOpd(base).changes.map((c) => [c.userId, c.code, c.to?.date])).toEqual([["A", "pulled_forward", MON]]);
    // Linked: A stays with B on Friday.
    const linked = { ...base, students: base.students.map((s) => ({ ...s, pairId: "p1" })) };
    const out = planOpd(linked);
    expect(out.changes).toEqual([]);
    expect(checkPlan(linked, out)).toEqual([]);
    expect(out.pairSplits).toEqual([]);
  });

  it("leaves out students who left or were marked finished, and pairs of one", () => {
    const input = cohort({ A: { pairId: "p1" }, B: { pairId: "p1", status: "withdrawn" }, X: { pairId: "p2" } });
    expect(planOpd(input).pairSplits).toEqual([]);
  });
});
