import { beforeEach, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/auth/api-guard", () => ({ requireStudentApi: async () => ({ ok: true, profile: { id: "u1" } }), denyUnlessGate: async () => null }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
import { POST } from "./route";

let db: TestDb;
beforeEach(() => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  h.db = db = makeTestDb({ competencies: [{ id: "k1", key: "risk_assessment" }], competency_events: [], idempotency_keys: [] }, [], { idempotency_keys: [["user_id", "scope", "key"]] });
});
const send = (clientId?: string) => POST(new Request("https://x.test/c", { method: "POST", body: JSON.stringify({ tool: "osce", keys: ["risk_assessment"], score: 3, ...(clientId ? { clientId } : {}) }) }));

it("credits the same write once, and another one again", async () => {
  expect(await (await send("w-same-0001")).json()).toEqual({ ok: true, credited: 1 });
  expect(await (await send("w-same-0001")).json()).toEqual({ ok: true, credited: 1 });
  expect(db.tables.competency_events).toHaveLength(1);
  await send("w-other-001");
  await send();
  expect(db.tables.competency_events).toHaveLength(3);
});
