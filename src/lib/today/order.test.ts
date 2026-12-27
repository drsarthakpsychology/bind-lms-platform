import { describe, expect, it } from "vitest";
import type { TodayCard, TodayKind } from "@/lib/app-api/contract-today";
import { dueToday, inOrder, laterAt, laterChoices, laterState, placeOf } from "./order";

/** Wednesday 30 December 2026, 2:20 pm in India. */
const NOW = Date.parse("2026-12-30T08:50:00Z");
const ago = (h: number) => new Date(NOW - h * 3_600_000).toISOString();
const card = (key: string, kind: TodayKind, since: string | null, x: { by?: string; day?: string; back?: true; about?: object } = {}) =>
  ({ key, kind, since, by: x.by ?? null, place: placeOf(kind, x.day ?? null, since, NOW), batch: { id: "b", name: "B" }, ...(x.back ? { back: true } : {}), about: { sessionId: null, date: "2026-12-23", dates: ["2026-12-20"], ...x.about } }) as unknown as TodayCard;
const keys = (l: TodayCard[]) => inOrder(l).map((c) => c.key);

describe("places", () => {
  it("follows the plan's sixteen places", () => {
    const at = (k: TodayKind, day: string | null = null) => placeOf(k, day, ago(1), NOW);
    expect([at("sessionStart"), at("concern"), at("leave", "2026-12-30"), at("call"), at("online", "2026-12-31"), at("freeSeat", "2027-01-02"), at("paper"), at("opdDay"), at("needsDay"), at("freeSeat", "2027-01-03"), at("doubtReport"), at("leftEarly"), at("letter"), at("task"), at("emails"), at("deletion")]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    expect(at("written")).toBe(14);
  });
  it("lifts what waits long, and never pushes anything down", () => {
    expect(placeOf("deletion", null, ago(71), NOW)).toBe(16);
    expect(placeOf("deletion", null, ago(72), NOW)).toBe(7);
    expect(placeOf("deletion", null, ago(168), NOW)).toBe(5);
    expect(placeOf("concern", null, ago(400), NOW)).toBe(2);
  });
  it("oldest first in a place, papers of one OPD day together, asked for now first", () => {
    const p = (k: string, h: number, sessionId: string, back?: true) => card(k, "paper", ago(h), { about: { sessionId }, ...(back ? { back } : {}) });
    expect(keys([p("a1", 5, "A"), p("b1", 4, "B"), p("a2", 1, "A"), p("c", 0.5, "C", true)])).toEqual(["c", "a1", "a2", "b1"]);
  });
  it("requests go by the day asked for, letters by their date, those without a date last", () => {
    expect(keys([card("x", "leave", ago(5), { day: "2027-01-08", by: "2027-01-08T05:00:00Z" }), card("y", "dayChange", ago(1), { day: "2027-01-03", by: "2027-01-03T05:00:00Z" }), card("w", "dayChange", ago(9))])).toEqual(["y", "x", "w"]);
    expect(keys([card("l0", "letter", ago(9)), card("l1", "letter", ago(1), { by: "2027-01-05T12:30:00Z" })])).toEqual(["l1", "l0"]);
  });
});

describe("Later, India time", () => {
  it("one hour, 6 pm today, 11 tomorrow", () => {
    expect(laterChoices(null, NOW).map((x) => x.at)).toEqual(["2026-12-30T09:50:00.000Z", "2026-12-30T12:30:00.000Z", "2026-12-31T05:30:00.000Z"]);
  });
  it("no evening from 6 pm on, and tomorrow is India's tomorrow", () => {
    expect(laterAt("evening", Date.parse("2026-12-30T12:30:00Z"))).toBeNull();
    // 12:30 at night in India is still the day before in UTC.
    expect(new Date(laterAt("tomorrow", Date.parse("2026-12-30T19:00:00Z"))!).toISOString()).toBe("2027-01-01T05:30:00.000Z");
  });
  it("never past the card's own last moment", () => {
    expect(laterChoices("2026-12-31T05:30:00.000Z", NOW).map((x) => x.choice)).toEqual(["hour", "evening"]);
    expect(laterChoices(ago(1), NOW)).toEqual([]);
    expect(laterState("2026-12-31T05:30:00Z", ago(0), NOW)).toEqual({ away: false, back: true });
    expect(laterState("2026-12-31T05:30:00Z", "2026-12-30T11:00:00Z", NOW)).toEqual({ away: true, until: "2026-12-30T11:00:00.000Z" });
    expect(laterState(ago(72), null, NOW)).toEqual({ away: false, back: false });
  });
  it("counts what is due today, and only what is still to come", () => {
    expect(dueToday([{ by: "2026-12-30T11:30:00Z" }, { by: "2026-12-30T09:00:00Z" }, { by: "2026-12-31T09:00:00Z" }, { by: ago(2) }, { by: null }], NOW)).toEqual({ count: 2, first: "2026-12-30T09:00:00Z", last: "2026-12-30T11:30:00Z" });
    expect(dueToday([], NOW)).toBeNull();
  });
});
