import type { ClinicSession, MyAttendance } from "@/clinic/contract";
import { casesOf, standingOf, standingWords } from "@/next/clinic/logic";

type Row = MyAttendance["rows"][number];
const row = (id: number, state: Row["state"], kind: Row["kind"] = "class"): Row => ({ sessionId: `r${id}`, date: "2026-12-01", title: "x", kind, state, inAt: null, outAt: null, late: false });
const ahead = (id: number, kind: ClinicSession["kind"] = "class", more: Partial<ClinicSession> = {}): ClinicSession => ({ id: `a${id}`, date: "2027-01-05", start: "11:00", end: "12:00", kind, title: "x", place: null, link: null, compulsory: true, status: "scheduled", note: null, cohortIds: [], batch: null, mine: { state: "upcoming", inAt: null, outAt: null, late: false, leaveAt: null }, ...more });
const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

test("an OPD day never changes how many sessions can be missed", () => {
  const rows = many(10, (i) => row(i, i < 2 ? "missed" : "done"));
  const coming = many(10, (i) => ahead(i));
  const plain = standingOf(rows, coming, 80);
  expect(plain).toMatchObject({ came: 8, missed: 2, ahead: 10, mayMiss: 4, left: 2, level: "calm" });
  expect(standingWords(plain).title).toBe("You can miss 2 more sessions");
  const withOpd = standingOf([...rows, row(90, "missed", "opd_evening"), row(91, "done", "opd_morning")], [...coming, ahead(92, "opd_evening")], 80);
  expect(withOpd).toEqual(plain);
});

test("approved leave, cancelled and optional sessions are in no number; the levels", () => {
  const coming = many(10, (i) => ahead(i));
  const extra = [ahead(20, "class", { status: "cancelled" }), ahead(21, "class", { compulsory: false })];
  const at = (missed: number) => standingOf([...many(10, (i) => row(i, i < missed ? "missed" : "done")), row(50, "leave")], [...coming, ...extra], 80);
  expect([2, 3, 4, 5].map((n) => [at(n).left, at(n).level])).toEqual([[2, "calm"], [1, "careful"], [0, "serious"], [-1, "serious"]]);
  expect(standingOf([], [], 80).level).toBe("none");
});

test("cases: accepted first, then what is open, then planned days, never more blocks than asked", () => {
  const v = (id: string, date: string, status: "logged" | "upcoming" | "to_log" | "absent") => ({ id, date, batch: "evening" as const, start: "17:00", end: "19:00", status, cases: status === "logged" ? 1 : null, note: null });
  const list = casesOf({ total: 4, done: 1, offline: 0, perVisit: 1, today: "2026-12-20", reflections: [], sent: [], visits: [v("a", "2026-12-01", "to_log"), v("b", "2026-12-08", "logged"), v("c", "2026-12-15", "absent"), v("d", "2026-12-22", "upcoming")] });
  expect(list.map((c) => [c.n, c.state, c.visitId])).toEqual([[1, "accepted", "b"], [2, "send", "a"], [3, "day", "d"], [4, "none", null]]);
});
