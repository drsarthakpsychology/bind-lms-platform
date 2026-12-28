import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { DEVICE, STUDENT_ID, STUDENT_TOKEN, appReq, noParams, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET, POST } from "./details/route";

/** The first details in the app: the same eight fields, checks and row as the website's form. */
const NOW = Date.parse("2026-12-23T06:00:00Z");
const GOOD = { full_name: "Asha Rao", phone: "+91 98765 43210", city: "Ahmedabad", state: "Gujarat", country: "India", qualification: "Bachelor's degree", institution: "LD Arts College", occupation: "Student" };
const get = async () => read(await GET(appReq("/me/details", { token: STUDENT_TOKEN }), noParams));
const post = async (body: unknown) => read(await POST(appReq("/me/details", { method: "POST", token: STUDENT_TOKEN, body }), noParams));

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  resetGuard({
    profiles: [profileRow({ is_test: false, name: "Asha Rao", mobile_number: null })],
    app_devices: [{ id: "d0", user_id: STUDENT_ID, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null }],
    student_details: [],
  });
  clearDeviceCache();
});
afterEach(() => vi.useRealTimers());

describe("/me/details", () => {
  it("asks until given, with what is known already, then never again", async () => {
    expect((await get()).data).toMatchObject({ needed: true, values: { full_name: "Asha Rao", city: "" } });
    expect((await post({ ...GOOD, confirmed: true })).ok).toBe(true);
    const rows = (G.db as unknown as { tables: Record<string, Record<string, unknown>[]> }).tables;
    expect(rows.student_details[0]).toMatchObject({ user_id: STUDENT_ID, ...GOOD, phone: "9876543210", confirmed_at: expect.any(String) });
    expect(rows.profiles[0]).toMatchObject({ mobile_number: "9876543210" });
    expect((await get()).data).toEqual({ v: 1, needed: false, values: null });
  });

  it("a wrong answer names its field and saves nothing; without the tick it is refused", async () => {
    const bad = await post({ ...GOOD, phone: "12345", confirmed: true });
    expect(bad).toMatchObject({ ok: false, error: { code: "bad_request", details: { errors: { phone: "Enter a 10-digit Indian mobile number." } } } });
    expect((await post(GOOD)).ok).toBe(false);
    expect((await get()).data).toMatchObject({ needed: true });
  });

  it("the name is given once: the same details sent again are fine, another name is refused until an admin asks again", async () => {
    const rows = (G.db as unknown as { tables: Record<string, Record<string, unknown>[]> }).tables;
    expect((await post({ ...GOOD, confirmed: true })).ok).toBe(true);
    expect((await post({ ...GOOD, city: "Surat", confirmed: true })).ok).toBe(true);
    const other = await post({ ...GOOD, full_name: "Someone Else", confirmed: true });
    expect(other).toMatchObject({ ok: false, error: { details: { errors: { full_name: expect.stringContaining("already saved") } } } });
    expect(rows.profiles[0].name).toBe("Asha Rao");
    rows.student_details[0].confirmed_at = null;
    expect((await post({ ...GOOD, full_name: "Asha R Rao", confirmed: true })).ok).toBe(true);
    expect(rows.profiles[0].name).toBe("Asha R Rao");
  });
});
