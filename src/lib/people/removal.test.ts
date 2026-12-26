import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { CLEANUP_WARNING, declineDeletionRequest, deleteAccount, loadRemovalData, loadRemovedIdsFrom, removeAccess, restoreAccess, type RemovalDb } from "./removal";
import { DELETED_NAME, REFUSE, removalNote, STILL_LOCKED } from "./removal-rules";

const ME = { id: "me", role: "admin", email: "owner@x.org" };
const NOW = new Date("2026-11-22T06:00:00Z");

let db: TestDb;
let authCalls: { id: string; attrs: Record<string, unknown> }[];
let authFails: boolean;
let client: RemovalDb;

const profile = (over: Record<string, unknown>) => ({ status: "active", block_reason: null, role: "student", is_test: false, roll_number: null, active_session_token: "tok", mobile_number: "9876543210", ...over });

beforeEach(() => {
  db = makeTestDb({
    profiles: [
      profile({ id: "me", email: "owner@x.org", name: "Owner", role: "admin" }),
      profile({ id: "s1", email: "asha@x.org", name: "Asha Rao", roll_number: "VIBHA-000001" }),
      profile({ id: "v1", email: "view@x.org", name: "Vik", role: "view_admin" }),
      profile({ id: "t1", email: "bot@x.test", name: "Test", is_test: true }),
    ],
    app_devices: [{ id: "d1", user_id: "s1", device_id: "p", active: true, push_token: "ExponentPushToken[x]" }],
    student_details: [{ user_id: "s1", full_name: "Asha Rao", phone: "9876543210" }],
    journal_entries: [{ id: "j1", user_id: "s1", body: "private" }],
    library_notes: [],
    notifications: [{ id: "n1", user_id: "s1" }],
    credential_invites: [{ id: "c1", email: "asha@x.org", name: "Asha", user_id: null }],
    crm_contacts: [{ email: "asha@x.org", name: "Asha", phone: "98", paid_at: "2026-10-01T00:00:00Z" }],
    credentials: [
      { id: "cr1", credential_id: "VIBHA-C-1", type: "certificate", user_id: "s1", student_name: "Asha Rao", recipient_email: "asha@x.org", recipient_phone: "98" },
      { id: "cr2", credential_id: "VIBHA-B-1", type: "badge", user_id: "s1", student_name: "Asha Rao", recipient_email: null, recipient_phone: null },
    ],
    certificates: [{ id: "old1", user_id: "s1", student_name: "Asha Rao" }],
    progress: [{ id: "p1", user_id: "s1", lesson_id: "l1" }],
    checkins: [{ id: "a1", user_id: "s1", status: "present" }],
    app_deletion_requests: [{ id: "r1", user_id: "s1", email: "asha@x.org", reason: "leaving", status: "open", created_at: "2026-11-20T00:00:00Z", handled_at: null }],
    admin_audit_log: [],
  });
  authCalls = [];
  authFails = false;
  client = { from: (t) => db.from(t), auth: { admin: { updateUserById: async (id, attrs) => (authCalls.push({ id, attrs }), { error: authFails ? { message: "down" } : null }) } } };
});

const row = (id: string) => db.tables.profiles.find((p) => p.id === id)!;
const audits = () => db.tables.admin_audit_log.map((a) => a.action);

describe("removeAccess", () => {
  it("blocks, marks, bans the sign-in, signs out phones and logs", async () => {
    expect(await removeAccess(client, ME, "s1", "left the course", NOW)).toEqual({ error: null });
    expect(row("s1")).toMatchObject({ status: "blocked", block_reason: "[removed] left the course", active_session_token: null, removed_at: NOW.toISOString(), removed_by: "me" });
    expect(authCalls).toEqual([{ id: "s1", attrs: { ban_duration: "876000h" } }]);
    expect(db.tables.app_devices[0]).toMatchObject({ active: false, push_token: null });
    expect(audits()).toEqual(["person.access_removed"]);
  });
  it("keeps every record and certificate", async () => {
    await removeAccess(client, ME, "s1", null, NOW);
    expect(db.tables.progress).toHaveLength(1);
    expect(db.tables.certificates).toHaveLength(1);
    expect(db.tables.credentials[0].recipient_email).toBe("asha@x.org");
    expect(row("s1").name).toBe("Asha Rao");
  });
  it("still blocks when Supabase Auth is down (the block is what stops them)", async () => {
    authFails = true;
    expect(await removeAccess(client, ME, "s1", null, NOW)).toEqual({ error: null });
    expect(row("s1").status).toBe("blocked");
  });
  it("works for staff", async () => {
    expect((await removeAccess(client, ME, "v1", null, NOW)).error).toBeNull();
    expect(row("v1").status).toBe("blocked");
  });
  it("refuses a view admin, yourself and the last Super Admin, writing nothing", async () => {
    expect((await removeAccess(client, { id: "v1", role: "view_admin" }, "s1")).error).toBe(REFUSE.notAllowed);
    expect((await removeAccess(client, ME, "me")).error).toBe(REFUSE.self);
    expect(db.log.filter((l) => l.op !== "select")).toEqual([]);
    expect(authCalls).toEqual([]);
  });
  it("refuses a missing person", async () => {
    expect((await removeAccess(client, ME, "nope")).error).toBe(REFUSE.notFound);
  });
});

describe("restoreAccess", () => {
  it("undoes a removal and lifts the ban", async () => {
    await removeAccess(client, ME, "s1", null, NOW);
    authCalls = [];
    expect(await restoreAccess(client, ME, "s1")).toEqual({ error: null });
    expect(row("s1")).toMatchObject({ status: "active", block_reason: null, removed_at: null });
    expect(authCalls).toEqual([{ id: "s1", attrs: { ban_duration: "none" } }]);
    expect(audits()).toEqual(["person.access_removed", "person.access_restored"]);
  });
  it("someone who was locked before stays locked, with the same reason, and the admin is told", async () => {
    Object.assign(row("s1"), { status: "blocked", block_reason: "fee [not] paid" });
    await removeAccess(client, ME, "s1", "left", NOW);
    expect(removalNote(row("s1").block_reason as string)).toBe("left");
    expect(await restoreAccess(client, ME, "s1")).toEqual({ error: null, warning: STILL_LOCKED });
    expect(row("s1")).toMatchObject({ status: "blocked", block_reason: "fee [not] paid", removed_at: null });
    // A lock with no reason, and no note.
    row("s1").block_reason = null;
    await removeAccess(client, ME, "s1", null, NOW);
    await restoreAccess(client, ME, "s1");
    expect(row("s1")).toMatchObject({ status: "blocked", block_reason: null });
  });
  it("puts the block back when the sign-in cannot be turned on", async () => {
    await removeAccess(client, ME, "s1", "x", NOW);
    authFails = true;
    expect((await restoreAccess(client, ME, "s1")).error).toMatch(/Try again/);
    expect(row("s1").status).toBe("blocked");
  });
  it("does not restore a plain lock or a deleted account", async () => {
    row("s1").status = "blocked";
    row("s1").block_reason = "fee";
    expect((await restoreAccess(client, ME, "s1")).error).toBe(REFUSE.notRemoved);
    row("s1").block_reason = "[deleted]";
    expect((await restoreAccess(client, ME, "s1")).error).toBe(REFUSE.deletedForGood);
  });
});

describe("deleteAccount", () => {
  it("needs the typed name", async () => {
    expect((await deleteAccount(client, ME, "s1", "Asha")).error).toBe(REFUSE.nameMismatch);
    expect(row("s1").email).toBe("asha@x.org");
  });
  it("clears the sign-in, personal details and learning rows, as the public page says; certificates stay checkable", async () => {
    expect(await deleteAccount(client, ME, "s1", "asha rao", { now: NOW, requestId: "r1" })).toEqual({ error: null });
    expect(row("s1")).toMatchObject({ status: "blocked", block_reason: "[deleted]", email: null, name: DELETED_NAME, mobile_number: null, active_session_token: null, deleted_at: NOW.toISOString() });
    // The roll number goes too (the page promises it; live, once the pending SQL lets it change).
    expect(row("s1").roll_number).toBeNull();
    const a = authCalls[0];
    expect(a.id).toBe("s1");
    expect(a.attrs).toMatchObject({ email: "deleted-s1@removed.vibhapsychology.com", ban_duration: "876000h", user_metadata: {} });
    expect(String(a.attrs.password).length).toBeGreaterThan(30);
    expect(db.tables.student_details).toEqual([]);
    expect(db.tables.journal_entries).toEqual([]);
    expect(db.tables.notifications).toEqual([]);
    expect(db.tables.app_devices).toEqual([]);
    expect(db.tables.credential_invites).toEqual([]);
    // Certificates stay checkable by their number, without contact details; badges go; learning rows are gone.
    expect(db.tables.certificates).toHaveLength(1);
    expect(db.tables.credentials).toEqual([expect.objectContaining({ credential_id: "VIBHA-C-1", student_name: "Asha Rao", recipient_email: null, recipient_phone: null })]);
    expect(db.tables.progress).toEqual([]);
    expect(db.tables.checkins).toEqual([]);
    // A paid enquiry stays for the accounts without name or phone.
    expect(db.tables.crm_contacts[0]).toMatchObject({ name: null, phone: null, paid_at: "2026-10-01T00:00:00Z" });
    expect(db.tables.app_deletion_requests[0]).toMatchObject({ status: "done", handled_by: "me", email: null, reason: null });
  });
  it("finishes cleanly for a student with a certificate, where the database refuses certificate deletes", async () => {
    // Like the live trigger block_certificate_delete: any delete that would remove a certificate fails.
    const guarded: RemovalDb = {
      ...client,
      from: (t) => {
        const q = db.from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
        if (t !== "credentials") return q;
        const del = q.delete.bind(q);
        q.delete = () => {
          const filters: [string, string, unknown][] = [];
          const chain: Record<string, unknown> = {
            eq: (c: string, v: unknown) => (filters.push(["eq", c, v]), chain),
            neq: (c: string, v: unknown) => (filters.push(["neq", c, v]), chain),
            then: (ok: (v: unknown) => unknown) => {
              const hits = db.tables.credentials.filter((r) => filters.every(([op, c, v]) => (op === "eq" ? r[c] === v : r[c] !== v)));
              if (hits.some((r) => r.type === "certificate")) return Promise.resolve({ data: null, error: { code: "P0001", message: "Certificates are never deleted. Revoke it instead." } }).then(ok);
              let d = del() as unknown as Record<string, (...a: unknown[]) => unknown>;
              for (const [op, c, v] of filters) d = d[op](c, v) as typeof d;
              return (d as unknown as PromiseLike<unknown>).then(ok);
            },
          };
          return chain;
        };
        return q;
      },
    };
    expect(await deleteAccount(guarded, ME, "s1", "Asha Rao", { now: NOW })).toEqual({ error: null });
    expect(row("s1").email).toBeNull();
    expect(db.tables.credentials.map((c) => c.id)).toEqual(["cr1"]);
    expect(db.tables.admin_audit_log[0].details).not.toHaveProperty("unfinished");
  });
  it("a roll number the database would not clear then is cleared on a later run (after the SQL is pasted)", async () => {
    let rollLocked = true;
    const locking: RemovalDb = {
      ...client,
      from: (t) => {
        const q = db.from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
        if (t !== "profiles") return q;
        const upd = q.update.bind(q);
        q.update = (payload: unknown) => {
          if (rollLocked && payload && typeof payload === "object" && "roll_number" in payload) {
            const f: Record<string, unknown> = { eq: () => f, then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "P0001", message: "Roll number is immutable." } }).then(ok) };
            return f;
          }
          return upd(payload);
        };
        return q;
      },
    };
    expect(await deleteAccount(locking, ME, "s1", "Asha Rao", { now: NOW })).toEqual({ error: null });
    expect(row("s1")).toMatchObject({ email: null, roll_number: "VIBHA-000001" });
    // Not listed as unfinished (the pending SQL clears these on paste), but Delete again finishes it.
    expect((await loadRemovalData(client, { id: "me" })).people.map((p) => p.id)).not.toContain("s1");
    expect((await deleteAccount(locking, ME, "s1", DELETED_NAME)).warning).toBe(CLEANUP_WARNING);
    rollLocked = false;
    expect((await deleteAccount(locking, ME, "s1", "Asha Rao")).error).toBe(REFUSE.nameMismatch);
    expect((await deleteAccount(client, { id: "v1", role: "view_admin" }, "s1", DELETED_NAME)).error).not.toBeNull();
    expect(await deleteAccount(locking, ME, "s1", DELETED_NAME)).toEqual({ error: null });
    expect(row("s1").roll_number).toBeNull();
    expect((await deleteAccount(client, ME, "s1", DELETED_NAME)).error).toBe(REFUSE.alreadyDeleted);
    expect(audits()).toEqual(["person.account_deleted", "person.account_cleanup", "person.account_cleanup"]);
  });
  it("a missing column is skipped but logged, without personal data", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const wrongCol: RemovalDb = {
      ...client,
      from: (t) => {
        const q = db.from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
        if (t !== "journal_entries") return q;
        const f: Record<string, unknown> = { eq: () => f, then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "42703", message: "column journal_entries.user_id does not exist" } }).then(ok) };
        q.delete = () => f;
        return q;
      },
    };
    expect(await deleteAccount(wrongCol, ME, "s1", "Asha Rao", { now: NOW })).toEqual({ error: null });
    const printed = warn.mock.calls.flat().join(" ");
    expect(printed).toContain("journal_entries skipped, column missing");
    expect(printed).not.toMatch(/asha/i);
    warn.mockRestore();
  });
  it("an unpaid enquiry record goes", async () => {
    db.tables.crm_contacts[0].paid_at = null;
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW });
    expect(db.tables.crm_contacts).toEqual([]);
  });
  it("logs without the email or name", async () => {
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW });
    const log = db.tables.admin_audit_log[0];
    expect(log.action).toBe("person.account_deleted");
    expect(JSON.stringify(log.details)).not.toMatch(/asha|VIBHA-000001/i);
  });
  it("never yourself, never a Super Admin, never twice", async () => {
    expect((await deleteAccount(client, ME, "me", "Owner")).error).toBe(REFUSE.self);
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW });
    expect((await deleteAccount(client, ME, "s1", DELETED_NAME)).error).toBe(REFUSE.alreadyDeleted);
  });
  it("works for a View Admin and makes them a student shell", async () => {
    expect((await deleteAccount(client, ME, "v1", "vik", { now: NOW })).error).toBeNull();
    expect(row("v1").role).toBe("student");
  });
  it("works on a database without the new columns", async () => {
    const plain = makeTestDb({ profiles: [profile({ id: "me", email: "o@x.org", name: "Owner", role: "admin" }), profile({ id: "s1", email: "a@x.org", name: "Asha Rao" })], admin_audit_log: [] });
    // Imitate the column check: any update or select naming the new columns fails.
    // A query that answers "column missing" however it is chained.
    const failing = (error: { code: string; message: string }) => {
      const f: Record<string, unknown> = {};
      for (const k of ["eq", "limit", "maybeSingle", "order", "in", "range"]) f[k] = () => f;
      f.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error }).then(ok);
      return f;
    };
    const strict: RemovalDb = {
      from: (t) => {
        const q = plain.from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
        const sel = q.select.bind(q);
        const upd = q.update.bind(q);
        q.select = (cols?: unknown, ...rest: unknown[]) => (typeof cols === "string" && /removed_at|deleted_at/.test(cols) ? failing({ code: "42703", message: "column profiles.removed_at does not exist" }) : sel(cols, ...rest));
        q.update = (payload: unknown) => (payload && typeof payload === "object" && ("removed_at" in payload || "deleted_at" in payload) ? failing({ code: "PGRST204", message: "Could not find the 'removed_at' column" }) : upd(payload));
        return q;
      },
      auth: client.auth,
    };
    expect((await removeAccess(strict, ME, "s1", "x", NOW)).error).toBeNull();
    expect(plain.tables.profiles[1]).toMatchObject({ status: "blocked", block_reason: "[removed] x" });
    expect((await restoreAccess(strict, ME, "s1")).error).toBeNull();
    expect((await deleteAccount(strict, ME, "s1", "Asha Rao", { now: NOW })).error).toBeNull();
    expect(plain.tables.profiles[1]).toMatchObject({ block_reason: "[deleted]", email: null });
  });
});

describe("deleteAccount when a clean-up step fails", () => {
  /** The client, but deletes on one table answer an error (a network blip). */
  const breaking = (table: string): RemovalDb => ({
    from: (t) => {
      const q = db.from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
      if (t !== table) return q;
      const fail = { eq: () => fail, then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "08006", message: "connection lost" } }).then(ok) };
      q.delete = () => fail;
      return q;
    },
    auth: client.auth,
  });

  it("says so, keeps the old address, and a second run finishes the clean-up", async () => {
    const r = await deleteAccount(breaking("journal_entries"), ME, "s1", "Asha Rao", { now: NOW });
    expect(r.error).toBeNull();
    expect(r.warning).toBe(CLEANUP_WARNING);
    expect(db.tables.admin_audit_log[0].details).toMatchObject({ unfinished: ["journal_entries"] });
    // Blocked and nameless at once, but the address stays so the address steps can run again.
    expect(row("s1")).toMatchObject({ status: "blocked", block_reason: "[deleted]", name: DELETED_NAME, email: "asha@x.org" });
    expect(db.tables.journal_entries).toHaveLength(1);
    // It shows in the list so the admin can finish it.
    const d = await loadRemovalData(client, { id: "me" });
    expect(d.people.find((p) => p.id === "s1")).toMatchObject({ state: "removed", confirmWord: DELETED_NAME, email: null });

    // Second run (not refused as "already deleted"), with the confirm word shown.
    expect(await deleteAccount(client, ME, "s1", DELETED_NAME, { now: NOW })).toEqual({ error: null });
    expect(row("s1").email).toBeNull();
    expect(db.tables.journal_entries).toEqual([]);
    expect(db.tables.credential_invites).toEqual([]);
    expect(audits()).toEqual(["person.account_deleted", "person.account_cleanup"]);
    // Now finished: a third run is refused and the list no longer shows it.
    expect((await deleteAccount(client, ME, "s1", DELETED_NAME)).error).toBe(REFUSE.alreadyDeleted);
    expect((await loadRemovalData(client, { id: "me" })).people.map((p) => p.id)).not.toContain("s1");
  });
  it("a sign-in that could not be cleared is a warning too", async () => {
    authFails = true;
    const r = await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW });
    expect(r.warning).toBe(CLEANUP_WARNING);
    expect(db.tables.admin_audit_log[0].details).toMatchObject({ unfinished: ["sign-in"] });
    expect(row("s1").email).toBe("asha@x.org");
  });
  it("finishing still needs a Super Admin and the confirm word", async () => {
    await deleteAccount(breaking("notifications"), ME, "s1", "Asha Rao", { now: NOW });
    expect((await deleteAccount(client, { id: "v1", role: "view_admin" }, "s1", DELETED_NAME)).error).toBe(REFUSE.notAllowed);
    expect((await deleteAccount(client, ME, "s1", "Asha Rao")).error).toBe(REFUSE.nameMismatch);
    expect(row("s1").email).toBe("asha@x.org");
  });
});

describe("deleting again", () => {
  const finish = (over: Record<string, unknown> = {}) => Object.assign(row("s1"), { status: "blocked", block_reason: "[deleted]", name: DELETED_NAME, deleted_at: "2026-11-01T00:00:00Z", ...over });
  const papers = () => (db.tables.clinic_case_papers = [{ id: "cp1", user_id: "s1", r2_key: "papers/a.pdf" }]);

  it("leaves the records of a new person who has the same address now", async () => {
    finish();
    db.tables.profiles.push(profile({ id: "new", email: "Asha@x.org", name: "Asha Two" }));
    db.tables.enquiries = [{ id: "q1", email: "asha@x.org" }];
    db.tables.email_sends = [{ id: "m1", recipient: "asha@x.org", status: "pending", user_id: "new" }, { id: "m2", recipient: "asha@x.org", status: "sent", user_id: "s1", name: "Asha" }];
    expect(await deleteAccount(client, ME, "s1", DELETED_NAME, { now: NOW, keepCertificates: true })).toEqual({ error: null });
    expect(db.tables.credential_invites).toHaveLength(1);
    expect(db.tables.crm_contacts[0]).toMatchObject({ name: "Asha", phone: "98" });
    expect(db.tables.enquiries).toHaveLength(1);
    expect(db.tables.email_sends).toMatchObject([{ id: "m1", recipient: "asha@x.org" }, { id: "m2", name: null }]);
    expect(row("s1").email).toBeNull();
  });

  it("clears the case papers of someone deleted before the clean-up covered them", async () => {
    finish({ email: null, roll_number: null });
    expect((await deleteAccount(client, ME, "s1", DELETED_NAME, { now: NOW })).error).toBe(REFUSE.alreadyDeleted);
    papers();
    const listed = (await loadRemovalData(client, { id: "me" })).people.find((p) => p.id === "s1");
    expect(listed).toMatchObject({ unfinished: true, confirmWord: DELETED_NAME });
    const files: string[] = [];
    expect(await deleteAccount(client, ME, "s1", DELETED_NAME, { now: NOW, keepCertificates: true, deletePaperFile: async (k) => void files.push(k) })).toEqual({ error: null });
    expect(files).toEqual(["papers/a.pdf"]);
    expect(db.tables.clinic_case_papers).toEqual([]);
    expect((await loadRemovalData(client, { id: "me" })).people.map((p) => p.id)).not.toContain("s1");
  });
});

describe("requests and lists", () => {
  it("declines an open request once", async () => {
    const tell = vi.fn(async (_n: { userId: string; title: string; html: string; key: string; sentBy: string }) => true);
    expect(await declineDeletionRequest(client, ME, "r1", { now: NOW, tell })).toEqual({ error: null });
    expect(db.tables.app_deletion_requests[0]).toMatchObject({ status: "declined", handled_by: "me" });
    expect((await declineDeletionRequest(client, ME, "r1", { now: NOW, tell })).error).toMatch(/already/);
    expect((await declineDeletionRequest(client, { id: "v1", role: "view_admin" }, "r1", { tell })).error).toMatch(/Super Admin/);
    // Told once, kindly, with no reason given.
    expect(tell).toHaveBeenCalledTimes(1);
    expect(tell.mock.calls[0]![0]).toMatchObject({ userId: "s1", title: "Your account stays open", sentBy: "me" });
    expect(tell.mock.calls[0]![0].html).toContain("we are keeping it open for now");
    expect(tell.mock.calls[0]![0].html).not.toContain("Reason");
  });
  it("sends the student his reason, as plain text", async () => {
    const tell = vi.fn(async (_n: { html: string }) => true);
    await declineDeletionRequest(client, ME, "r1", { now: NOW, tell, reason: "  Your certificate is <b>not</b> ready yet.  " });
    expect(tell.mock.calls[0]![0].html).toContain("Reason: Your certificate is &lt;b&gt;not&lt;/b&gt; ready yet.");
  });
  it("says so when the message did not go, and tells nobody whose account is gone", async () => {
    expect(await declineDeletionRequest(client, ME, "r1", { now: NOW, tell: async () => false })).toEqual({ error: null, warning: expect.stringMatching(/not told/) });
    expect(db.tables.app_deletion_requests[0]).toMatchObject({ status: "declined" });
    db.tables.app_deletion_requests.push({ id: "r2", user_id: "gone", status: "open" });
    const tell = vi.fn(async () => true);
    expect(await declineDeletionRequest(client, ME, "r2", { now: NOW, tell })).toEqual({ error: null });
    expect(tell).not.toHaveBeenCalled();
  });
  it("lists people (no test accounts, no deleted ones) and requests", async () => {
    await removeAccess(client, ME, "v1", "gone", NOW);
    const d = await loadRemovalData(client, { id: "me" });
    expect(d.people.map((p) => p.id).sort()).toEqual(["me", "s1", "v1"]);
    expect(d.people.find((p) => p.id === "v1")).toMatchObject({ state: "removed", note: "gone" });
    expect(d.people.find((p) => p.id === "me")).toMatchObject({ isYou: true, role: "admin" });
    expect(d.activeSupers).toBe(1);
    expect(d.requests[0]).toMatchObject({ id: "r1", name: "Asha Rao", status: "open", confirmWord: "Asha Rao", accountGone: false });
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW });
    const after = await loadRemovalData(client, { id: "me" });
    expect(after.people.map((p) => p.id)).not.toContain("s1");
    // Gone from the finished requests too.
    expect(after.requests).toEqual([]);
  });
  it("says when the request table is not there yet", async () => {
    db.missing.add("app_deletion_requests");
    const d = await loadRemovalData(client, { id: "me" });
    expect(d.requestsReady).toBe(false);
    expect(d.requests).toEqual([]);
  });
  it("removed ids: removed and deleted, not plain locks", async () => {
    row("v1").status = "blocked";
    row("v1").block_reason = "fee";
    await removeAccess(client, ME, "s1", null, NOW);
    expect([...(await loadRemovedIdsFrom(client))]).toEqual(["s1"]);
  });
});
