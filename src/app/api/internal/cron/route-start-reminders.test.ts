import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureMessage: vi.fn(), captureException: vi.fn() }));
const start = vi.hoisted(() => ({ run: vi.fn(async () => ({ ok: true, sessions: 2, due: 1, sent: 2, errors: [] as string[] })) }));
vi.mock("@/lib/clinic/start-reminder-run", () => ({ runStartRemindersNow: start.run }));

import { GET } from "./route";

const call = (headers: Record<string, string> = {}) => GET(new Request("https://x.test/api/internal/cron?task=start-reminders", { headers }));

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", "s3cret");
  start.run.mockClear();
});

describe("cron task start-reminders", () => {
  it("refuses without the secret and runs nothing", async () => {
    expect((await call()).status).toBe(401);
    expect(start.run).not.toHaveBeenCalled();
  });

  it("runs the start reminders and answers what it did", async () => {
    const r = await call({ authorization: "Bearer s3cret" });
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ ok: true, task: "start-reminders", due: 1, sent: 2 });
    expect(start.run).toHaveBeenCalledTimes(1);
  });
});
