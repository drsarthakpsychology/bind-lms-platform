import type { ClinicSession, ClinicToday, OpdPage } from "@/clinic/contract";
import { neededPct } from "@/clinic/safe";
import { updatedLine } from "@/clinic/updated";
import { countOf } from "@/ds/blocks";
import { bigDay, casesTile, dayName, doesOpd, nextClass, nextOpd, openToScan } from "@/screens/home/today-data";

const TODAY = "2026-12-23";
const cls = (o: Partial<ClinicSession>): ClinicSession => ({ id: "s1", kind: "class", title: "Class", date: TODAY, start: "10:00", end: "12:00", status: "scheduled", mine: { state: "upcoming" }, ...o }) as unknown as ClinicSession;
const day = (o: Partial<ClinicToday>): ClinicToday => ({ date: TODAY, sessions: [], opd: null, opdPlan: null, ...o }) as unknown as ClinicToday;
const opd = (o: Partial<OpdPage>): OpdPage => ({ batch: "morning", visits: [], done: 0, total: 8, extras: 0, plan: null, ...o }) as unknown as OpdPage;
const visit = (date: string, status = "upcoming") => ({ id: date, date, start: "11:00", end: "14:00", batch: "morning", status }) as unknown as OpdPage["visits"][number];

describe("Today's tiles", () => {
  it("says a day the way it is read", () => {
    expect([bigDay(TODAY, TODAY), bigDay("2026-12-24", TODAY), bigDay("2027-01-05", TODAY)]).toEqual(["Today", "Tomorrow", "5 Jan"]);
    expect(dayName("2027-01-05")).toBe("Tuesday");
  });

  it("the next OPD day is the first one still to come, never a past one", () => {
    expect(nextOpd(TODAY, opd({ visits: [visit("2027-01-05"), visit("2026-12-20", "to_log"), visit("2026-12-28")] }), undefined)?.date).toBe("2026-12-28");
    expect(nextOpd(TODAY, opd({ visits: [visit("2026-12-20", "to_log")] }), undefined)).toBeNull();
  });

  it("the next class is never OPD, cancelled, over, or on leave", () => {
    const list = [cls({ id: "over", start: "08:00", end: "09:00" }), cls({ id: "opd", kind: "opd" as never, end: "20:00" }), cls({ id: "off", status: "cancelled" as never, end: "20:00" }), cls({ id: "leave", end: "20:00", mine: { state: "leave" } as never }), cls({ id: "yes", start: "17:00", end: "19:00" })];
    expect(nextClass(TODAY, 10 * 60, day({ sessions: list }), [undefined])?.id).toBe("yes");
  });

  it("offers Scan only while a class is open, never for OPD", () => {
    expect(openToScan(day({ sessions: [cls({})] }))).toBeNull();
    expect(openToScan(day({ sessions: [cls({ kind: "opd" as never, mine: { state: "open" } as never })] }))).toBeNull();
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
    expect([neededPct(undefined), neededPct(80), neededPct(0), neededPct("90"), neededPct(400)]).toEqual([75, 80, 0, 75, 75]);
  });

  it("a saved page says when it came from the server", () => {
    const now = Date.parse("2026-12-23T10:00:00+05:30");
    expect(updatedLine(Date.parse("2026-12-23T09:40:00+05:30"), now)).toMatch(/^Updated 9:40 ?am$/i);
    expect(updatedLine(Date.parse("2026-12-22T09:40:00+05:30"), now)).toMatch(/22 Dec, 9:40 ?am$/i);
  });
});
