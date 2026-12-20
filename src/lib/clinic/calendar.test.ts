import { describe, expect, it } from "vitest";
import { addMonths, checkEdit, dayA11y, dayLabel, daysInMonth, draftOf, editPatch, editedLine, keyMove, monthGrid, monthLabel, openingDay, summarise, undoPatch } from "./calendar";
import { instant, localDate } from "./time";

const s = (id: string, date: string, start: string, over: Record<string, unknown> = {}) => ({ id, date, start, end: "23:00", status: "scheduled" as const, kind: "class", place: "Clinic", onlineLink: null, ...over });

describe("calendar: month grid", () => {
  it("whole weeks, Monday first, every day of the month inside", () => {
    const g = monthGrid("2026-12");
    expect(g.from).toBe("2026-11-30"); // 1 Dec 2026 is a Tuesday
    expect(g.to).toBe("2027-01-03");
    expect(g.weeks).toHaveLength(5);
    expect(g.weeks.every((w) => w.length === 7)).toBe(true);
    expect(g.weeks.flat()).toContain("2026-12-31");
    expect(new Set(g.weeks.map((w) => new Date(`${w[0]}T00:00:00Z`).getUTCDay()))).toEqual(new Set([1]));
  });
  it("February in a leap year, a month starting on Monday, six-row months", () => {
    expect(daysInMonth("2028-02")).toBe(29);
    expect(daysInMonth("2027-02")).toBe(28);
    expect(monthGrid("2027-02").from).toBe("2027-02-01"); // a Monday
    expect(monthGrid("2027-02").weeks).toHaveLength(4);
    expect(monthGrid("2026-08").weeks).toHaveLength(6); // 1 Aug 2026 is a Saturday, 31 days
  });
  it("months roll over the year both ways", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
    expect(addMonths("2026-05", -17)).toBe("2024-12");
    expect(monthLabel("2026-12")).toBe("December 2026");
    expect(dayLabel("2026-12-20")).toBe("Sunday 20 December");
  });
});

describe("calendar: India days (the tests run with TZ=UTC)", () => {
  it("a session at 00:30 India time is on its India date, not the UTC one", () => {
    expect(process.env.TZ ?? "UTC").toMatch(/UTC|Etc/);
    // 20 Dec 2026, 18:30 UTC is 21 Dec 00:00 in India.
    expect(localDate(Date.parse("2026-12-20T18:29:59Z"))).toBe("2026-12-20");
    expect(localDate(Date.parse("2026-12-20T18:30:00Z"))).toBe("2026-12-21");
    expect(localDate(instant("2026-12-21", "00:30"))).toBe("2026-12-21");
    // The grid is built from the India date, so the day box is right at the boundary.
    const today = localDate(Date.parse("2026-12-31T19:00:00Z"));
    expect(today).toBe("2027-01-01");
    expect(monthGrid(today.slice(0, 7)).weeks.flat()).toContain("2027-01-01");
  });
});

describe("calendar: what each day holds and where it opens", () => {
  it("counts on, online and cancelled, in start order", () => {
    const m = summarise([s("b", "2026-12-21", "14:00"), s("a", "2026-12-21", "09:00", { kind: "online_class", place: null, onlineLink: "https://x" }), s("c", "2026-12-21", "11:00", { status: "cancelled" })]);
    const d = m.get("2026-12-21")!;
    expect(d.sessions.map((x) => x.id)).toEqual(["a", "c", "b"]);
    expect(d).toMatchObject({ on: 2, online: 1, inPerson: 1, cancelled: 1 });
    expect(dayA11y("2026-12-21", "2026-12-20", d)).toBe("Monday 21 December, 2 sessions, 1 online, 1 cancelled");
    expect(dayA11y("2026-12-20", "2026-12-20", undefined)).toBe("Sunday 20 December, today, no sessions");
  });
  it("opens on today, else the next day with a session, never a past or random one", () => {
    expect(openingDay("2026-12-20", ["2026-12-20", "2026-12-22"])).toBe("2026-12-20");
    expect(openingDay("2026-12-20", ["2026-12-01", "2026-12-28", "2026-12-22"])).toBe("2026-12-22");
    expect(openingDay("2026-12-20", ["2026-12-01"])).toBe("2026-12-20");
    expect(openingDay("2026-12-20", [])).toBe("2026-12-20");
  });
  it("keys move by day, week, week ends and month", () => {
    expect(keyMove("2026-12-31", "ArrowRight")).toBe("2027-01-01");
    expect(keyMove("2026-12-01", "ArrowUp")).toBe("2026-11-24");
    expect(keyMove("2026-12-20", "Home")).toBe("2026-12-14"); // Sunday's Monday
    expect(keyMove("2026-12-14", "End")).toBe("2026-12-20");
    expect(keyMove("2026-01-31", "PageDown")).toBe("2026-02-28");
    expect(keyMove("2026-03-31", "PageUp")).toBe("2026-02-28");
    expect(keyMove("2026-12-20", "a")).toBeNull();
  });
});

describe("calendar: edit and undo", () => {
  const before = { title: "DAY 3", date: "2026-12-22", start: "10:00:00", end: "12:00:00", kind: "class", place: "Room 1", onlineLink: null, cohortIds: ["c1"], compulsory: true };
  it("sends only what changed, and Undo puts exactly those back", () => {
    const d = { ...draftOf(before), date: "2026-12-23", start: "11:00", place: "Room 2", cohortIds: ["c1", "c2"] };
    const p = editPatch(before, d);
    expect(p).toEqual({ date: "2026-12-23", start: "11:00", place: "Room 2", cohortIds: ["c1", "c2"] });
    expect(undoPatch(before, p)).toEqual({ date: "2026-12-22", start: "10:00", place: "Room 1", cohortIds: ["c1"] });
    expect(editedLine(p, { date: "2026-12-23", start: "11:00", end: "12:00" })).toBe("Moved to Wednesday 23 December, 11:00 to 12:00.");
    expect(editPatch(before, draftOf(before))).toEqual({});
    expect(editedLine({ title: "x" }, before)).toBe("Saved.");
  });
  it("an empty place goes as null and Undo brings the old one back", () => {
    const p = editPatch(before, { ...draftOf(before), place: "  " });
    expect(p).toEqual({ place: null });
    expect(undoPatch(before, p)).toEqual({ place: "Room 1" });
  });
  it("errors say what to do", () => {
    const ok = draftOf(before);
    expect(checkEdit(ok)).toBeNull();
    expect(checkEdit({ ...ok, title: " " })).toBe("Give the session a name.");
    expect(checkEdit({ ...ok, end: "09:00" })).toBe("Make the end time later than the start time.");
    expect(checkEdit({ ...ok, cohortIds: [] })).toBe("Pick at least one cohort.");
    expect(checkEdit({ ...ok, onlineLink: "meet.example" })).toBe("Start the online link with https://");
  });
});
