import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, appReq, params, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());

import { POST as MAKE } from "./route";
import { GET, PUT } from "./[id]/edit/route";
import { POST as CHANGE } from "./[id]/change/route";

const FORM = "aaaaaaaa-0000-4000-8000-000000000001";
const DRAFT = { title: "Workshop", description: "", isActive: true, fields: [{ key: "full_name", type: "text", label: "Full name", required: true }, { key: "day", type: "single_choice", label: "Which day?", required: false, options: ["Sat", "Sun"] }] };
const make = async (body: unknown, token: string | null = ADMIN_TOKEN) => read(await MAKE(appReq("/admin/forms", { token, body }), params({})));
const get = async (token = ADMIN_TOKEN) => read(await GET(appReq(`/admin/forms/${FORM}/edit`, { token }), params({ id: FORM })));
const put = async (body: unknown, token = ADMIN_TOKEN) => read(await PUT(appReq(`/admin/forms/${FORM}/edit`, { token, body, method: "PUT" }), params({ id: FORM })));
const change = async (action: string) => read(await CHANGE(appReq(`/admin/forms/${FORM}/change`, { token: ADMIN_TOKEN, body: { action } }), params({ id: FORM })));

beforeEach(() => {
  resetGuard({ link_forms: [{ id: FORM, slug: "abc", title: "Old", description: null, fields: DRAFT.fields, is_active: true, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z" }], link_form_submissions: [] });
});

describe("making a form from the app", () => {
  it("saves it with the website's own rules", async () => {
    const r = await make(DRAFT);
    expect(r.status).toBe(200);
    expect(r.data.id).toBeTruthy();
    expect(G.db.tables.link_forms).toHaveLength(2);
    expect(G.db.tables.link_forms[1]).toMatchObject({ title: "Workshop", is_active: true, created_by: ADMIN_ID });
    expect((await make({ ...DRAFT, title: " " })).status).toBe(400);
    expect((await make({ ...DRAFT, fields: [{ key: "a", type: "single_choice", label: "Pick", required: false, options: ["One"] }] })).status).toBe(400);
  });

  it("reads one for editing, and saves the changes", async () => {
    expect((await get()).data).toMatchObject({ title: "Old", description: "", isActive: true, answers: 0 });
    expect((await put({ ...DRAFT, title: "New" })).status).toBe(200);
    expect(G.db.tables.link_forms[0]!.title).toBe("New");
  });

  it("closes, copies, and closes instead of deleting when there are answers", async () => {
    expect((await change("close")).data.outcome).toBe("closed");
    expect(G.db.tables.link_forms[0]!.is_active).toBe(false);
    expect((await change("copy")).data.outcome).toBe("copied");
    G.db.tables.link_form_submissions.push({ id: "s1", form_id: FORM, responses: {} });
    expect((await change("remove")).data.outcome).toBe("closed");
    expect(G.db.tables.link_forms).toHaveLength(2);
  });

  it("refuses view admins, students and signed-out requests, for reading too", async () => {
    expect((await make(DRAFT, null)).status).toBe(401);
    expect((await read(await MAKE(appReq("/admin/forms", { body: DRAFT }), params({})))).status).toBe(403);
    G.db.tables.profiles.find((p) => p.id === ADMIN_ID)!.role = "view_admin";
    expect((await make(DRAFT)).status).toBe(403);
    expect((await get()).status).toBe(403);
    expect((await put(DRAFT)).status).toBe(403);
    expect((await change("close")).status).toBe(403);
    expect(G.db.tables.link_forms).toHaveLength(1);
  });
});
