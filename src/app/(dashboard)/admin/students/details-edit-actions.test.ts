import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown as TestDb, me: null as { id: string; email: string } | null }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => h.me }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => h.db.from(t) }) }));

import { editStudentDetails } from "./details-edit-actions";

const ID = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  h.me = { id: "me", email: "me@x.co" };
  h.db = makeTestDb({ profiles: [{ id: ID, email: "a@x.co", name: "Asha Rao", role: "student", status: "active", mobile_number: null }], student_details: [], admin_audit_log: [] });
});

describe("web: Edit details", () => {
  it("refuses anyone who is not a Super Admin and writes nothing", async () => {
    h.me = null;
    expect((await editStudentDetails(ID, { full_name: "Other Name" })).error).toBe("Not authorized.");
    expect(h.db.log).toEqual([]);
  });

  it("saves for a Super Admin", async () => {
    const r = await editStudentDetails(ID, { full_name: "Asha K Rao", phone: "" });
    expect(r).toMatchObject({ error: null, note: "Saved." });
    expect(h.db.tables.profiles[0]).toMatchObject({ name: "Asha K Rao" });
  });
});
