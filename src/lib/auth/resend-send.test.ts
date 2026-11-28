import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RESEND_TIMEOUT_MS, sendResendEmail } from "./roster";
import { isQuotaStop } from "@/lib/email/pace";

/** The one Resend sender: timeout, idempotency key, provider status. */
describe("sendResendEmail", () => {
  const env = { ...process.env };
  beforeEach(() => {
    process.env.RESEND_API_KEY = "test-key";
    delete process.env.VERCEL_ENV;
  });
  afterEach(() => {
    process.env = { ...env };
    vi.unstubAllGlobals();
  });

  it("gives up after 15 seconds and sends the idempotency key", async () => {
    const calls: RequestInit[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: RequestInit) => {
      calls.push(init);
      return new Response(JSON.stringify({ id: "m1" }), { status: 200 });
    }));
    const r = await sendResendEmail("a@x.co", "Hi", "text", undefined, undefined, { idempotencyKey: "email-sends/row-1" });
    expect(r).toMatchObject({ ok: true, id: "m1", status: 200 });
    expect(RESEND_TIMEOUT_MS).toBe(15_000);
    expect(calls[0].signal).toBeInstanceOf(AbortSignal);
    expect((calls[0].headers as Record<string, string>)["Idempotency-Key"]).toBe("email-sends/row-1");
  });

  it("sends no idempotency header when none is given", async () => {
    const calls: RequestInit[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: RequestInit) => {
      calls.push(init);
      return new Response(JSON.stringify({ id: "m2" }), { status: 200 });
    }));
    await sendResendEmail("a@x.co", "Hi", "text");
    expect((calls[0].headers as Record<string, string>)["Idempotency-Key"]).toBeUndefined();
  });

  it("reports a timeout in plain words (safe to retry)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" });
    }));
    const r = await sendResendEmail("a@x.co", "Hi", "text");
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/^Timed out/);
    expect(isQuotaStop(r)).toBe(false);
  });

  it("does not retry a used-up daily allowance and marks it as a stop by status", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ name: "daily_quota_exceeded", message: "You have reached your daily email sending quota." }), { status: 429 }));
    vi.stubGlobal("fetch", f);
    const r = await sendResendEmail("a@x.co", "Hi", "text");
    expect(f).toHaveBeenCalledTimes(1);
    expect(r).toMatchObject({ ok: false, status: 429, code: "daily_quota_exceeded" });
    expect(isQuotaStop(r)).toBe(true);
  });

  it("treats a 429 with unknown words as a stop (after one retry)", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ message: "Slow down" }), { status: 429 }));
    vi.stubGlobal("fetch", f);
    const r = await sendResendEmail("a@x.co", "Hi", "text");
    expect(f).toHaveBeenCalledTimes(2);
    expect(isQuotaStop(r)).toBe(true);
    // The words alone would not have said so.
    expect(isQuotaStop(r.error)).toBe(false);
  });

  it("monthly allowance used up is a stop", () => {
    expect(isQuotaStop({ ok: false, status: 429, code: "monthly_quota_exceeded", error: "x" })).toBe(true);
    expect(isQuotaStop({ ok: false, status: 422, error: "Invalid `to` field." })).toBe(false);
    expect(isQuotaStop({ ok: true, status: 200 })).toBe(false);
  });
});
