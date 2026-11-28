import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const h = vi.hoisted(() => ({ db: null as unknown as TestDb }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "me", role: "admin" }), requireAdmin: async () => ({ id: "me", role: "admin" }) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from: (t: string) => h.db.from(t) }), createAdminClient: () => ({ from: (t: string) => h.db.from(t) }) }));

import { approveSubmission, returnFeedback } from "./actions";

beforeEach(() => {
  h.db = makeTestDb({ submissions: [{ id: "sub1", status: "pending_review", feedback: null }] });
});
const row = () => h.db.tables.submissions[0];

describe("grading writes only a submission still waiting (integrity-8)", () => {
  it("approves a pending one", async () => {
    expect(await approveSubmission("sub1")).toEqual({ error: null });
    expect(row().status).toBe("approved");
  });
  it("a submission taken back in the meantime: told to reload, nothing written", async () => {
    h.db.tables.submissions = [];
    expect((await approveSubmission("sub1")).error).toMatch(/Reload/);
    expect((await returnFeedback("sub1", "good", 8)).error).toMatch(/Reload/);
    expect(h.db.tables.submissions).toEqual([]);
  });
  it("approve and return at once (two admins): only the first counts", async () => {
    const [a, b] = await Promise.all([approveSubmission("sub1"), returnFeedback("sub1", "see notes", 5)]);
    expect(a.error).toBeNull();
    expect(b.error).toMatch(/Reload/);
    expect(row()).toMatchObject({ status: "approved", feedback: null });
  });
});
