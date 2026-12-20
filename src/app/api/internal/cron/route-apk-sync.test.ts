import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureMessage: vi.fn(), captureException: vi.fn() }));
const jobs = vi.hoisted(() => ({ names: [] as string[] }));
vi.mock("@/lib/jobs/runs", () => ({
  trackJob: vi.fn(async (name: string, run: () => Promise<Response>) => {
    jobs.names.push(name);
    return run();
  }),
}));
const sync = vi.hoisted(() => ({ report: { action: "copied", errors: [] as string[] } as Record<string, unknown> }));
vi.mock("@/lib/app-download/android", () => ({ syncAndroidApk: vi.fn(async () => sync.report) }));
vi.mock("@/lib/app-download/r2-store", () => ({ r2ApkStore: {} }));

import { GET } from "./route";

const call = () => GET(new Request("https://x.test/api/internal/cron?task=apk-sync", { headers: { authorization: "Bearer s3cret" } }));

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", "s3cret");
  jobs.names = [];
});

describe("internal cron: apk-sync", () => {
  it("runs the copy inside the job record and answers 200 when it worked", async () => {
    sync.report = { action: "copied", tag: "android-40", errors: [] };
    const r = await call();
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ ok: true, task: "apk-sync", action: "copied", tag: "android-40" });
    expect(jobs.names).toEqual(["internal:apk-sync"]);
  });

  it("answers 500 when the copy was refused, so the run shows as failed", async () => {
    sync.report = { action: "skipped", errors: ["android-41: APK sha256 does not match; not published"] };
    expect((await call()).status).toBe(500);
  });

  it("needs the secret", async () => {
    const r = await GET(new Request("https://x.test/api/internal/cron?task=apk-sync"));
    expect(r.status).toBe(401);
  });
});
