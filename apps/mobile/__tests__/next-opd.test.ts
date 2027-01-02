import { mockOpd as opd, mockPapers } from "@/next/mock/opd";
import { mockNow } from "@/next/mock/now";
import { opdDate } from "@/next/mock/people";
import type { Visit } from "@/next/api/opd";
import { canReach, goneWords, momentOf, needsMark, visitWords } from "@/next/opd/words";

/** What may never break on an OPD day: his marks count nothing without papers, and Undo gives back exactly what was there. */
const day = async (n: number, half: "morning" | "evening") => (await opd.day(opdDate(n))).sessions.find((s) => s.half === half)!;

test("marking who came counts no case, and Undo opens the day again", async () => {
  const s = await day(-2, "morning");
  const cases = async (id: string) => (await opd.seats()).people.find((p) => p.id === id)?.done;
  const who = s.visits[0]!.userId;
  const was = await cases(who);
  expect(needsMark(s, momentOf(s, mockNow(), opdDate(0)))).toBe(true);
  const done = await opd.markDay(s.id, [s.visits[1]!.userId], true);
  const now = await day(-2, "morning");
  expect(now.visits.map((v) => v.mark)).toEqual(s.visits.map((_, i) => (i === 1 ? "absent" : "came")));
  expect(now.visits.every((v) => v.papers === "none")).toBe(true);
  expect(await cases(who)).toBe(was);
  await done.undo!();
  expect(await day(-2, "morning")).toEqual(s);
});

test("an accepted paper counts its cases once, and Undo takes exactly those back", async () => {
  const s = await day(-1, "morning");
  const v = s.visits.find((x) => x.papers === "waiting")!;
  const done = async () => (await opd.seats()).people.find((p) => p.id === v.userId)!.done;
  const was = await done();
  const a = mockPapers.accept(v.paperId!)!;
  expect(await done()).toBe(was + v.caseNos.length);
  await a.undo!();
  expect(await done()).toBe(was);
});

test("a cancelled OPD leaves nobody without a day, and Undo brings everybody back", async () => {
  const s = await day(1, "evening");
  const c = await opd.cancel(s, "", { [s.visits[0]!.userId]: { date: opdDate(3), half: "evening" } });
  const now = await day(1, "evening");
  expect(now.cancelled).toBe(true);
  expect(now.told!.needDay.map((x) => x.userId).sort()).toEqual(s.visits.slice(1).map((v) => v.userId).sort());
  await c.undo!();
  expect(await day(1, "evening")).toEqual(s);
});

test("an admin marks reached only on the day, once, and only when the server can keep who marked it", () => {
  const s = { date: "2026-12-28", cancelled: false };
  const v = { reached: null, mark: "open" as const };
  expect(canReach(s, v, s.date)).toBe(true);
  expect(canReach({ ...s, reachedOff: true }, v, s.date)).toBe(false);
  expect(canReach(s, v, "2026-12-29")).toBe(false);
  expect(canReach(s, { ...v, reached: "2026-12-28T03:40:00Z" }, s.date)).toBe(false);
});

test("one word for where a student stands, the same as on the website", () => {
  const v = (o: Partial<Visit> = {}) => ({ id: "1", userId: "u", name: "Riya Shah", phone: null, caseNos: [], cases: null, mark: "open", reached: null, left: null, late: null, notThere: false, papers: "none", reflection: "none", with: [], guests: 0, ...o }) as unknown as Visit;
  const at = "2026-12-28T03:40:00Z";
  expect(visitWords(v(), "today", false).state).toBe("Coming");
  expect(visitWords(v({ late: { time: "09:30", reason: null } }), "running", false)).toMatchObject({ state: "Coming", line: "Late, comes at 9:30 am" });
  expect(visitWords(v({ reached: at }), "running", false).state).toBe("Reached 9:10 am");
  expect(visitWords(v({ reached: at, reachedByAdmin: true }), "running", false).line).toContain("marked by an admin");
  // Reached is what the student said: after the day it is not "Came" by itself, and silence is not "Did not come".
  expect(visitWords(v({ reached: at }), "over", false)).toMatchObject({ state: "Reached 9:10 am", line: "not marked" });
  expect(visitWords(v(), "over", false).state).toBe("Not marked");
  expect(visitWords(v({ papers: "waiting", mark: "came" }), "over", true)).toMatchObject({ state: "Came", line: "papers to read" });
  expect(visitWords(v({ mark: "absent" }), "over", true).state).toBe("Did not come");
  expect(visitWords(v({ mark: "leave" }), "over", true).state).toBe("On leave");
  expect(visitWords(v(), "over", true, true).state).toBe("Cancelled");
  expect(goneWords({ date: "2027-01-12", half: "evening" })).toMatchObject({ state: "Moved", line: "To Tue 12 Jan, evening" });
});
