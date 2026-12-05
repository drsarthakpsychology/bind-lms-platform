import { beforeEach, describe, expect, it, vi } from "vitest";

/** Role-play thread poll: the rate limit and the read run together; the reply is unchanged. */
const STEP = 25;
const h = vi.hoisted(() => ({ allowed: true, rows: [] as unknown[] }));
const wait = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), STEP));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/api-guard", () => ({ requireStudentApi: async () => ({ ok: true, profile: { id: "stu" } }) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => wait(h.allowed) }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => {
      const q: Record<string, unknown> = {};
      for (const k of ["select", "eq", "order"]) q[k] = () => q;
      q.limit = async () => wait({ data: h.rows, error: null });
      return q;
    },
  }),
}));

import { GET } from "./route";

const SID = "11111111-1111-4111-8111-111111111111";
const poll = (sid = SID) => GET(new Request(`http://x/api/practice/roleplay/messages?sessionId=${sid}`));

beforeEach(() => {
  h.allowed = true;
  h.rows = [{ id: "m1", sender_id: "stu", content: "hi", created_at: "2026-12-01T00:00:00Z" }];
});

describe("GET /api/practice/roleplay/messages", () => {
  it("answers the thread after one wait", async () => {
    const t = performance.now();
    const r = await poll();
    expect(performance.now() - t).toBeLessThan(STEP * 2);
    expect(await r.json()).toEqual({ messages: h.rows });
  });

  it("an over-limit poll gets only the 429, and a bad id a 400", async () => {
    h.allowed = false;
    const r = await poll();
    expect(r.status).toBe(429);
    expect(await r.json()).toEqual({ error: "slow down" });
    expect((await poll("nope")).status).toBe(400);
  });
});
