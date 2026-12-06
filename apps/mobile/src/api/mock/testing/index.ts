/**
 * The browser build's answers for the Testing Lab (GET /testing, GET
 * /testing/tools/:id and the marking posts), from a sample of the website's
 * content (testing.json: PHQ-9 and the digit span, made from
 * src/lib/testing on 6 Dec 2026). Loaded only when EXPO_PUBLIC_API_MODE is
 * "mock" (src/api/mock/server.ts), so a release build carries none of it.
 * The keys stay here, as they stay on the server. The marking is a plain
 * comparison for screenshots and tests; the real marking is the server's.
 */
import type { RawResponse } from "@/api/client";
import type { ConvertPublic, InterpretPublic, StepResult, TestingHome, TestingTool, ToolPublic } from "@/practise/testing/types";
import raw from "./testing.json";

type Key = { id: string; answer: string | number; show: string; why?: string; tol?: number };
type Case = { score: Key[]; convert: ConvertPublic; convertKeys: Key[]; interpret: InterpretPublic; interpretKeys: { id: string; text: string; ok: boolean; why: string }[]; model: string };
type Tool = { tool: ToolPublic; checks: { id: string; prompt: string; answer: string; answerText: string; why: string }[]; cases: Record<string, Case> };
const DATA = raw as unknown as Record<string, Tool>;

const ok = <T,>(data: T): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });

let marked: Record<string, boolean | null> = {};
export function resetTestingMock() {
  marked = {};
}

const PASS = "mock-pass:";
const BEFORE: Record<string, string> = { convert: "score", interpret: "convert", report: "interpret" };

function findCase(id: string): { tool: Tool; c: Case } | null {
  for (const tool of Object.values(DATA)) if (tool.cases[id]) return { tool, c: tool.cases[id]! };
  return null;
}

function keep(itemId: string, right: boolean): boolean {
  if (itemId in marked) return true;
  marked[itemId] = right;
  return false;
}

function fields(keys: Key[], given: Record<string, unknown>): StepResult {
  const rows = keys.map((k) => {
    const g = given[k.id] ?? null;
    const n = typeof g === "number" ? g : typeof g === "string" && g.trim() ? Number(g) : NaN;
    const right = typeof k.answer === "number" ? Math.abs(n - k.answer) <= (k.tol ?? 0) + 1e-9 : g === k.answer;
    return { id: k.id, label: k.id, given: (g as string | number | null) ?? null, answer: k.show, ok: right, why: k.why };
  });
  const right = rows.filter((r) => r.ok).length;
  return { right, of: rows.length, rows, passed: right === rows.length };
}

function status(tool: Tool): TestingHome["tools"][number]["status"] {
  const ids = Object.keys(tool.cases);
  const done = ids.filter((id) => ["score", "convert", "interpret", "report"].every((s) => `${id}:${s}` in marked));
  if (done.length === ids.length) return "Done";
  return ids.some((id) => Object.keys(marked).some((k) => k.startsWith(`${id}:`))) ? "Started" : null;
}

/** Answers one of the Testing Lab routes, or null. */
export function testingRoute(method: string, path: string, body: unknown): RawResponse | null {
  const seg = path.split("?")[0]!.split("/").filter(Boolean).map(decodeURIComponent);
  if (seg[0] !== "testing") return null;
  const b = (body ?? {}) as Record<string, unknown>;
  if (method === "GET" && seg.length === 1) {
    const tools = Object.values(DATA).map((t) => ({ id: t.tool.id, name: t.tool.name, short: t.tool.short, protocols: t.tool.protocols.map((p) => ({ id: p.id, title: p.title, level: p.level })), status: status(t) }));
    return ok<TestingHome>({ v: 1, tools });
  }
  if (seg[1] === "tools" && seg[2]) {
    const t = DATA[seg[2]];
    if (!t) return fail(404, "not_found", "That is not here.");
    if (method === "GET" && seg.length === 3) {
      const mine = Object.fromEntries(Object.entries(marked).filter(([k]) => k === `${t.tool.id}:admin` || t.tool.protocols.some((p) => k.startsWith(`${p.id}:`))));
      return ok<TestingTool>({ v: 1, tool: t.tool, marked: mine });
    }
    if (method === "POST" && seg[3] === "check") {
      const answers = (b.answers ?? {}) as Record<string, string>;
      const rows = t.checks.map((c) => ({ id: c.id, label: c.prompt, given: answers[c.id] ?? null, answer: c.answerText, ok: answers[c.id] === c.answer, why: c.why }));
      const right = rows.filter((r) => r.ok).length;
      const passed = right === rows.length;
      return ok<StepResult>({ right, of: rows.length, rows, passed, practice: keep(`${t.tool.id}:admin`, passed) });
    }
  }
  if (method === "POST" && seg[1] === "cases" && seg[2] && seg[3]) {
    const id = seg[2];
    const found = findCase(id);
    if (!found) return fail(404, "not_found", "That is not here.");
    const { c } = found;
    const action = seg[3];
    const step = action === "open" ? String(b.step) : action;
    const before = BEFORE[step];
    if (before && !(`${id}:${before}` in marked) && b.pass !== `${PASS}${id}:${before}`) return ok({ locked: true });
    const pass = `${PASS}${id}:${step}`;
    switch (action) {
      case "score": {
        const result = fields(c.score, (b.given ?? {}) as Record<string, unknown>);
        return ok({ result: { ...result, practice: keep(`${id}:score`, result.passed), pass }, next: c.convert });
      }
      case "convert": {
        const result = fields(c.convertKeys, (b.given ?? {}) as Record<string, unknown>);
        return ok({ result: { ...result, practice: keep(`${id}:convert`, result.passed), pass }, next: c.interpret });
      }
      case "open":
        return step === "convert" ? ok({ sheet: c.convert }) : step === "interpret" ? ok({ sheet: c.interpret }) : fail(400, "bad_request", "Check the request.");
      case "interpret": {
        const right = !!c.interpretKeys.find((o) => o.id === b.choice)?.ok;
        return ok({ ok: right, picked: b.choice, rows: c.interpretKeys, practice: keep(`${id}:interpret`, right), pass });
      }
      case "report": {
        const words = String(b.text ?? "").trim().split(/\s+/).filter(Boolean).length;
        const lines = [
          { id: "length", label: "Long enough for a report paragraph", ok: words >= 50, tip: "Aim for 80 to 180 words." },
          { id: "next", label: "Gives next steps", ok: /next|review|follow/i.test(String(b.text)), tip: "End with what should happen next." },
        ];
        const met = lines.filter((l) => l.ok).length;
        const passed = met === lines.length;
        return ok({ lines, met, of: lines.length, passed, model: c.model, flags: words < 50 ? ["Too short for a report paragraph. Aim for 80 to 180 words."] : [], practice: keep(`${id}:report`, passed) });
      }
    }
  }
  return fail(404, "not_found", "That is not here.");
}
