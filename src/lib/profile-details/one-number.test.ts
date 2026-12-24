import { describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => ({ id: "asha" }) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => h.db, createAdminClient: () => h.db }));
vi.mock("@/lib/auth/audit", () => ({ auditQuietly: async () => true }));

import { saveMobileNumber } from "@/app/(dashboard)/dashboard/actions";
import { loadEditableDetails, saveStudentDetails } from "./admin-edit";

const form = { full_name: "Asha Rao", phone: "9876543210", city: "Surat", state: "Gujarat", qualification: "Master's degree", institution: "VNSGU", occupation: "Student", country: "" };
const seed = (mobile: string | null, phone = "9876543210") =>
  makeTestDb({
    profiles: [{ id: "asha", email: "a@x.in", name: "Asha Rao", role: "student", status: "active", mobile_number: mobile }],
    student_details: [{ user_id: "asha", ...form, phone }],
    admin_audit_log: [],
  });
const both = (d: ReturnType<typeof seed>) => [d.tables.profiles[0].mobile_number, d.tables.student_details[0].phone];

describe("one WhatsApp number", () => {
  it("changed by the student: the account and the details form both have it, and the admin's form shows it", async () => {
    const d = seed("9876543210");
    h.db = d;
    expect(await saveMobileNumber("98111 22233")).toEqual({ error: null });
    expect(both(d)).toEqual(["9811122233", "9811122233"]);
    expect((await loadEditableDetails(d as never, "asha"))!.values.phone).toBe("9811122233");
  });

  it("changed by the admin: both have it", async () => {
    const d = seed("9876543210");
    const r = await saveStudentDetails(d as never, { id: "boss", email: null }, "asha", { ...form, phone: "9811122233" });
    expect(r.ok).toBe(true);
    expect(both(d)).toEqual(["9811122233", "9811122233"]);
  });

  it("two numbers from before: the admin's form shows the one the lists show; a number outside India is never lost", async () => {
    expect((await loadEditableDetails(seed("9811122233") as never, "asha"))!.values.phone).toBe("9811122233");
    expect((await loadEditableDetails(seed("9811122233", "+447911123456") as never, "asha"))!.values.phone).toBe("+447911123456");
  });
});
