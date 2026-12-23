import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, STUDENT_ID, appReq, params, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({ correct: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/email/waiting", () => ({ ADDRESS_RE: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, correctAddress: h.correct }));

import { POST } from "./route";

const post = async (body: unknown, token: string | null = ADMIN_TOKEN) => read(await POST(appReq(`/admin/students/${STUDENT_ID}/sign-in`, { token, body }), params({ id: STUDENT_ID })));
const me = () => G.db.tables.profiles.find((p) => p.id === STUDENT_ID)!;

beforeEach(() => {
  resetGuard({ admin_audit_log: [] });
  h.correct.mockReset().mockImplementation(async (_db: unknown, _id: string, email: string) => {
    me().email = email;
    return { error: null };
  });
});

describe("POST /admin/students/:id/sign-in", () => {
  it("changes the email through the safe change, and records the field but not the address", async () => {
    const r = await post({ email: " New@Example.com " });
    expect(r.data).toEqual({ changed: true, logged: true, note: null });
    expect(h.correct).toHaveBeenCalledWith(expect.anything(), STUDENT_ID, "new@example.com", ADMIN_ID);
    expect(G.db.tables.admin_audit_log).toHaveLength(1);
    expect(G.db.tables.admin_audit_log[0]).toMatchObject({ target_id: STUDENT_ID, actor_id: ADMIN_ID, details: { fields: ["email"] } });
    expect(JSON.stringify(G.db.tables.admin_audit_log)).not.toMatch(/new@example/);
  });

  it("a change whose login link did not go out is still recorded, with the reason", async () => {
    h.correct.mockImplementation(async (_db: unknown, _id: string, email: string) => {
      me().email = email;
      return { error: "The address is changed, but the new login link did not go out." };
    });
    expect((await post({ email: "new@example.com" })).data).toMatchObject({ changed: true, note: expect.stringMatching(/did not go out/) });
    expect(G.db.tables.admin_audit_log).toHaveLength(1);
  });

  it("a refused email changes and records nothing", async () => {
    h.correct.mockResolvedValue({ error: "Another account already uses that address." });
    expect((await post({ email: "taken@example.com" })).status).toBe(400);
    expect((await post({ email: "nonsense" })).status).toBe(400);
    expect(G.db.tables.admin_audit_log).toHaveLength(0);
  });

  it("changes a roll number, and refuses one that is taken or is not one", async () => {
    G.db.tables.profiles.find((p) => p.id === ADMIN_ID)!.roll_number = "VIBHA-000009";
    expect((await post({ rollNumber: "VIBHA-000009" })).status).toBe(400);
    expect((await post({ rollNumber: "no spaces ok" })).status).toBe(400);
    expect((await post({ rollNumber: "vibha-000010" })).data).toMatchObject({ changed: true });
    expect(me().roll_number).toBe("VIBHA-000010");
    expect(G.db.tables.admin_audit_log).toHaveLength(1);
  });

  it("refuses view admins, students, signed-out requests, other fields and two at once", async () => {
    expect((await post({ email: "a@b.co", role: "admin" })).status).toBe(400);
    expect((await post({ email: "a@b.co", rollNumber: "VIBHA-1" })).status).toBe(400);
    expect((await post({ email: "a@b.co" }, null)).status).toBe(401);
    expect((await read(await POST(appReq(`/admin/students/${STUDENT_ID}/sign-in`, { body: { email: "a@b.co" } }), params({ id: STUDENT_ID })))).status).toBe(403);
    G.db.tables.profiles.find((p) => p.id === ADMIN_ID)!.role = "view_admin";
    expect((await post({ email: "a@b.co" })).status).toBe(403);
    expect(h.correct).not.toHaveBeenCalled();
  });
});
