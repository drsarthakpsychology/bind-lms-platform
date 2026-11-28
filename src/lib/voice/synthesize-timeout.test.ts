import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("synthesize provider timeouts", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
    vi.unstubAllGlobals();
  });
  it("every provider call carries a 30 second timeout", async () => {
    const { synthesize, TTS_TIMEOUT_MS } = await import("./synthesize");
    expect(TTS_TIMEOUT_MS).toBe(30_000);
    process.env.AI_ENABLED = "true";
    process.env.MIMO_TTS_URL = "https://mimo.example";
    process.env.KOKORO_API_URL = "https://kokoro.example";
    const posts: RequestInit[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: RequestInit = {}) => {
      if (init.method === "POST") posts.push(init);
      return new Response("no", { status: 500 });
    }));
    const r = await synthesize({ text: "hello", voice: "v" } as Parameters<typeof synthesize>[0]);
    expect(r.provider).toBe("fixture");
    expect(posts.length).toBeGreaterThanOrEqual(2);
    for (const p of posts) expect(p.signal).toBeInstanceOf(AbortSignal);
  });
});
