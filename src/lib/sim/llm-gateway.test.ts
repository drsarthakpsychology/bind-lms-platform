import { afterEach, describe, expect, it, vi } from "vitest";
import { GROQ_TIMEOUT_MS, callGroq } from "./llm-gateway";

describe("callGroq", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
    vi.unstubAllGlobals();
  });
  it("gives up after 20 seconds", async () => {
    process.env.GROQ_API_KEY = "k";
    const calls: RequestInit[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: RequestInit) => {
      calls.push(init);
      return new Response(JSON.stringify({ choices: [{ message: { content: "hi" } }] }), { status: 200 });
    }));
    expect(await callGroq("p")).toBe("hi");
    expect(GROQ_TIMEOUT_MS).toBe(20_000);
    expect(calls[0].signal).toBeInstanceOf(AbortSignal);
  });
});
