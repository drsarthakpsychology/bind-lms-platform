import type { NewMessage } from "@/next/api/messages";
import { isAway } from "@/next/messages/act";
import { asksFirst, designProblems, mailWords, problem, sendWord, titleOr } from "@/next/messages/to";
import { elsewhere, listWords, peopleWaiting, pick, putAside, sameQuestion, talkAt, talksFrom, titleWords, waiting } from "@/next/messages/talks";
import type { DoubtRow } from "@/api/contract";

const row = (id: string, title: string, o: Partial<DoubtRow> = {}): DoubtRow => ({ id, title, topic: null, kind: "doubt", status: "open", cohortId: "c", author: id, mine: false, replies: 0, lastReplyBy: null, createdAt: `2026-12-2${id.slice(-1)}T10:00:00Z`, ...o });
const none = { batchName: () => null, people: new Map(), lastAt: () => null, emails: [], reports: [], calls: { v: 1, ready: true, canWrite: true, today: "", setup: { minutes: 15, noticeHours: 0, daysAhead: 0, paused: false, hours: [], daysOff: [] }, upcoming: [], toMark: [], past: [] } as never, updates: [], teamBatch: () => null, now: Date.parse("2026-12-26T10:00:00Z") };

test("every question is its own line, also of one student, and those that ask the same know each other", () => {
  const people = new Map([["a1", { id: "riya", batch: null, body: "", reason: "" }], ["a3", { id: "riya", batch: null, body: "", reason: "" }]]);
  const list = talksFrom({ ...none, people, doubts: [row("a1", "What is the difference between flat and blunted affect?", { author: "Riya" }), row("a2", "Difference between blunted affect and flat affect?"), row("a3", "How long is a first interview?", { author: "Riya" }), row("a4", "My partner is rude", { kind: "complaint" }), row("a5", "Solved one", { lastReplyBy: "faculty" })] });
  const w = waiting(list);
  expect(w.map((t) => t.ref)).toEqual(["a4", "a1", "a2", "a3"]);
  expect(w[1]!.same.map((s) => s.ref)).toEqual(["a2"]);
  expect(w[2]!.same.map((s) => s.ref)).toEqual(["a1"]);
  // An address opens exactly that one, not the first that asks the same.
  expect(talkAt(list, "a2")?.key).toBe("doubt.a2");
  expect(peopleWaiting(w)).toBe(3);
  expect(titleWords(w)).toBe("4 wait for you");
  expect(titleWords(w.filter((t) => t.whoId === "riya"))).toBe("Riya asked 2 things");
  expect(JSON.stringify(w[0])).not.toContain("rude");
  expect(sameQuestion({ title: "Is lithium safe with ibuprofen?", place: null }, { title: "Is lithium safe in pregnancy?", place: null })).toBe(false);
});

test("one answer to several takes each of them out, and one with something newer in it stays", () => {
  const list = talksFrom({ ...none, doubts: [row("a1", "What is the difference between flat and blunted affect?"), row("a2", "Difference between blunted affect and flat affect?"), row("a3", "How long is a first interview?")] });
  const [a, b] = list;
  const gone = { [a!.key]: a!.at, [`doubt.${a!.same[0]!.ref}`]: a!.same[0]!.at };
  expect(list.filter((t) => !isAway(gone, t)).map((t) => t.ref)).toEqual(["a3"]);
  expect(isAway(gone, { ...b!, at: "2026-12-29T10:00:00Z" })).toBe(false);
});

test("put off leaves the count, comes back after its time, and at once when the student writes again", () => {
  const list = talksFrom({ ...none, doubts: [row("a1", "First question here"), row("a2", "Another thing entirely")] });
  const now = Date.parse("2026-12-26T10:00:00Z");
  const mine = { "doubt.a1": { until: "2026-12-26T11:00:00Z", at: list[0]!.at } };
  const off = putAside(list, mine, () => undefined, now);
  expect(waiting(off).map((t) => t.ref)).toEqual(["a2"]);
  expect(pick(off, "later", null, "").map((t) => t.ref)).toEqual(["a1"]);
  expect(pick(off, "all", null, "").map((t) => t.ref)).toEqual(["a2"]);
  expect(waiting(putAside(list, mine, () => undefined, now + 3_700_000))).toHaveLength(2);
  expect(waiting(putAside(list.map((t) => ({ ...t, at: "2026-12-26T10:30:00Z" })), mine, () => undefined, now))).toHaveLength(2);
  // Put off on Today: the same here.
  expect(waiting(putAside(list, {}, (t) => (t.ref === "a2" ? "2026-12-26T12:00:00Z" : undefined), now)).map((t) => t.ref)).toEqual(["a1"]);
});

test("a send says its number, asks for a batch or everyone, and stops what is not ready", () => {
  const batch: NewMessage["to"] = { kind: "batch", id: "b", name: "Cohort 2", count: 42 };
  expect(sendWord(batch, false)).toBe("Send to 42 students");
  expect(asksFirst(batch)).toBe(true);
  expect(asksFirst({ kind: "team", id: "t", name: "Team A", ids: ["1"] })).toBe(false);
  expect(problem({ kind: "people", ids: [] }, { title: "a", text: "b" }, null)).toBe("Pick who gets it");
  expect(problem(batch, { title: "a", text: " " }, null)).toBe("Write the message first");
  // No title of its own is needed, only an email to people of a form has to have a subject.
  expect(problem(batch, { title: "", text: "b" }, null)).toBeNull();
  expect(titleOr("  ")).toBe("Message from VIBHA");
  expect(problem({ kind: "form", formId: "f", name: "F", ids: "all", count: 2 }, { title: "", text: "b" }, null)).toBe("Write a subject first");
  expect(mailWords(42, 38)).toBe("38 go today, 4 tomorrow morning");
  expect(designProblems({ subject: "Hi {first nam}", parts: [{ id: "1", kind: "text", text: "x" }, { id: "2", kind: "button", text: "Go", link: "https://" }] })).toHaveLength(2);
});

test("the line counts what the list shows and names the chosen batch; what waits outside it is said", () => {
  const people = new Map([["a1", { id: "r", batch: "Batch 1", body: "", reason: "" }], ["a2", { id: "k", batch: "Batch 2", body: "", reason: "" }], ["a3", { id: "m", batch: "Batch 2", body: "", reason: "" }]]);
  const made = talksFrom({ ...none, people, doubts: [row("a1", "One about sleep"), row("a2", "Two about lithium"), row("a3", "Three about memory")] });
  const list = made.map((t) => ({ ...t, batch: t.ref === "a1" ? "Batch 1" : "Batch 2" }));
  const line = (batch: string | null, q = "", show: "all" | "email" = "all") => listWords(pick(list, show, batch, q), show, batch, q);
  expect(line(null)).toBe("3 wait for you");
  expect(line("Batch 2")).toBe("2 wait in Batch 2");
  expect(line("Batch 1")).toBe("a1 waits in Batch 1");
  expect(line("Batch 3")).toBe("Nobody waits in Batch 3");
  expect(line("Batch 2", "lithium")).toBe("a2 waits in Batch 2");
  // Nothing found is not the same as everybody answered.
  expect(line(null, "zzz")).toBeUndefined();
  expect(line(null, "", "email")).toBeUndefined();
  expect(elsewhere(list, "Batch 2")).toBe("More in other batches");
  expect(elsewhere(list, null)).toBeNull();
  expect(elsewhere(list.filter((t) => t.batch === "Batch 2"), "Batch 2")).toBeNull();
  expect(elsewhere(list.map((t) => ({ ...t, batch: t.batch === "Batch 1" ? null : t.batch })), "Batch 2")).toBe("More without a batch");
});
