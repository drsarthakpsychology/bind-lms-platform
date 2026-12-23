import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { STUDENT_ID, appReq, params, profileRow, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({
  start: vi.fn(),
  answer: vi.fn(),
  progress: vi.fn(),
  wardStart: vi.fn(),
  wwydDeal: vi.fn(),
  wwydAnswer: vi.fn(),
  investigate: vi.fn(),
  quizDeal: vi.fn(),
  also: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/app/(dashboard)/games/blitz/actions", () => ({ startBlitz: h.start, answerBlitz: h.answer, finishBlitz: vi.fn() }));
vi.mock("@/app/(dashboard)/games/quiz/actions", () => ({ dealQuizRound: h.quizDeal, answerQuizRound: vi.fn(), alsoDueRows: h.also }));
vi.mock("@/app/(dashboard)/games/sort/actions", () => ({ loadSort: vi.fn(), checkSort: vi.fn() }));
vi.mock("@/app/(dashboard)/games/rx/actions", () => ({ dealRxRun: vi.fn(), pickRxAnswer: vi.fn(), finishRxRun: vi.fn() }));
vi.mock("@/app/(dashboard)/games/mse/actions", () => ({ dealMseRound: vi.fn(), tagMseFinding: vi.fn() }));
vi.mock("@/app/(dashboard)/games/ward/actions", () => ({ startWardSolo: h.wardStart, resumeWardSolo: vi.fn(), pickWardSolo: vi.fn(), createWardTeam: vi.fn(), joinWardTeam: vi.fn(), wardTeamView: vi.fn(), castWardVote: vi.fn() }));
vi.mock("@/app/(dashboard)/games/escape/actions", () => ({ startEscapePractice: vi.fn(), resumeEscapePractice: vi.fn(), answerEscapePractice: vi.fn(), createEscapeTeam: vi.fn(), joinEscapeTeam: vi.fn(), escapeView: vi.fn(), startEscapeTeam: vi.fn(), answerEscape: vi.fn() }));
vi.mock("@/app/(dashboard)/games/comorbid/actions", () => ({ finishComorbid: vi.fn() }));
vi.mock("@/app/(dashboard)/leaderboard/actions", () => ({ saveAlias: vi.fn(), buyItem: vi.fn(), wearLook: vi.fn() }));
vi.mock("@/app/(dashboard)/practice/detective/actions", () => ({ dealDetective: vi.fn(), detectiveClue: vi.fn(), detectiveAllClues: vi.fn(), detectiveGuess: vi.fn(), detectiveHint: vi.fn() }));
vi.mock("@/app/(dashboard)/practice/detective/casefile-actions", () => ({ dealCaseFile: vi.fn(), openCaseDoc: vi.fn(), closeCaseFile: vi.fn(), submitCaseFile: vi.fn() }));
vi.mock("@/app/(dashboard)/practice/daily/actions", () => ({ dailyRest: vi.fn(), dailyMove: vi.fn(), nextPractice: vi.fn(), investigateList: h.investigate }));
vi.mock("@/app/(dashboard)/prep/actions", () => ({ checkAnswer: vi.fn(), revealAnswer: vi.fn(), toggleSaved: vi.fn(), startMock: vi.fn(), submitMock: vi.fn(), revealInterview: vi.fn(), saveInterviewSession: vi.fn(), saveInterviewQuestion: vi.fn(), completeInterviewSession: vi.fn(), interviewFeedback: vi.fn() }));
vi.mock("@/app/(dashboard)/practice/scenarios/actions", () => ({ dealScenarioRound: h.wwydDeal, resumeScenarioRound: vi.fn(), answerScenarioBeat: h.wwydAnswer }));
vi.mock("@/lib/cases/progress-actions", () => ({ loadMyProgress: h.progress, saveMyProgress: vi.fn() }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { playFailure } from "@/lib/app-api/play";
import { POST as play } from "./play/[game]/[action]/route";

const call = (game: string, action: string, args: unknown[] = []) => play(appReq(`/play/${game}/${action}`, { body: { args } }), params({ game, action }));

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  for (const f of Object.values(h)) f.mockReset();
});

describe("POST /play/:game/:action", () => {
  it("runs the website's server-dealt action with the same arguments and tags the answer", async () => {
    h.answer.mockResolvedValue({ ok: true, token: "t2", right: true, answer: 1 });
    const r = await read(await call("blitz", "answer", ["t1", 3, 1]));
    expect(r.data).toEqual({ kind: "blitz.answer", v: 1, data: { ok: true, token: "t2", right: true, answer: 1 } });
    expect(h.answer).toHaveBeenCalledWith("t1", 3, 1);
  });

  it("Quick quiz and Revise today are the same moves, each behind its own page", async () => {
    h.quizDeal.mockResolvedValue({ ok: true, empty: true });
    h.also.mockResolvedValue({ ok: true, rows: [] });
    expect((await read(await call("quiz", "deal", [{ mode: "quiz", topic: "medicines" }]))).data).toMatchObject({ kind: "quiz.deal" });
    expect(h.quizDeal).toHaveBeenCalledWith({ mode: "quiz", topic: "medicines" });
    G.blocks = ["games"];
    expect((await read(await call("quiz", "deal", [{}]))).error?.code).toBe("access_block");
    expect((await read(await call("revise", "deal", [{ mode: "revise" }]))).data).toMatchObject({ kind: "revise.deal" });
    expect((await read(await call("revise", "also"))).data).toMatchObject({ kind: "revise.also", data: { ok: true, rows: [] } });
  });

  it("unknown games and actions (and object keys) are not found", async () => {
    expect((await read(await call("nope", "start"))).status).toBe(404);
    expect((await read(await call("blitz", "constructor"))).status).toBe(404);
    expect((await read(await call("toString", "x"))).status).toBe(404);
  });

  it("ward: older builds get the papers in the story; builds that show papers get them apart", async () => {
    const scene = { papers: [{ kind: "handover", from: "Night nurse", lines: ["Slept 2 hours."] }], beats: ["Monday."] };
    h.wardStart.mockResolvedValue({ ok: true, token: "t", scene });
    const old = await read(await call("ward", "start", ["wk-parmar"]));
    expect(h.wardStart).toHaveBeenLastCalledWith("wk-parmar");
    expect(old.data.data.scene.beats).toEqual(["Handover sheet, Night nurse:", "Slept 2 hours.", "Monday."]);
    const now = await read(await call("ward", "start", ["wk-parmar", { papers: true }]));
    expect(h.wardStart).toHaveBeenLastCalledWith("wk-parmar");
    expect(now.data.data.scene.beats).toEqual(["Monday."]);
    expect(now.data.data.scene.papers).toEqual(scene.papers);
  });

  it("refuses more arguments than the action takes", async () => {
    expect((await read(await call("blitz", "start", [{ pictures: true }, 2]))).status).toBe(400);
    expect(h.start).not.toHaveBeenCalled();
  });

  it("each game keeps its website gate: lectures-only, switched off, locked", async () => {
    G.db.tables.profiles[0] = profileRow({ scope: "lectures_only" });
    expect((await read(await call("blitz", "start"))).error?.code).toBe("scope");
    G.db.tables.profiles[0] = profileRow();
    G.blocks = ["games"];
    expect((await read(await call("blitz", "start"))).error?.code).toBe("access_block");
    G.blocks = [];
    G.flags = { learn: "off" };
    expect((await read(await call("blitz", "start"))).error?.code).toBe("feature_off");
    expect(h.start).not.toHaveBeenCalled();
  });

  it("turns the website's { ok: false, error } into an error answer", async () => {
    h.start.mockResolvedValue({ ok: false, error: "Please sign in again." });
    expect((await read(await call("blitz", "start"))).error?.code).toBe("unauthenticated");
    h.start.mockResolvedValue({ ok: false, error: "That run has ended." });
    expect((await read(await call("blitz", "start"))).error).toMatchObject({ code: "bad_request", message: "That run has ended." });
  });

  it("moves are rate limited per student", async () => {
    G.limited.add(`app:play:${STUDENT_ID}`);
    expect((await read(await call("blitz", "start"))).status).toBe(429);
  });

  it("case progress (Done and New) goes through the shared progress actions", async () => {
    h.progress.mockResolvedValue({ ok: true, items: { a: { done: true } } });
    const r = await read(await call("cases", "progress", ["detective"]));
    expect(r.data.kind).toBe("cases.progress");
    expect(h.progress).toHaveBeenCalledWith("detective");
  });

  it("What would you do: deal and answer run the website actions behind its gate; an ended round says so", async () => {
    h.wwydDeal.mockResolvedValue({ ok: true, token: "t", deck: [], at: 0, recycled: false });
    const d = await read(await call("wwyd", "deal", [{}]));
    expect(d.data.kind).toBe("wwyd.deal");
    expect(h.wwydDeal).toHaveBeenCalledWith({});
    const input = { token: "t", si: 0, bi: 0, pick: 1, hints: 0 };
    h.wwydAnswer.mockResolvedValue({ ok: false, error: "This round has ended. Start a new one.", ended: true });
    const e = await read(await call("wwyd", "answer", [input]));
    expect(h.wwydAnswer).toHaveBeenCalledWith(input);
    expect(e.error).toMatchObject({ code: "bad_request", message: "This round has ended. Start a new one.", details: { ended: true } });
    h.wwydAnswer.mockResolvedValue({ ok: false, error: "That didn't load. Try again." });
    expect((await read(await call("wwyd", "answer", [input]))).error?.details).toBeUndefined();
    expect((await read(await call("wwyd", "answer", [input, 2]))).status).toBe(400);
    G.flags = { learn: "off" };
    expect((await read(await call("wwyd", "deal", [{}]))).error?.code).toBe("feature_off");
  });

  it("playFailure", () => {
    expect(playFailure({ ok: true })).toBeNull();
    expect(playFailure({ error: "No." })).toBe("No.");
    expect(playFailure({ error: null, alias: "x" })).toBeNull();
    expect(playFailure({ ok: false, reason: "Full." })).toBe("Full.");
    expect(playFailure(null)).toBeNull();
  });

  it("daily.investigate lists the cases to investigate again and takes no arguments", async () => {
    h.investigate.mockResolvedValue({ ok: true, cases: [{ id: "dc-002", who: "A man of 40", setting: "OPD", difficulty: 2, guided: true }] });
    const r = await read(await call("daily", "investigate"));
    expect(r.data).toEqual({ kind: "daily.investigate", v: 1, data: { ok: true, cases: [{ id: "dc-002", who: "A man of 40", setting: "OPD", difficulty: 2, guided: true }] } });
    expect((await read(await call("daily", "investigate", [1]))).status).toBe(400);
  });
});
