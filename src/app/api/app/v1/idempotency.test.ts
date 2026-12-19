import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { STUDENT_ID, appReq, noParams, params, read } from "@/lib/app-api/test-kit";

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
import { POST as post } from "./wall/posts/route";
import { POST as reply } from "./wall/posts/[postId]/replies/route";
import { POST as caseLog } from "./clinic/opd/logs/route";
import { POST as text } from "./assignments/[assignmentId]/text/route";

const P1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const KEY = "tap-0001-abcdef";
const keyed = (key: string) => ({ "Idempotency-Key": key });
const posts = () => G.db.tables.wall_posts;

function setUp(missing: string[] = []) {
  resetGuard({ wall_posts: [], wall_replies: [], [IDEMPOTENCY_TABLE]: [] }, missing);
  G.db.unique[IDEMPOTENCY_TABLE] = [["user_id", "scope", "key"]];
  clearDeviceCache();
}

beforeEach(() => {
  setUp();
  h.caseLog.mockReset().mockImplementation(async () => ({ id: `visit-${h.caseLog.mock.calls.length}` }));
  h.submitText.mockReset().mockResolvedValue({ error: null });
  h.afterSubmit.mockReset().mockImplementation(async () => ({ submission: { id: "sub1", n: h.afterSubmit.mock.calls.length } }));
});

describe("wall post", () => {
  const send = (headers: Record<string, string> = {}, body: Record<string, unknown> = { content: "Hello" }) => post(appReq("/wall/posts", { method: "POST", body, headers }), noParams).then(read);

  it("the same key twice: one post, and the second answer is the first", async () => {
    const a = await send(keyed(KEY));
    const b = await send(keyed(KEY));
    expect(a.ok).toBe(true);
    expect(b).toEqual(a);
    expect(posts()).toHaveLength(1);
    expect(G.db.tables[IDEMPOTENCY_TABLE][0]).toMatchObject({ user_id: STUDENT_ID, scope: "wall-post", key: KEY, status: "done" });
  });
  it("a double tap (both at once): one post", async () => {
    const [a, b] = await Promise.all([send(keyed(KEY)), send(keyed(KEY))]);
    expect(a.ok && b.ok).toBe(true);
    expect(b.data).toEqual(a.data);
    expect(posts()).toHaveLength(1);
  });
  it("the key can come in the body as clientId", async () => {
    await send({}, { content: "Hello", clientId: KEY });
    await send({}, { content: "Hello", clientId: KEY });
    expect(posts()).toHaveLength(1);
  });
  it("no key (older app builds): every request posts, and the answer keeps its shape", async () => {
    const a = await send();
    const b = await send();
    expect(Object.keys(a.data)).toEqual(["id"]);
    expect(b.data.id).not.toBe(a.data.id);
    expect(posts()).toHaveLength(2);
    expect(G.db.tables[IDEMPOTENCY_TABLE]).toEqual([]);
  });
  it("a different key is a different post", async () => {
    await send(keyed(KEY));
    await send(keyed("tap-0002-abcdef"));
    expect(posts()).toHaveLength(2);
  });
  it("the same key with other words is refused, nothing more is posted", async () => {
    await send(keyed(KEY));
    expect((await send(keyed(KEY), { content: "Something else" })).error?.code).toBe("bad_request");
    expect(posts()).toHaveLength(1);
  });
  it("before the SQL step (no table): posting works as today, with no protection and no crash", async () => {
    setUp([IDEMPOTENCY_TABLE]);
    expect((await send(keyed(KEY))).ok).toBe(true);
    expect((await send(keyed(KEY))).ok).toBe(true);
    expect(posts()).toHaveLength(2);
  });
});

describe("other writes", () => {
  it("wall reply: the same key twice makes one reply", async () => {
    const send = () => reply(appReq(`/wall/posts/${P1}/replies`, { method: "POST", body: { content: "Me too" }, headers: keyed(KEY) }), params({ postId: P1 })).then(read);
    const a = await send();
    expect(await send()).toEqual(a);
    expect(G.db.tables.wall_replies).toHaveLength(1);
  });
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
