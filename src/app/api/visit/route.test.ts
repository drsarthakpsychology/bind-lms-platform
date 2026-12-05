import { beforeEach, describe, expect, it, vi } from "vitest";

/** /api/visit: the reply waits only for the sign-in check; the slice is trimmed and stored after the reply, as before. */
const h = vi.hoisted(() => ({
  after: [] as (() => unknown)[],
  session: { status: "ok", profile: { id: "stu", role: "student" } } as { status: string; profile?: { id: string; role: string } },
  overlaps: [] as { left_at: string }[],
  inserts: [] as Record<string, unknown>[],
  db: 0,
}));

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (f: () => unknown) => void h.after.push(f) }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => h.session }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: async () => (h.db++, "allowed") }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => {
      h.db++;
      const q: Record<string, unknown> = {};
      for (const k of ["select", "eq", "lt", "gte", "gt", "order"]) q[k] = () => q;
      q.limit = async () => ({ data: h.overlaps, error: null });
      q.insert = async (row: Record<string, unknown>) => (h.inserts.push(row), { error: null });
      return q;
    },
  }),
}));

import { POST } from "./route";

const minuteAgo = () => new Date(Date.now() - 120_000).toISOString();
const send = (body: unknown) => POST(new Request("http://x/api/visit", { method: "POST", body: JSON.stringify(body) }));

beforeEach(() => {
  h.after = [];
  h.session = { status: "ok", profile: { id: "stu", role: "student" } };
  h.overlaps = [];
  h.inserts = [];
  h.db = 0;
});

describe("POST /api/visit", () => {
  it("answers 204 without touching the database, then stores the same slice after the reply", async () => {
    const enteredAt = minuteAgo();
    const r = await send({ path: "/study?x=1", enteredAt, seconds: 60 });
    expect(r.status).toBe(204);
    expect(h.db).toBe(0);
    for (const t of h.after) await t();
    expect(h.inserts).toEqual([{ user_id: "stu", path: "/study", entered_at: new Date(enteredAt).toISOString(), left_at: new Date(Date.parse(enteredAt) + 60_000).toISOString(), duration_seconds: 60 }]);
  });

  it("still trims time already stored", async () => {
    const enteredAt = minuteAgo();
    h.overlaps = [{ left_at: new Date(Date.parse(enteredAt) + 30_000).toISOString() }];
    await send({ path: "/study", enteredAt, seconds: 60 });
    for (const t of h.after) await t();
    expect(h.inserts[0]).toMatchObject({ duration_seconds: 30, entered_at: new Date(Date.parse(enteredAt) + 30_000).toISOString() });
  });

  it("ignores staff and signed-out pings, refuses bad bodies, and limits a flood", async () => {
    h.session = { status: "ok", profile: { id: "adm", role: "admin" } };
    expect((await send({ path: "/x", enteredAt: minuteAgo(), seconds: 60 })).status).toBe(204);
    h.session = { status: "unauthenticated" };
    expect((await send({ path: "/x", enteredAt: minuteAgo(), seconds: 60 })).status).toBe(204);
    h.session = { status: "ok", profile: { id: "flood", role: "student" } };
    expect((await send({ path: "x", enteredAt: minuteAgo(), seconds: 60 })).status).toBe(400);
    const codes: number[] = [];
    for (let i = 0; i < 13; i++) codes.push((await send({ path: "/x", enteredAt: minuteAgo(), seconds: 60 })).status);
    expect(codes.slice(0, 12).every((c) => c === 204)).toBe(true);
    expect(codes[12]).toBe(429);
    expect(h.after).toHaveLength(12);
  });
});
