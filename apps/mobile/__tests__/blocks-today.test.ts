import type { ClinicSession, ClinicToday, OpdPage } from "@/clinic/contract";
import { neededPct } from "@/clinic/safe";
import { updatedLine } from "@/clinic/updated";
import { countOf } from "@/ds/blocks";
import { bigDay, casesTile, dayName, doesOpd, nextClass, nextOpd, openToScan } from "@/screens/home/today-data";
import { opdNote } from "@/screens/home/tiles";
import { mondaysOf, monthMarks, monthPlus } from "@/screens/clinic/month";

const TODAY = "2026-12-23";
const cls = (o: Partial<ClinicSession>): ClinicSession => ({ id: "s1", kind: "class", title: "Class", date: TODAY, start: "10:00", end: "12:00", status: "scheduled", mine: { state: "upcoming" }, ...o }) as unknown as ClinicSession;
const day = (o: Partial<ClinicToday>): ClinicToday => ({ date: TODAY, sessions: [], opd: null, opdPlan: null, ...o }) as unknown as ClinicToday;
const opd = (o: Partial<OpdPage>): OpdPage => ({ batch: "morning", visits: [], done: 0, total: 8, extras: 0, plan: null, ...o }) as unknown as OpdPage;
const visit = (date: string, status = "upcoming") => ({ id: date, date, start: "11:00", end: "14:00", batch: "morning", status }) as unknown as OpdPage["visits"][number];

describe("Today's tiles", () => {
  it("says a day the way it is read", () => {
    expect([bigDay(TODAY, TODAY), bigDay("2026-12-24", TODAY), bigDay("2027-01-05", TODAY)]).toEqual(["Today", "Tomorrow", "5 Jan"]);
    expect(bigDay("2026-12-22", TODAY)).toBe("22 Dec");
    expect(dayName("2027-01-05")).toBe("Tuesday");
  });

  it("the next OPD day is the first one still to come, never a past one", () => {
    expect(nextOpd(TODAY, 600, opd({ visits: [visit("2027-01-05"), visit("2026-12-20", "to_log"), visit("2026-12-28")] }), undefined)?.date).toBe("2026-12-28");
    expect(nextOpd(TODAY, 600, opd({ visits: [visit("2026-12-20", "to_log")] }), undefined)).toBeNull();
    // Over at 2 pm: at 3 pm today's visit is no longer next.
    const both = opd({ visits: [visit(TODAY, "today"), visit("2026-12-28")] });
    expect([nextOpd(TODAY, 13 * 60, both, undefined)?.date, nextOpd(TODAY, 15 * 60, both, undefined)?.date]).toEqual([TODAY, "2026-12-28"]);
  });

  it("today's OPD says how long is left", () => {
    const at = { date: TODAY, start: "11:00", end: "14:00", batch: "morning" as const };
    expect([5 * 60, 9.5 * 60, 10.5 * 60, 12 * 60, 15 * 60].map((m) => opdNote(at, TODAY, m))).toEqual(["Starts in 6 hours", "Starts in 2 hours", "Starts in 30 min", "On now", ""]);
    expect(opdNote({ ...at, date: "2027-01-05" }, TODAY, 600)).toBe("Tuesday");
  });

  it("the next class is never OPD, cancelled, over, or on leave", () => {
    const list = [cls({ id: "over", start: "08:00", end: "09:00" }), cls({ id: "opd", kind: "opd_evening" as never, end: "20:00" }), cls({ id: "off", status: "cancelled" as never, end: "20:00" }), cls({ id: "leave", end: "20:00", mine: { state: "leave" } as never }), cls({ id: "yes", start: "17:00", end: "19:00" })];
    expect(nextClass(TODAY, 10 * 60, day({ sessions: list }), [undefined])?.id).toBe("yes");
  });

  it("offers Scan only while a class is open, never for OPD", () => {
    expect(openToScan(day({ sessions: [cls({})] }))).toBeNull();
    expect(openToScan(day({ sessions: [cls({ kind: "opd_evening" as never, mine: { state: "open" } as never })] }))).toBeNull();
    expect(openToScan(day({ sessions: [cls({ mine: { state: "open" } as never })] }))?.id).toBe("s1");
  });

  it("extra cases never change the 8", () => {
    expect(casesTile({ done: 2, total: 10, extras: 2 })).toMatchObject({ big: "2/8", note: "+ 2 extra" });
    expect(casesTile({ done: 8, total: 8, extras: 0 })).toEqual({ big: "8/8", note: "All done", pct: 100 });
    expect(doesOpd(opd({ batch: null as never }))).toBe(false);
  });

  it("counts roll, dates do not", () => {
    expect([countOf("12"), countOf("82%"), countOf("2/8"), countOf("5 Jan"), countOf("Today")]).toEqual([{ value: 12, rest: "" }, { value: 82, rest: "%" }, { value: 2, rest: "/8" }, null, null]);
  });

  it("the certificate percent is the batch's own, 75 until one is set", () => {
    expect([neededPct(undefined), neededPct(80), neededPct(0), neededPct("90"), neededPct(400)]).toEqual([80, 80, 0, 80, 80]);
  });

  it("a saved page says when it came from the server", () => {
    const now = Date.parse("2026-12-23T10:00:00+05:30");
    expect(updatedLine(Date.parse("2026-12-23T09:40:00+05:30"), now)).toMatch(/^Updated 9:40 ?am$/i);
    expect(updatedLine(Date.parse("2026-12-22T09:40:00+05:30"), now)).toMatch(/22 Dec, 9:40 ?am$/i);
  });
});

describe("the clinic month", () => {
  it("turns months across the year, and knows its weeks", () => {
    expect([monthPlus("2026-12", 1), monthPlus("2027-01", -1), monthPlus("2026-12", 14)]).toEqual(["2027-01", "2026-12", "2028-02"]);
    expect(mondaysOf("2026-12")).toEqual(["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"]);
  });

  it("marks OPD and classes apart, also for days whose week is not here yet", () => {
    const week = { from: "2026-12-21", to: "2026-12-27", opdDays: [{ date: "2026-12-24", batch: "morning", start: "11:00", end: "14:00" }], days: [{ date: "2026-12-24", note: null, sessions: [cls({ id: "o", kind: "opd_morning" as never })] }, { date: "2026-12-26", note: "Bring your file", sessions: [cls({ id: "c" })] }] };
    const m = monthMarks([week as never, undefined], opd({ visits: [visit("2027-01-05")] }));
    expect(m.get("2026-12-24")).toMatchObject({ opd: { start: "11:00" }, classes: [] });
    expect(m.get("2026-12-26")).toMatchObject({ opd: null, note: "Bring your file" });
    expect(m.get("2026-12-26")!.classes).toHaveLength(1);
    expect(m.get("2027-01-05")!.opd).toEqual({ start: "11:00", end: "14:00" });
  });
});
