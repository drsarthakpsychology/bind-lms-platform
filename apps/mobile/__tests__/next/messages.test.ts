import type { NewMessage } from "@/next/api/messages";
import { asksFirst, designProblems, mailWords, problem, sendWord, titleOr } from "@/next/messages/to";
import { sameQuestion, talksFrom, waiting, peopleWaiting } from "@/next/messages/talks";
import type { DoubtRow } from "@/api/contract";

const row = (id: string, title: string, o: Partial<DoubtRow> = {}): DoubtRow => ({ id, title, topic: null, kind: "doubt", status: "open", cohortId: "c", author: id, mine: false, replies: 0, lastReplyBy: null, createdAt: `2026-12-2${id.slice(-1)}T10:00:00Z`, ...o });
const none = { batchName: () => null, people: new Map(), lastAt: () => null, emails: [], reports: [], calls: { v: 1, ready: true, canWrite: true, today: "", setup: { minutes: 15, noticeHours: 0, daysAhead: 0, paused: false, hours: [], daysOff: [] }, upcoming: [], toMark: [], past: [] } as never, updates: [], teamBatch: () => null, now: Date.parse("2026-12-26T10:00:00Z") };

test("three who asked the same become one, a private concern never does and never shows its words", () => {
  const list = talksFrom({ ...none, doubts: [row("a1", "What is the difference between flat and blunted affect?"), row("a2", "Difference between blunted affect and flat affect?"), row("a3", "How long is a first interview?"), row("a4", "My partner is rude", { kind: "complaint" }), row("a5", "Solved one", { lastReplyBy: "faculty" })] });
  const w = waiting(list);
  expect(w.map((t) => t.ref)).toEqual(["a4", "a1", "a3"]);
  expect(w[1]!.same.map((s) => s.ref)).toEqual(["a2"]);
  expect(peopleWaiting(w)).toBe(4);
  expect(JSON.stringify(w[0])).not.toContain("rude");
  expect(sameQuestion({ title: "Is lithium safe with ibuprofen?", place: null }, { title: "Is lithium safe in pregnancy?", place: null })).toBe(false);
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
