import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({
  states: vi.fn(async () => ({ "/practice/daily": { state: "done_today" } })),
  resume: vi.fn(async () => ({ href: "/practice/mse", title: "Mental state exam" })),
  newCases: vi.fn(async () => "120+ new cases"),
  bests: vi.fn(async () => ({ best: 9 })),
  duelProfile: vi.fn(async () => ({ available: true })),
  board: vi.fn(async () => ({ ranked: [{ userId: "other-id", name: "Ravi K.", accuracy: 90, tags: 20, bestStreak: 4, rounds: 3, me: false, rank: 1 }], mine: null, live: true })),
  sort: vi.fn(async () => ({ ok: true, view: { board: "x" } })),
  daily: vi.fn(async () => ({ ok: true })),
  sct: vi.fn(async () => new Response(JSON.stringify({ ok: true, scored: 0.8 }), { status: 200 })),
  osce: vi.fn(async () => new Response(JSON.stringify({ error: "This isn't live yet.", reason: "feature_locked" }), { status: 403 })),
  duelLive: vi.fn(async () => new Response(JSON.stringify({ kind: "match", view: { round: 0 } }), { status: 200 })),
  league: vi.fn(),
  quiz: vi.fn(async () => ({ rows: [{ rank: 1, name: "Asha R.", weekXp: 40, xp: 400, streak: 2, me: true }], myRank: 1, total: 6 })),
  overall: vi.fn(),
  cohorts: vi.fn(async () => [{ id: "c1", name: "Cohort Two" }]),
  saveAlias: vi.fn(async () => ({ error: null, alias: "Ash" })),
  home: vi.fn(),
  topicSet: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => ({ ...(await import("@/lib/app-api/test-guard")).flagsMock(), isFeatureEnabled: async () => true }));
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/practice/practice-state", () => ({ computePracticeStates: h.states }));
vi.mock("@/lib/practice/resume", () => ({ lastPracticePlace: h.resume, recentPracticeVisits: async () => [{ path: "/practice/mse" }] }));
vi.mock("@/lib/cases/hubs", () => ({ hubNewCases: h.newCases, hubNewCasesBoth: async (_u: string, o: { games: boolean }) => ({ practice: await h.newCases(), games: o.games ? await h.newCases() : null }) }));
vi.mock("@/lib/games/blitz/server", () => ({ loadBests: h.bests }));
vi.mock("@/lib/games/duel/server", () => ({ profile: h.duelProfile, offlineRounds: () => [] }));
vi.mock("@/lib/games-sims/server/results", () => ({ loadAccuracyBoard: h.board }));
vi.mock("@/lib/games-sims/server/teams", () => ({ teamsReady: async () => false, myTeams: async () => [] }));
vi.mock("@/app/(dashboard)/games/sort/actions", () => ({ loadSort: h.sort, checkSort: vi.fn() }));
vi.mock("@/app/(dashboard)/practice/daily/actions", () => ({ dailyMove: h.daily, dailyRest: vi.fn(), nextPractice: vi.fn(), investigateList: vi.fn() }));
vi.mock("@/app/(dashboard)/games/quiz/actions", () => ({ dealQuizRound: vi.fn(), answerQuizRound: vi.fn(), alsoDueRows: vi.fn() }));
vi.mock("@/lib/practise/states", () => ({ placeStates: async () => ({ daily: "Done today", revise: "3 due" }) }));
vi.mock("@/lib/practice/mse-content", () => ({ loadMseLadderContent: async () => ({ observe: [] }) }));
vi.mock("@/lib/practice/formulation-load", () => ({ loadFormulationCases: vi.fn() }));
vi.mock("@/lib/practice/weak-spots-load", () => ({ loadWeakSpots: async () => null }));
vi.mock("@/app/api/practice/sct/attempt/route", () => ({ POST: h.sct }));
vi.mock("@/app/api/practice/osce/attempt/route", () => ({ POST: h.osce }));
vi.mock("@/app/api/practice/mse/attempt/route", () => ({ POST: vi.fn() }));
vi.mock("@/app/api/practice/formulation/attempt/route", () => ({ POST: vi.fn() }));
vi.mock("@/app/api/practice/clinic/complete/route", () => ({ POST: vi.fn() }));
vi.mock("@/app/api/practice/quiz/attempt/route", () => ({ POST: vi.fn() }));
vi.mock("@/app/api/practice/competency/route", () => ({ POST: vi.fn() }));
vi.mock("@/app/(dashboard)/games/duel/live/route", () => ({ POST: h.duelLive }));
vi.mock("@/lib/leagues/board", () => ({ loadMyLeague: h.league }));
vi.mock("@/lib/learn/leaderboard", () => ({ loadQuizBoard: h.quiz }));
vi.mock("@/lib/standing/board", () => ({ loadMyBoard: h.overall }));
vi.mock("@/lib/cohorts/access", () => ({ loadMyCohorts: h.cohorts }));
vi.mock("@/app/(dashboard)/leaderboard/actions", () => ({ saveAlias: h.saveAlias, buyItem: vi.fn(), wearLook: vi.fn() }));
vi.mock("@/app/(dashboard)/games/comorbid/actions", () => ({ finishComorbid: vi.fn() }));
vi.mock("@/lib/prep/path", () => ({ loadHome: h.home, loadTopicSet: h.topicSet, loadSubject: vi.fn(), loadSmart: vi.fn(), loadList: vi.fn() }));
vi.mock("@/lib/prep/server", () => ({ loadMockHistory: async () => [] }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { SCENARIOS } from "@/lib/learn/scenarios";
import { caseLibrary, wwydContext } from "@/lib/app-api/practise";
import { KEY } from "@/lib/prep/bank";
import { GET as hub } from "./route";
import { GET as tool } from "./tools/[tool]/route";
import { POST as record } from "./records/[kind]/route";
import { POST as duel } from "./duel/route";
import { POST as play } from "../play/[game]/[action]/route";
import { GET as board } from "../leaderboards/[board]/route";
import { GET as gameBoard } from "../leaderboards/games/[game]/route";
import { GET as prepHome } from "../prep/route";
import { GET as prepTopic } from "../prep/subjects/[subject]/topics/[topic]/route";
import { GET as prepMock } from "../prep/mock/route";
import { GET as longHome } from "../prep/long/route";

const getTool = (t: string) => tool(appReq(`/practise/tools/${t}`), params({ tool: t }));

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  G.flags = { learn: "unlocked", mse: "unlocked", formulation: "live", judgment: "off", ethics: "unlocked", osce: "unlocked", landmark: "unlocked", two_minute_clinic: "unlocked", consulting_room: "unlocked" };
  for (const f of Object.values(h)) f.mockClear();
});

describe("GET /practise", () => {
  it("the five games, Revise today and Exam practice, with their states, topics and other ways to play", async () => {
    const r = await read(await hub(appReq("/practise"), noParams));
    const places = r.data.places as { id: string; title: string; line: string; state: string | null; target: { web: string }; topics?: { id: string }[]; more?: { choices: { id: string; target: { web: string } }[] } }[];
    expect(places.map((p) => p.id)).toEqual(["daily", "clues", "decisions", "quiz", "mse", "revise", "exam"]);
    const at = (id: string) => places.find((p) => p.id === id)!;
    expect(at("quiz").topics!.map((t) => t.id)).toEqual(expect.arrayContaining(["all", "medicines", "clinic", "law"]));
    expect(at("quiz").more!.choices.map((c) => c.target.web)).toEqual(["/games/blitz", "/games/duel"]);
    expect(at("decisions").topics!.map((t) => t.id)).toContain("law");
    // Writing the findings in your own words has its own switch.
    expect(at("mse").more!.choices.map((c) => c.id)).toEqual(["write"]);
    // Practical tools: only the ones that are switched on ("live" is not open).
    expect((r.data.practical as { id: string }[]).map((p) => p.id)).toEqual(["osce"]);
    G.flags.ethics = "off";
    G.flags.mse = "off";
    const closed = (await read(await hub(appReq("/practise"), noParams))).data.places as typeof places;
    expect(closed.find((p) => p.id === "decisions")!.topics!.map((t) => t.id)).not.toContain("law");
    expect(closed.find((p) => p.id === "mse")!.more).toBeUndefined();
  });

  it("phones with an older app still get their rows, with only what is open", async () => {
    const r = await read(await hub(appReq("/practise"), noParams));
    const ids = r.data.cases.map((x: { id: string }) => x.id);
    expect(ids).toEqual(expect.arrayContaining(["daily", "detective", "wwyd", "terms", "ethics"]));
    for (const id of ["judgment", "formulation", "two-minute", "landmark"]) expect(ids).not.toContain(id);
    expect(r.data.cases.every((x: { locked: boolean }) => !x.locked)).toBe(true);
    expect(r.data.cases.find((x: { id: string }) => x.id === "daily")).toMatchObject({ trailing: "Done today", target: { screen: "practice", tool: "daily" } });
    expect(r.data.games.map((x: { id: string }) => x.id)).toEqual(expect.arrayContaining(["blitz", "sort", "rx", "duel", "ward", "escape", "mse-lab"]));
    expect(r.data.prep[0]).toMatchObject({ id: "prep" });
    expect(r.data.newCases.practice).toBe("120+ new cases");
  });

  it("switched-off sections drop out; lectures-only accounts cannot open Practise or any game", async () => {
    G.blocks = ["games"];
    const off = (await read(await hub(appReq("/practise"), noParams))).data;
    expect(off.games).toEqual([]);
    expect(off.places.map((p: { id: string }) => p.id)).toEqual(["daily", "clues", "decisions", "revise", "exam"]);
    G.blocks = [];
    G.db.tables.profiles[0] = profileRow({ scope: "lectures_only" });
    expect((await read(await hub(appReq("/practise"), noParams))).error?.code).toBe("scope");
    expect((await read(await getTool("blitz"))).error?.code).toBe("scope");
    expect((await read(await play(appReq("/play/blitz/start", { body: { args: [] } }), params({ game: "blitz", action: "start" })))).error?.code).toBe("scope");
    expect((await read(await prepHome(appReq("/prep"), noParams))).error?.code).toBe("scope");
    expect((await read(await board(appReq("/leaderboards/quiz"), params({ board: "quiz" })))).error?.code).toBe("scope");
  });
});

describe("GET /practise/tools/:tool", () => {
  it("a game's first screen, with its moves", async () => {
    const r = await read(await getTool("blitz"));
    expect(r.data).toMatchObject({ tool: "blitz", title: "Blitz", data: { bests: { best: 9 } }, moves: ["blitz.start", "blitz.answer", "blitz.finish"] });
    expect(h.bests).toHaveBeenCalledWith(STUDENT_ID);
    expect((await read(await getTool("sort"))).data.data.initial).toEqual({ ok: true, view: { board: "x" } });
    expect((await read(await getTool("rx"))).data.data.modes).toContain("mixed");
  });

  it("the MSE trainer sends its levels and the small things walk", async () => {
    G.flags.mse = "unlocked";
    const r = await read(await getTool("mse"));
    expect(r.data.data.content).toEqual({ observe: [] });
    expect(r.data.data.smallThings.length).toBeGreaterThan(10);
    expect(r.data.data.smallThings[0]).toMatchObject({ id: "st-1", moment: expect.any(String), read: expect.any(String), move: expect.any(String) });
  });

  it("a case library comes with Done, New, This week and half-way", async () => {
    const r = await read(await getTool("wwyd"));
    expect(r.data.cases.items).toHaveLength(new Set(SCENARIOS.map((s) => s.id)).size);
    expect(r.data.cases.items.every((x: { mark: string }) => ["started", "week", "new", "done"].includes(x.mark))).toBe(true);
    expect(r.data.cases.fresh).toBeGreaterThan(0);
  });

  it("each tool keeps its own website gate; unknown tools are not found", async () => {
    expect((await read(await getTool("judgment"))).error?.code).toBe("feature_off");
    G.flags.formulation = "live";
    expect((await read(await getTool("formulation"))).error?.code).toBe("feature_locked");
    G.blocks = ["tool:ethics"];
    expect((await read(await getTool("ethics"))).error?.code).toBe("access_block");
    expect((await read(await getTool("nope"))).status).toBe(404);
    expect((await read(await getTool("constructor"))).status).toBe(404);
  });

  it("other students' account ids never leave the server on the game's board", async () => {
    const r = await read(await gameBoard(appReq("/leaderboards/games/rx"), params({ game: "rx" })));
    expect(r.data.rows[0]).toMatchObject({ rank: 1, name: "Ravi K.", points: 90 });
    expect(JSON.stringify(r.data)).not.toContain("other-id");
    expect((await read(await gameBoard(appReq("/leaderboards/games/blitz"), params({ game: "blitz" })))).status).toBe(404);
  });
});

describe("What would you do: grades stay on the server for newer app builds", () => {
  const getW = (q = "") => tool(appReq(`/practise/tools/wwyd${q}`), params({ tool: "wwyd" }));
  const GRADED = /"(outcome|consequence|grade|result|why|learn)"/;

  it("older app builds (no flag) still get every case with its grades and the words", async () => {
    const r = await read(await getW());
    expect(r.data.data.scenarios).toHaveLength(SCENARIOS.length);
    expect(JSON.stringify(r.data.data.scenarios)).toMatch(GRADED);
    expect(r.data.data.words).toBeDefined();
    expect(r.data.data.dealt).toBeUndefined();
    expect(r.data.moves).toEqual(["cases.mark", "study.state", "save.answers"]);
  });

  it("with ?split=1 no cases and no grades come, only the case marks and the saved round", async () => {
    const r = await read(await getW("?split=1"));
    expect(r.data.data).toEqual({ dealt: true });
    expect(JSON.stringify(r.data)).not.toMatch(GRADED);
    expect(JSON.stringify(r.data)).not.toContain(SCENARIOS[0]!.beats[0]!.says);
    expect(r.data.cases.items).toHaveLength(new Set(SCENARIOS.map((s) => s.id)).size);
    expect(Array.isArray(r.data.cases.progress)).toBe(true);
  });
});

describe("OSCE: the debrief stays on the server until self-assessment", () => {
  const getOsce = (q = "") => tool(appReq(`/practise/tools/osce${q}`), params({ tool: "osce" }));
  const hidden = (s: Record<string, unknown>) => "role_brief" in s || "cues" in s || "walk" in s;

  it("older app builds (no flag) still get whole stations", async () => {
    const r = await read(await getOsce());
    const stations = r.data.data.stations as Record<string, unknown>[];
    expect(stations.some(hidden)).toBe(true);
    expect(r.data.data.debriefLater).toBeUndefined();
  });

  it("with ?split=1 the stations come without the role brief, cues and walk-through", async () => {
    const r = await read(await getOsce("?split=1"));
    const stations = r.data.data.stations as Record<string, unknown>[];
    expect(stations.length).toBeGreaterThan(0);
    expect(stations.some(hidden)).toBe(false);
    expect(stations[0]).toMatchObject({ id: expect.any(String), task: expect.any(String), checklist: expect.any(Array) });
    expect(r.data.data.debriefLater).toBe(true);
    expect(r.data.cases.items.length).toBe(stations.length);
  });

  it("play osce.debrief sends one station's after-part, behind the OSCE gate", async () => {
    const whole = (await read(await getOsce())).data.data.stations as { id: string; role_brief?: string }[];
    const s = whole.find((x) => x.role_brief)!;
    const r = await read(await play(appReq("/play/osce/debrief", { body: { args: [s.id] } }), params({ game: "osce", action: "debrief" })));
    expect(r.data.kind).toBe("osce.debrief");
    expect(r.data.data).toMatchObject({ id: s.id, role_brief: s.role_brief });
    expect(r.data.data).not.toHaveProperty("checklist");
    expect((await read(await play(appReq("/play/osce/debrief", { body: { args: ["nope"] } }), params({ game: "osce", action: "debrief" })))).data.data).toBeNull();
    expect((await read(await play(appReq("/play/osce/debrief", { body: { args: [s.id, 2] } }), params({ game: "osce", action: "debrief" })))).status).toBe(400);
    G.flags.osce = "off";
    expect((await read(await play(appReq("/play/osce/debrief", { body: { args: [s.id] } }), params({ game: "osce", action: "debrief" })))).error?.code).toBe("feature_off");
  });
});

describe("Two-minute clinic: the expert side stays on the server until the answer", () => {
  const getClinic = (q = "") => tool(appReq(`/practise/tools/two-minute${q}`), params({ tool: "two-minute" }));
  const keyed = (c: Record<string, unknown>) => "expertDifferential" in c || "expertNext" in c || "lesson" in c || "diagnosis" in c || "clues" in c || "topic" in c || "objective" in c;

  it("older app builds (no flag) still get whole cases", async () => {
    const r = await read(await getClinic());
    const clinics = r.data.data.clinics as Record<string, unknown>[];
    expect(clinics.every(keyed)).toBe(true);
    expect(r.data.data.expertLater).toBeUndefined();
  });

  it("with ?split=1 the cases come as one-liners only", async () => {
    const r = await read(await getClinic("?split=1"));
    const clinics = r.data.data.clinics as Record<string, unknown>[];
    expect(clinics.length).toBeGreaterThan(100);
    expect(clinics.some(keyed)).toBe(false);
    expect(Object.keys(clinics[0]!).sort()).toEqual(["id", "line"]);
    expect(r.data.data.expertLater).toBe(true);
    expect(r.data.cases.items.length).toBe(clinics.length);
    expect(r.data.moves).toContain("clinic.expert");
  });

  it("play clinic.expert sends one case's expert side, behind the clinic switch", async () => {
    const whole = (await read(await getClinic())).data.data.clinics as { id: string; topic: string; expertNext: string; lesson: string }[];
    const c = whole[0]!;
    const go = (args: unknown[]) => play(appReq("/play/clinic/expert", { body: { args } }), params({ game: "clinic", action: "expert" }));
    const r = await read(await go([c.id]));
    expect(r.data.kind).toBe("clinic.expert");
    expect(r.data.data).toMatchObject({ id: c.id, topic: c.topic, expertNext: c.expertNext, lesson: c.lesson, expertDifferential: expect.any(Array) });
    expect(r.data.data).not.toHaveProperty("line");
    expect((await read(await go(["nope"]))).data.data).toBeNull();
    expect((await read(await go([c.id, 2]))).status).toBe(400);
    // The website page's own gate: with the learn switch off the action answers nothing.
    G.flags.learn = "off";
    expect((await read(await go([c.id]))).data.data).toBeNull();
    G.flags.learn = "unlocked";
    G.flags.two_minute_clinic = "off";
    expect((await read(await go([c.id]))).error?.code).toBe("feature_off");
  });
});

describe("records, duel, moves", () => {
  it("records go through the website's own route; its answer and its errors come back", async () => {
    const r = await read(await record(appReq("/practise/records/judgment", { body: { item_id: "x", response: 1 } }), params({ kind: "judgment" })));
    expect(r.data).toEqual({ ok: true, scored: 0.8 });
    const req = (h.sct.mock.calls[0] as unknown as [Request])[0];
    expect(await req.json()).toEqual({ item_id: "x", response: 1 });
    expect((await read(await record(appReq("/practise/records/osce", { body: {} }), params({ kind: "osce" })))).error).toMatchObject({ code: "feature_locked", message: "This isn't live yet." });
    expect((await read(await record(appReq("/practise/records/nope", { body: {} }), params({ kind: "nope" })))).status).toBe(404);
  });

  it("the duel's live door, behind the duel's gate", async () => {
    expect((await read(await duel(appReq("/practise/duel", { body: { op: "bot" } }), noParams))).data).toEqual({ kind: "match", view: { round: 0 } });
    expect((await read(await duel(appReq("/practise/duel", { body: { op: "cheat" } }), noParams))).status).toBe(400);
    G.flags.learn = "off";
    expect((await read(await duel(appReq("/practise/duel", { body: { op: "bot" } }), noParams))).error?.code).toBe("feature_off");
  });

  it("comorbid's state is replayed on the server from the seed; the league's alias is the website action", async () => {
    const setup = { seed: "seed-1234", mode: "bot", level: 1, moves: [] };
    const r = await read(await play(appReq("/play/comorbid/state", { body: { args: [setup] } }), params({ game: "comorbid", action: "state" })));
    expect(r.data.kind).toBe("comorbid.state");
    expect(r.data.data.game.seed).toBe("seed-1234");
    expect((await read(await play(appReq("/play/comorbid/state", { body: { args: [{ seed: "x" }] } }), params({ game: "comorbid", action: "state" })))).status).toBe(400);
    expect((await read(await play(appReq("/play/league/alias", { body: { args: ["Ash"] } }), params({ game: "league", action: "alias" })))).data.data).toEqual({ error: null, alias: "Ash" });
  });
});

describe("leaderboards and Exam Prep", () => {
  it("quiz board with the cohort line", async () => {
    const r = await read(await board(appReq("/leaderboards/quiz"), params({ board: "quiz" })));
    expect(r.data).toMatchObject({ board: "quiz", scope: expect.stringContaining("Cohort Two"), me: { rank: 1, total: 6 } });
    expect(r.data.rows[0]).toMatchObject({ name: "Asha R.", points: 40, me: true });
    expect((await read(await board(appReq("/leaderboards/nope"), params({ board: "nope" })))).status).toBe(404);
  });

  it("a question set goes out without answers or explanations", async () => {
    const q = [...KEY.values()][0];
    h.topicSet.mockResolvedValue({ title: "T", sets: [{ n: 1, href: "/prep/x/y?set=1", stats: { total: 1, answered: 0, right: 0, pct: null } }], set: 0, ids: [q.id], start: 0, prior: {}, saved: [], canSave: true });
    const r = await read(await prepTopic(appReq(`/prep/subjects/${q.subject}/topics/${q.topic}`), params({ subject: q.subject, topic: q.topic })));
    expect(r.data.questions[0].id).toBe(q.id);
    const text = JSON.stringify(r.data.questions);
    expect(text).not.toMatch(/"answer"|"explanation"|"correct"/);
    expect((await read(await prepTopic(appReq("/prep/subjects/nope/topics/x"), params({ subject: "nope", topic: "x" })))).status).toBe(404);
  });

  it("home, mocks and long answers", async () => {
    h.home.mockResolvedValue({ resume: null, subjects: [{ subject: "general", title: "General", optional: false, stats: { total: 10, answered: 2, right: 1, pct: 50 } }], saved: 0, wrong: 1, canSave: true });
    const r = await read(await prepHome(appReq("/prep"), noParams));
    expect(r.data.subjects[0]).toMatchObject({ id: "general", questions: 10, done: 2, best: 50 });
    expect(r.data.more.map((x: { id: string }) => x.id)).toEqual(["smart", "mock", "interview", "saved", "long"]);
    const m = await read(await prepMock(appReq("/prep/mock"), noParams));
    expect(m.data.specs.length).toBeGreaterThan(0);
    expect(m.data.specs[0]).not.toHaveProperty("source");
    expect((await read(await longHome(appReq("/prep/long"), noParams))).data.level).toBe("home");
  });
});

describe("What would you do: merged-away cases on the app's case list", () => {
  it("an answer on a removed case marks the case that kept its lesson as played", () => {
    const ctx = { student: "s1", now: Date.parse("2026-11-29T10:00:00Z"), progress: { owner: "s1", rows: [] }, history: [{ item: "wy-r008", seen: 2, ok: true, at: Date.parse("2026-11-20T10:00:00Z"), due: null }] };
    const plain = caseLibrary(SCENARIOS, (x) => x.id, ctx);
    const folded = caseLibrary(SCENARIOS, (x) => x.id, wwydContext(ctx));
    expect(plain.items.find((x) => x.id === "wy-r009")?.mark).toBe("new");
    expect(folded.items.find((x) => x.id === "wy-r009")?.mark).toBe("done");
    expect(folded.items.some((x) => x.id === "wy-r008")).toBe(false);
  });

  it("when both ids were played, the plays add up and the latest answer wins", () => {
    const ctx = { student: "s1", now: Date.parse("2026-11-29T10:00:00Z"), progress: { owner: "s1", rows: [] }, history: [
      { item: "wy-r009", seen: 1, ok: false, at: Date.parse("2026-11-10T10:00:00Z"), due: null },
      { item: "wy-g043", seen: 3, ok: true, at: Date.parse("2026-11-25T10:00:00Z"), due: null },
    ] };
    const rows = wwydContext(ctx).history;
    expect(rows).toEqual([{ item: "wy-r009", seen: 4, ok: true, at: Date.parse("2026-11-25T10:00:00Z"), due: null }]);
  });
});

