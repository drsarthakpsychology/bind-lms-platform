/**
 * Five wrong PINs sign the phone out, but the saves still waiting on the
 * phone (watch time, progress) are sent first, for a few seconds at most.
 */
import { mock, mockTransport } from "@/api/mock/server";
import { createSession } from "@/auth/session";
import { memoryStore } from "@/lib/storage";

beforeEach(() => mock.reset());

function make(beforeSignOut: () => Promise<void>) {
  const order: string[] = [];
  const s = createSession({
    secure: memoryStore(),
    prefs: memoryStore(),
    transport: async (r) => (order.push(r.path), mockTransport(r)),
    hash: async (t) => `h(${t})`,
    randomId: () => "id-0000000000000088",
    pinMaxTries: 5,
    lockAfterMs: 300_000,
    beforeSignOut: async () => {
      order.push("flush");
      await beforeSignOut();
    },
  });
  return { s, order };
}

describe("five wrong PINs", () => {
  it("send the waiting saves before signing out", async () => {
    const { s, order } = make(async () => undefined);
    await s.boot();
    await s.signIn("ananya@example.com", "pw");
    await s.choosePin("2580");
    s.lock();
    order.length = 0;
    for (let i = 0; i < 5; i++) await s.unlock("1111");
    expect(order).toEqual(["flush", "/auth/sign-out"]);
    expect(s.store.get().phase).toBe("visitor");
    expect(s.store.get().notice).toBe("pin_tries");
  });

  it("never wait longer than a few seconds for the saves", async () => {
    jest.useFakeTimers();
    try {
      const { s, order } = make(() => new Promise(() => undefined));
      await s.boot();
      await s.signIn("ananya@example.com", "pw");
      await s.choosePin("2580");
      s.lock();
      for (let i = 0; i < 4; i++) await s.unlock("1111");
      order.length = 0;
      const last = s.unlock("1111");
      await jest.advanceTimersByTimeAsync(5_100);
      await last;
      expect(order).toEqual(["flush", "/auth/sign-out"]);
      expect(s.store.get().phase).toBe("visitor");
    } finally {
      jest.useRealTimers();
    }
  });
});
