import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown as TestDb, me: null as { id: string; email: string } | null }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => h.me }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => h.db.from(t) }) }));

import { CHANGED } from "@/lib/ops/seen";
import { EMPTY_DETAILS } from "@/lib/profile-details/fields";
import { editSignIn, editStudentDetails } from "./details-edit-actions";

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

  it("changed by someone else since the box opened: nothing is written, and what stands there comes back", async () => {
    const seen = { ...EMPTY_DETAILS, full_name: "Asha Rao" };
    h.db.tables.profiles[0].name = "Asha R Rao";
    const r = await editStudentDetails(ID, { ...seen, full_name: "Asha K Rao" }, seen);
    expect(r).toMatchObject({ error: CHANGED, changed: true, now: { full_name: "Asha R Rao" } });
    expect(h.db.tables.profiles[0].name).toBe("Asha R Rao");
    expect((await editStudentDetails(ID, { ...r.now, full_name: "Asha K Rao" }, r.now)).error).toBeNull();
  });

  it("the roll number and the sign-in email too", async () => {
    h.db.tables.profiles[0].roll_number = "V-2";
    expect(await editSignIn(ID, { rollNumber: "V-3" }, "V-1")).toMatchObject({ changed: true, is: "V-2" });
    expect(await editSignIn(ID, { email: "b@x.co" }, "old@x.co")).toMatchObject({ changed: true, is: "a@x.co" });
    expect(h.db.tables.profiles[0]).toMatchObject({ roll_number: "V-2", email: "a@x.co" });
    expect((await editSignIn(ID, { rollNumber: "V-3" }, "V-2")).error).toBeNull();
    expect(h.db.tables.profiles[0].roll_number).toBe("V-3");
  });
});
