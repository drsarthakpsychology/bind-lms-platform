import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

type P = { id: string; role: string; scope: "full" | "lectures_only" };
let profile: P | null = null;
let blocks: string[] = [];
let flags: Record<string, string> = {};
let viewCookie: string | undefined;

vi.mock("@/lib/auth/api-guard", () => ({
  requireStudentApi: vi.fn(async () =>
    profile ? { ok: true, profile: { email: null, status: "active", ...profile } } : { ok: false, response: Response.json({ error: "unauthorized" }, { status: 401 }) },
  ),
}));
vi.mock("@/lib/rate-limit-fast", () => ({ rateLimitFast: () => true }));
vi.mock("@/lib/flags", () => ({ readFlags: async () => flags }));
const loadMyBlocks = vi.fn(async (id: string) => (void id, blocks));
vi.mock("@/lib/access/blocks", () => ({ loadMyBlocks: (id: string) => loadMyBlocks(id), blockedList: (r: unknown) => (Array.isArray(r) ? r : []) }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (n: string) => (n === "plms_view_mode" && viewCookie ? { value: viewCookie } : undefined) }) }));

vi.mock("@/lib/study", () => ({ MODULES: [{ id: "m1", num: 1, title: "Mood disorders", sections: [{ title: "Depression basics" }] }] }));
vi.mock("@/lib/meds", () => ({ MEDS: [{ id: "fluoxetine", name: "Fluoxetine", cls: "SSRI", brands: ["Prozac"] }] }));
vi.mock("@/lib/reference/data", () => ({ referenceIndex: () => [{ slug: "mdd", label: "Major depressive disorder", kind: "disorder", aliases: ["MDD"] }] }));

const studentRows = [{ id: "s1", email: "a@x.in", name: "Asha", roll_number: "R1", mobile_number: null }];
const fromSpy = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => (fromSpy(t), {}) }) }));
vi.mock("@/lib/db/all-rows", () => ({ allRows: async () => ({ data: studentRows, error: null }) }));

import { GET } from "./route";

async function list(): Promise<{ status: number; entries: { group: string; href: string }[] }> {
  const res = await GET();
  const body = (await res.json()) as { entries?: { group: string; href: string }[] };
  return { status: res.status, entries: body.entries ?? [] };
}

beforeEach(() => {
  profile = null;
  blocks = [];
  flags = { learn: "unlocked" };
  viewCookie = undefined;
  fromSpy.mockClear();
  loadMyBlocks.mockClear();
});

describe("GET /api/search/index", () => {
  it("needs a signed-in account", async () => {
    expect((await list()).status).toBe(401);
  });

  it("gives a student topics, medicines and the Quick Reference, and no student rows", async () => {
    profile = { id: "u1", role: "student", scope: "full" };
    const { status, entries } = await list();
    expect(status).toBe(200);
    const groups = new Set(entries.map((e) => e.group));
    expect(groups).toEqual(new Set(["Study", "Medicines", "Reference"]));
    expect(fromSpy).not.toHaveBeenCalled();
  });

  it("gives admins every student", async () => {
    profile = { id: "a1", role: "admin", scope: "full" };
    const { entries } = await list();
    expect(entries.filter((e) => e.group === "Students").map((e) => e.href)).toEqual(["/admin/students/s1"]);
  });

  it("gives no student rows to an admin previewing the student side", async () => {
    profile = { id: "a1", role: "admin", scope: "full" };
    viewCookie = "student";
    const { entries } = await list();
    expect(entries.some((e) => e.group === "Students")).toBe(false);
    expect(fromSpy).not.toHaveBeenCalled();
  });

  it("offers a lecture-only account only links it can open", async () => {
    profile = { id: "u2", role: "student", scope: "lectures_only" };
    const { entries } = await list();
    expect(entries).toEqual([]);
  });

  it("leaves out sections switched off for this student, and Study when it is locked", async () => {
    profile = { id: "u3", role: "student", scope: "full" };
    blocks = ["medicines"];
    flags = {};
    const { entries } = await list();
    expect(loadMyBlocks).toHaveBeenCalledWith("u3");
    expect(entries).toEqual([]);
  });
});
