import { beforeEach, describe, expect, it, vi } from "vitest";

/** Settings, "Devices signed in": admins only, own sign-ins only. */
const h = vi.hoisted(() => ({
  me: null as { id: string; role: string } | null,
  jar: new Map<string, string>(),
  endOne: vi.fn(async () => true),
  endOthers: vi.fn<() => Promise<"ok" | "legacy" | "failed">>(async () => "ok"),
  clearTok: vi.fn(async () => undefined),
  setTok: vi.fn(async () => undefined),
  phoneOne: vi.fn(async () => true),
  phonesAll: vi.fn(async () => undefined),
  supaSignOut: vi.fn(async () => ({ error: null })),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (n: string) => (h.jar.has(n) ? { value: h.jar.get(n) } : undefined) }) }));
vi.mock("@/lib/auth/guards", () => ({ requireAdmin: async () => h.me }));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "plms_session" }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { signOut: h.supaSignOut } }) }));
vi.mock("@/lib/auth/admin-browsers", () => ({ endAdminBrowser: h.endOne, endOtherAdminBrowsers: h.endOthers, clearProfileTokenIfBrowser: h.clearTok, setProfileToken: h.setTok }));
vi.mock("@/lib/app-api/devices", () => ({ signOutPhoneById: h.phoneOne, signOutAllPhones: h.phonesAll }));

import { signOutOneDevice, signOutOtherDevices } from "./device-actions";

beforeEach(() => {
  h.me = { id: "adm", role: "admin" };
  h.jar.clear();
  h.jar.set("plms_session", "tok-mine");
  for (const f of [h.endOne, h.clearTok, h.setTok, h.phoneOne, h.phonesAll, h.supaSignOut]) f.mockClear();
  h.endOthers.mockClear().mockResolvedValue("ok");
  h.endOne.mockResolvedValue(true);
});

describe("device actions", () => {
  it("a student (or a signed-out browser) can do nothing", async () => {
    h.me = null;
    expect((await signOutOtherDevices()).error).toBeTruthy();
    expect((await signOutOneDevice("phone", "r1")).error).toBeTruthy();
    expect(h.endOthers).not.toHaveBeenCalled();
    expect(h.phonesAll).not.toHaveBeenCalled();
    expect(h.phoneOne).not.toHaveBeenCalled();
  });

  it("signs out one browser by its short id, keyed to the admin's own account", async () => {
    expect((await signOutOneDevice("browser", "0123456789abcdef")).error).toBeNull();
    expect(h.endOne).toHaveBeenCalledWith("adm", "0123456789abcdef", "tok-mine");
    expect(h.clearTok).toHaveBeenCalledWith("adm", "0123456789abcdef");
  });

  it("refuses odd ids", async () => {
    expect((await signOutOneDevice("browser", "../x")).error).toBeTruthy();
    expect((await signOutOneDevice("phone", "a b")).error).toBeTruthy();
    expect(h.endOne).not.toHaveBeenCalled();
    expect(h.phoneOne).not.toHaveBeenCalled();
  });

  it("signs out one phone of the admin's own", async () => {
    expect((await signOutOneDevice("phone", "r1")).error).toBeNull();
    expect(h.phoneOne).toHaveBeenCalledWith("adm", "r1");
  });

  it("sign out all others: other browsers, every phone and the account's other sign-ins", async () => {
    expect((await signOutOtherDevices()).error).toBeNull();
    expect(h.endOthers).toHaveBeenCalledWith("adm", "tok-mine");
    expect(h.setTok).toHaveBeenCalledWith("adm", "tok-mine");
    expect(h.phonesAll).toHaveBeenCalledWith("adm");
    expect(h.supaSignOut).toHaveBeenCalledWith({ scope: "others" });
  });
});

describe("review fixes", () => {
  it("a browser sign-out that was not saved says so plainly, and nothing else is changed", async () => {
    h.endOne.mockResolvedValue(false);
    expect((await signOutOneDevice("browser", "0123456789abcdef")).error).toBe("That device was not signed out. Check your internet and try again.");
    expect(h.clearTok).not.toHaveBeenCalled();
  });

  it("sign out all others that could not be saved is an error, with nothing else signed out", async () => {
    h.endOthers.mockResolvedValue("failed");
    expect((await signOutOtherDevices()).error).toBe("The other devices were not signed out. Check your internet and try again.");
    expect(h.setTok).not.toHaveBeenCalled();
    expect(h.phonesAll).not.toHaveBeenCalled();
    expect(h.supaSignOut).not.toHaveBeenCalled();
  });

  it("no list store here: falls back to the one-browser token and still signs the others out", async () => {
    h.endOthers.mockResolvedValue("legacy");
    expect((await signOutOtherDevices()).error).toBeNull();
    expect(h.setTok).toHaveBeenCalledWith("adm", "tok-mine");
  });
});
