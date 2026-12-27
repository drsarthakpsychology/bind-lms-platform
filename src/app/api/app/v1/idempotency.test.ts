import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { appReq, noParams, params, read } from "@/lib/app-api/test-kit";

/**
 * A write sent twice with the same key (double tap, or a retry after the
 * answer was lost) happens once and answers the same. With no key every
 * request writes, exactly as older app builds expect.
 */
const h = vi.hoisted(() => ({ caseLog: vi.fn(), submitText: vi.fn(), afterSubmit: vi.fn(), reply: vi.fn(), online: vi.fn() }));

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
vi.mock("@/app/(dashboard)/admin/inbox/actions", () => ({ replyFromInbox: h.reply }));
vi.mock("@/lib/clinic/online-store", () => ({ requestOnline: h.online, getMyOnline: vi.fn() }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { IDEMPOTENCY_TABLE } from "@/lib/idempotency";
import { POST as caseLog } from "./clinic/opd/logs/route";
import { POST as text } from "./assignments/[assignmentId]/text/route";
import { POST as replyMany } from "./admin/doubts/reply-many/route";
import { POST as online } from "./clinic/online/route";
import { ADMIN_TOKEN } from "@/lib/app-api/test-kit";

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

describe("many answers in one", () => {
  it("the same send again tries only the ones that failed", async () => {
    const P2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    let down = true;
    h.reply.mockReset().mockImplementation(async (id: string) => ({ error: id === P2 && down ? "Try again." : null }));
    const send = () => replyMany(appReq("/admin/doubts/reply-many", { method: "POST", body: { ids: [P1, P2], text: "Yes" }, headers: keyed(KEY), token: ADMIN_TOKEN } as never), noParams).then(read);
    expect((await send()).data).toMatchObject({ sent: [P1], failed: [{ id: P2 }] });
    down = false;
    expect((await send()).data).toEqual({ sent: [P1, P2], failed: [] });
    expect(h.reply.mock.calls.map((c) => c[0])).toEqual([P1, P2, P2]);
  });
});

describe("asking to join online", () => {
  it("the same form twice asks once", async () => {
    h.online.mockReset().mockResolvedValue({ requests: [] });
    const send = (k: string) => online(appReq("/clinic/online", { method: "POST", body: { sessionIds: [P1], clientId: "form-00000001" }, headers: keyed(k) }), noParams).then(read);
    await send("w-00000001");
    await send("w-00000002");
    expect(h.online).toHaveBeenCalledTimes(1);
  });
});
