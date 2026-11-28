import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ db: null as unknown as TestDb, attempts: [] as unknown[][] }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => h.db.from(t) }) }));
vi.mock("@/lib/learn/model/server", () => ({ recordAttempts: async (_u: string, a: unknown[]) => void h.attempts.push(a) }));

import { storeLearnEvents } from "./events-store";

const body = { path: "/study/m1", events: [{ type: "widget" as const, kind: "mcq", ok: true, skill: "s1", at: "2026-11-28T10:00:00.000Z" }, { type: "widget" as const, kind: "mcq", ok: false, skill: "s1", at: "2026-11-28T10:00:01.000Z" }] };

beforeEach(() => {
  h.db = makeTestDb({ learn_events: [] });
  h.attempts = [];
});

describe("storeLearnEvents with the save's id (integrity-10)", () => {
  it("a batch sent again is stored and counted once", async () => {
    expect(await storeLearnEvents("u1", body, "s123")).toBe("ok");
    expect(await storeLearnEvents("u1", body, "s123")).toBe("ok");
    expect(h.db.tables.learn_events.map((r) => r.client_id)).toEqual(["s123:0", "s123:1"]);
    expect(h.attempts.map((a) => a.length)).toEqual([2]); // the second send feeds nothing new to the model
  });
  it("without an id, as before", async () => {
    await storeLearnEvents("u1", body);
    await storeLearnEvents("u1", body);
    expect(h.db.tables.learn_events).toHaveLength(4);
  });
  it("before the SQL is pasted: stored as before", async () => {
    const from = h.db.from;
    h.db.from = (t: string) => {
      const q = from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
      q.upsert = () => ({ select: () => ({ then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "PGRST204", message: "Could not find the 'client_id' column of 'learn_events'" } }).then(ok) }) });
      return q as never;
    };
    expect(await storeLearnEvents("u1", body, "s123")).toBe("ok");
    expect(h.db.tables.learn_events).toHaveLength(2);
    expect(h.attempts.map((a) => a.length)).toEqual([2]);
  });
});
