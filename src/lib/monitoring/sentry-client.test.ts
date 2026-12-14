import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sentry = {
  init: vi.fn(),
  getClient: vi.fn(() => undefined),
  captureException: vi.fn(),
  captureRouterTransitionStart: vi.fn(),
};
let imported = 0;
vi.mock("@sentry/nextjs", () => {
  imported += 1;
  return sentry;
});

beforeEach(() => {
  vi.resetModules();
  imported = 0;
  for (const f of Object.values(sentry)) f.mockClear();
});

describe("error reporting loads only when switched on", () => {
  it("without a DSN nothing is downloaded and reporting is a quiet no-op", async () => {
    const m = await import("./sentry-client");
    await expect(m.loadSentry(undefined)).resolves.toBeNull();
    expect(m.loadedSentry()).toBeNull();
    expect(imported).toBe(0);
    expect(sentry.init).not.toHaveBeenCalled();
  });

  it("with a DSN it loads once, starts once, and hands the page-change hook the same copy", async () => {
    const m = await import("./sentry-client");
    const a = await m.loadSentry("https://dsn.example/1");
    const b = await m.loadSentry("https://dsn.example/1");
    expect(a).toBe(b);
    expect(sentry.init).toHaveBeenCalledTimes(1);
    expect(sentry.init.mock.calls[0][0]).toMatchObject({ dsn: "https://dsn.example/1", tracesSampleRate: 0.1 });
    expect(m.loadedSentry()).toBe(a);
  });

  it("drops the noisy, expected errors", async () => {
    const m = await import("./sentry-client");
    await m.loadSentry("https://dsn.example/1");
    const { beforeSend } = sentry.init.mock.calls[0][0] as { beforeSend: (e: unknown) => unknown };
    expect(beforeSend({ exception: { values: [{ value: "AbortError: stop" }] } })).toBeNull();
    const real = { exception: { values: [{ value: "Cannot read x" }] } };
    expect(beforeSend(real)).toBe(real);
  });

  it("the client start file and the error screens never import Sentry themselves", () => {
    const root = join(__dirname, "..", "..");
    for (const f of ["instrumentation-client.ts", "app/error.tsx", "app/global-error.tsx", "app/(dashboard)/error.tsx", "app/(dashboard)/admin/error.tsx"]) {
      expect(readFileSync(join(root, f), "utf8"), f).not.toMatch(/from "@sentry\/nextjs"/);
    }
  });

  it("no sentry.client.config file: with a DSN, a webpack build would add it to every page's first script and pull all of Sentry in up front", () => {
    // withSentryConfig (webpack) adds sentry.client.config.(ts|js) and
    // instrumentation-client to the app's client entry; Turbopack adds neither.
    // The browser start lives in lib/monitoring/sentry-client.ts (loaded on demand).
    const repo = join(__dirname, "..", "..", "..");
    for (const f of ["sentry.client.config.ts", "sentry.client.config.js"]) expect(existsSync(join(repo, f)), f).toBe(false);
    // The server and edge starts stay (they run on the server only).
    expect(existsSync(join(repo, "sentry.server.config.ts"))).toBe(true);
  });
});
