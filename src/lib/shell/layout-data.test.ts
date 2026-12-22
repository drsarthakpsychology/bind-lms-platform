import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeDb, type FakeDb } from "@/lib/test-mode/fake-db";

vi.mock("server-only", () => ({}));
let db: FakeDb;
const started: string[] = [];
let release: () => void = () => {};
let gate: Promise<void> = Promise.resolve();

vi.mock("@/lib/supabase/server", () => ({ createClient: async () => db, createAdminClient: () => db }));
vi.mock("@/lib/flags", () => ({
  readFlags: async () => {
    started.push("flags");
    await gate;
    return { learn: "unlocked" };
  },
}));
vi.mock("@/lib/access/blocks", () => ({
  loadMyBlocks: async () => {
    started.push("blocks");
    await gate;
    return ["wall"];
  },
  blockedList: (r: unknown) => (Array.isArray(r) ? r : []),
}));
vi.mock("@/lib/test-mode/server", () => ({
  currentTestScope: async () => {
    started.push("test");
    await gate;
    return null;
  },
}));

const ME = "11111111-0000-4000-8000-000000000011";

beforeEach(() => {
  started.length = 0;
  gate = Promise.resolve();
});

describe("loadShellData", () => {
  it("starts every read before any finishes", async () => {
    db = fakeDb({ student_details: [{ user_id: ME, confirmed_at: "2026-11-01" }], notifications: [] });
    gate = new Promise((r) => (release = r));
    const { loadShellData } = await import("./layout-data");
    const p = loadShellData({ id: ME, role: "student" });
    await new Promise((r) => setTimeout(r, 0));
    expect(started.sort()).toEqual(["blocks", "flags", "test"]);
    release();
    const r = await p;
    expect(r.blocked).toEqual(["wall"]);
    expect(r.details).toBeNull();
  });
  it("a confirmed student costs one small details read and one bell count", async () => {
    db = fakeDb({
      student_details: [{ user_id: ME, confirmed_at: "2026-11-01" }],
      notifications: [
        { id: "n1", user_id: ME, read_at: null },
        { id: "n2", user_id: ME, read_at: "2026-11-02" },
      ],
    });
    const { loadShellData } = await import("./layout-data");
    const r = await loadShellData({ id: ME, role: "student" });
    expect(r.unread).toBe(1);
    expect(db.reads).toEqual({ student_details: 1, notifications: 1 });
  });
  it("an unconfirmed student gets the form, prefilled", async () => {
    db = fakeDb({
      student_details: [{ user_id: ME, confirmed_at: null, city: "Pune" }],
      profiles: [{ id: ME, name: "Asha Rao" }],
      notifications: [],
    });
    const { loadShellData } = await import("./layout-data");
    const r = await loadShellData({ id: ME, role: "student", mobile_number: "999" });
    expect(r.details).toEqual({ full_name: "Asha Rao", phone: "999", city: "Pune", state: "", country: "India", qualification: "", institution: "", occupation: "" });
  });
  it("an admin reads no student tables", async () => {
    db = fakeDb({});
    const { loadShellData } = await import("./layout-data");
    const r = await loadShellData({ id: ME, role: "admin" });
    expect(r).toMatchObject({ blocked: [], details: null, unread: 0 });
    expect(db.reads).toEqual({});
    expect(started.sort()).toEqual(["flags", "test"]);
  });
});
