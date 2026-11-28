import { createClient, makeFetchTransport, SLOW_JOB_TIMEOUT_MS, type RawRequest } from "@/api/client";
import { ApiFailure } from "@/api/errors";
import { adminFailLine } from "@/admin/api";

const later = () => new Date(Date.now() + 3600_000).toISOString();

describe("slow admin jobs get their own time limit (app-1, app-2)", () => {
  it("a call's own limit outlasts the transport's usual one", async () => {
    // The server takes 40ms to start; the usual limit is 10ms.
    const f = ((_u: string, init: { signal: AbortSignal }) =>
      new Promise((resolve, reject) => {
        const t = setTimeout(() => resolve({ status: 200, headers: { get: () => null }, json: async () => ({ ok: true, data: 1 }) }), 40);
        init.signal.addEventListener("abort", () => {
          clearTimeout(t);
          reject(new Error("aborted"));
        });
      })) as unknown as typeof fetch;
    const t = makeFetchTransport(f, 10, 10);
    await expect(t({ method: "POST", path: "/x", headers: {} })).rejects.toMatchObject({ code: "network", details: { timeout: true } });
    await expect(t({ method: "POST", path: "/x", headers: {}, timeoutMs: 200 })).resolves.toMatchObject({ status: 200 });
  });

  it("the client passes timeoutMs through to the transport, and only when asked", async () => {
    const seen: RawRequest[] = [];
    const api = createClient({
      transport: async (r) => {
        seen.push(r);
        return { status: 200, json: { ok: true, data: null } };
      },
      tokens: { get: () => ({ accessToken: "A", refreshToken: "R", expiresIn: 3600, expiresAt: later() }), set: () => undefined, deviceId: () => "d".repeat(16) },
    });
    await api.post("/admin/people/email", {}, { timeoutMs: SLOW_JOB_TIMEOUT_MS });
    await api.post("/admin/people/x/note", {});
    expect(seen[0]!.timeoutMs).toBe(SLOW_JOB_TIMEOUT_MS);
    expect(seen[1]!.timeoutMs).toBeUndefined();
    expect(SLOW_JOB_TIMEOUT_MS).toBeGreaterThan(200_000);
    expect(SLOW_JOB_TIMEOUT_MS).toBeLessThan(300_000);
  });

  it("a long job that ran out of time never says 'too slow, try again'", () => {
    const timedOut = new ApiFailure("network", "The connection is too slow right now. Check your internet and try again.", 0, { timeout: true });
    expect(adminFailLine(timedOut, 120_000)).toMatch(/may still finish/);
    // A quick failure keeps the server's own words.
    expect(adminFailLine(new ApiFailure("bad_request", "Pick someone first.", 400), 200)).toBe("Pick someone first.");
  });
});
