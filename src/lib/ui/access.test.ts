import { beforeEach, describe, expect, it, vi } from "vitest";

const state = {
  profile: { id: "u1", role: "student", scope: "full" } as Record<string, unknown>,
  cookie: undefined as string | undefined,
  order: [] as string[],
};
const tick = (label: string, value: unknown) => async () => {
  state.order.push(`${label}:start`);
  await new Promise((r) => setTimeout(r, 5));
  state.order.push(`${label}:end`);
  return value;
};

vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(fn: T) => fn }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "ok", profile: state.profile }) }));
vi.mock("@/lib/flags", () => ({ readFlags: () => tick("flags", { learn: "unlocked", ui_v2: "unlocked" })() }));
vi.mock("@/lib/access/blocks", () => ({ loadMyBlocks: () => tick("blocks", ["/games"])(), blockedList: (r: unknown) => (Array.isArray(r) ? r : []) }));
vi.mock("next/headers", () => ({ cookies: () => tick("cookies", { get: () => (state.cookie ? { value: state.cookie } : undefined) })() }));

import { loadNavAccess } from "./access";

beforeEach(() => {
  state.profile = { id: "u1", role: "student", scope: "full" };
  state.cookie = undefined;
  state.order = [];
});

describe("loadNavAccess", () => {
  it("reads flags, the cookie and the blocks together, not one after another", async () => {
    const a = await loadNavAccess();
    const firstEnd = state.order.findIndex((x) => x.endsWith(":end"));
    expect(state.order.slice(0, firstEnd)).toEqual(expect.arrayContaining(["flags:start", "cookies:start", "blocks:start"]));
    expect(a?.access).toMatchObject({ scope: "full", showStudy: true, blocked: ["/games"] });
    expect(a?.v2).toBe(true);
    expect(a?.preview).toBe(false);
  });

  it("admins: no blocks read, preview only with the view-as-student cookie", async () => {
    state.profile = { id: "a1", role: "admin", scope: "lectures_only" };
    state.cookie = "student";
    const a = await loadNavAccess();
    expect(state.order).not.toContain("blocks:start");
    expect(a?.preview).toBe(true);
    expect(a?.access.scope).toBe("full");
    expect(a?.access.blocked).toEqual([]);
  });

  it("a lecture-only student keeps that scope", async () => {
    state.profile = { id: "u2", role: "student", scope: "lectures_only" };
    expect((await loadNavAccess())?.access.scope).toBe("lectures_only");
  });
});
