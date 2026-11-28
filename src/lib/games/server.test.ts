import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  profile: { id: "stu", role: "student", scope: "full", email: "a@b.c" } as Record<string, unknown>,
  blocked: false,
  gates: [] as string[],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "ok", profile: h.profile }) }));
vi.mock("@/lib/auth/api-guard", () => ({
  denyUnlessGate: async (_p: unknown, g: { path: string } | { path: string }[]) => (h.gates.push(...[g].flat().map((x) => x.path)), h.blocked ? { status: 403 } : null),
}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({}) }));
vi.mock("@/lib/learn/leaderboard", () => ({ displayName: () => "" }));
vi.mock("@/lib/standing/cohort-map", () => ({ loadCohortMap: async () => new Map() }));
vi.mock("@/lib/standing/boards", () => ({ sameGroup: () => true }));
vi.mock("@/lib/people/hidden", () => ({ isHiddenAccount: () => false }));
vi.mock("@/lib/learn/engine", () => ({ addDays: () => "", istToday: () => "" }));
vi.mock("@/lib/learn/model/server", () => ({ recordAttempts: async () => undefined }));
vi.mock("@/lib/leagues/xp", () => ({ awardXp: async () => ({ ok: true }) }));
vi.mock("@/lib/leagues/week", () => ({ istMidnightUtc: () => "" }));
vi.mock("@/lib/games-sims/xp-cap", () => ({ cappedPay: () => 0 }));
vi.mock("@/lib/games-sims/boards", () => ({ accuracyBoard: () => [] }));

import { currentPlayer } from "./server";
import { currentUser } from "@/lib/games-sims/server/results";

beforeEach(() => {
  h.profile = { id: "stu", role: "student", scope: "full", email: "a@b.c" };
  h.blocked = false;
  h.gates = [];
});

describe("games sign-in checks per-student Access switches", () => {
  it("currentPlayer and currentUser let an open student through, on the /games gate", async () => {
    expect((await currentPlayer())?.id).toBe("stu");
    expect((await currentUser())?.id).toBe("stu");
    expect(h.gates).toEqual(["/games", "/games"]);
  });

  it("both refuse a student whose Games switch is off", async () => {
    h.blocked = true;
    expect(await currentPlayer()).toBeNull();
    expect(await currentUser()).toBeNull();
  });

  it("practice callers pass their own gate", async () => {
    await currentPlayer({ path: "/practice" });
    expect(h.gates).toEqual(["/practice"]);
  });

  it("lectures-only is still refused before the gate", async () => {
    h.profile = { ...h.profile, scope: "lectures_only" };
    expect(await currentPlayer()).toBeNull();
    expect(await currentUser()).toBeNull();
    expect(h.gates).toEqual([]);
  });
});
