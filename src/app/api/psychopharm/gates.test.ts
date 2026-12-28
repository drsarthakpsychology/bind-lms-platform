import { beforeEach, describe, expect, it, vi } from "vitest";

/** The Medicines API routes use the Medicines page's gate (People -> Access, lectures-only, paused). */
const h = vi.hoisted(() => ({ gates: [] as unknown[], deny: false }));

vi.mock("@/lib/auth/api-guard", () => ({
  requireStudentApi: async (g: unknown) => {
    h.gates.push(g);
    return h.deny
      ? { ok: false, response: Response.json({ error: "This section is switched off for your account.", reason: "access_block" }, { status: 403 }) }
      : { ok: true, profile: { id: "student-1", role: "student", scope: "full" } };
  },
}));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => ({ id: "student-1", role: "student" }), isAdminLike: () => false, isSuperAdmin: () => false }));
vi.mock("@/lib/supabase/server", () => {
  const chain: Record<string, unknown> = {};
  Object.assign(chain, { select: () => chain, eq: () => chain, maybeSingle: async () => ({ data: null, error: null }) });
  return { createClient: async () => ({ from: () => chain }) };
});

import { GET as bands } from "./bands/route";
import { GET as search } from "./search/route";
import { GET as document } from "./document/route";
import { POST as review } from "./review/route";

const MEDICINES = { path: "/practice/medicines" };

beforeEach(() => {
  h.gates = [];
  h.deny = false;
});

describe("Medicines API routes", () => {
  it("refuse a student with Medicines switched off, before reading anything", async () => {
    h.deny = true;
    for (const r of [
      await bands(new Request("http://x/api/psychopharm/bands?drug=sertraline")),
      await search(new Request("http://x/api/psychopharm/search?q=ser")),
      await document(new Request("http://x/api/psychopharm/document?drug=sertraline")),
    ]) {
      expect(r.status).toBe(403);
    }
    expect(h.gates).toEqual([MEDICINES, MEDICINES, MEDICINES]);
  });

  it("answer an allowed student", async () => {
    expect((await search(new Request("http://x/api/psychopharm/search?q=ser"))).status).toBe(200);
    // The older library's text stays with the admins.
    expect(await (await bands(new Request("http://x/api/psychopharm/bands?drug=sertraline"))).json()).toEqual([]);
    expect((await document(new Request("http://x/api/psychopharm/document?drug=sertraline"))).status).toBe(404);
  });

  it("a student cannot approve a dose, and is told so", async () => {
    const r = await review(new Request("http://x/api/psychopharm/review", { method: "POST", body: JSON.stringify({ action: "approve", table: "psych_dose_bands", id: "1" }) }));
    expect(r.status).toBe(403);
  });
});
