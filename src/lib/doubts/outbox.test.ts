// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { flush, keep, readKept, type KeptDoubt } from "./outbox";

const d = (clientId: string, owner = "me"): KeptDoubt => ({ clientId, owner, title: "Why?", body: "", place: { at: "notes", page: "M", path: "/study/m01/s1" } });

beforeEach(() => window.localStorage.clear());

describe("doubts kept for weak internet", () => {
  it("keeps each once, sends it once, and then forgets it", async () => {
    keep(d("a"));
    keep(d("a"));
    expect(readKept()).toHaveLength(1);
    const send = vi.fn(async () => ({ error: null }));
    const [one, two] = await Promise.all([flush("me", send), flush("me", send)]);
    expect([one, two]).toEqual([1, 1]);
    expect(send).toHaveBeenCalledTimes(1);
    expect(readKept()).toEqual([]);
  });
  it("keeps it when the internet or the rate limit says not now", async () => {
    keep(d("a"));
    expect(await flush("me", async () => Promise.reject(new Error("offline")))).toBe(0);
    expect(await flush("me", async () => ({ error: "Slow down a moment and try again." }))).toBe(0);
    expect(readKept()).toHaveLength(1);
  });
  it("never sends another account's words", async () => {
    keep(d("a", "someone-else"));
    const send = vi.fn(async () => ({ error: null }));
    await flush("me", send);
    expect(send).not.toHaveBeenCalled();
    expect(readKept()).toEqual([]);
  });
});
