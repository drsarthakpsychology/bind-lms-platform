import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { addSpan, awayDates, awayItems, bandAt, calMonths, countWords, draftChanged, draftFrom, leaveCountLine, leaveItemNote, leaveOpenDays, leaveOverLine, leavePickedIds, removeMark, savePlan, spanWords, toggleDay, type AwayDraft } from "./away-cal";

const EMPTY: AwayDraft = { days: [], spans: [] };
// Mon 4 Jan 2027 to Sat 30 Jan 2027, Monday to Saturday.
const OPEN = Array.from({ length: 27 }, (_, i) => new Date(Date.UTC(2027, 0, 4 + i)).toISOString().slice(0, 10)).filter((d) => new Date(`${d}T00:00:00Z`).getUTCDay() !== 0);

describe("away calendar rules", () => {
  it("the website and app copies are the same file", () => {
    const root = process.cwd();
    const web = readFileSync(join(root, "src/components/clinic/away-cal.ts"), "utf8");
    const app = readFileSync(join(root, "apps/mobile/src/clinic/away-cal.ts"), "utf8");
    expect(app).toBe(web);
  });

  it("months are Monday first", () => {
    const [jan] = calMonths("2027-01-04", "2027-01-30");
    expect(jan!.title).toBe("January 2027");
    // 1 Jan 2027 is a Friday: four blanks first.
    expect(jan!.weeks[0]).toEqual([null, null, null, null, "2027-01-01", "2027-01-02", "2027-01-03"]);
  });

  it("separate single days toggle on and off", () => {
    let d = toggleDay(EMPTY, "2027-01-05").draft;
    d = toggleDay(d, "2027-01-11").draft;
    d = toggleDay(d, "2027-01-07").draft;
    expect(d.days).toEqual(["2027-01-05", "2027-01-07", "2027-01-11"]);
    d = toggleDay(d, "2027-01-07").draft;
    expect(d.days).toEqual(["2027-01-05", "2027-01-11"]);
  });

  it("a stretch is one band; single days inside fold into it; both mix", () => {
    let d = toggleDay(EMPTY, "2027-01-05").draft;
    d = toggleDay(d, "2027-01-26").draft;
    d = addSpan(d, "2027-01-30", "2027-01-25", "a").draft; // tapped last day first: still works
    expect(d.spans).toEqual([{ key: "a", from: "2027-01-25", to: "2027-01-30" }]);
    expect(d.days).toEqual(["2027-01-05"]);
    expect(bandAt(d, "2027-01-25")).toBe("start");
    expect(bandAt(d, "2027-01-27")).toBe("mid");
    expect(bandAt(d, "2027-01-30")).toBe("end");
    expect(bandAt(d, "2027-01-05")).toBeNull();
    // A day inside a stretch is left alone and says which stretch.
    expect(toggleDay(d, "2027-01-27").inSpan?.key).toBe("a");
    // OPD days only are counted: 1 single day plus Mon to Sat.
    expect(awayDates(d, OPEN)).toHaveLength(7);
    expect(countWords(7)).toBe("7 days away");
    expect(awayItems(d).map((i) => i.words)).toEqual(["5 Jan", "25 to 30 Jan"]);
  });

  it("new stretches that touch join; a saved one is not overlapped", () => {
    let d = addSpan(EMPTY, "2027-01-04", "2027-01-06", "a").draft;
    d = addSpan(d, "2027-01-07", "2027-01-09", "b").draft;
    expect(d.spans.map((s) => [s.from, s.to])).toEqual([["2027-01-04", "2027-01-09"]]);
    const saved = draftFrom([], [{ id: "r1", from: "2027-01-18", to: "2027-01-23", status: "approved" }]);
    expect(addSpan(saved, "2027-01-20", "2027-01-26", "c").clash?.id).toBe("r1");
  });

  it("remove from the list, and what Save sends", () => {
    const start = draftFrom(["2027-01-05"], [{ id: "r1", from: "2027-01-18", to: "2027-01-23", status: "approved" }]);
    let d = toggleDay(start, "2027-01-08").draft;
    d = addSpan(d, "2027-01-25", "2027-01-30", "n").draft;
    d = removeMark(d, "range:r1");
    d = removeMark(d, "day:2027-01-05");
    expect(savePlan(start, d)).toEqual({ days: ["2027-01-08"], add: [{ from: "2027-01-25", to: "2027-01-30" }], remove: ["r1"] });
    expect(draftChanged(start, d)).toBe(true);
    expect(draftChanged(start, start)).toBe(false);
  });

  it("words: one month, two months, one day", () => {
    expect(spanWords("2027-01-25", "2027-01-31")).toBe("25 to 31 Jan");
    expect(spanWords("2027-01-28", "2027-02-03")).toBe("28 Jan to 3 Feb");
    expect(spanWords("2027-01-03", "2027-01-03")).toBe("3 Jan");
  });
});

describe("ask for leave on the same calendar", () => {
  const S = [
    { id: "a", date: "2027-01-15", start: "10:00" },
    { id: "b", date: "2027-01-13", start: "10:00" },
    { id: "c", date: "2027-01-20", start: "15:00" },
    { id: "d", date: "2027-01-20", start: "09:00" },
    { id: "e", date: "2027-01-14", start: "10:00" },
  ];

  it("open days are the days with a session, each once, sorted", () => {
    expect(leaveOpenDays(S)).toEqual(["2027-01-13", "2027-01-14", "2027-01-15", "2027-01-20"]);
  });

  it("a stretch and a single day pick every session on those days, earliest first", () => {
    const open = leaveOpenDays(S);
    let d = addSpan(EMPTY, "2027-01-15", "2027-01-13", "k").draft;
    d = toggleDay(d, "2027-01-20").draft;
    expect(awayDates(d, open)).toEqual(["2027-01-13", "2027-01-14", "2027-01-15", "2027-01-20"]);
    expect(leavePickedIds(d, S)).toEqual(["b", "e", "a", "d", "c"]);
    expect(leavePickedIds(removeMark(d, "day:2027-01-20"), S)).toEqual(["b", "e", "a"]);
  });

  it("the small line under a pick: days in a stretch, sessions when a day has more than one", () => {
    const d = toggleDay(addSpan(EMPTY, "2027-01-13", "2027-01-15", "k").draft, "2027-01-20").draft;
    const items = awayItems(d);
    expect(leaveItemNote(items[0]!, d, S)).toBe("3 days");
    expect(leaveItemNote(items[1]!, d, S)).toBe("2 sessions");
    expect(leaveItemNote({ from: "2027-01-14", span: false }, d, S)).toBeNull();
    const wide = addSpan(EMPTY, "2027-01-13", "2027-01-20", "w").draft;
    expect(leaveItemNote(awayItems(wide)[0]!, wide, S)).toBe("4 days, 5 sessions");
  });

  it("the count and the beyond-the-limit lines", () => {
    expect(leaveCountLine(1, 1)).toBe("This uses 1 leave. You have 1 left.");
    expect(leaveCountLine(2, -1)).toBe("This uses 2 leaves. You have 0 left.");
    expect(leaveOverLine(1, 1)).toBeNull();
    expect(leaveOverLine(2, 0)).toBe("You have no leaves left. You can still ask. If the admin approves, your attendance is not cut.");
  });
});
