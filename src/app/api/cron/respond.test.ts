import { describe, expect, it, vi } from "vitest";

const { captureMessage, captureException } = vi.hoisted(() => ({ captureMessage: vi.fn(), captureException: vi.fn() }));
vi.mock("@sentry/nextjs", () => ({ captureMessage, captureException }));

import { cronAuthorized, cronCrash, cronResponse, cronStatus } from "./respond";

describe("scheduled job answers", () => {
  it("any error is HTTP 500 and goes to Sentry", async () => {
    const r = cronResponse("standing", { errors: ["league_weeks: boom"], notified: 3 });
    expect(r.status).toBe(500);
    expect(await r.json()).toMatchObject({ ok: false, task: "standing", notified: 3 });
    expect(captureMessage).toHaveBeenCalledWith(expect.stringContaining("league_weeks: boom"), expect.objectContaining({ level: "error" }));
  });
  it("a clean run is 200", async () => {
    captureMessage.mockClear();
    const r = cronResponse("monthly", { errors: [] });
    expect(r.status).toBe(200);
    expect(captureMessage).not.toHaveBeenCalled();
    expect(cronStatus(undefined)).toBe(200);
  });
  it("a crash is 500 with the exception sent", async () => {
    const r = cronCrash("x", new Error("down"));
    expect(r.status).toBe(500);
    expect(captureException).toHaveBeenCalled();
  });
});

describe("cronAuthorized (SEC-6)", () => {
  it("needs the exact bearer secret and fails closed without one", () => {
    expect(cronAuthorized("Bearer s3cret", "s3cret")).toBe(true);
    expect(cronAuthorized("Bearer s3cre", "s3cret")).toBe(false);
    expect(cronAuthorized("Bearer s3cretX", "s3cret")).toBe(false);
    expect(cronAuthorized("s3cret", "s3cret")).toBe(false);
    expect(cronAuthorized(null, "s3cret")).toBe(false);
    expect(cronAuthorized("Bearer ", "")).toBe(false);
    expect(cronAuthorized("Bearer undefined", undefined)).toBe(false);
  });
});
