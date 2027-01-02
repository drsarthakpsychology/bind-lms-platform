import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/guards", () => ({ isAdminLike: () => true, isSuperAdmin: () => true }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: async () => "ok", rateLimitWrite: async () => true }));
vi.mock("@/lib/rate-limit-fast", () => ({ rateLimitFast: () => true }));
vi.mock("@/lib/test-mode/server", () => ({ scopeForProfile: async () => null }));
vi.mock("./context", () => ({ runInAppContext: (_c: unknown, fn: () => unknown) => fn() }));
vi.mock("./guard", () => ({ assertVersion: () => undefined, requireAppUser: async () => ({ profile: { id: "u1" }, context: {} }) }));
const kept = vi.hoisted(() => new Map<string, unknown>());
vi.mock("@/lib/idempotency", () => ({
  once: async (o: { req: Request; userId: string; scope: string; input: string }, run: () => Promise<unknown>) => {
    const key = o.req.headers.get("idempotency-key");
    if (!key) return run();
    const at = `${o.userId}|${o.scope}|${key}|${o.input}`;
    if (!kept.has(at)) kept.set(at, await run());
    return kept.get(at);
  },
}));

import { z } from "zod";
import { appRoute } from "./route";

const send = vi.fn(async () => ({ told: 3 }));
const POST = appRoute({ auth: "superAdmin", once: true }, async ({ body }) => {
  await body(z.object({ text: z.string() }));
  return send();
});
const ask = (key: string | null, text = "Hi") => POST(new Request("https://x.test/api/app/v1/admin/nudge", { method: "POST", headers: key ? { "Idempotency-Key": key } : {}, body: JSON.stringify({ text }) }), { params: Promise.resolve({}) });

beforeEach(() => {
  send.mockClear();
  kept.clear();
});

describe("a route marked `once`", () => {
  it("does the write one time for the same name, and the second try gets the same answer", async () => {
    expect(await (await ask("w1-abcdefgh")).json()).toEqual({ ok: true, data: { told: 3 } });
    expect(await (await ask("w1-abcdefgh")).json()).toEqual({ ok: true, data: { told: 3 } });
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("a new name, or an older app without one, is a new write", async () => {
    await ask("w1-abcdefgh");
    await ask("w2-abcdefgh");
    await ask(null);
    expect(send).toHaveBeenCalledTimes(3);
  });
  it.each(["admin/nudge", "admin/people/[key]/paid", "admin/people/email", "admin/submissions/[id]/accept", "admin/submissions/[id]/reopen", "admin/submissions/accept-many", "admin/submissions/remind", "admin/inbox/emails/[id]/reply", "admin/calls/decide", "admin/forms/[id]/email", "admin/course-requests/decide", "clinic/admin/requests/decide", "clinic/admin/team-updates/[id]/replies", "clinic/admin/sessions/[id]", "clinic/admin/sessions/[id]/leaving", "clinic/admin/opd/free-seats/give"])("%s tells people or is about money, so it is marked", (route) => {
    expect(readFileSync(`src/app/api/app/v1/${route}/route.ts`, "utf8")).toMatch(/appRoute(<[^(]*>)?\(\{ auth: "(admin|superAdmin)"[^}]*once: true/);
  });
});
