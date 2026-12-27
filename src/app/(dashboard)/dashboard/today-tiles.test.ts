import { describe, expect, it } from "vitest";
import type { ClinicMyOpdPlan, ClinicMyTeam } from "@/lib/app-api/contract";
import type { ClinicMySession, ClinicToday } from "@/lib/clinic/types";
import { bigDay, casesTile, classTile, nextClass, opdTile, scanTile, teamTile } from "./today-tiles";

const NOW = Date.parse("2026-12-26T09:45:00+05:30");
const s = (o: Partial<ClinicMySession>): ClinicMySession => ({ id: "x", date: "2026-12-26", start: "10:00", end: "13:00", kind: "class", title: "Class", status: "scheduled", place: "College", onlineLink: null, open: false, my: { status: "upcoming", inAt: null, outAt: null }, ...o }) as ClinicMySession;
const today = (o: object = {}) => ({ v: 1, date: "2026-12-26", cohortId: "c", note: null, sessions: [], opd: null, leavesLeft: 2, logsDue: 0, ...o }) as ClinicToday;
const plan = (o: object = {}) => ({ status: "scheduled", upcoming: [], cases: { done: 2, offline: 0, required: 8, remaining: 6 }, papers: { due: 0, overdue: 0, changes: 0 }, updates: [], ...o }) as unknown as ClinicMyOpdPlan;

describe("Today tiles", () => {
  it("says Today, Tomorrow or the date, also over a month end", () => {
    expect(bigDay("2026-12-26", "2026-12-26")).toBe("Today");
    expect(bigDay("2027-01-01", "2026-12-31")).toBe("Tomorrow");
    expect(bigDay("2027-01-05", "2026-12-26")).toBe("5 Jan");
  });
  it("next class: never OPD, cancelled or over; the soonest wins", () => {
    const list = [s({ id: "later", date: "2026-12-27" }), s({ id: "opd", kind: "opd_morning" }), s({ id: "off", status: "cancelled" }), s({ id: "over", start: "07:00", end: "09:00" }), s({ id: "next" })];
    expect(nextClass(list, NOW)?.id).toBe("next");
    expect(nextClass(list.slice(1, 4), NOW)).toBeNull();
    expect(classTile(s({ date: "2026-12-27" }), "2026-12-26")).toMatchObject({ big: "Tomorrow", day: "Sunday", time: "10 am to 1 pm", line: "College", href: "/clinic?day=2026-12-27#clinic-day" });
  });
  it("OPD: today, then the next planned day, then plain words, then nothing", () => {
    expect(opdTile(today({ opd: { batch: "morning", start: "11:00", end: "14:00" } }), plan(), "Team Cortex", null)).toMatchObject({ kind: "day", big: "Today", now: true, line: "Team Cortex" });
    expect(opdTile(today(), plan({ upcoming: [{ date: "2026-12-20", start: "11:00", end: "14:00" }, { date: "2027-01-05", start: "11:00", end: "14:00" }] }), null, null)).toMatchObject({ big: "5 Jan", day: "Tuesday, in 10 days" });
    expect(opdTile(today(), plan({ status: "finished" }), null, "You have finished all 8 cases.")).toEqual({ kind: "words", title: "All done", meta: "You have finished all 8 cases." });
    expect(opdTile(today(), null, null, null)).toBeNull();
  });
  it("cases: out of 8, extra said as extra, papers counted", () => {
    expect(casesTile(plan())).toMatchObject({ big: "2/8", meta: "6 to go", papers: 0 });
    expect(casesTile(plan({ cases: { done: 10, required: 8 } }))).toMatchObject({ big: "8/8", meta: "All done, and 2 extra", done: 8, required: 8 });
    expect(casesTile(plan({ papers: { due: 1, overdue: 1, changes: 0 } }))?.papers).toBe(2);
    expect(casesTile(plan({ cases: { done: 0, required: 0 } }))).toBeNull();
    expect(casesTile(null)).toBeNull();
  });
  it("scan: classes only, open ones first, not once scanned out", () => {
    expect(scanTile([s({ kind: "opd_morning", open: true })], NOW)).toBeNull();
    expect(scanTile([s({ title: "A" }), s({ title: "B", open: true })], NOW)).toEqual({ title: "B", open: true, out: false });
    expect(scanTile([s({ my: { status: "present", inAt: "x", outAt: "y" } as ClinicMySession["my"] })], NOW)).toBeNull();
  });
  it("team: lead by first name and how many", () => {
    const t = { ready: true, team: { name: "Cortex", lead: { userId: "1", name: "Meera Joshi" }, members: [1, 2, 3] } } as unknown as ClinicMyTeam;
    expect(teamTile(t)).toEqual({ title: "Team Cortex", meta: "Meera leads, 3 people" });
    expect(teamTile({ ready: true, team: null } as unknown as ClinicMyTeam)).toBeNull();
  });
});
