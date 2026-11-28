import { beforeEach, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { importRoster } from "./roster";

/** In-memory database + a fake auth that creates a profile row like the real trigger does. */
let db: TestDb;
let users: Map<string, { id: string; email: string; last_sign_in_at: string | null }>;
let failInviteFor: string | null;
let n: number;

function admin(): SupabaseClient {
  return {
    from: (t: string) => {
      const q = db.from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
      if (t === "credential_invites" && failInviteFor) {
        const up = q.upsert.bind(q);
        q.upsert = (p: unknown, o: unknown) => ((p as { email: string }).email === failInviteFor ? { then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { message: "timeout" } }).then(ok) } : up(p, o));
      }
      return q;
    },
    auth: {
      admin: {
        createUser: async ({ email }: { email: string }) => {
          if ([...users.values()].some((u) => u.email === email)) return { data: null, error: { message: "A user with this email address has already been registered" } };
          const id = `u${++n}`;
          users.set(id, { id, email, last_sign_in_at: null });
          db.tables.profiles.push({ id, email, role: "student", scope: "full" });
          return { data: { user: { id } }, error: null };
        },
        getUserById: async (id: string) => ({ data: { user: users.get(id) ?? null }, error: null }),
      },
    },
  } as unknown as SupabaseClient;
}

beforeEach(() => {
  db = makeTestDb({ profiles: [], credential_invites: [] });
  users = new Map();
  failInviteFor = null;
  n = 0;
});

const rows = [
  { name: "Asha", email: "asha@x.org" },
  { name: "Ravi", email: "ravi@x.org" },
];

describe("importRoster writes each row as it goes (integrity-4)", () => {
  it("every created account has its scope and pending invite", async () => {
    const r = await importRoster(rows, { admin: admin(), scope: "lectures_only" });
    expect(r.created).toBe(2);
    expect(db.tables.profiles.map((p) => p.scope)).toEqual(["lectures_only", "lectures_only"]);
    expect(db.tables.credential_invites.map((c) => [c.email, c.status])).toEqual([["asha@x.org", "pending"], ["ravi@x.org", "pending"]]);
  });

  it("a run cut short is repaired by running it again", async () => {
    // First run: Ravi's invite write fails (as if the run stopped there).
    failInviteFor = "ravi@x.org";
    const first = await importRoster(rows, { admin: admin(), scope: "lectures_only" });
    expect(first.failures.map((f) => f.email)).toEqual(["ravi@x.org"]);
    // Simulate the old failure too: Ravi's scope never landed.
    db.tables.profiles[1].scope = "full";
    failInviteFor = null;

    const again = await importRoster(rows, { admin: admin(), scope: "lectures_only" });
    expect(again.duplicatesSkipped).toBe(1); // Asha: really done before
    expect(again.created).toBe(1); // Ravi: repaired, listed so the email can be sent
    expect(again.createdAccounts.map((a) => a.email)).toEqual(["ravi@x.org"]);
    expect(db.tables.profiles[1].scope).toBe("lectures_only");
    expect(db.tables.credential_invites.map((c) => c.email).sort()).toEqual(["asha@x.org", "ravi@x.org"]);
  });

  it("never changes the scope of someone who already signed in", async () => {
    await importRoster([rows[0]], { admin: admin(), scope: "full" });
    db.tables.credential_invites = [];
    users.get("u1")!.last_sign_in_at = "2026-11-01T00:00:00Z";
    await importRoster([rows[0]], { admin: admin(), scope: "lectures_only" });
    expect(db.tables.profiles[0].scope).toBe("full");
    expect(db.tables.credential_invites).toHaveLength(1);
  });

  it("never re-invites a removed or deleted account", async () => {
    await importRoster([rows[0]], { admin: admin(), scope: "full" });
    db.tables.credential_invites = [];
    Object.assign(db.tables.profiles[0], { status: "blocked", block_reason: "[removed]" });
    const r = await importRoster([rows[0]], { admin: admin(), scope: "full" });
    expect(r.created).toBe(0);
    expect(r.failures).toEqual([{ row: 0, email: "asha@x.org", reason: "Account removed, not re-invited." }]);
    expect(db.tables.credential_invites).toEqual([]);
  });

  it("keeps an invite that was already sent", async () => {
    await importRoster([rows[0]], { admin: admin(), scope: "full" });
    db.tables.credential_invites[0].status = "sent";
    const r = await importRoster([rows[0]], { admin: admin(), scope: "full" });
    expect(r.duplicatesSkipped).toBe(1);
    expect(db.tables.credential_invites[0].status).toBe("sent");
  });

  it("two imports of the same list at once make one account each", async () => {
    await Promise.all([importRoster(rows, { admin: admin(), scope: "full" }), importRoster(rows, { admin: admin(), scope: "full" })]);
    expect(users.size).toBe(2);
    expect(db.tables.credential_invites).toHaveLength(2);
  });
});
