/**
 * How many database round trips the app's save taps cost (checkpoint answers,
 * the module test, a game move), and how many of them wait for each other (the
 * serial depth: what the student waits for before the reply). Same stand-in
 * Supabase server as perf.test.ts (every request answers after DELAY ms).
 *
 * Work moved after the reply (after()) still shows in `queries` but not in the
 * serial depth of the reply. Set PERF_OUT=<file> to write the table there.
 */
import { writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ getAll: () => [], get: () => undefined, set: () => undefined }),
}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, revalidatePath: () => undefined, revalidateTag: () => undefined, updateTag: () => undefined }));
// after() outside a request: run the task once the reply is out (as on Vercel), so it is not counted in the reply's wait.
const pending = vi.hoisted(() => ({ tasks: [] as (() => unknown)[] }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (t: () => unknown) => void pending.tasks.push(t) }));

import { installFakeSupabase, type Harness } from "@/lib/app-api/perf-harness";
import { DEVICE, STUDENT_ID, profileRow } from "@/lib/app-api/test-kit";
import { MODULES } from "@/lib/study";
import { checkpointQuestions, checkpoints } from "@/lib/study/checkpoints";
import { testSection } from "@/lib/study/plan";
import { splitSection } from "@/lib/study/chunk";
import { mcqKey } from "@/lib/study/test-grade";

const URL_ = "http://sb.perf.test";
const DELAY = 15;
// A real signed token, made in beforeAll (the guard checks the signature locally).
let STUDENT = "";

const m = MODULES.find((x) => testSection(x) && checkpoints(x).some((cp) => checkpointQuestions(x, cp).mcq.length > 1))!;
const cp = checkpoints(m).find((c) => checkpointQuestions(m, c).mcq.length > 1)!;
const cpPicks = Object.fromEntries(checkpointQuestions(m, cp).mcq.map((q) => [mcqKey(cp.key, q), q.answer]));
const testPicks = Object.fromEntries(splitSection(testSection(m)!).mcq.map((q) => [mcqKey(m.id, q), q.answer]));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Mod = { POST: (req: Request, ctx: { params: Promise<any> }) => Promise<Response> };
type Case = { name: string; path: string; mod: () => Promise<Mod>; params: Record<string, string>; body: unknown; /** Most round trips one after another before the reply (warm). */ maxDepth: number };

const CASES: Case[] = [
  {
    name: "checkpoint answers",
    path: `/study/modules/${m.id}/checkpoints/${cp.n}/answers`,
    mod: () => import("./study/modules/[moduleId]/checkpoints/[n]/answers/route"),
    params: { moduleId: m.id, n: String(cp.n) },
    body: { picks: cpPicks },
    maxDepth: 4,
  },
  { name: "module test", path: `/study/modules/${m.id}/test`, mod: () => import("./study/modules/[moduleId]/test/route"), params: { moduleId: m.id }, body: { picks: testPicks }, maxDepth: 8 }, // 8: the save re-reads the row so a save in between is kept, and one learn_events row records the sitting
  { name: "play sort/load (read)", path: "/play/sort/load", mod: () => import("./play/[game]/[action]/route"), params: { game: "sort", action: "load" }, body: { args: [{ mode: "daily", tier: "basic" }] }, maxDepth: 5 },
  { name: "play blitz/start (write)", path: "/play/blitz/start", mod: () => import("./play/[game]/[action]/route"), params: { game: "blitz", action: "start" }, body: { args: [{}] }, maxDepth: 4 },
];

let h: Harness;
type Row = { name: string; status: number; q: number; d: number; after: number; ms: number; waves: string };
const results: Row[] = [];

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = URL_;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  h = installFakeSupabase({
    url: URL_,
    delayMs: DELAY,
    user: { id: STUDENT_ID, email: "asha@example.com" },
    rpc: { rate_limit_incr: true },
    rows: {
      profiles: [profileRow()],
      app_devices: [{ id: "d1", user_id: STUDENT_ID, device_id: DEVICE, name: "Pixel", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: new Date().toISOString() }],
      feature_flags: ["learn"].map((key) => ({ key, status: "unlocked" })),
      learn_progress: [{ user_id: STUDENT_ID, state: null, xp: 0, updated_at: new Date().toISOString() }],
    },
  });
  STUDENT = await h.token(STUDENT_ID, "asha@example.com");
});

afterAll(() => {
  h.restore();
  if (process.env.PERF_OUT) {
    const line = (r: Row) => `| ${r.name} | ${r.status} | ${r.q} | ${r.d} | ${r.after} | ${r.ms} | ${r.waves} |`;
    writeFileSync(process.env.PERF_OUT, ["| route | status | queries before reply | serial | after reply | warm ms | waves |", "|---|---|---|---|---|---|---|", ...results.map(line)].join("\n") + "\n");
  }
});

function waves(): string {
  const by = new Map<number, string[]>();
  for (const x of h.hits) by.set(x.depth, [...(by.get(x.depth) ?? []), x.table]);
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([d, t]) => `${d}: ${t.join(" ")}`).join(" / ");
}

async function once(c: Case) {
  const { POST } = await c.mod();
  const req = new Request(`http://test.local/api/app/v1${c.path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${STUDENT}`, "x-app-device-id": DEVICE, "x-app-platform": "android", "content-type": "application/json" },
    body: JSON.stringify(c.body),
  });
  h.reset();
  pending.tasks.splice(0);
  const t = performance.now();
  const res = await POST(req, { params: Promise.resolve(c.params) });
  const ms = Math.round(performance.now() - t);
  const body = await res.text();
  const q = h.hits.length;
  const d = h.serialDepth();
  const w = waves();
  for (const task of pending.tasks.splice(0)) await task();
  return { status: res.status, q, d, ms, after: h.hits.length - q, waves: w, body };
}

describe("app API save round trips", () => {
  for (const c of CASES) {
    it(c.name, async () => {
      vi.resetModules();
      await once(c);
      const warm = await once(c);
      results.push({ name: c.name, status: warm.status, q: warm.q, d: warm.d, after: warm.after, ms: warm.ms, waves: warm.waves });
      expect(warm.status, warm.body.slice(0, 300)).toBeLessThan(500);
      expect(warm.d, warm.waves).toBeLessThanOrEqual(c.maxDepth);
    }, 90_000);
  }
});
