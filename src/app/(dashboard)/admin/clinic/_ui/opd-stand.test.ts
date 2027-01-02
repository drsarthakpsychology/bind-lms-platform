import { expect, it } from "vitest";
import type { OpdDayRow } from "@/lib/clinic/opd-days";
import { standDays } from "./opd-stand";

const row = (date: string, over: Partial<OpdDayRow> = {}): OpdDayRow => ({ sessionId: `s-${date}`, date, batch: "morning", start: "09:00", end: "13:00", cancelled: false, note: null, people: [{ userId: "a", name: "Asha", kind: "came", word: "Came", line: null }], ...over });

it("past days show without a published schedule, and a day to come says no word yet", () => {
  const days = standDays([row("2026-10-06"), row("2027-01-20", { people: [{ userId: "a", name: "Asha", kind: "coming", word: "Coming", line: null }] })], null, "2027-01-02", (s) => `/x/${s}`);
  expect(days.map((d) => [d.date, d.href, d.people[0]!.stand?.word])).toEqual([["2026-10-06", "/x/s-2026-10-06", "Came"], ["2027-01-20", "/x/s-2027-01-20", undefined]]);
});

it("the schedule says who comes on an open day; a cancelled session stays cancelled", () => {
  const board = { sessions: [{ date: "2027-01-20", batch: "morning" as const, seats: 3, people: [{ userId: "b", name: "Bela" }] }, { date: "2027-01-21", batch: "morning" as const, seats: 3, people: [] }] };
  const days = standDays([row("2027-01-20"), row("2027-01-21", { cancelled: true, people: [{ userId: "a", name: "Asha", kind: "cancelled", word: "Cancelled", line: null }] })], board, "2027-01-02", (s) => s);
  expect(days[0]!.people.map((p) => p.name)).toEqual(["Bela"]);
  expect(days[1]).toMatchObject({ cancelled: true, people: [{ name: "Asha", stand: { word: "Cancelled" } }] });
});
