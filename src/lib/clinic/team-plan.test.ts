import { describe, expect, it } from "vitest";
import { opdDays } from "./opd";
import { TEAM_NAMES, TEAM_RULE, buildTeams, changedUsers, diffPlan, leadsNeeded, nextTeamNames, planTeams, suggestedLeads, type RotTeam } from "./team-plan";
import { weekday } from "./time";

const people = (n: number, prefix = "u") => Array.from({ length: n }, (_, i) => ({ userId: `${prefix}${String(i).padStart(2, "0")}`, name: `Student ${String(i).padStart(2, "0")}` }));
const ids = (n: number, prefix = "u") => people(n, prefix).map((p) => p.userId);

describe("team names", () => {
  it("has at least 30 brain parts, all different", () => {
    expect(TEAM_NAMES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(TEAM_NAMES).size).toBe(TEAM_NAMES.length);
    expect(TEAM_NAMES.slice(0, 3)).toEqual(["Team Cortex", "Team Amygdala", "Team Hippocampus"]);
  });
  it("never reuses a name, even after the list runs out", () => {
    expect(nextTeamNames(["Team Cortex", "team amygdala"], 2)).toEqual(["Team Hippocampus", "Team Thalamus"]);
    const all = nextTeamNames([], TEAM_NAMES.length + 3);
    expect(new Set(all).size).toBe(all.length);
    expect(all.at(-1)).toBe("Team Hippocampus 2");
  });
});

describe("buildTeams", () => {
  const sizes = (n: number, leads: number) => {
    const r = buildTeams({ people: people(n), leadIds: ids(n).slice(0, leads), usedNames: [] });
    if (!r.ok) throw new Error(r.reason);
    return r.teams.map((t) => t.members.length);
  };

  it("spreads students evenly, one team per lead", () => {
    expect(sizes(7, 1)).toEqual([7]);
    expect(sizes(11, 2)).toEqual([6, 5]);
    expect(sizes(23, 4)).toEqual([6, 6, 6, 5]);
    expect(sizes(40, 7)).toEqual([6, 6, 6, 6, 6, 5, 5]);
    expect(sizes(40, 6)).toEqual([7, 7, 7, 7, 6, 6]);
  });

  it("makes teams of any size, one per lead, never refusing for size", () => {
    const r = buildTeams({ people: people(23), leadIds: ids(23).slice(0, 3), usedNames: [] });
    expect(r.ok && r.teams.map((t) => t.members.length)).toEqual([8, 8, 7]);
    // One lead can carry any number of students; the suggestion aims for ~6.
    expect(leadsNeeded(40)).toBe(1);
    expect(suggestedLeads(40)).toBe(7);
    expect(suggestedLeads(11)).toBe(2);
  });

  it("never flags a team as small just because it has few members", () => {
    const r = buildTeams({ people: people(7), leadIds: ids(7).slice(0, 2), usedNames: [] });
    expect(r.ok && r.small).toBe(false);
  });

  it("puts each lead in their own team, first in the list", () => {
    const r4 = buildTeams({ people: people(23), leadIds: ["u20", "u05", "u17", "u01"], usedNames: [] });
    if (!r4.ok) throw new Error(r4.reason);
    expect(r4.teams.map((t) => t.leadId)).toEqual(["u01", "u05", "u17", "u20"]);
    for (const t of r4.teams) expect(t.members[0]).toBe(t.leadId);
    expect(new Set(r4.teams.flatMap((t) => t.members)).size).toBe(23);
  });

  it("is the same every time, whatever the order", () => {
    const a = buildTeams({ people: people(23), leadIds: ["u01", "u05", "u17", "u20"], usedNames: [] });
    const b = buildTeams({ people: [...people(23)].reverse(), leadIds: ["u20", "u17", "u05", "u01"], usedNames: [] });
    expect(a).toEqual(b);
  });

  it("students who join later form a new team with the next name and no lead", () => {
    const r = buildTeams({ people: people(3, "late"), leadIds: [], usedNames: ["Team Cortex", "Team Amygdala"] });
    expect(r).toMatchObject({ ok: true, teams: [{ name: "Team Hippocampus", leadId: null, members: ids(3, "late") }] });
    // No lead and no size limit: one team holds them all.
    const big = buildTeams({ people: people(9, "late"), leadIds: [], usedNames: [] });
    expect(big.ok && big.teams.map((t) => t.members.length)).toEqual([9]);
  });

  it("refuses a lead who is not one of the students", () => {
    expect(buildTeams({ people: people(5), leadIds: ["x"], usedNames: [] })).toEqual({ ok: false, reason: "bad_lead", userId: "x" });
    expect(buildTeams({ people: [], leadIds: [], usedNames: [] })).toEqual({ ok: false, reason: "no_students" });
  });

  it("keeps the rule in one place", () => {
    expect(TEAM_RULE).toEqual({ min: 1, target: 6, max: 999 });
  });
});

/* rotation: Mon to Fri, 7 seats each time of day, 1 Dec to 31 Dec 2026 */
const SEATS = Object.fromEntries([1, 2, 3, 4, 5].map((d) => [String(d), { morning: 7, evening: 7 }]));
const TODAY = "2026-12-01"; // Tuesday
const days = (over: Partial<Parameters<typeof opdDays>[0]> = {}) => opdDays({ seats: SEATS, startDate: "2026-12-01", endDate: "2026-12-31", holidays: [], from: TODAY, ...over });
const team = (id: string, position: number, members: string[], batch: "morning" | "evening" = "morning", extra: Partial<RotTeam["members"][number]>[] = []): RotTeam => ({
  id, batch, position, members: members.map((userId, i) => ({ userId, ...(extra[i] ?? {}) })),
});
const turnsOf = (r: ReturnType<typeof planTeams>, batch = "morning") => r.turns.filter((t) => t.batch === batch).map((t) => t.teamId);

describe("planTeams", () => {
  const teams = [team("A", 0, ["a1", "a2", "a3"]), team("B", 1, ["b1", "b2"]), team("C", 2, ["c1", "c2"])];

  it("teams take turns and get equal days", () => {
    const r = planTeams({ today: TODAY, syncFrom: TODAY, days: days(), teams, published: [] });
    const t = turnsOf(r);
    expect(t.slice(0, 6)).toEqual(["A", "B", "C", "A", "B", "C"]);
    const n = (x: string) => t.filter((y) => y === x).length;
    expect(Math.max(n("A"), n("B"), n("C")) - Math.min(n("A"), n("B"), n("C"))).toBeLessThanOrEqual(1);
    expect(r.want.filter((w) => w.date === "2026-12-01").map((w) => w.userId)).toEqual(["a1", "a2", "a3"]);
    expect(turnsOf(r, "evening")).toEqual([]);
  });

  it("skips holidays", () => {
    const r = planTeams({ today: TODAY, syncFrom: TODAY, days: days({ holidays: ["2026-12-02"] }), teams, published: [] });
    expect(r.turns.some((t) => t.date === "2026-12-02")).toBe(false);
    expect(turnsOf(r).slice(0, 2)).toEqual(["A", "B"]);
  });

  it("leaves out a student on approved leave that day", () => {
    const withLeave = [team("A", 0, ["a1", "a2"], "morning", [{ blockedDates: ["2026-12-01"] }]), team("B", 1, ["b1"])];
    const r = planTeams({ today: TODAY, syncFrom: TODAY, days: days(), teams: withLeave, published: [] });
    expect(r.want.filter((w) => w.date === "2026-12-01").map((w) => w.userId)).toEqual(["a2"]);
  });

  it("keeps the freeze window as published and carries on the rotation after it", () => {
    const published = [
      { userId: "b1", date: "2026-12-01", batch: "morning" as const },
      { userId: "c1", date: "2026-12-02", batch: "morning" as const },
    ];
    const r = planTeams({ today: TODAY, syncFrom: "2026-12-03", days: days(), teams, published });
    expect(r.turns.slice(0, 3).map((t) => [t.teamId, t.planned])).toEqual([["B", false], ["C", false], ["A", true]]);
    expect(r.want.some((w) => w.date < "2026-12-03")).toBe(false);
    expect(r.planned).not.toContain("2026-12-01|morning");
  });

  it("fills empty days inside the freeze window only when asked", () => {
    const r = planTeams({ today: TODAY, syncFrom: "2026-12-08", days: days(), teams, published: [], fillEmpty: true });
    expect(r.planned[0]).toBe("2026-12-01|morning");
    const auto = planTeams({ today: TODAY, syncFrom: "2026-12-08", days: days(), teams, published: [] });
    expect(auto.planned[0]).toBe("2026-12-08|morning");
  });

  it("is stable: running again a day later gives the same days", () => {
    const first = planTeams({ today: TODAY, syncFrom: TODAY, days: days(), teams, published: [] });
    const pub = first.want.map((w) => ({ userId: w.userId, date: w.date, batch: w.batch }));
    const again = planTeams({ today: "2026-12-02", syncFrom: "2026-12-09", days: days({ from: "2026-12-02" }), teams, published: pub });
    const later = (r: ReturnType<typeof planTeams>) => r.want.filter((w) => w.date >= "2026-12-09").map((w) => `${w.userId}|${w.date}`);
    expect(later(again)).toEqual(later(first));
  });

  it("places a fixed weekday student on that weekday, as often as the team", () => {
    // Six teams: each comes about once a week, so Thursdays are enough.
    const fixed = [team("A", 0, ["a1", "a2"], "morning", [{}, { fixedWeekday: 4 }]), ...["B", "C", "D", "E", "F"].map((x, i) => team(x, i + 1, [`${x}1`]))];
    const r = planTeams({ today: TODAY, syncFrom: TODAY, days: days(), teams: fixed, published: [] });
    expect(r.short).toEqual([]);
    const a2 = r.want.filter((w) => w.userId === "a2");
    const a1 = r.want.filter((w) => w.userId === "a1");
    expect(a2.length).toBe(a1.length);
    expect(a2.every((w) => weekday(w.date) === 4 && w.extra)).toBe(true);
    expect(new Set(a2.map((w) => w.date)).size).toBe(a2.length);
  });

  it("says when a fixed weekday has fewer days than the team's turns", () => {
    const fixed = [team("A", 0, ["a1", "a2"], "morning", [{}, { fixedWeekday: 0 }])]; // Sunday: no OPD
    const r = planTeams({ today: TODAY, syncFrom: TODAY, days: days(), teams: fixed, published: [] });
    expect(r.want.some((w) => w.userId === "a2")).toBe(false);
    expect(r.short[0]).toMatchObject({ userId: "a2" });
  });

  it("reports days with more people than seats", () => {
    const tight = opdDays({ seats: { "1": { morning: 2 }, "2": { morning: 2 }, "3": { morning: 2 }, "4": { morning: 2 }, "5": { morning: 2 } }, startDate: TODAY, endDate: "2026-12-31", holidays: [], from: TODAY });
    const r = planTeams({ today: TODAY, syncFrom: TODAY, days: tight, teams, published: [] });
    expect(r.overflow[0]).toEqual({ date: "2026-12-01", batch: "morning", seats: 2, people: 3 });
  });

  it("does not place a student before they joined", () => {
    const late = [team("A", 0, ["a1", "a2"], "morning", [{}, { joinedOn: "2026-12-10" }])];
    const r = planTeams({ today: TODAY, syncFrom: TODAY, days: days(), teams: late, published: [] });
    expect(r.want.filter((w) => w.userId === "a2").every((w) => w.date >= "2026-12-10")).toBe(true);
  });
});

describe("diffPlan", () => {
  const want = [
    { userId: "a1", date: "2026-12-08", batch: "morning" as const, teamId: "A", extra: false },
    { userId: "a2", date: "2026-12-08", batch: "morning" as const, teamId: "A", extra: false },
  ];
  const base = { want, planned: ["2026-12-08|morning", "2026-12-09|morning"], teamUsers: new Set(["a1", "a2", "b1"]), teamBatches: new Set(["morning" as const]) };

  it("adds, removes and moves between morning and evening", () => {
    const live = [
      { id: "1", userId: "a1", date: "2026-12-08", batch: "evening" as const },
      { id: "2", userId: "b1", date: "2026-12-09", batch: "morning" as const },
      { id: "3", userId: "b1", date: "2026-12-02", batch: "morning" as const },
    ];
    const d = diffPlan({ ...base, live });
    expect(d.insert).toEqual([{ userId: "a2", date: "2026-12-08", batch: "morning" }]);
    expect(d.remove.map((r) => r.id)).toEqual(["2"]);
    expect(d.rebatch.map((r) => [r.id, r.to])).toEqual([["1", "morning"]]);
    expect(changedUsers(d)).toEqual(["a1", "a2", "b1"]);
  });

  it("never touches logged days and limits the change to some students", () => {
    const live = [{ id: "1", userId: "b1", date: "2026-12-09", batch: "morning" as const, logged: true }];
    expect(diffPlan({ ...base, live }).remove).toEqual([]);
    const d = diffPlan({ ...base, live: [], onlyUsers: ["a2"] });
    expect(d.insert.map((x) => x.userId)).toEqual(["a2"]);
  });
});

describe("freeze window: filling an empty slot only adds", () => {
  const days = ["2026-12-08", "2026-12-09", "2026-12-15"].flatMap((d) => [
    { date: d, batch: "morning" as const, seats: 10 },
    { date: d, batch: "evening" as const, seats: 10 },
  ]);
  const teams: RotTeam[] = [
    { id: "m1", batch: "morning", position: 0, members: [{ userId: "a" }, { userId: "b" }] },
    { id: "e1", batch: "evening", position: 1, members: [{ userId: "c" }, { userId: "d" }] },
  ];
  const all = { teamUsers: new Set(["a", "b", "c", "d"]), teamBatches: new Set(["morning", "evening"] as const) };

  it("keeps the published morning when the empty evening of the same date is filled", () => {
    // Frozen until 12-14. Morning 12-08 already published for a and b. Evening 12-08 empty.
    const published = [
      { userId: "a", date: "2026-12-08", batch: "morning" as const },
      { userId: "b", date: "2026-12-08", batch: "morning" as const },
    ];
    const rot = planTeams({ today: "2026-12-07", syncFrom: "2026-12-14", days, teams, published, fillEmpty: true });
    expect(rot.filled).toContain("2026-12-08|evening");
    const live = published.map((p, i) => ({ id: `r${i}`, ...p, logged: false }));
    const d = diffPlan({ want: rot.want, live, planned: rot.planned, filled: rot.filled, ...all });
    expect(d.remove).toEqual([]);
    expect(d.rebatch).toEqual([]);
    expect(d.insert.filter((x) => x.date === "2026-12-08").every((x) => x.batch === "evening")).toBe(true);
  });

  it("does not move a student already published that date into the filled slot", () => {
    // c already has the 12-08 morning; filling the empty 12-08 evening must not move or double them.
    const published = [{ userId: "c", date: "2026-12-08", batch: "morning" as const }];
    const rot = planTeams({ today: "2026-12-07", syncFrom: "2026-12-14", days, teams, published, fillEmpty: true });
    const live = published.map((p, i) => ({ id: `r${i}`, ...p, logged: false }));
    const d = diffPlan({ want: rot.want, live, planned: rot.planned, filled: rot.filled, ...all });
    expect(d.remove).toEqual([]);
    expect(d.rebatch).toEqual([]);
    expect(d.insert.some((x) => x.userId === "c" && x.date === "2026-12-08")).toBe(false);
  });

  it("still moves a student to the other time of day after the freeze window", () => {
    const published = [{ userId: "c", date: "2026-12-15", batch: "morning" as const }];
    const rot = planTeams({ today: "2026-12-07", syncFrom: "2026-12-14", days, teams, published, fillEmpty: true });
    const live = published.map((p, i) => ({ id: `r${i}`, ...p, logged: false }));
    const d = diffPlan({ want: rot.want, live, planned: rot.planned, filled: rot.filled, ...all });
    // e1 is the only evening team, so it comes every evening and c belongs on 12-15 evening.
    expect(d.rebatch.map((r) => [r.id, r.to])).toEqual([["r0", "evening"]]);
  });
});
