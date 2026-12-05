import { beforeEach, describe, expect, it, vi } from "vitest";

/** Media tokens: 60 a minute per student, and a wide per-address cap so a classroom on one wifi is not blocked. */
const STEP = 25;
const h = vi.hoisted(() => ({
  limits: [] as [string, number][],
  limited: [] as string[],
  access: { ok: false } as { ok: boolean; profile?: unknown; courseId?: string },
  media: null as unknown,
  minted: [] as unknown[],
}));
const wait = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), STEP));

vi.mock("@/lib/media/same-origin", () => ({ isSameOrigin: () => true }));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => ({ id: "student-1", role: "student" }) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async (k: string, n: number) => (h.limits.push([k, n]), wait(!h.limited.includes(k))) }));
vi.mock("@/lib/enrollment", () => ({ canAccessLesson: async () => wait(h.access) }));
vi.mock("@/lib/media/playback", () => ({ playbackMedia: async () => wait(h.media) }));
vi.mock("@/lib/media/stream-token", () => ({ mintStreamToken: (x: unknown) => (h.minted.push(x), "t") }));

import { POST } from "./route";

const call = () => POST(new Request("http://x/api/media/playback", { method: "POST", headers: { "x-forwarded-for": "10.0.0.1" }, body: JSON.stringify({ lessonId: "l1" }) }));

beforeEach(() => {
  h.limits = [];
  h.limited = [];
  h.access = { ok: false };
  h.media = null;
  h.minted = [];
});

describe("POST /api/media/playback rate limits", () => {
  it("keeps 60 a minute per student and allows 600 a minute per network address", async () => {
    const r = await call();
    // Not enrolled: the lesson check still refuses after the limits.
    expect(r.status).toBe(403);
    expect(h.limits).toEqual([
      ["media:student-1", 60],
      ["media:ip:10.0.0.1", 600],
    ]);
    expect(h.minted).toEqual([]);
  });

  it("refuses an over-limit student or address with 429 and mints nothing, even when enrolled", async () => {
    h.access = { ok: true, profile: { id: "student-1" }, courseId: "c1" };
    h.media = { ok: true, mediaType: "hls", resumeSeconds: 0 };
    h.limited = ["media:student-1"];
    expect((await call()).status).toBe(429);
    h.limited = ["media:ip:10.0.0.1"];
    expect((await call()).status).toBe(429);
    expect(h.minted).toEqual([]);
  });

  it("an enrolled student gets the same token reply, after one wait instead of four", async () => {
    h.access = { ok: true, profile: { id: "student-1" }, courseId: "c1" };
    h.media = { ok: true, mediaType: "hls", resumeSeconds: 42 };
    const t = performance.now();
    const r = await call();
    expect(performance.now() - t).toBeLessThan(STEP * 2);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ token: "t", streamUrl: "/api/media/stream/l1", mediaType: "hls", expiresIn: 300, resumeSeconds: 42 });
    expect(h.minted).toEqual([{ userId: "student-1", lessonId: "l1", courseId: "c1" }]);
  });

  it("a lesson without media answers 404 only to an enrolled student", async () => {
    h.media = { ok: false, status: 404, error: "This lesson has no media." };
    expect((await call()).status).toBe(403);
    h.access = { ok: true, profile: { id: "student-1" }, courseId: "c1" };
    expect((await call()).status).toBe(404);
  });
});
