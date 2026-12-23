import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { appReq, noParams, params, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({
  state: null as unknown,
  stamp: "2026-12-15T00:00:00.000Z" as string | null,
  saves: [] as unknown[],
  recorded: [] as { tool: string; answers: { item: string; correct: boolean | null }[] }[],
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => ({ ...(await import("@/lib/app-api/test-guard")).flagsMock(), getFeatureStatus: async () => "locked" }));
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/app/(dashboard)/study/actions", () => ({
  loadLearnState: async () => ({ ...(h.state as object), owner: "x" }),
  saveLearnState: async (s: unknown) => {
    h.saves.push(s);
    h.state = s;
    return { ok: true };
  },
}));
/**
 * The learn_progress row as the real conditional writer sees it
 * (updateLearnStateChecked). Every read and write waits a turn, so two
 * requests sent together really interleave.
 */
const turn = () => new Promise((r) => setTimeout(r, 0));
vi.mock("@/lib/app-api/learn-db", async () => {
  const { updateLearnStateChecked } = await import("@/lib/learn/save-state");
  let n = 0;
  const db = {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (await turn(), { data: { state: h.state, updated_at: h.stamp }, error: null }) }) }),
      insert: async () => ({ error: { code: "23505" } }),
      update: (vals: { state: unknown }) => {
        let want: string | null | undefined;
        const chain = {
          eq: (col: string, v: string) => ((col === "updated_at" ? (want = v) : undefined), chain),
          is: (_c: string, v: null) => ((want = v), chain),
          select: async () => {
            await turn();
            if (want !== h.stamp) return { data: [], error: null };
            h.state = vals.state;
            h.stamp = `2026-12-15T00:00:${String(++n % 60).padStart(2, "0")}.${String(n).padStart(3, "0")}Z`;
            h.saves.push(vals.state);
            return { data: [{ user_id: "x" }], error: null };
          },
        };
        return chain;
      },
    }),
  };
  return {
    changeMyLearnState: async (change: (s: import("@/lib/learn/engine").LearnState) => import("@/lib/learn/engine").LearnState) => {
      const r = await updateLearnStateChecked(db, "11111111-1111-4111-8111-111111111111", change);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    },
  };
});
vi.mock("@/lib/history/server", () => ({
  order: async (_u: string, _t: string, ids: string[]) => ids,
  recordHistory: async (_u: string, tool: string, answers: { item: string; correct: boolean | null }[]) => {
    h.recorded.push({ tool, answers });
    return true;
  },
}));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { emptyState } from "@/lib/learn/engine";
import { UNITS } from "@/lib/learn/content";
import type { Item } from "@/lib/learn/types";
import { gradeItem, itemView, secretOrder, unseal } from "@/lib/app-api/smart";
import { verify as verifyReceipt } from "@/lib/games/token";
import { GET as more } from "./more/route";
import { GET as quizzes, PUT as setGoal } from "./quizzes/route";
import { GET as revise } from "./revise/route";
import { GET as coach } from "./coach/route";
import { POST as coachCheck } from "./coach/check/route";
import { POST as coachFinish } from "./coach/finish/route";
import { GET as play } from "./play/[lesson]/route";
import { POST as check } from "./play/[lesson]/check/route";
import { POST as finish } from "./play/[lesson]/finish/route";

const lesson = UNITS[0]!.lessons[0]!;
const P = params({ lesson: lesson.id });

/** The answer that is right, worked out from the server's own order (what a test may do; the phone cannot). */
function rightAnswer(it: Item) {
  switch (it.kind) {
    case "mcq":
      return { kind: "mcq", option: secretOrder(it.id, "o", it.options.length).indexOf(it.answer) };
    case "tf":
      return { kind: "tf", value: it.answer };
    case "match": {
      const p = secretOrder(it.id, "r", it.pairs.length);
      return { kind: "match", pairs: Object.fromEntries(it.pairs.map((_, i) => [String(i), p.indexOf(i)])) };
    }
    case "order": {
      const p = secretOrder(it.id, "s", it.steps.length);
      return { kind: "order", order: it.steps.map((_, at) => p.indexOf(at)) };
    }
    case "sort": {
      const p = secretOrder(it.id, "i", it.items.length);
      return { kind: "sort", placed: Object.fromEntries(p.map((orig, k) => [String(k), it.items[orig]![1]])) };
    }
  }
}

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  h.state = emptyState();
  h.stamp = "2026-12-15T00:00:00.000Z";
  h.saves = [];
  h.recorded = [];
});

describe("answer protection", () => {
  it("no question goes out with its key", () => {
    for (const u of UNITS)
      for (const l of u.lessons)
        for (const it of l.items) {
          const v = itemView(it) as Record<string, unknown>;
          expect(v).not.toHaveProperty("answer");
          expect(v).not.toHaveProperty("student");
          expect(v).not.toHaveProperty("clinician");
          expect(JSON.stringify(v)).not.toMatch(/"pairs"|"answer"/);
          const right = rightAnswer(it);
          expect(gradeItem(it, right as never)?.correct).toBe(true);
        }
  });
  it("a sorting question says which group each line belongs to, and one wrong line is still a miss", () => {
    const it = UNITS.flatMap((u) => u.lessons.flatMap((l) => l.items)).find((x) => x.kind === "sort")!;
    const right = rightAnswer(it) as { kind: "sort"; placed: Record<string, 0 | 1> };
    expect(gradeItem(it, right as never)?.groups).toEqual(right.placed);
    const oneWrong = { ...right, placed: { ...right.placed, "0": right.placed["0"] === 0 ? 1 : 0 } };
    expect(gradeItem(it, oneWrong as never)).toMatchObject({ correct: false, groups: right.placed });
  });
  it("a wrong answer is wrong", () => {
    const it = lesson.items.find((x) => x.kind === "mcq" || x.kind === "tf")!;
    const wrong = it.kind === "tf" ? { kind: "tf", value: !it.answer } : { kind: "mcq", option: (secretOrder(it.id, "o", (it as { options: string[] }).options.length).indexOf((it as { answer: number }).answer) + 1) % (it as { options: string[] }).options.length };
    expect(gradeItem(it, wrong as never)?.correct).toBe(false);
  });
});

describe("quiz path and lesson play", () => {
  it("lists the path and changes the daily goal", async () => {
    const r = await read(await quizzes(appReq("/prep/smart/quizzes"), noParams));
    expect(r.status).toBe(200);
    expect(r.data.units).toHaveLength(UNITS.length);
    expect(r.data.next).toBe(lesson.id);
    const g = await read(await setGoal(appReq("/prep/smart/quizzes", { method: "PUT", body: { dailyGoal: 60 } }), noParams));
    expect(g.data.dailyGoal).toBe(60);
    expect((await read(await setGoal(appReq("/prep/smart/quizzes", { method: "PUT", body: { dailyGoal: 7 } }), noParams))).status).toBe(400);
  });

  async function start(id = lesson.id) {
    const r = await read(await play(appReq(`/prep/smart/play/${id}`), params({ lesson: id })));
    return r.data as { run: string; items: { id: string }[] };
  }
  const checkOne = async (run: string, item: Item, answer: unknown, id = lesson.id) =>
    (await read(await check(appReq(`/prep/smart/play/${id}/check`, { method: "POST", body: { run, item: item.id, answer } }), params({ lesson: id })))).data as { correct: boolean; student: string; receipt: string };
  const finishWith = async (run: string, receipts: string[], id = lesson.id) => read(await finish(appReq(`/prep/smart/play/${id}/finish`, { method: "POST", body: { run, receipts } }), params({ lesson: id })));
  const xp = () => (h.state as { xp: number }).xp;

  it("plays a lesson: checks on the server, then pays once from receipts", async () => {
    const r = await read(await play(appReq(`/prep/smart/play/${lesson.id}`), P));
    expect(r.status).toBe(200);
    expect(typeof r.data.run).toBe("string");
    expect(JSON.stringify(r.data.items)).not.toMatch(/"answer"|"student"|"clinician"/);
    const receipts: string[] = [];
    for (const it of lesson.items) {
      const c = await checkOne(r.data.run, it, rightAnswer(it));
      expect(c.correct).toBe(true);
      expect(c.student).toBe(it.student);
      receipts.push(c.receipt);
    }
    expect(h.recorded.flatMap((x) => x.answers)).toHaveLength(lesson.items.length);
    const f = await finishWith(r.data.run, receipts);
    expect(f.status).toBe(200);
    expect(f.data.payout.stars).toBe(3);
    expect(f.data.payout.xp).toBeGreaterThan(0);
    expect((h.state as { lessons: Record<string, { stars: number }> }).lessons[lesson.id]!.stars).toBe(3);
    // The same finish again pays nothing.
    const before = xp();
    const again = await finishWith(r.data.run, receipts);
    expect(again.status).toBe(409);
    expect(xp()).toBe(before);
  });

  it("a second check of an item is never a first try, and writes no answer history", async () => {
    const { run } = await start();
    const it = lesson.items.find((x) => x.kind === "tf" || x.kind === "mcq")!;
    const wrong = it.kind === "tf" ? { kind: "tf", value: !it.answer } : { kind: "mcq", option: (secretOrder(it.id, "o", (it as { options: string[] }).options.length).indexOf((it as { answer: number }).answer) + 1) % (it as { options: string[] }).options.length };
    const first = await checkOne(run, it, wrong);
    const second = await checkOne(run, it, rightAnswer(it));
    expect(first.correct).toBe(false);
    expect(second.correct).toBe(true);
    expect(h.recorded.flatMap((x) => x.answers)).toEqual([{ item: it.id, correct: false }]);
    // Cherry-picking: the right second check in place of the wrong first one is refused.
    const rest: string[] = [];
    for (const x of lesson.items) if (x.id !== it.id) rest.push((await checkOne(run, x, rightAnswer(x))).receipt);
    const before = xp();
    expect((await finishWith(run, [second.receipt, ...rest])).status).toBe(400);
    expect(xp()).toBe(before);
    // With every receipt, the wrong first try counts.
    const ok = await finishWith(run, [first.receipt, second.receipt, ...rest]);
    expect(ok.status).toBe(200);
    expect(ok.data.payout.stars).toBeLessThan(3);
  });

  it("refuses a round with a question left out, a receipt from another run, and a forged one", async () => {
    const a = await start();
    const b = await start();
    const ra = await checkOne(a.run, lesson.items[0]!, rightAnswer(lesson.items[0]!));
    const others: string[] = [];
    for (const x of lesson.items.slice(1)) others.push((await checkOne(b.run, x, rightAnswer(x))).receipt);
    expect((await finishWith(b.run, others)).status).toBe(400);
    expect((await finishWith(b.run, [ra.receipt, ...others])).status).toBe(400);
    expect((await finishWith(a.run, ["eyJrIjoibGVzc29uIn0.forged"])).status).toBe(400);
    expect((await read(await play(appReq("/prep/smart/play/nope"), params({ lesson: "nope" })))).status).toBe(404);
  });

  it("review with nothing due is an empty list, and grades only questions that are due", async () => {
    const r = await read(await play(appReq("/prep/smart/play/review"), params({ lesson: "review" })));
    expect(r.data).toMatchObject({ id: "review", mode: "review", items: [] });
    const it = lesson.items[0]!;
    h.state = { ...emptyState(), srs: { [it.id]: { box: 1, due: "2020-01-01" } } };
    const due = await start("review");
    expect(due.items.map((x) => x.id)).toEqual([it.id]);
    // No longer due by the time of the check: refused.
    h.state = { ...emptyState(), srs: { [it.id]: { box: 2, due: "2999-01-01" } } };
    expect((await read(await check(appReq("/prep/smart/play/review/check", { method: "POST", body: { run: due.run, item: it.id, answer: rightAnswer(it) } }), params({ lesson: "review" })))).status).toBe(400);
  });
});

describe("coach", () => {
  type Ask = { kind: "ask"; ticket: string; reason: string };
  const tick = (t: string) => unseal<{ c: string; o: string[] }>(t)!;
  const ask = async (ticket: string, pick: string) => read(await coachCheck(appReq("/prep/smart/coach/check", { method: "POST", body: { ticket, pick } }), noParams));
  const coachFin = async (body: unknown) => read(await coachFinish(appReq("/prep/smart/coach/finish", { method: "POST", body }), noParams));

  it("asks without naming the answer, checks each ticket once, gives a second chance, and pays once", async () => {
    const r = await read(await coach(appReq("/prep/smart/coach?domain=psychopathology"), noParams));
    expect(r.status).toBe(200);
    expect(r.data.domain).toBe("psychopathology");
    const asks = (r.data.steps as { kind: string }[]).filter((s): s is Ask => s.kind === "ask");
    expect(asks.length).toBeGreaterThan(1);
    // The ticket is sealed: the phone cannot read which option is right.
    expect(Buffer.from(asks[0]!.ticket, "base64url").toString("latin1")).not.toMatch(/"c":/);
    const receipts: string[] = [];
    // First ask wrong on purpose.
    const t0 = tick(asks[0]!.ticket);
    const bad = await ask(asks[0]!.ticket, String((t0.o.indexOf(t0.c) + 1) % t0.o.length));
    expect(bad.data.correct).toBe(false);
    expect(bad.data.picked).not.toBeNull();
    expect(bad.data.again.map((s: { kind: string }) => s.kind)).toEqual(["teach", "ask"]);
    receipts.push(bad.data.receipt);
    // The same ticket again is refused (no picking after seeing the answer).
    expect((await ask(asks[0]!.ticket, String(t0.o.indexOf(t0.c)))).status).toBe(409);
    const second = tick(bad.data.again[1].ticket);
    const good = await ask(bad.data.again[1].ticket, String(second.o.indexOf(second.c)));
    expect(good.data.correct).toBe(true);
    receipts.push(good.data.receipt);
    const rest: string[] = [];
    for (const a of asks.slice(1)) {
      const t = tick(a.ticket);
      rest.push((await ask(a.ticket, String(t.o.indexOf(t.c)))).data.receipt);
    }
    // Dropping the wrong first answer and sending the second chance in its place is refused.
    const before = (h.state as { xp: number }).xp;
    expect((await coachFin({ domain: "psychopathology", run: r.data.run, receipts: [good.data.receipt, ...rest] })).status).toBe(400);
    expect((h.state as { xp: number }).xp).toBe(before);
    const f = await coachFin({ domain: "psychopathology", run: r.data.run, receipts: [...receipts, ...rest] });
    expect(f.status).toBe(200);
    expect(f.data.changed).toHaveLength(asks.length);
    const paid = (h.state as { xp: number }).xp;
    expect(paid).toBeGreaterThan(before);
    // Replayed: refused, and no XP.
    expect((await coachFin({ domain: "psychopathology", run: r.data.run, receipts: [...receipts, ...rest] })).status).toBe(409);
    expect((h.state as { xp: number }).xp).toBe(paid);
  });

  it("a tampered ticket or run is refused", async () => {
    const r = await read(await coach(appReq("/prep/smart/coach"), noParams));
    const a = (r.data.steps as { kind: string }[]).find((s): s is Ask => s.kind === "ask")!;
    const tampered = a.ticket.slice(0, -4) + (a.ticket.endsWith("AAAA") ? "BBBB" : "AAAA");
    expect((await ask(tampered, "0")).status).toBe(400);
    expect((await coachFin({ domain: "all", run: "nope", receipts: ["x"] })).status).toBe(400);
  });
});

describe("used runs and checks hold until they expire", () => {
  const lessonP = params({ lesson: lesson.id });
  const startRun = async () => (await read(await play(appReq(`/prep/smart/play/${lesson.id}`), lessonP))).data as { run: string };
  const checkReq = (run: string, it: Item) => check(appReq(`/prep/smart/play/${lesson.id}/check`, { method: "POST", body: { run, item: it.id, answer: rightAnswer(it) } }), lessonP);
  const full = (n: number, until: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`L:x${i}:y`, until]));

  it("a full list refuses new checks instead of forgetting live ones; expired ones make room", async () => {
    const { run } = await startRun();
    h.state = { ...emptyState(), usedTickets: full(3000, Date.now() + 3600_000) };
    const r = await read(await checkReq(run, lesson.items[0]!));
    expect(r.status).toBe(429);
    expect(r.error?.message).toBe("Too many tries at once. Try again later.");
    expect(Object.keys((h.state as { usedTickets: object }).usedTickets)).toHaveLength(3000);
    h.state = { ...emptyState(), usedTickets: full(3000, Date.now() - 1000) };
    const ok = await read(await checkReq(run, lesson.items[0]!));
    expect(ok.status).toBe(200);
    expect(Object.keys((h.state as { usedTickets: object }).usedTickets)).toHaveLength(1);
  });

  it("a full paid-run list refuses the finish (no XP)", async () => {
    const { run } = await startRun();
    const receipts: string[] = [];
    for (const it of lesson.items) receipts.push((await read(await checkReq(run, it))).data.receipt);
    h.state = { ...(h.state as object), usedRuns: Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`r${i}`, Date.now() + 3600_000])) };
    const before = (h.state as { xp: number }).xp;
    const f = await read(await finish(appReq(`/prep/smart/play/${lesson.id}/finish`, { method: "POST", body: { run, receipts } }), lessonP));
    expect(f.status).toBe(429);
    expect((h.state as { xp: number }).xp).toBe(before);
  });

  it("two checks of one item at the same moment: one first try, one not", async () => {
    const { run } = await startRun();
    const it = lesson.items[0]!;
    const [a, b] = await Promise.all([checkReq(run, it).then(read), checkReq(run, it).then(read)]);
    expect([a.status, b.status]).toEqual([200, 200]);
    const firsts = [a, b].map((x) => (verifyReceipt(x.data.receipt) as { f: boolean }).f);
    expect(firsts.filter(Boolean)).toHaveLength(1);
    expect(h.recorded.flatMap((x) => x.answers)).toHaveLength(1);
  });

  it("two finishes at the same moment pay once", async () => {
    const { run } = await startRun();
    const receipts: string[] = [];
    for (const it of lesson.items) receipts.push((await read(await checkReq(run, it))).data.receipt);
    const before = (h.state as { xp: number }).xp;
    const fin = () => finish(appReq(`/prep/smart/play/${lesson.id}/finish`, { method: "POST", body: { run, receipts } }), lessonP).then(read);
    const [a, b] = await Promise.all([fin(), fin()]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    const paid = (a.status === 200 ? a : b).data.payout.xp as number;
    expect((h.state as { xp: number }).xp).toBe(before + paid);
  });

  it("two checks of one coach ticket at the same moment: one counts, one is refused", async () => {
    const r = await read(await coach(appReq("/prep/smart/coach"), noParams));
    const a = (r.data.steps as { kind: string; ticket?: string }[]).find((x) => x.kind === "ask")!;
    const t = unseal<{ c: string; o: string[] }>(a.ticket)!;
    const go = () => coachCheck(appReq("/prep/smart/coach/check", { method: "POST", body: { ticket: a.ticket, pick: String(t.o.indexOf(t.c)) } }), noParams).then(read);
    const [x, y] = await Promise.all([go(), go()]);
    expect([x.status, y.status].sort()).toEqual([200, 409]);
  });
});

describe("revise and more", () => {
  it("a new student has nothing to revise yet; more says so", async () => {
    const r = await read(await revise(appReq("/prep/smart/revise"), noParams));
    expect(r.status).toBe(200);
    expect(r.data.status).toBe("new");
    const m = await read(await more(appReq("/prep/smart/more"), noParams));
    expect(m.data).toMatchObject({ v: 1, revise: 0, coachPct: 0, nextLesson: { id: lesson.id } });
  });

  it("missed questions come back as a review item that opens the app's own review", async () => {
    const it = lesson.items[0]!;
    h.state = { ...emptyState(), xp: 30, answered: 1, srs: { [it.id]: { box: 1, due: "2020-01-01" } }, history: { "2026-12-14": 30 } };
    const r = await read(await revise(appReq("/prep/smart/revise"), noParams));
    const rev = r.data.today.find((x: { kind: string }) => x.kind === "review");
    expect(rev?.open).toEqual({ screen: "review" });
  });

  it("needs a sign-in, and the learn switch", async () => {
    expect((await read(await more(appReq("/prep/smart/more", { token: null }), noParams))).error?.code).toBe("unauthenticated");
    G.flags = { ...(G.flags as object), learn: "locked" } as never;
    expect((await read(await more(appReq("/prep/smart/more"), noParams))).status).toBe(403);
  });
});
