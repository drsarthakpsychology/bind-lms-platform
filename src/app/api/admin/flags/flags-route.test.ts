import { beforeEach, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown as TestDb }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "me", email: null }) }));
vi.mock("@/lib/auth/audit", () => ({ auditQuietly: async () => true }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => h.db.from(t) }) }));

import { POST } from "./route";

const post = (body: object) => POST(new Request("http://x/api/admin/flags", { method: "POST", body: JSON.stringify(body) }));
beforeEach(() => {
  h.db = makeTestDb({ feature_flags: [{ key: "look_blocks", status: "unlocked" }] });
});

it("a switch somebody else has moved since is not moved over", async () => {
  const r = await post({ key: "look_blocks", status: "off", from: "live" });
  expect(r.status).toBe(409);
  expect(await r.json()).toMatchObject({ changed: true, now: "unlocked" });
  expect(h.db.tables.feature_flags[0].status).toBe("unlocked");
  expect((await post({ key: "look_blocks", status: "off", from: "unlocked" })).status).toBe(200);
  expect(h.db.tables.feature_flags[0].status).toBe("off");
});
