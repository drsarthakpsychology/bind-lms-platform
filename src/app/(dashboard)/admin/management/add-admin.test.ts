import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

/** Adding an admin whose email belongs to a student: he is asked first, and nothing changes before his yes. */
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
const h = vi.hoisted(() => ({ db: null as unknown as TestDb, create: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "me", email: "me@x.co", role: "admin" }) }));
vi.mock("@/lib/app-url", () => ({ appUrl: () => "https://example.test" }));
vi.mock("@/lib/auth/roster", () => ({ deriveName: (e: string) => e, generateCredential: () => "x", issueSetupLink: async () => "https://example.test/setup", sendCredentialEmails: async () => ({ sent: 0, results: [] }), sendResendEmail: async () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => h.db.from(t), auth: { admin: { createUser: h.create } } }) }));

import { addAdmin, setAdminRole } from "./actions";

const role = (id: string) => h.db.tables.profiles.find((p) => p.id === id)!.role;
beforeEach(() => {
  h.create.mockReset();
  h.db = makeTestDb({
    profiles: [
      { id: "me", email: "me@x.co", name: "Owner", role: "admin", status: "active" },
      { id: "s1", email: "asha@x.co", name: "Asha Rao", role: "student", status: "active" },
      { id: "s2", email: "dev@x.co", name: null, role: "alumni", status: "active" },
      { id: "v1", email: "vik@x.co", name: "Vik", role: "view_admin", status: "active" },
    ],
    admin_audit_log: [],
    credential_invites: [],
  });
});

describe("addAdmin", () => {
  it("refuses a student's email until he says yes, naming the student", async () => {
    const r = await addAdmin("Asha@x.co", "admin");
    expect(r).toMatchObject({ confirm: { userId: "s1", name: "Asha Rao", was: "student" } });
    expect(r.error).toBe("Asha Rao is a student with this email. Nothing was changed.");
    expect(role("s1")).toBe("student");
    expect(h.db.tables.admin_audit_log).toEqual([]);
    // A yes for somebody else is not a yes for this student.
    expect((await addAdmin("asha@x.co", "admin", "s2")).error).toBeTruthy();
    expect(role("s1")).toBe("student");
    expect(await addAdmin("asha@x.co", "admin", "s1")).toEqual({ error: null });
    expect(role("s1")).toBe("admin");
  });
  it("asks for a past student too, by email when there is no name", async () => {
    expect(await addAdmin("dev@x.co", "view_admin")).toMatchObject({ error: "dev@x.co is a past student with this email. Nothing was changed.", confirm: { userId: "s2" } });
    expect(role("s2")).toBe("alumni");
  });
  it("someone who is an admin already changes as before; he cannot lower himself here", async () => {
    expect(await addAdmin("vik@x.co", "admin")).toEqual({ error: null });
    expect((await addAdmin("me@x.co", "view_admin")).error).toBe("You cannot demote the Super Admin.");
    expect(role("me")).toBe("admin");
  });
});

describe("setAdminRole", () => {
  it("never turns a student into an admin", async () => {
    expect((await setAdminRole("s1", "admin")).error).toMatch(/not an administrator/);
    expect(role("s1")).toBe("student");
    expect(await setAdminRole("v1", "admin")).toEqual({ error: null });
  });
});
