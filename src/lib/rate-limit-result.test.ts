import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const rpc = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ rpc }) }));

import { maskEmails, rateLimit, rateLimitResult } from "./rate-limit";

describe("rateLimitResult", () => {
  it("allowed / limited come from the database counter", async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null });
    expect(await rateLimitResult("k", 10)).toBe("allowed");
    rpc.mockResolvedValueOnce({ data: false, error: null });
    expect(await rateLimitResult("k", 10)).toBe("limited");
  });
  it("a missing counter is 'unavailable', not 'too many attempts'", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: "Could not find the function public.rate_limit_incr" } });
    expect(await rateLimitResult("k", 10)).toBe("unavailable");
    rpc.mockRejectedValueOnce(new Error("network"));
    expect(await rateLimitResult("k", 10)).toBe("unavailable");
  });
  it("never prints an email address from the key (SEC-6)", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    rpc.mockResolvedValueOnce({ data: null, error: { message: "down" } });
    await rateLimitResult("login:app:fail:Asha@x.org:10.0.0.1", 10);
    rpc.mockResolvedValueOnce({ data: null, error: { message: "down" } });
    await rateLimit("login:asha@x.org", 10);
    const printed = err.mock.calls.flat().join(" ");
    expect(printed).not.toMatch(/asha@x\.org/i);
    expect(printed).toContain("10.0.0.1");
    err.mockRestore();
  });
});

describe("maskEmails", () => {
  it("swaps each address for the same short hash and leaves the rest", () => {
    const a = maskEmails("login:app:fail:asha@x.org:10.0.0.1");
    expect(a).toMatch(/^login:app:fail:email#[0-9a-f]{10}:10\.0\.0\.1$/);
    expect(maskEmails("login:ASHA@x.org")).toBe(`login:${a.split(":")[3]}`);
    expect(maskEmails("media:ip:1.2.3.4")).toBe("media:ip:1.2.3.4");
  });
});
