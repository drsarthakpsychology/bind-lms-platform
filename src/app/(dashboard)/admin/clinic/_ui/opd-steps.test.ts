import { describe, expect, it } from "vitest";

import { comingUp, currentSession } from "./home-logic";
import { SETUP, duplicateDestinations, opdSteps, stepOf, stepStatus, type OpdStepFacts } from "./opd-steps-logic";

const none: OpdStepFacts = { onList: null, filled: null, waiting: null, round: null, requests: null };

describe("OPD steps", () => {
  it("seven steps in the owner's order, every page in exactly one", () => {
    const steps = opdSteps("c1");
    expect(steps.map((s) => s.label)).toEqual(["OPD list and dates", "Students' answers", "Arrange", "Schedule", "Requests", "Attendance", "Progress"]);
    const places = steps.flatMap((s) => s.places.map((p) => p.id));
    expect(new Set(places).size).toBe(places.length);
    expect(stepOf("leads", steps).id).toBe("arrange");
    // Steps 1 to 4 sit inside "Set up OPD", in the same order.
    expect(steps.filter((s) => SETUP.includes(s.id)).map((s) => s.n)).toEqual([1, 2, 3, 4]);
    expect(steps.every((s) => s.places.every((p) => p.href.includes("cohort=c1")))).toBe(true);
  });

  it("no two steps or tabs open the same page, and the dates and numbers sit in step 1", () => {
    const steps = opdSteps("c1");
    expect(duplicateDestinations(steps)).toEqual([]);
    const labels = steps.flatMap((s) => s.places.map((p) => p.label));
    expect(new Set(labels).size).toBe(labels.length);
    expect(stepOf("numbers", steps).id).toBe("list");
    expect(stepOf("quota", steps).id).toBe("arrange");
    expect(steps.find((s) => s.id === "arrange")!.places.map((p) => p.id)).not.toContain("numbers");
    expect(duplicateDestinations([{ id: "list", n: 1, label: "x", places: [{ id: "list", label: "a", href: "/x" }, { id: "numbers", label: "b", href: "/x" }] }])).toEqual(["/x"]);
  });

  it("one plain status line each", () => {
    const f: OpdStepFacts = { onList: 23, filled: 18, waiting: 5, round: { status: "published", open: false, closesAt: "2026-12-30T12:00:00Z", endDate: "2027-01-10", leads: 4 }, requests: 2 };
    expect(stepStatus("list", f)).toBe("23 students");
    expect(stepStatus("choices", f)).toBe("18 filled, 5 waiting");
    expect(stepStatus("arrange", f)).toBe("4 leads");
    expect(stepStatus("schedule", f)).toBe("Published till 10 Jan");
    expect(stepStatus("requests", f)).toBe("2 waiting");
    expect(stepStatus("schedule", none)).toBe("Not made yet");
    expect(stepStatus("list", { ...none, onList: 0 })).toBe("Nobody yet. Add emails");
  });
});

describe("clinic home", () => {
  const s = (id: string, date: string, start: string, end: string, status = "scheduled") => ({ id, date, start, end, status });
  it("Today's session: the one running, else the next, else the last", () => {
    const list = [s("a", "2026-12-20", "09:00", "11:00"), s("b", "2026-12-20", "14:00", "16:00"), s("x", "2026-12-20", "12:00", "13:00", "cancelled")];
    expect(currentSession(list, "2026-12-20", 10 * 60)?.id).toBe("a");
    expect(currentSession(list, "2026-12-20", 12 * 60)?.id).toBe("b");
    expect(currentSession(list, "2026-12-20", 17 * 60)?.id).toBe("b");
    expect(currentSession(list, "2026-12-21", 10 * 60)).toBeNull();
  });
  it("Coming up: after the day, in order, no cancelled", () => {
    const list = [s("c", "2026-12-23", "09:00", "10:00"), s("d", "2026-12-21", "14:00", "15:00"), s("e", "2026-12-21", "09:00", "10:00", "cancelled"), s("f", "2026-12-20", "09:00", "10:00")];
    expect(comingUp(list, "2026-12-20").map((x) => x.id)).toEqual(["d", "c"]);
  });
});
