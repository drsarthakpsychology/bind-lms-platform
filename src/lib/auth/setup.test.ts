/** Setup links when the database or the sign-in service does not answer: never "used", never "not recognised". */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";

type Row = Record<string, unknown>;
const h = vi.hoisted(() => ({
  row: null as Row | null,
  readError: null as { message: string } | null,
  spendError: null as { message: string } | null,
  /** The database did the update, only its answer was lost. */
  spendLands: false,
  passwordError: null as Row | null,
  setPassword: 0,
  limit: "allowed",
  fast: true,
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "1.2.3.4" }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
  usePathname: () => "/setup",
  useRouter: () => ({}),
}));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: async () => h.limit }));
vi.mock("@/lib/rate-limit-fast", () => ({ rateLimitFast: () => h.fast }));
vi.mock("@/lib/auth/open-session", () => ({ openSession: async () => null }));
vi.mock("@/components/auth/auth-shell", () => ({ AuthShell: (p: { title: string; children: ReactElement }) => [p.title, p.children] }));
vi.mock("@/app/setup/setup-form", () => ({ SetupForm: () => "the form" }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { signInWithPassword: async () => ({ data: { user: { id: "u1" } }, error: null }) } }),
  createAdminClient: () => ({
    auth: { admin: { updateUserById: async () => (h.setPassword++, { error: h.passwordError }) } },
    from: (table: string) => {
      const filters: [string, unknown][] = [];
      let patch: Row | null = null;
      const run = () => {
        if (table !== "account_setup_tokens") return { data: null, error: null };
        if (!patch) return h.readError ? { data: null, error: h.readError } : { data: h.row, error: null };
        const failing = patch.used_at !== null && h.spendError;
        const hit = h.row && filters.every(([k, v]) => h.row![k] === v);
        if (hit && (!failing || h.spendLands)) h.row = { ...h.row, ...patch };
        return failing ? { data: null, error: h.spendError } : { data: hit ? h.row : null, error: null };
      };
      const q = {
        select: () => q,
        update: (p: Row) => ((patch = p), q),
        eq: (k: string, v: unknown) => (filters.push([k, v]), q),
        is: (k: string, v: unknown) => (filters.push([k, v]), q),
        maybeSingle: async () => run(),
        then: (ok: (v: unknown) => unknown) => Promise.resolve(run()).then(ok),
      };
      return q;
    },
  }),
}));

import { checkSetupToken, finishSetup, LINK_NOT_CHECKED } from "./setup";
import { hashSetupToken } from "./roster";
import { completeSetup } from "@/app/setup/actions";
import SetupPage from "@/app/setup/page";

const PASSWORD = "mango river lamp";
const down = { message: "connection timed out" };

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  Object.assign(h, {
    row: { id: "t1", user_id: "u1", email: "asha@example.com", token_hash: hashSetupToken("abc"), expires_at: new Date(Date.now() + 86_400_000).toISOString(), used_at: null, revoked_at: null },
    readError: null, spendError: null, spendLands: false, passwordError: null, setPassword: 0, limit: "allowed", fast: true,
  });
});

describe("the database does not answer", () => {
  it("while reading the link: not checked, and no password is set", async () => {
    h.readError = down;
    expect(await checkSetupToken("abc")).toEqual({ valid: false, email: null, reason: "unavailable" });
    expect(await finishSetup("abc", PASSWORD)).toEqual({ ok: false, reason: "unavailable", error: LINK_NOT_CHECKED });
    expect(h.setPassword).toBe(0);
  });

  it.each([false, true])("while marking it used (update landed: %s): the link stays good, no password is set", async (lands) => {
    h.spendError = down;
    h.spendLands = lands;
    expect(await finishSetup("abc", PASSWORD)).toMatchObject({ ok: false, reason: "unavailable" });
    expect(h.setPassword).toBe(0);
    expect(h.row!.used_at).toBeNull();
    h.spendError = null;
    expect(await finishSetup("abc", PASSWORD)).toEqual({ ok: true, email: "asha@example.com" });
  });

  it("while saving the password: try again, not 'a different one'", async () => {
    h.passwordError = { name: "AuthRetryableFetchError", status: 0, message: "fetch failed" };
    expect(await finishSetup("abc", PASSWORD)).toMatchObject({ reason: "unavailable", error: "We could not save your password just now. Try again." });
    expect(h.row!.used_at).toBeNull();
    h.passwordError = { name: "AuthApiError", status: 422, message: "weak" };
    expect(await finishSetup("abc", PASSWORD)).toMatchObject({ reason: "save_failed" });
  });
});

it("a clear answer reads as before", async () => {
  h.row = null;
  expect((await checkSetupToken("abc")).reason).toBe("unknown");
  expect(await finishSetup("abc", PASSWORD)).toMatchObject({ ok: false, reason: "used" });
});

describe("the /setup page", () => {
  const page = async () => renderToStaticMarkup(await SetupPage({ searchParams: Promise.resolve({ t: "abc" }) }));
  it("offers Try again when the link could not be checked", async () => {
    h.readError = down;
    const html = await page();
    expect(html).toContain(LINK_NOT_CHECKED);
    expect(html).toContain('href="/setup?t=abc"');
    expect(html).not.toContain("the form");
    expect(html).not.toContain("recognise");
  });
  it("opens the form for a good link and refuses an unknown one", async () => {
    expect(await page()).toContain("the form");
    h.row = null;
    expect(await page()).toContain("recognise this link");
  });
});

describe("saving from the website's form", () => {
  const save = () => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ token: "abc", password: PASSWORD, confirm: PASSWORD })) f.set(k, v);
    return completeSetup({ error: null }, f);
  };
  const TOO_MANY = { error: "Too many tries. Wait a minute and try again." };

  it("goes through when the shared counter is down", async () => {
    h.limit = "unavailable";
    await expect(save()).rejects.toThrow("redirect:/dashboard");
  });
  it("still stops at the limit, and at this server's own limit", async () => {
    h.limit = "limited";
    expect(await save()).toEqual(TOO_MANY);
    Object.assign(h, { limit: "unavailable", fast: false });
    expect(await save()).toEqual(TOO_MANY);
    expect(h.setPassword).toBe(0);
  });
});
