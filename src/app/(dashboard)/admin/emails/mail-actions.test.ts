import { beforeEach, expect, it, vi } from "vitest";
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";

const h = vi.hoisted(() => ({ db: null as unknown, me: { id: "a" } as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => h.me }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/auth/roster", () => ({ logEmailSend: vi.fn(), sendResendEmail: vi.fn() }));
import { setArchived } from "./mail-actions";

let db: FakeDb;
beforeEach(() => {
  h.me = { id: "a" };
  h.db = db = fakeDb({ email_inbound: [{ id: "m1", archived_at: null }] });
});

it("archives and puts back", async () => {
  expect(await setArchived("m1", true)).toEqual({ error: null });
  expect(db.tables.email_inbound![0]!.archived_at).toBeTruthy();
  expect(await setArchived("m1", false)).toEqual({ error: null });
  expect(db.tables.email_inbound![0]!.archived_at).toBeNull();
});
it("never says it worked when it did not", async () => {
  expect((await setArchived("gone", true)).error).toBe("That email is gone.");
  db.missingTables.push("email_inbound");
  expect((await setArchived("m1", true)).error).toBe("Could not save. Try again.");
  h.me = null;
  expect((await setArchived("m1", true)).error).toBe("Not authorized.");
});
