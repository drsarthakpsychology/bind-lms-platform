import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
const loadClock = vi.fn();
const db = { error: null as unknown };

vi.mock("server-only", () => ({}));
vi.mock("@/lib/media/r2", () => ({
  GetObjectCommand: class {
    constructor(public input: unknown) {}
  },
  makeR2Client: () => ({ send }),
}));
vi.mock("@/lib/ops/clock", () => ({ loadClock: () => loadClock() }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => ({ select: () => ({ limit: async () => ({ error: db.error }) }) }),
    storage: { from: () => ({ list: async () => ({ data: [] }) }) },
  }),
}));

const named = (name: string, message = "") => Object.assign(new Error(message), { name });

/** A fresh copy each time, so no answer is kept from the test before. */
async function load() {
  vi.resetModules();
  const { GET } = await import("./route");
  return async () => {
    const res = await GET();
    return { code: res.status, text: await res.clone().text(), body: await res.json() };
  };
}

beforeEach(() => {
  vi.stubEnv("R2_BUCKET_NAME", "secret-bucket");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  send.mockReset().mockRejectedValue(named("NoSuchKey"));
  loadClock.mockReset().mockResolvedValue({ state: "ok", lastAt: "2026-12-28T00:00:00Z" });
  db.error = null;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/health", () => {
  it("says all is well", async () => {
    const r = await (await load())();
    expect(r.code).toBe(200);
    expect(r.body).toMatchObject({ status: "ok", checks: { database: "ok", storage: "ok" }, lectureFiles: "ok", reminderClock: "ok" });
  });

  it("names a dead lecture store apart, stays green, and leaks nothing", async () => {
    send.mockRejectedValue(named("NoSuchBucket", "secret-bucket at account 123"));
    const r = await (await load())();
    expect(r.code).toBe(200);
    expect(r.body).toMatchObject({ status: "ok", lectureFiles: "error" });
    expect(r.text).not.toMatch(/secret-bucket|123|NoSuch/);
  });

  it("a stopped or missing clock is an error, an unread one is unknown, and neither turns it red", async () => {
    for (const [state, word] of [["late", "error"], ["off", "error"], ["unknown", "unknown"]] as const) {
      loadClock.mockResolvedValue({ state, lastAt: null });
      const r = await (await load())();
      expect(r.code).toBe(200);
      expect(r.body).toMatchObject({ status: "ok", reminderClock: word });
      expect(r.text).not.toContain("lastAt");
    }
    loadClock.mockRejectedValue(new Error("no key"));
    expect((await (await load())()).body.reminderClock).toBe("unknown");
  });

  it("still turns red for the database", async () => {
    db.error = { message: "down" };
    const r = await (await load())();
    expect(r.code).toBe(503);
    expect(r.body).toMatchObject({ status: "degraded", checks: { database: "error" }, lectureFiles: "ok" });
  });

  it("asks once a minute and gives each question a time limit", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const get = await load();
    await Promise.all([get(), get()]);
    await get();
    expect(send).toHaveBeenCalledTimes(1);
    expect(loadClock).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]![1].abortSignal).toBeInstanceOf(AbortSignal);
    vi.setSystemTime(Date.now() + 60_000);
    await get();
    expect(send).toHaveBeenCalledTimes(2);
  });
});
