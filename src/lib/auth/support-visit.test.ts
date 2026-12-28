import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  mark: false,
  app: false,
  claims: null as Record<string, unknown> | null,
  profile: { data: { is_test: false } as { is_test: boolean } | null, error: null as object | null },
  journalReads: 0,
  aiCalls: 0,
}));
const U = "11111111-1111-4111-8111-111111111111";
const PAGE_USER = { id: U, role: "student" };

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (h.mark ? { value: "1" } : undefined) }) }));
vi.mock("@/lib/app-api/context", () => ({ appContext: () => (h.app ? {} : null) }));
vi.mock("./session", () => ({ MASTER_COOKIE: "m" }));
vi.mock("@/lib/supabase/server", () => {
  const q = { select: () => q, eq: () => q, maybeSingle: async () => h.profile, update: () => q };
  return {
    createClient: async () => ({ auth: { getClaims: async () => ({ data: h.claims ? { claims: h.claims } : null, error: null }) }, from: () => (h.journalReads++, q) }),
    createAdminClient: () => ({ from: () => q }),
  };
});
vi.mock("@/lib/auth/api-guard", () => ({ requireStudentApi: async () => ({ ok: true, profile: PAGE_USER }) }));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => PAGE_USER }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}), usePathname: () => "/reflect", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/flags", () => ({ requireFeature: async () => undefined }));
vi.mock("@/lib/ui/v2-server", () => ({ uiV2Role: async () => true }));
vi.mock("@/lib/ai/client", () => ({ aiChat: async () => (h.aiCalls++, { text: "" }) }));
vi.mock("@/lib/journal/server", async (orig) => ({ ...(await orig<typeof import("@/lib/journal/server")>()), listJournal: async () => (h.journalReads++, []) }));

import { isSupportVisit, JOURNAL_PRIVATE } from "./support-visit";

const signIn = (...methods: string[]) => ({ sub: U, aud: "authenticated", amr: methods.map((method) => ({ method, timestamp: 1 })) });

beforeEach(() => {
  h.mark = false;
  h.app = false;
  h.claims = signIn("password");
  h.profile = { data: { is_test: false }, error: null };
  h.journalReads = 0;
  h.aiCalls = 0;
});

describe("isSupportVisit", () => {
  it("no for a student's own sign-in and for the phone app", async () => {
    expect(await isSupportVisit()).toBe(false);
    h.claims = null;
    h.app = true;
    expect(await isSupportVisit()).toBe(false);
  });
  it("yes with the mark, and also without it when the sign-in itself was not by password", async () => {
    h.mark = true;
    expect(await isSupportVisit()).toBe(true);
    h.mark = false;
    h.claims = signIn("otp");
    expect(await isSupportVisit()).toBe(true);
  });
  it("no for an admin's own test student", async () => {
    h.claims = signIn("otp");
    h.profile = { data: { is_test: true }, error: null };
    expect(await isSupportVisit()).toBe(false);
  });
  it("yes when it cannot be told", async () => {
    h.claims = null;
    expect(await isSupportVisit()).toBe(true);
    h.claims = signIn("otp");
    h.profile = { data: null, error: { code: "57014" } };
    expect(await isSupportVisit()).toBe(true);
  });
});

describe("the journal in a support visit", () => {
  const req = (body: unknown) => new Request("https://x.test/api", { method: "POST", body: JSON.stringify(body) });
  beforeEach(() => {
    h.mark = true;
  });

  it("saving, the thinking help and ending a share are closed, with the plain sentence", async () => {
    const save = await import("@/app/api/practice/journal/route");
    const help = await import("@/app/api/practice/journal/help/route");
    const share = await import("@/app/api/practice/journal/share/route");
    for (const r of [await save.POST(req({ content: "x" })), await help.POST(req({ entryId: U, content: "x" })), await share.DELETE(req({ shareId: U }))]) {
      expect(r.status).toBe(403);
      expect(await r.json()).toEqual({ error: JOURNAL_PRIVATE });
    }
    expect(h.journalReads).toBe(0);
    expect(h.aiCalls).toBe(0);
  });

  it("the page reads no entry and says why", async () => {
    const { default: Page } = await import("@/app/(dashboard)/reflect/page");
    const { renderToStaticMarkup } = await import("react-dom/server");
    expect(renderToStaticMarkup(await Page())).toContain(JOURNAL_PRIVATE);
    expect(h.journalReads).toBe(0);
    h.mark = false;
    await Page();
    expect(h.journalReads).toBe(1);
  });
});
