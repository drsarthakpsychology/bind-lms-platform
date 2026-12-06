/**
 * The app guard with admins on several phones: each phone has its own sign-in,
 * paused and ended accounts are refused on every phone, at most five phones
 * count, and a role moved back to student brings back the one-phone rule on
 * the next request. Students: unchanged.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "./test-guard";
import { ADMIN_ID, ADMIN_TOKEN, STUDENT_ID, STUDENT_TOKEN, appReq, profileRow } from "./test-kit";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", async () => (await import("./test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("./test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("./test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("./test-guard")).blocksMock());

import { clearDeviceCache, signOutPhoneById } from "./devices";
import { requireAppUser } from "./guard";
import { ApiFail } from "./respond";

const phones = ["a", "b", "c", "d", "e", "f"].map((c) => `phone-${c.repeat(16)}`);
const row = (i: number, user = ADMIN_ID, active = true) => ({ id: `r${i}`, user_id: user, device_id: phones[i], name: `Phone ${i}`, platform: "android", push_token: null, active, activated_at: new Date(Date.parse("2026-11-01T00:00:00Z") + i * 60_000).toISOString(), last_seen_at: null });

async function code(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return "ok";
  } catch (e) {
    return e instanceof ApiFail ? e.code : String(e);
  }
}

const asAdmin = (i: number) => code(requireAppUser(appReq("/home", { token: ADMIN_TOKEN, device: phones[i] })));

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
});

describe("app guard: admins on several phones", () => {
  it("three admin phones are all signed in", async () => {
    G.db.tables.app_devices = [row(0), row(1), row(2)];
    for (const i of [0, 1, 2]) expect(await asAdmin(i)).toBe("ok");
  });

  it("only the five newest phones count", async () => {
    G.db.tables.app_devices = [0, 1, 2, 3, 4, 5].map((i) => row(i));
    expect(await asAdmin(0)).toBe("device_replaced");
    for (const i of [1, 2, 3, 4, 5]) expect(await asAdmin(i)).toBe("ok");
  });

  it("signing out one phone ends only that phone", async () => {
    G.db.tables.app_devices = [row(0), row(1)];
    await signOutPhoneById(ADMIN_ID, "r0");
    clearDeviceCache();
    expect(await asAdmin(0)).toBe("device_replaced");
    expect(await asAdmin(1)).toBe("ok");
  });

  it("paused or ended: every phone is refused at once", async () => {
    G.db.tables.app_devices = [row(0), row(1), row(2)];
    G.db.tables.profiles = [profileRow({ id: ADMIN_ID, role: "admin", status: "blocked" })];
    for (const i of [0, 1, 2]) expect(await asAdmin(i)).toBe("account_blocked");
    G.db.tables.profiles = [profileRow({ id: ADMIN_ID, role: "view_admin", expires_at: "2020-01-01T00:00:00.000Z" })];
    for (const i of [0, 1, 2]) expect(await asAdmin(i)).toBe("account_expired");
  });

  it("moved back to student: one phone again on the very next request", async () => {
    G.db.tables.app_devices = [row(0), row(1), row(2)];
    for (const i of [0, 1, 2]) expect(await asAdmin(i)).toBe("ok");
    G.db.tables.profiles = [profileRow({ id: ADMIN_ID, role: "student" })];
    // No cache clear: the remembered "ok" from the admin days must not carry over.
    expect(await asAdmin(0)).toBe("device_replaced");
    expect(await asAdmin(1)).toBe("device_replaced");
    expect(await asAdmin(2)).toBe("ok");
  });
});

describe("app guard: students unchanged", () => {
  it("a second active phone row: only the newest is signed in", async () => {
    G.db.tables.app_devices = [row(0, STUDENT_ID), row(1, STUDENT_ID)];
    expect(await code(requireAppUser(appReq("/home", { token: STUDENT_TOKEN, device: phones[0] })))).toBe("device_replaced");
    expect(await code(requireAppUser(appReq("/home", { token: STUDENT_TOKEN, device: phones[1] })))).toBe("ok");
  });
});
