import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ counted: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn(), unstable_cache: (f: unknown) => f }));
vi.mock("@/lib/auth/guards", () => {
  const me = async () => ({ id: "me", role: "admin" });
  return { requireSession: me, requireAdmin: me, requireSuperAdmin: me, isSuperAdmin: () => true };
});
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async (k: string) => (h.counted.push(k), true) }));
vi.mock("./server", () => ({ adminFacts: async () => ({}), FACTS_TAG: "f" }));
vi.mock("./student-words", () => ({ myWords: async () => ({}), adminWords: async () => ({}), markAsked: async () => ({}), takeBackWords: async () => ({}) }));

import { loadFacts, loadMyWords, loadWords, myWordsAskedAction, takeBackMyWordsAction } from "./actions";

beforeEach(() => void (h.counted = []));

it("only writes count towards the limit: opening the page is free", async () => {
  for (const read of [loadFacts, loadWords, loadMyWords]) expect((await read()).ok).toBe(true);
  expect(h.counted).toEqual([]);
  await myWordsAskedAction();
  await takeBackMyWordsAction();
  expect(h.counted).toHaveLength(2);
});
