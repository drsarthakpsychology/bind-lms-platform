import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "./test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: () => { throw new Error("no request"); } }));
const h = vi.hoisted(() => ({ db: null as unknown as TestDb, targets: [] as { userId: string; token: string }[], dropped: [] as string[][] }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("./devices", () => ({
  activePushTargets: async (ids: string[]) => h.targets.filter((t) => ids.includes(t.userId)),
  dropPushTokens: async (t: string[]) => void h.dropped.push(t),
  tableMissing: (e: { code?: string } | null) => e?.code === "PGRST205",
}));
vi.mock("./prefs", () => ({ loadPrefsMany: async () => new Map() }));

import { sendPush } from "./push";
import { postBatch, type ExpoMessage } from "./push-expo";
import { MAX_AGE_MS, MAX_TRIES, PUSH_RETRY_TABLE, RETRY_GAP_MS, loadPushRetryCounts, retryFailedPushes } from "./push-retry";

const T0 = Date.parse("2026-12-19T10:00:00Z");
const rows = () => h.db.tables[PUSH_RETRY_TABLE];
const bell = [{ id: "n1", user_id: "u1", title: "OPD today", body: "Morning batch" }];
const taken = (n = 1) => new Response(JSON.stringify({ data: Array.from({ length: n }, (_, i) => ({ status: "ok", id: `t${i}` })) }), { status: 200 });
const down = () => new Response("bad gateway", { status: 502 });
const timeout = () => Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" });
const msg = (to: string): ExpoMessage => ({ to, title: "t", body: "b", sound: "default", priority: "high", channelId: "messages", data: { notificationId: "n1", type: "message", target: null } as never });
const waiting = (over: Record<string, unknown> = {}) => ({ id: "r1", kind: "messages", messages: [msg("tokA")], users: { tokA: "u1" }, status: "waiting", attempts: 0, reason: "HTTP 502", created_at: new Date(T0).toISOString(), updated_at: new Date(T0).toISOString(), next_at: new Date(T0 + RETRY_GAP_MS).toISOString(), ...over });
const LATER = T0 + RETRY_GAP_MS + 1000;

beforeEach(() => {
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "k");
  vi.stubEnv("APP_PUSH_DISABLED", "");
  h.db = makeTestDb({ [PUSH_RETRY_TABLE]: [], app_push_tickets: [] });
  h.targets = [{ userId: "u1", token: "tokA" }];
  h.dropped = [];
});

describe("postBatch: what Expo said", () => {
  const userOf = new Map([["tokA", "u1"]]);
  it("an error status, or a server that was never reached, is a clear no (safe to send again)", async () => {
    expect(await postBatch([msg("tokA")], userOf, (async () => down()) as never)).toEqual({ state: "refused", why: "HTTP 502" });
    const dns = Object.assign(new TypeError("fetch failed"), { cause: { code: "ENOTFOUND" } });
    expect(await postBatch([msg("tokA")], userOf, (async () => { throw dns; }) as never)).toEqual({ state: "refused", why: "ENOTFOUND" });
  });
  it("a timeout or an unreadable answer is unsure (it may have gone through)", async () => {
    expect((await postBatch([msg("tokA")], userOf, (async () => { throw timeout(); }) as never)).state).toBe("unsure");
    expect((await postBatch([msg("tokA")], userOf, (async () => new Response("<html>", { status: 200 })) as never)).state).toBe("unsure");
  });
  it("a rate-limited message inside a taken batch is marked to send again", async () => {
    const res = new Response(JSON.stringify({ data: [{ status: "ok", id: "t1" }, { status: "error", details: { error: "MessageRateExceeded" } }] }), { status: 200 });
    const out = await postBatch([msg("tokA"), msg("tokB")], userOf, (async () => res) as never);
    expect(out).toMatchObject({ state: "taken", accepted: 1, again: [{ to: "tokB" }] });
  });
});

describe("sendPush keeps what Expo did not take", () => {
  it("Expo answers 502: the batch is kept as waiting, with who it was for", async () => {
    expect(await sendPush(bell, "messages", { fetchImpl: (async () => down()) as never })).toBe(0);
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toMatchObject({ kind: "messages", status: "waiting", attempts: 0, reason: "HTTP 502", users: { tokA: "u1" } });
    expect((rows()[0].messages as ExpoMessage[])[0]).toMatchObject({ to: "tokA", title: "OPD today" });
  });
  it("no answer in time: kept as unsure, which is never sent again", async () => {
    await sendPush(bell, "messages", { fetchImpl: (async () => { throw timeout(); }) as never });
    expect(rows()[0]).toMatchObject({ status: "unsure" });
    const f = vi.fn(async () => taken());
    expect(await retryFailedPushes({ fetchImpl: f as never, now: Date.now() + RETRY_GAP_MS + 1000 })).toMatchObject({ ready: true, tried: 0 });
    expect(f).not.toHaveBeenCalled();
  });
  it("a taken batch keeps nothing", async () => {
    expect(await sendPush(bell, "messages", { fetchImpl: (async () => taken()) as never })).toBe(1);
    expect(rows()).toEqual([]);
  });
  it("before the SQL step (no table): the send still answers, nothing crashes", async () => {
    h.db = makeTestDb({}, [PUSH_RETRY_TABLE, "app_push_tickets"]);
    expect(await sendPush(bell, "messages", { fetchImpl: (async () => down()) as never })).toBe(0);
    expect(await retryFailedPushes({ now: LATER })).toMatchObject({ ready: false, tried: 0 });
    expect(await loadPushRetryCounts(7)).toMatchObject({ ready: false });
  });
});

describe("retryFailedPushes (the cron)", () => {
  it("the failed batch is sent on the next run, once: a second run sends nothing", async () => {
    await sendPush(bell, "messages", { fetchImpl: (async () => down()) as never });
    const f = vi.fn(async () => taken());
    const next = Date.now() + RETRY_GAP_MS + 1000;
    expect(await retryFailedPushes({ fetchImpl: f as never, now: next })).toMatchObject({ ready: true, tried: 1, sent: 1 });
    expect(rows()[0]).toMatchObject({ status: "sent", attempts: 1 });
    expect(h.db.tables.app_push_tickets).toHaveLength(1);
    expect(await retryFailedPushes({ fetchImpl: f as never, now: next + 600_000 })).toMatchObject({ tried: 0, sent: 0 });
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("not before its time", async () => {
    rows().push(waiting());
    const f = vi.fn(async () => taken());
    await retryFailedPushes({ fetchImpl: f as never, now: T0 + 1000 });
    expect(f).not.toHaveBeenCalled();
  });
  it("two runs at once: only one sends it", async () => {
    rows().push(waiting());
    const f = vi.fn(async () => taken());
    await Promise.all([retryFailedPushes({ fetchImpl: f as never, now: LATER }), retryFailedPushes({ fetchImpl: f as never, now: LATER })]);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it(`still refused: tried ${MAX_TRIES} times, then given up for good`, async () => {
    rows().push(waiting());
    const f = vi.fn(async () => down());
    let now = LATER;
    for (let i = 0; i < MAX_TRIES + 2; i++) {
      await retryFailedPushes({ fetchImpl: f as never, now });
      now += RETRY_GAP_MS + 1000;
    }
    expect(f).toHaveBeenCalledTimes(MAX_TRIES);
    expect(rows()[0]).toMatchObject({ status: "gave_up", attempts: MAX_TRIES });
  });
  it("a retry that gets no answer in time stops there (never a second copy)", async () => {
    rows().push(waiting());
    const f = vi.fn(async () => { throw timeout(); });
    expect(await retryFailedPushes({ fetchImpl: f as never, now: LATER })).toMatchObject({ unsure: 1 });
    await retryFailedPushes({ fetchImpl: f as never, now: LATER + 600_000 });
    expect(f).toHaveBeenCalledTimes(1);
    expect(rows()[0].status).toBe("unsure");
  });
  it("too old, or the phone is no longer the student's: given up without sending", async () => {
    rows().push(waiting({ id: "old", created_at: new Date(T0 - MAX_AGE_MS).toISOString() }), waiting({ id: "gone", messages: [msg("tokOld")], users: { tokOld: "u1" } }));
    const f = vi.fn(async () => taken());
    expect(await retryFailedPushes({ fetchImpl: f as never, now: LATER })).toMatchObject({ gaveUp: 2, tried: 0 });
    expect(f).not.toHaveBeenCalled();
    expect(rows().map((r) => r.reason)).toEqual(["too old to send", "no active phone"]);
  });
  it("counts for an admin page", async () => {
    rows().push(waiting(), waiting({ id: "r2", status: "sent" }), waiting({ id: "r3", status: "gave_up" }), waiting({ id: "r4", status: "unsure" }));
    expect(await loadPushRetryCounts(7, undefined, LATER)).toEqual({ ready: true, waiting: 1, sent: 1, gaveUp: 1, unsure: 1 });
  });
});
