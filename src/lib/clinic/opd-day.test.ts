import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { alsoWords, opdDay, opdSteps, travelWords, whoWords, type OpdDayVisit } from "./opd-day";

const T = "2027-01-05";
const v = (date: string, state: OpdDayVisit["state"], more: Partial<OpdDayVisit> = {}): OpdDayVisit => ({ id: date, date, start: "11:00", end: "14:00", state, ...more });
const at = (h: number, m = 0) => h * 60 + m;

describe("the OPD day", () => {
  it("one button that follows the day", () => {
    const moment = (minute: number, more = {}) => opdDay([v(T, "today", more)], T, minute)?.moment;
    expect(moment(at(8, 59))).toBe("before");
    expect(moment(at(9))).toBe("going");
    expect(moment(at(11, 29))).toBe("going");
    expect(moment(at(11, 30))).toBe("send");
    expect(moment(at(23))).toBe("send");
    expect(moment(at(13), { sent: true })).toBe("waiting");
    expect(moment(at(13), { back: true })).toBe("back");
    expect(opdDay([v(T, "done")], T, at(15))?.moment).toBe("present");
    expect(opdDay([v(T, "today", { start: null })], T, 0)?.moment).toBe("send");
  });
  it("today first, then what is owed, then the next day; the other is a line", () => {
    const next = v("2027-01-08", "upcoming");
    const owed = v("2026-12-29", "due");
    expect(opdDay([owed, v(T, "today"), next], T, at(6))).toMatchObject({ date: T, isToday: true, also: { date: "2026-12-29", moment: "send" } });
    expect(opdDay([owed, next], T, 0)).toMatchObject({ date: "2026-12-29", moment: "send", also: { date: "2027-01-08", moment: "before" } });
    expect(opdDay([v("2027-01-04", "due", { sent: true }), next], T, 0)).toMatchObject({ date: "2027-01-08", also: { date: "2027-01-04", moment: "waiting" } });
    expect(opdDay([v("2027-01-04", "due", { sent: true })], T, 0)).toMatchObject({ moment: "waiting", also: null });
  });
  it("a day nobody marked asks for its cases for a week, then is left alone; leave and absent never ask", () => {
    expect(opdDay([v("2026-12-29", "due", { notMarked: true })], T, 0)?.moment).toBe("send");
    expect(opdDay([v("2026-12-28", "due", { notMarked: true })], T, 0)).toBeNull();
    expect(opdDay([v("2026-12-20", "due")], T, 0)?.moment).toBe("send");
    expect(opdDay([v("2027-01-04", "missed")], T, 0)).toBeNull();
    expect(opdDay([v(T, "on_leave"), v("2027-01-04", "absent")], T, 0)).toBeNull();
  });
  it("the steps, and the words", () => {
    expect(opdSteps("before")).toBeNull();
    expect(opdSteps("waiting")?.map((s) => `${s.label} ${s.state}`)).toEqual(["Went to OPD done", "Cases sent done", "Waiting for approval now", "Present todo"]);
    expect(opdSteps("back")?.[1]).toEqual({ label: "Sent back", state: "now" });
    expect(opdSteps("present")?.every((s) => s.state === "done")).toBe(true);
    expect(travelWords(["Asha K", "Ravi"])).toBe("You travel with Asha K and Ravi");
    expect(whoWords(["Asha K", "Ravi S", "Mira", "Zoya"])).toBe("Asha, Ravi and 2 more");
    expect(alsoWords("5 Jan", "back")).toBe("5 Jan: Sent back");
    const d = opdDay([v(T, "today", { who: ["Asha", "Ravi"], travel: ["Asha"] })], T, 0);
    expect(d).toMatchObject({ travel: ["Asha"], who: ["Ravi"] });
  });
  it("the app's copy is the same file", () => {
    expect(readFileSync("apps/mobile/src/clinic/opd-day.ts", "utf8")).toBe(readFileSync("src/lib/clinic/opd-day.ts", "utf8"));
  });
});
