import { mockOpd as opd, mockPapers } from "@/next/mock/opd";
import { mockNow } from "@/next/mock/now";
import { opdDate } from "@/next/mock/people";
import { momentOf, needsMark } from "@/next/opd/words";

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
