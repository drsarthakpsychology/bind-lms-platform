import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));

import { backLine, comeBackTo, joinAnswer, splitAnswer, type KeptInterview, type StoredInterview } from "./interview-keep";
import { interviewStart } from "./interview-start";
import { INTERVIEWS } from "./bank";
import { completeInterview, loadInterviewHistory, loadUnfinishedInterview, saveInterviewProgress } from "./server";

const qs = ["a", "b", "c"].map((id) => ({ id, category: "x", question: id, followUp: null }));
const ans = (id: string, answer = id) => ({ id, answer, covered: [], flags: [], feedback: null, pct: 50 });
const kept = (x: Partial<KeptInterview> = {}): KeptInterview => ({ sessionId: "sess-1111", at: 100, questions: qs, done: [ans("a")], i: 1, stage: "answer", main: "half", follow: "", covered: [], flags: [], feedback: null, ...x });
const stored = (x: Partial<StoredInterview> = {}): StoredInterview => ({ sessionId: "sess-1111", at: 50, questions: qs, items: [ans("a"), { ...ans("b", ""), open: true }, { ...ans("c", ""), open: true }], ...x });

describe("which copy to come back to", () => {
  it("the device alone, the account alone, or neither", () => {
    expect(comeBackTo(kept(), null, [])).toEqual(kept());
    expect(comeBackTo(null, stored(), [])).toMatchObject({ i: 1, main: "", done: [ans("a")] });
    expect(comeBackTo({ sessionId: 3 }, null, [])).toBeNull();
    expect(comeBackTo(kept(), null, ["sess-1111"])).toBeNull();
  });
  it("two devices: finished answers of both stay, and typed words are never swapped for an empty box", () => {
    expect(comeBackTo(kept(), stored({ at: 999 }), [])).toMatchObject({ i: 1, main: "half" });
    const further = stored({ at: 999, items: [ans("a"), ans("b"), { ...ans("c", "more\n\nFollow-up: yes"), open: true }] });
    expect(comeBackTo(kept(), further, [])).toMatchObject({ i: 2, stage: "follow", main: "more", follow: "yes", done: [ans("a"), ans("b")] });
    // The offline phone finished b; the account only knows a.
    expect(comeBackTo(kept({ done: [ans("a"), ans("b")], i: 2, main: "" }), stored({ at: 999 }), [])).toMatchObject({ i: 2, done: [ans("a"), ans("b")] });
  });
  it("a different interview: the newer one", () => {
    expect(comeBackTo(kept(), stored({ sessionId: "sess-2222", at: 999 }), [])!.sessionId).toBe("sess-2222");
    expect(comeBackTo(kept(), stored({ sessionId: "sess-2222" }), [])!.sessionId).toBe("sess-1111");
  });
  it("an answer and its follow-up go together and come apart", () => {
    expect(splitAnswer(joinAnswer(" one ", " two "))).toEqual({ main: "one", follow: "two" });
    expect(splitAnswer("one")).toEqual({ main: "one", follow: "" });
  });
  it("the app's copy is the same code", () => {
    expect(readFileSync("apps/mobile/src/interview/keep.ts", "utf8")).toBe(readFileSync("src/lib/prep/interview-keep.ts", "utf8"));
  });
});

describe("the account's copy", () => {
  const db = () => h.db as ReturnType<typeof makeTestDb>;
  const at = (n: number) => new Date(Date.UTC(2026, 11, 23, 10, 0, n));
  beforeEach(() => {
    h.db = makeTestDb({}, [], { prep_interview_sessions: [["session_id"]] });
  });
  const S = "sess-1111";

  it("holds the whole panel, takes words as typed, and never lets them replace a finished answer", async () => {
    expect(await saveInterviewProgress("u", S, { ...ans("a", "hal"), open: true }, ["a", "b", "c"], at(1))).toBe(true);
    expect((await loadUnfinishedInterview("u"))!.items.map((x) => [x.id, x.answer, !!x.open])).toEqual([["a", "hal", true], ["b", "", true], ["c", "", true]]);
    await saveInterviewProgress("u", S, ans("a", "whole"), ["a", "b", "c"], at(2));
    await saveInterviewProgress("u", S, { ...ans("a", "late"), open: true }, ["a", "b", "c"], at(3));
    expect((await loadUnfinishedInterview("u"))!.items[0]).toMatchObject({ answer: "whole" });
    expect(await loadUnfinishedInterview("someone else")).toBeNull();
    expect(db().tables.prep_interview_sessions).toHaveLength(1);
  });

  it("ending it early scores only what was finished, and a finished one stays finished", async () => {
    await saveInterviewProgress("u", S, ans("a"), ["a", "b"], at(1));
    expect(await completeInterview("u", S, at(2))).toEqual({ saved: true, score: 50 });
    await saveInterviewProgress("u", S, { ...ans("b", "late words"), open: true }, ["a", "b"], at(3));
    expect(await loadUnfinishedInterview("u")).toBeNull();
    const hist = await loadInterviewHistory("u");
    expect([[...hist.seen], hist.ended]).toEqual([["a"], [S]]);
  });

  it("one left with nothing finished is closed empty on Start again: no device reopens it, and it counts nowhere", async () => {
    await saveInterviewProgress("u", S, { ...ans("a", "x"), open: true }, ["a", "b"], at(1));
    await completeInterview("u", S);
    expect(await loadUnfinishedInterview("u")).toBeNull();
    // The second device: its kept copy, and words it still sends.
    await saveInterviewProgress("u", S, { ...ans("a", "late"), open: true }, ["a", "b"], at(2));
    const hist = await loadInterviewHistory("u");
    expect(hist).toEqual({ sessions: 0, seen: new Set(), ended: [S] });
    expect(comeBackTo(kept(), null, hist.ended)).toBeNull();
    expect(db().tables.prep_interview_sessions).toMatchObject([{ complete: true, items: [], score: null }]);
  });

  it("words that arrive after Start again find it closed", async () => {
    await completeInterview("u", S, at(1));
    await saveInterviewProgress("u", S, { ...ans("a", "late"), open: true }, ["a", "b"], at(2));
    expect(await loadUnfinishedInterview("u")).toBeNull();
  });

  it("a second device that finishes one ended elsewhere still gets its score", async () => {
    await completeInterview("u", S, at(1));
    await saveInterviewProgress("u", S, ans("a"), ["a", "b"], at(2));
    expect(await completeInterview("u", S, at(3))).toEqual({ saved: true, score: 50 });
  });

  it("half done before the question list was kept: opens at the next question with new ones, never as finished", async () => {
    const [x, y] = [INTERVIEWS.find((q) => q.category === "motivation")!, INTERVIEWS.find((q) => q.category === "academic")!];
    db().tables.prep_interview_sessions = [{ id: "1", user_id: "u", session_id: S, complete: false, score: null, created_at: at(1).toISOString(), updated_at: at(1).toISOString(), items: [ans(x.id), ans(y.id)] }];
    const start = await interviewStart("u", null);
    expect(start.resume!.topped).toBe(true);
    expect(new Set(start.resume!.questions.map((q) => q.category)).size).toBe(5);
    const back = comeBackTo(null, start.resume, start.ended)!;
    expect(back).toMatchObject({ i: 2, stage: "answer", main: "" });
    expect(back.done.map((d) => d.id)).toEqual([x.id, y.id]);
    expect(backLine(true)).toMatch(/next questions are new/);
    // From the next save the list is kept, and stays the same.
    const ids = back.questions.map((q) => q.id);
    await saveInterviewProgress("u", S, { ...ans(ids[2]!, "typed"), open: true }, ids, at(2));
    const again = (await interviewStart("u", null)).resume!;
    expect(again.questions.map((q) => q.id)).toEqual(ids);
    expect(again.topped).toBeUndefined();
  });
});
