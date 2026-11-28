import { describe, expect, it, vi } from "vitest";

/** Media tokens: 60 a minute per student, and a wide per-address cap so a classroom on one wifi is not blocked. */
const h = vi.hoisted(() => ({ limits: [] as [string, number][] }));

vi.mock("@/lib/media/same-origin", () => ({ isSameOrigin: () => true }));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => ({ id: "student-1", role: "student" }) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async (k: string, n: number) => (h.limits.push([k, n]), true) }));
vi.mock("@/lib/enrollment", () => ({ canAccessLesson: async () => ({ ok: false }) }));
vi.mock("@/lib/media/playback", () => ({ playbackMedia: async () => null }));
vi.mock("@/lib/media/stream-token", () => ({ mintStreamToken: async () => "t" }));

import { POST } from "./route";

describe("POST /api/media/playback rate limits", () => {
  it("keeps 60 a minute per student and allows 600 a minute per network address", async () => {
    const r = await POST(new Request("http://x/api/media/playback", { method: "POST", headers: { "x-forwarded-for": "10.0.0.1" }, body: JSON.stringify({ lessonId: "l1" }) }));
    // Not enrolled: the lesson check still refuses after the limits.
    expect(r.status).toBe(403);
    expect(h.limits).toEqual([
      ["media:student-1", 60],
      ["media:ip:10.0.0.1", 600],
    ]);
  });
});
