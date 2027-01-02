import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, appReq, noParams, profileRow, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({ add: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/app/(dashboard)/admin/cohorts/actions", () => ({ addPeopleToCohort: h.add }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { LOGIN_WAITING } from "@/lib/auth/roster";
import { POST } from "./route";

const U = "11111111-2222-4333-8444-555555555555";
const body = { emails: ["a@x.org", "b@x.org", "c@x.org"], cohortId: U, scope: "full", sendEmail: true };
const send = async () => read(await POST(appReq("/admin/students/add", { token: ADMIN_TOKEN, method: "POST", body }), noParams));

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  h.add.mockReset();
});

describe("POST /admin/students/add", () => {
  it("names each account and tells an email that waits from one that was refused; the old fields stay", async () => {
    G.db.tables.profiles.push(profileRow({ id: U, email: "a@x.org" }));
    const rows = [
      { email: "a@x.org", outcome: "created", mailed: false, reason: `Account ready, email failed: ${LOGIN_WAITING}` },
      { email: "b@x.org", outcome: "added", mailed: false, reason: "Account ready, email failed: refused" },
      { email: "c@x.org", outcome: "failed", mailed: false, reason: "No account." },
    ];
    h.add.mockResolvedValue({ error: null, rows, invalid: [] });
    const r = await send();
    expect(r.data.rows).toEqual([{ ...rows[0], id: U, waiting: true }, { ...rows[1], waiting: false }, { ...rows[2], waiting: false }]);
    expect(r.data.invalid).toEqual([]);
  });
});
