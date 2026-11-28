import { beforeEach, describe, expect, it, vi } from "vitest";

/** The voice call token: consulting-room gate, 10 a minute per student, and no internal error text in the reply. */
const h = vi.hoisted(() => ({ gates: [] as unknown[], deny: false, limits: [] as [string, number][], limited: false, session: null as null | Record<string, unknown>, mintFails: false }));

vi.mock("@/lib/auth/api-guard", () => ({
  requireStudentApi: async (g: unknown) => {
    h.gates.push(g);
    return h.deny ? { ok: false, response: Response.json({ error: "This isn't part of your access." }, { status: 403 }) } : { ok: true, profile: { id: "student-1", role: "student" } };
  },
}));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async (k: string, n: number) => (h.limits.push([k, n]), !h.limited) }));
vi.mock("@/lib/livekit/token", () => ({
  createLiveKitToken: async () => {
    if (h.mintFails) throw new Error("LIVEKIT_API_SECRET missing at wss://internal-host");
    return "tok";
  },
  liveKitWsUrl: () => "wss://lk.example",
}));
vi.mock("@/lib/supabase/server", () => {
  const chain: Record<string, unknown> = {};
  Object.assign(chain, { select: () => chain, eq: () => chain, maybeSingle: async () => ({ data: h.session, error: null }) });
  return { createClient: async () => ({ from: () => chain }), createAdminClient: () => ({ from: () => chain }) };
});

import { POST } from "./route";

const SID = "11111111-1111-4111-8111-111111111111";
const call = () => POST(new Request("http://x/api/livekit/token", { method: "POST", body: JSON.stringify({ sessionId: SID }) }));

beforeEach(() => {
  h.gates = [];
  h.deny = false;
  h.limits = [];
  h.limited = false;
  h.session = { id: SID, case_id: null, status: "active" };
  h.mintFails = false;
});

describe("POST /api/livekit/token", () => {
  it("uses the consulting room's gate", async () => {
    h.deny = true;
    expect((await call()).status).toBe(403);
    expect(h.gates).toEqual([{ path: "/practice/consulting-room", flag: "consulting_room" }]);
    expect(h.limits).toEqual([]);
  });

  it("is limited to 10 a minute per student", async () => {
    h.limited = true;
    expect((await call()).status).toBe(429);
    expect(h.limits).toEqual([["livekit:student-1", 10]]);
  });

  it("gives a token for the student's active session", async () => {
    const r = await call();
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ token: "tok", room: SID });
  });

  it("keeps the internal error out of the reply", async () => {
    h.mintFails = true;
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const r = await call();
    expect(r.status).toBe(500);
    const text = JSON.stringify(await r.json());
    expect(text).not.toMatch(/SECRET|internal-host/);
  });
});
