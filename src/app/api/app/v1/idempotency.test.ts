import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { appReq, noParams, params, read } from "@/lib/app-api/test-kit";

/**
 * A write sent twice with the same key (double tap, or a retry after the
 * answer was lost) happens once and answers the same. With no key every
 * request writes, exactly as older app builds expect.
 */
const h = vi.hoisted(() => ({ caseLog: vi.fn(), submitText: vi.fn(), afterSubmit: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/clinic/db", () => ({ clinicDb: () => ({}) }));
vi.mock("@/lib/clinic/student", () => ({ submitCaseLog: h.caseLog }));
vi.mock("@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions", () => ({ submitTextAssignment: h.submitText }));
vi.mock("@/lib/app-api/assignments", () => ({ openAssignment: async () => undefined, afterSubmit: h.afterSubmit }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { IDEMPOTENCY_TABLE } from "@/lib/idempotency";
import { POST as caseLog } from "./clinic/opd/logs/route";
import { POST as text } from "./assignments/[assignmentId]/text/route";

const P1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const KEY = "tap-0001-abcdef";
const keyed = (key: string) => ({ "Idempotency-Key": key });

function setUp() {
  resetGuard({ [IDEMPOTENCY_TABLE]: [] });
  G.db.unique[IDEMPOTENCY_TABLE] = [["user_id", "scope", "key"]];
  clearDeviceCache();
}

beforeEach(() => {
  setUp();
  h.caseLog.mockReset().mockImplementation(async () => ({ id: `visit-${h.caseLog.mock.calls.length}` }));
  h.submitText.mockReset().mockResolvedValue({ error: null });
  h.afterSubmit.mockReset().mockImplementation(async () => ({ submission: { id: "sub1", n: h.afterSubmit.mock.calls.length } }));
});

describe("keyed writes", () => {
  it("case log: the same key twice saves once", async () => {
    const body = { assignmentId: P1, cases: 3 };
    const send = (key?: string) => caseLog(appReq("/clinic/opd/logs", { method: "POST", body, headers: key ? keyed(key) : {} }), noParams).then(read);
    const a = await send(KEY);
    if (!a.ok) throw new Error(`case log body refused: ${JSON.stringify(a.error)}`);
    expect(await send(KEY)).toEqual(a);
    expect(h.caseLog).toHaveBeenCalledTimes(1);
    await send();
    await send();
    expect(h.caseLog).toHaveBeenCalledTimes(3);
  });
  it("typed hand-in: the same key twice sends once; a failed send frees the key for the retry", async () => {
    const send = () => text(appReq("/assignments/a1/text", { method: "POST", body: { text: "My answer", clientId: KEY } }), params({ assignmentId: "a1" })).then(read);
    h.afterSubmit.mockRejectedValueOnce(new Error("database unreachable"));
    expect((await send()).error?.code).toBe("server_error");
    const a = await send();
    expect(a.ok).toBe(true);
    expect(await send()).toEqual(a);
    expect(h.submitText).toHaveBeenCalledTimes(2);
  });
});
