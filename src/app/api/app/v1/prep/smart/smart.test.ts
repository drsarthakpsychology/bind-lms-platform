import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { appReq, noParams, params, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({
  state: null as unknown,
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

  it("plays a lesson: checks on the server, then pays from receipts", async () => {
    const r = await read(await play(appReq(`/prep/smart/play/${lesson.id}`), P));
    expect(r.status).toBe(200);
    expect(JSON.stringify(r.data)).not.toMatch(/"answer"|"student"|"clinician"/);
    const receipts: string[] = [];
    for (const it of lesson.items) {
      const c = await read(await check(appReq(`/prep/smart/play/${lesson.id}/check`, { method: "POST", body: { item: it.id, answer: rightAnswer(it) } }), P));
      expect(c.data.correct).toBe(true);
      expect(c.data.student).toBe(it.student);
      receipts.push(c.data.receipt);
    }
    expect(h.recorded.flatMap((x) => x.answers)).toHaveLength(lesson.items.length);
    const f = await read(await finish(appReq(`/prep/smart/play/${lesson.id}/finish`, { method: "POST", body: { receipts } }), P));
    expect(f.status).toBe(200);
    expect(f.data.payout.stars).toBe(3);
    expect(f.data.payout.xp).toBeGreaterThan(0);
    expect((h.state as { lessons: Record<string, { stars: number }> }).lessons[lesson.id]!.stars).toBe(3);
  });

  it("refuses a forged receipt and an unknown lesson", async () => {
    expect((await read(await finish(appReq(`/prep/smart/play/${lesson.id}/finish`, { method: "POST", body: { receipts: ["eyJrIjoibGVzc29uIn0.forged"] } }), P))).status).toBe(400);
    expect((await read(await play(appReq("/prep/smart/play/nope"), params({ lesson: "nope" })))).status).toBe(404);
  });

  it("review with nothing due is an empty list", async () => {
    const r = await read(await play(appReq("/prep/smart/play/review"), params({ lesson: "review" })));
    expect(r.data).toMatchObject({ id: "review", mode: "review", items: [] });
  });
});

describe("coach", () => {
  it("asks without naming the answer, checks, teaches again when wrong, and pays at the end", async () => {
    const r = await read(await coach(appReq("/prep/smart/coach?domain=psychopathology"), noParams));
    expect(r.status).toBe(200);
    expect(r.data.domain).toBe("psychopathology");
    const ask = r.data.steps.find((s: { kind: string }) => s.kind === "ask");
    expect(ask.format).toBe("pick-term");
    // The ticket is sealed: the phone cannot read which option is right.
    expect(Buffer.from(ask.ticket, "base64url").toString("latin1")).not.toMatch(/"c":/);
    const tk = unseal<{ c: string; o: string[] }>(ask.ticket)!;
    const right = String(tk.o.indexOf(tk.c));
    const wrong = String((tk.o.indexOf(tk.c) + 1) % tk.o.length);
    const bad = await read(await coachCheck(appReq("/prep/smart/coach/check", { method: "POST", body: { ticket: ask.ticket, pick: wrong } }), noParams));
    expect(bad.data.correct).toBe(false);
    expect(bad.data.picked).not.toBeNull();
    expect(bad.data.again.map((s: { kind: string }) => s.kind)).toEqual(["teach", "ask"]);
    const good = await read(await coachCheck(appReq("/prep/smart/coach/check", { method: "POST", body: { ticket: bad.data.again[1].ticket, pick: String(unseal<{ c: string; o: string[] }>(bad.data.again[1].ticket)!.o.indexOf(tk.c)) } }), noParams));
    expect(good.data.correct).toBe(true);
    expect(right).not.toBe(wrong);
    const f = await read(await coachFinish(appReq("/prep/smart/coach/finish", { method: "POST", body: { domain: "psychopathology", receipts: [bad.data.receipt, good.data.receipt] } }), noParams));
    expect(f.status).toBe(200);
    expect(f.data.changed).toHaveLength(1);
    expect(h.saves.length).toBeGreaterThanOrEqual(3);
  });

  it("a ticket from another student is refused", async () => {
    const r = await read(await coach(appReq("/prep/smart/coach"), noParams));
    const ask = r.data.steps.find((s: { kind: string }) => s.kind === "ask");
    const tampered = ask.ticket.slice(0, -4) + (ask.ticket.endsWith("AAAA") ? "BBBB" : "AAAA");
    expect((await read(await coachCheck(appReq("/prep/smart/coach/check", { method: "POST", body: { ticket: tampered, pick: "0" } }), noParams))).status).toBe(400);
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
