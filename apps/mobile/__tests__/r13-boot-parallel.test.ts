import { mock, mockTransport } from "@/api/mock/server";
import { createSession } from "@/auth/session";
import { memoryStore, type KeyValue } from "@/lib/storage";

/** A store whose reads take a while, counting how many run at once. */
function slow(base: KeyValue, seen: { now: number; most: number }): KeyValue {
  return {
    ...base,
    get: async (k: string) => {
      seen.now += 1;
      seen.most = Math.max(seen.most, seen.now);
      await new Promise((r) => setTimeout(r, 5));
      seen.now -= 1;
      return base.get(k);
    },
  };
}

beforeEach(() => mock.reset());

describe("boot reads the keystore side by side", () => {
  it("a signed-in cold start reads together and still asks for the PIN with the saved name", async () => {
    let n = 0;
    const secure = memoryStore();
    const prefs = memoryStore();
    const deps = { prefs, transport: mockTransport, hash: async (t: string) => `h(${t})`, randomId: () => `id-${String(++n).padStart(16, "0")}`, pinMaxTries: 5, lockAfterMs: 300_000, onSignedOut: jest.fn() };
    const first = createSession({ ...deps, secure });
    await first.boot();
    await first.signIn("ananya@example.com", "pw");
    await first.choosePin("2580");

    const seen = { now: 0, most: 0 };
    const again = createSession({ ...deps, secure: slow(secure, seen), prefs: slow(prefs, seen) });
    await again.boot();
    expect(again.store.get().phase).toBe("locked");
    expect(again.store.get().me?.name).toBeTruthy();
    expect(again.store.get().triesLeft).toBe(5);
    expect(seen.most).toBeGreaterThanOrEqual(2);
  });
});
