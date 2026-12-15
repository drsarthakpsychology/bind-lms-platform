import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { appReq, noParams, params, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({ state: null as unknown, load: vi.fn(), save: vi.fn(), saveRun: vi.fn(), saveProgress: vi.fn(), classTotals: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/app/(dashboard)/study/actions", () => ({ loadLearnState: h.load, saveLearnState: h.save }));
vi.mock("@/lib/lab/runs-server", async (orig) => ({ ...(await orig<typeof import("@/lib/lab/runs-server")>()), saveRun: h.saveRun, saveProgress: h.saveProgress, classTotals: h.classTotals }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { LAB_XP, normalise, type LearnState } from "@/lib/learn/engine";
import type { Planned, TrialRow } from "@/lib/lab/practical";
import { STROOP } from "@/lib/lab/practicals/stroop";
import { GET as home } from "./route";
import { GET as spec } from "./[id]/practical/route";
import { POST as run } from "./[id]/practical/run/route";
import { POST as design } from "./[id]/practical/design/route";
import { POST as stage } from "./[id]/practical/stage/route";
import { POST as step } from "./[id]/practical/step/route";
import { POST as report } from "./[id]/practical/report/route";
import { GET as klass } from "./[id]/practical/class/route";
import { POST as check } from "./[id]/check/route";
import { POST as classicRun } from "./[id]/run/route";
import { POST as reflect } from "./[id]/reflect/route";

const state = () => h.state as LearnState;
const ID = "stroop";
const p = params({ id: ID });
const uuid = () => "6f1c2b3a-4d5e-4f60-8a7b-9c0d1e2f3a4b".replace(/^.{8}/, Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0"));

/** A careful participant: every answer right, slower on clash trials. */
function rowsFor(plan: Planned[]): TrialRow[] {
  return plan.map((t) => ({ c: t.c, b: t.b, ...(t.p ? { p: true } : {}), rt: t.c === "clash" ? 720 : 610, ok: true, r: t.answer }));
}

async function post(fn: typeof run, path: string, body: unknown) {
  return read(await fn(appReq(`/lab/${ID}/practical/${path}`, { body }), p));
}

async function timedRun() {
  const s = await read(await spec(appReq(`/lab/${ID}/practical`), p));
  return post(run, "run", { run: { id: uuid(), mode: "timed", variant: "colour", input: "touch", device: "phone", trials: rowsFor(s.data.spec.plans.colour.plan) } });
}

/** Jump the stored run to a stage (the stages before it are tested on their own). */
function atStage(n: number) {
  const prac = state().lab.stroop.practical!;
  h.state = { ...state(), lab: { ...state().lab, stroop: { ...state().lab.stroop, practical: { ...prac, stage: n } } } };
}

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  G.flags = { learn: "unlocked", lab: "unlocked" };
  h.state = normalise(null);
  h.load.mockReset().mockImplementation(async () => ({ ...(h.state as object), owner: "x" }));
  h.save.mockReset().mockImplementation(async (s: unknown) => ((h.state = s), { ok: true, clamped: false }));
  h.saveRun.mockReset().mockResolvedValue({ stored: true });
  h.saveProgress.mockReset().mockResolvedValue({ stored: true });
  h.classTotals.mockReset().mockResolvedValue(null);
});

describe("GET /lab", () => {
  it("older builds get the twelve experiments only; builds with practicals also get the two practical-only ones", async () => {
    const old = await read(await home(appReq("/lab"), noParams));
    expect(old.data.practicals).toBeUndefined();
    expect(old.data.experiments.some((e: { id: string }) => e.id === "reaction-time")).toBe(false);
    const fresh = await read(await home(appReq("/lab?practicals=1"), noParams));
    expect(fresh.data.practicals).toEqual(expect.arrayContaining(["stroop", "reaction-time", "signal-detection", "serial-position", "muller-lyer"]));
    const rt = fresh.data.experiments.find((e: { id: string }) => e.id === "reaction-time");
    expect(rt.review).toEqual([]);
    expect(rt.refs).toEqual([]);
  });

  it("digit span and change detection are listed as practicals only for builds that run every task kind", async () => {
    const one = await read(await home(appReq("/lab?practicals=1"), noParams));
    expect(one.data.practicals).toEqual(["stroop", "reaction-time", "signal-detection", "serial-position", "muller-lyer"]);
    const two = await read(await home(appReq("/lab?practicals=2"), noParams));
    expect(two.data.practicals).toEqual(["stroop", "reaction-time", "signal-detection", "serial-position", "muller-lyer", "digit-span", "change-detection"]);
    expect(two.data.experiments.some((e: { id: string }) => e.id === "reaction-time")).toBe(true);
  });

  it("an older build can still save digit span and change detection through the older route", async () => {
    const w = await read(await classicRun(appReq("/lab/digit-span/run", { body: { numbers: { forward: 6, backward: 4 } } }), params({ id: "digit-span" })));
    expect(w.ok).toBe(true);
    expect(w.data.record.result).toEqual({ forward: 6, backward: 4 });
    const c = await read(await classicRun(appReq("/lab/change-detection/run", { body: { numbers: { k: 3.1, k2: 2, k4: 3.1 } } }), params({ id: "change-detection" })));
    expect(c.ok).toBe(true);
  });
});

describe("Lab practical", () => {
  it("sends the task and questions without any answer key, reason or model answer", async () => {
    const r = await read(await spec(appReq(`/lab/${ID}/practical`), p));
    expect(r.ok).toBe(true);
    expect(r.data.run).toBeNull();
    const text = JSON.stringify(r.data.spec.design);
    expect(text).not.toContain(STROOP.design.design.why);
    expect(text).not.toContain(STROOP.design.hypothesis.model);
    expect(text).not.toContain('"answer"');
    expect(text).not.toContain('"ok"');
    expect(r.data.spec.plans.colour.plan.length).toBeGreaterThan(40);
    expect(r.data.spec.plans.shape.plan[0].stim.t).toBe("shape");
    expect(r.data.spec.classSpec.sample).toBeUndefined();
    expect((await read(await spec(appReq("/lab/schedules/practical"), params({ id: "schedules" })))).error?.code).toBe("not_found");
    const span = await read(await spec(appReq("/lab/digit-span/practical"), params({ id: "digit-span" })));
    expect(span.data.spec.kind).toBe("span");
    expect(span.data.spec.plans.default.plan[0].stim.t).toBe("digits");
    const cd = await read(await spec(appReq("/lab/change-detection/practical"), params({ id: "change-detection" })));
    expect(cd.data.spec.kind).toBe("change");
    expect(cd.data.spec.plans.default.plan[0].stim.t).toBe("squares");
  });

  it("works the summary out on the server, records the run as the website does, and keeps it in lab_runs", async () => {
    const r = await timedRun();
    expect(r.ok).toBe(true);
    expect(r.data.run.summary.usable).toBe(true);
    expect(r.data.run.summary.measures.effect).toBe(110);
    expect(r.data.run.stage).toBe(1);
    expect(state().lab.stroop.practical).toMatchObject({ mode: "timed", variant: "colour", input: "touch", device: "phone", stage: 1 });
    expect(state().xp).toBe(LAB_XP.firstRun);
    expect(h.saveRun).toHaveBeenCalledTimes(1);
    // The statistics steps go out without their answers.
    const steps = r.data.run.stats.steps;
    expect(steps[0]).toMatchObject({ done: false, answer: null, working: null, hints: [] });
  });

  it("makes sample data on the server and pays nothing for it, then pays a first real run in full", async () => {
    const s = await post(run, "run", { run: { id: uuid(), mode: "sample", trials: [{ c: "match", b: 0, rt: 1, ok: true }] } });
    expect(s.data.run.mode).toBe("sample");
    expect(s.data.run.summary.conditions[0].n).toBe(20);
    expect(state().xp).toBe(0);
    await timedRun();
    expect(state().xp).toBe(LAB_XP.firstRun);
  });

  it("refuses a run that is not a real one", async () => {
    expect((await post(run, "run", { run: { id: "not-a-uuid", mode: "timed", trials: [{ c: "match", b: 0, rt: 600, ok: true }] } })).error?.code).toBe("bad_request");
    expect((await post(run, "run", { run: { id: uuid(), mode: "timed", trials: [] } })).error?.code).toBe("bad_request");
  });

  it("marks the design stage here; only the first answer to a part counts", async () => {
    expect((await post(design, "design", { part: "design", pick: 0 })).error?.code).toBe("conflict");
    await timedRun();
    const wrong = (STROOP.design.iv.answer + 1) % STROOP.design.iv.options.length;
    const a = await post(design, "design", { part: "iv", pick: wrong });
    expect(a.data.reveal).toMatchObject({ right: false, answer: STROOP.design.iv.answer, why: STROOP.design.iv.why });
    const again = await post(design, "design", { part: "iv", pick: STROOP.design.iv.answer });
    expect(again.data.reveal.right).toBe(false);
    await post(design, "design", { part: "design", pick: STROOP.design.design.answer });
    await post(design, "design", { part: "dv", pick: STROOP.design.dv.answer });
    const ok = STROOP.design.controls.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
    expect((await post(design, "design", { part: "controls", picks: ok })).data.reveal.right).toBe(true);
    const hyp = await post(design, "design", { part: "hypothesis", text: "Reaction time will be slower on clash trials." });
    expect(hyp.data.reveal).toMatchObject({ right: true, missing: [], model: STROOP.design.hypothesis.model });
    expect(hyp.data.run).toMatchObject({ stage: 2, design: { right: 4, total: 5 } });
    expect(h.saveProgress).toHaveBeenCalledWith(expect.any(String), expect.any(String), { design: { right: 4, total: 5 } });
  });

  it("opens the stages in order and walks the statistics one step at a time, answers only once earned", async () => {
    await timedRun();
    expect((await post(stage, "stage", { stage: 3 })).error?.code).toBe("conflict");
    atStage(2);
    expect((await post(stage, "stage", { stage: 4 })).error?.code).toBe("conflict");
    expect((await post(stage, "stage", { stage: 3 })).data.run.stage).toBe(3);
    const cls = await read(await klass(appReq(`/lab/${ID}/practical/class`), p));
    expect(cls.data.view.source).toBe("sample");
    expect(cls.data.place.counted).toBe(true);
    expect((await post(step, "step", { step: "d1", answer: "1" })).error?.code).toBe("conflict");
    expect((await post(stage, "stage", { stage: 4 })).data.run.stage).toBe(4);

    const steps = STROOP.stats(state().lab.stroop.practical as never).steps;
    expect((await post(step, "step", { step: steps[1].id, answer: "1" })).error?.code).toBe("conflict");
    const wrong = await post(step, "step", { step: steps[0].id, answer: "99999" });
    expect(wrong.data.result).toBe("wrong");
    expect(wrong.data.run.stats.steps[0].working).toBeNull();
    const hint = await post(step, "step", { step: steps[0].id, hint: true });
    expect(hint.data.run.stats.steps[0].hints).toEqual([steps[0].hints[0]]);
    let last;
    for (const s of steps) {
      const answer = s.kind === "number" ? s.answer.toFixed(s.dp) : s.answer;
      last = await post(step, "step", { step: s.id, answer });
      expect(last.data.result).toBe("right");
    }
    expect(last!.data.run.stage).toBe(5);
    expect(last!.data.run.stats.score).toMatchObject({ right: steps.length, total: steps.length, hints: 1 });
    expect(last!.data.run.stats.steps[0].working).toBe(steps[0].working);
  });

  it("checks the report here; an empty report earns nothing, a real one earns once", async () => {
    await timedRun();
    const empty = { aim: "", method: "", results: "", discussion: "" };
    expect((await post(report, "report", { text: empty })).error?.code).toBe("conflict");
    atStage(5);
    const xp = state().xp;
    const r0 = await post(report, "report", { text: empty });
    expect(r0.data.grade.met).toBe(0);
    expect(state().xp).toBe(xp);
    const text = { ...empty, discussion: "The hypothesis was supported. One limitation is the small number of trials on one phone, which limits what this can tell us about people in general." };
    const r1 = await post(report, "report", { text });
    expect(r1.data.grade.met).toBeGreaterThan(0);
    expect(state().xp).toBe(xp + LAB_XP.reflect);
    await post(report, "report", { text });
    expect(state().xp).toBe(xp + LAB_XP.reflect);
    expect(h.saveProgress).toHaveBeenLastCalledWith(expect.any(String), expect.any(String), { report: { met: r1.data.grade.met, total: r1.data.grade.total, text } });
  });

  it("lets the check questions of a practical-only experiment be marked", async () => {
    h.state = normalise({ lab: { "reaction-time": { runs: 1, first: "2026-12-01", last: "2026-12-01", result: {}, check: null, recheck: { step: 0, due: "2026-12-04" }, reflected: false } } });
    const r = await read(await check(appReq("/lab/reaction-time/check", { body: { answers: [0, 0, 0, 0] } }), params({ id: "reaction-time" })));
    expect(r.error?.code === "bad_request" || r.ok).toBe(true);
    expect(r.error?.code).not.toBe("not_found");
  });

  it("older builds get exactly the answers they got before, even for a student with a practical", async () => {
    await timedRun();
    const r = state().lab.stroop;
    // main's recordOut, field for field and in its order.
    const before = { runs: r.runs, last: r.last, result: r.result, check: r.check, recheckDue: r.check ? r.recheck.due : null, reflected: r.reflected };
    const old = await read(await home(appReq("/lab"), noParams));
    expect(JSON.stringify(old.data.records.stroop)).toBe(JSON.stringify(before));
    expect(Object.keys(old.data)).toEqual(["v", "today", "experiments", "data", "records"]);
    const c = await read(await check(appReq(`/lab/${ID}/check`, { body: { answers: [0, 0, 0] } }), p));
    if (c.ok) expect(Object.keys(c.data.record)).toEqual(Object.keys(before));
    const w = await read(await classicRun(appReq(`/lab/${ID}/run`, { body: { numbers: { effect: 1 } } }), p));
    expect(Object.keys(w.data.record)).toEqual(Object.keys(before));
    const fresh = await read(await home(appReq("/lab?practicals=1"), noParams));
    expect(fresh.data.records.stroop.stage).toBe(1);
  });

  it("a run sent twice is kept once, with its later stages", async () => {
    const s = await read(await spec(appReq(`/lab/${ID}/practical`), p));
    const body = { run: { id: uuid(), mode: "timed", variant: "colour", input: "touch", device: "phone", trials: rowsFor(s.data.spec.plans.colour.plan) } };
    await post(run, "run", body);
    await post(design, "design", { part: "design", pick: STROOP.design.design.answer });
    const xp = state().xp;
    const again = await post(run, "run", body);
    expect(again.ok).toBe(true);
    expect(state().lab.stroop.runs).toBe(1);
    expect(state().xp).toBe(xp);
    expect(again.data.run.designDone.design).toBeTruthy();
  });

  it("the two practical-only experiments pay for writing only through a checked report; older ones are unchanged", async () => {
    const rec = { runs: 1, first: "2026-12-01", last: "2026-12-01", result: {}, check: null, recheck: { step: 0, due: "2026-12-04" }, reflected: false };
    h.state = normalise({ lab: { "reaction-time": rec, stroop: rec } });
    expect((await read(await reflect(appReq("/lab/reaction-time/reflect", { body: {} }), params({ id: "reaction-time" })))).error?.code).toBe("conflict");
    expect((await read(await reflect(appReq("/lab/stroop/reflect", { body: {} }), p))).data.record.reflected).toBe(true);
  });
});
