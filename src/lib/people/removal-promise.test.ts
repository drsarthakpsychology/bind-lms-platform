import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { DELETE_PLAN, DELETE_PROMISE, DELETE_SPECIAL, REMOVED_TEXT, deleteAccount, type DeleteGroup, type RemovalDb } from "./removal";

/**
 * SEC-1: account deletion does what the public page promises
 * (src/app/delete-account/page.tsx). Every bullet under "What we delete" maps
 * to a group of delete steps, and every step really runs.
 */

const ME = { id: "me", role: "admin", email: "owner@x.org" };
const NOW = new Date("2026-12-13T06:00:00Z");
const A = "a1";
const OTHER_A = "a2";

const profile = (over: Record<string, unknown>) => ({ status: "active", block_reason: null, role: "student", is_test: false, roll_number: null, active_session_token: "tok", mobile_number: "9876543210", ...over });

let db: TestDb;
let objects: Set<string>;
let storageFails: boolean;
let client: RemovalDb;

/** The test db has no `like`; the real client does. Matches the per-network sign-in keys. */
function withLike(t: string) {
  const q = db.from(t) as unknown as Record<string, unknown>;
  const del = q.delete as () => Record<string, unknown>;
  q.delete = () => {
    const d = del.call(q);
    d.like = (col: string, pattern: string) => {
      const re = new RegExp("^" + pattern.replace(/\\([\\%_])/g, "$1").replace(/[.*+?^${}()|[\]]/g, "\\$&").replace(/%/g, ".*") + "$");
      const keys = (db.tables[t] ?? []).map((r) => String(r[col])).filter((k) => re.test(k));
      return (d.in as (c: string, v: unknown[]) => unknown)(col, keys);
    };
    return d;
  };
  return q;
}

beforeEach(() => {
  const tables: Record<string, Record<string, unknown>[]> = {
    profiles: [profile({ id: "me", email: "owner@x.org", name: "Owner", role: "admin" }), profile({ id: "s1", email: "asha@x.org", name: "Asha Rao", roll_number: "VIBHA-000001" }), profile({ id: "s2", email: "ravi@x.org", name: "Ravi" })],
    admin_audit_log: [],
  };
  // One row of theirs and one of another student's in every planned table.
  for (const p of DELETE_PLAN) {
    tables[p.table] ??= [];
    tables[p.table].push({ id: rowId(p, "s1"), [p.col]: "s1", title: "my words", body: "my words", content: "my words", narrative: "my words", name: "Asha" });
    tables[p.table].push({ id: rowId(p, "s2"), [p.col]: "s2", title: "their words", body: "their words", content: "their words", narrative: "their words", name: "Ravi" });
  }
  tables.submissions = [
    { id: "sub1", user_id: "s1", assignment_id: A, audio_storage_path: `${A}/s1/1-voice.m4a`, text_content: "my answer" },
    { id: "sub2", user_id: "s1", assignment_id: OTHER_A, audio_storage_path: null, text_content: "x" },
    { id: "sub3", user_id: "s2", assignment_id: A, audio_storage_path: `${A}/s2/1-voice.m4a`, text_content: "their answer" },
  ];
  tables.submission_files = [
    { id: "f1", submission_id: "sub2", storage_path: `${OTHER_A}/s1/2-essay.pdf` },
    // A bad old row pointing at another student's file: never removed.
    { id: "f2", submission_id: "sub2", storage_path: `${A}/s2/1-voice.m4a` },
    { id: "f3", submission_id: "sub3", storage_path: `${A}/s2/9-notes.pdf` },
  ];
  tables.admin_settings = [{ id: "p1", key: "lecture-place:s1:l1" }, { id: "p2", key: "lecture-place:s2:l1" }, { id: "p3", key: "other" }];
  tables.sim_sessions = [{ id: "ss1", user_id: "s1" }, { id: "ss2", user_id: "s2" }];
  tables.sim_turns = [{ id: "t1", session_id: "ss1", content: "patient talk" }, { id: "t2", session_id: "ss2" }];
  tables.sim_branches = [{ id: "b1", parent_session_id: "ss1", new_session_id: "ss1" }];
  tables.email_inbound = [{ id: "e1", from_email: "asha@x.org", body_text: "please delete me" }, { id: "e2", from_email: "ravi@x.org" }];
  tables.email_sends = [{ id: "m1", recipient: "asha@x.org", name: "Asha" }, { id: "m2", recipient: "ravi@x.org", name: "Ravi" }];
  tables.crm_activities = [{ id: "ca1", email: "asha@x.org", body: "called" }];
  tables.link_form_submissions = [{ id: "lf1", email: "asha@x.org", name: "Asha", phone: "98", responses: { why: "x" } }];
  tables.rate_limits = [
    { key: "login:asha@x.org", count: 1 },
    { key: "login:asha@x.org:10.0.0.1", count: 1 },
    { key: "login:app:fail:asha@x.org", count: 3 },
    { key: "login:app:fail:asha@x.org:10.0.0.1", count: 3 },
    { key: "login:app:fail:ravi@x.org", count: 3 },
  ];
  tables.credentials = [
    { id: "cr1", credential_id: "VIBHA-C-1", type: "certificate", status: "issued", student_name: "Asha Rao", user_id: "s1", recipient_email: "asha@x.org", recipient_phone: "98" },
    { id: "cr3", credential_id: "VIBHA-B-1", type: "badge", user_id: "s1" },
    { id: "cr2", credential_id: "VIBHA-C-2", type: "certificate", user_id: "s2", recipient_email: "ravi@x.org" },
  ];
  tables.certificates = [{ id: "old1", user_id: "s1" }];
  tables.app_deletion_requests = [{ id: "r1", user_id: "s1", email: "asha@x.org", reason: "leaving", status: "open" }];
  db = makeTestDb(tables);
  objects = new Set([`${A}/s1/1-voice.m4a`, `${A}/s1/0-old-voice.m4a`, `${OTHER_A}/s1/2-essay.pdf`, `${A}/s2/1-voice.m4a`, `${A}/s2/9-notes.pdf`]);
  storageFails = false;
  client = {
    from: (t) => withLike(t),
    auth: { admin: { updateUserById: async () => ({ error: null }) } },
    storage: {
      from: () => ({
        list: async (prefix: string) => ({ data: [...objects].filter((o) => !prefix || o.startsWith(prefix + "/")).map((o) => (prefix ? o.slice(prefix.length + 1) : o).split("/")[0]!).filter((n, i, a) => a.indexOf(n) === i).map((name) => ({ name })), error: null }),
        remove: async (paths: string[]) => {
          if (storageFails) return { error: { message: "storage down" } };
          for (const x of paths) objects.delete(x);
          return { error: null };
        },
      }),
    },
  };
});

/** A table planned twice (by two columns) needs its own pair of rows for each column. */
const rowId = (p: { table: string; col: string }, who: "s1" | "s2") => (DELETE_PLAN.find((x) => x.table === p.table)!.col === p.col ? `${p.table}-${who}` : `${p.table}-${p.col}-${who}`);
const of = (t: string, id: string) => db.tables[t]?.find((r) => r.id === id);

describe("the public page and the delete code agree", () => {
  const page = readFileSync(join(process.cwd(), "src/app/delete-account/page.tsx"), "utf8");
  const section = page.slice(page.indexOf('aria-labelledby="what-goes"'), page.indexOf('aria-labelledby="what-stays"'));
  const bullets = [...section.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].replace(/&apos;/g, "'").replace(/\s+/g, " ").trim());

  it("every bullet under What we delete is a promise the code knows", () => {
    expect(bullets.length).toBeGreaterThan(0);
    const known = Object.values(DELETE_PROMISE);
    for (const b of bullets) expect(known, `page bullet with no delete steps: "${b}"`).toContain(b);
    expect(bullets.sort()).toEqual([...known].sort());
  });

  it("every promise has delete steps", () => {
    for (const g of Object.keys(DELETE_PROMISE) as DeleteGroup[]) {
      const steps = DELETE_PLAN.filter((p) => p.group === g).length + DELETE_SPECIAL[g].length;
      expect(steps, `no delete step for "${DELETE_PROMISE[g]}"`).toBeGreaterThan(0);
    }
  });
});

describe("deleteAccount does every step", () => {
  it("deletes or blanks their row in every planned table and leaves other students' rows alone", async () => {
    expect(await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true })).toEqual({ error: null });
    expect(db.tables.admin_settings!.map((r) => r.id)).toEqual(["p2", "p3"]);
    for (const p of DELETE_PLAN) {
      const mine = of(p.table, rowId(p, "s1"));
      if (p.blank) {
        // The row stays (others' rows hang from it), with its words or link to them replaced.
        expect(mine, p.table).toMatchObject(p.blank);
      } else expect(mine, p.table).toBeUndefined();
      expect(of(p.table, rowId(p, "s2")), `${p.table} (another student)`).toMatchObject({ [p.col]: "s2", title: "their words", name: "Ravi" });
    }
  });

  it("a doubt others replied to stays readable, with the words gone", async () => {
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true });
    expect(of("doubts", "doubts-s1")).toMatchObject({ user_id: "s1", title: REMOVED_TEXT, body: "" });
    expect(of("doubt_replies", "doubt_replies-s1")).toMatchObject({ body: REMOVED_TEXT, hidden: true });
    expect(of("wall_posts", "wall_posts-s1")).toMatchObject({ content: REMOVED_TEXT, is_anonymous: true });
  });

  it("removes assignment files and voice recordings, then the rows, never another student's file", async () => {
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true });
    expect([...objects].sort()).toEqual([`${A}/s2/1-voice.m4a`, `${A}/s2/9-notes.pdf`]);
    expect(db.tables.submissions.map((r) => r.id)).toEqual(["sub3"]);
    expect(db.tables.submission_files.map((r) => r.id)).toEqual(["f3"]);
  });

  it("removes files uploaded for a task that was never handed in, also with no submission at all", async () => {
    objects.add("a9/s1/5-draft.pdf").add("a9/s2/5-draft.pdf");
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true });
    expect([...objects].filter((o) => o.includes("/s1/"))).toEqual([]);
    db.tables.submissions = db.tables.submissions.filter((x) => x.user_id !== "s2");
    await deleteAccount(client, ME, "s2", "Ravi", { now: NOW, keepCertificates: true });
    expect([...objects]).toEqual([]);
  });

  it("removes the profile photo, pictures first; a storage failure keeps the row for the next run", async () => {
    db.tables.profile_photos = [{ user_id: "s1", path: "s1/v1" }, { user_id: "s2", path: "s2/v1" }];
    db.tables.submissions = [];
    objects = new Set(["s1/v1.jpg", "s1/v1-s.jpg", "s2/v1.jpg"]);
    storageFails = true;
    expect((await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true })).warning).toBeDefined();
    expect(db.tables.profile_photos).toHaveLength(2);
    storageFails = false;
    expect(await deleteAccount(client, ME, "s1", "Deleted account", { now: NOW, keepCertificates: true })).toEqual({ error: null });
    expect(db.tables.profile_photos.map((r) => r.user_id)).toEqual(["s2"]);
    expect([...objects]).toEqual(["s2/v1.jpg"]);
  });

  it("removes the scans of a parent's yes; a storage failure is told and the next run finishes it", async () => {
    db.tables.submissions = [];
    objects = new Set(["s1/yes.pdf", "s1/older.jpg", "s2/yes.pdf"]);
    storageFails = true;
    expect((await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true })).warning).toBeDefined();
    expect(JSON.stringify(db.tables.admin_audit_log)).toContain("parent-consents bucket");
    storageFails = false;
    expect(await deleteAccount(client, ME, "s1", "Deleted account", { now: NOW, keepCertificates: true })).toEqual({ error: null });
    expect([...objects]).toEqual(["s2/yes.pdf"]);
  });

  it("the log keeps what happened, without the address, name or note from an earlier end", async () => {
    db.tables.admin_audit_log = [
      { id: "l1", action: "person.access_removed", target_id: "s1", details: { email: "asha@x.org", role: "student", note: "Asha left" } },
      { id: "l2", action: "person.access_removed", target_id: "s2", details: { email: "ravi@x.org", role: "student" } },
    ];
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true });
    expect(of("admin_audit_log", "l1")).toMatchObject({ action: "person.access_removed", details: { role: "student" } });
    expect(JSON.stringify(db.tables.admin_audit_log)).not.toMatch(/asha/i);
    expect(of("admin_audit_log", "l2")).toMatchObject({ details: { email: "ravi@x.org" } });
  });

  it("keeps the rows when the files could not be removed, so a second run finds them", async () => {
    storageFails = true;
    const r = await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true });
    expect(r.warning).toBeDefined();
    expect(db.tables.submissions.filter((x) => x.user_id === "s1")).toHaveLength(2);
    expect(of("profiles", "s1")!.email).toBe("asha@x.org");
    storageFails = false;
    expect(await deleteAccount(client, ME, "s1", "Deleted account", { now: NOW, keepCertificates: true })).toEqual({ error: null });
    expect(db.tables.submissions.map((x) => x.id)).toEqual(["sub3"]);
    expect(objects.has(`${OTHER_A}/s1/2-essay.pdf`)).toBe(false);
  });

  it("assignment files count as not cleared without file storage", async () => {
    delete client.storage;
    const r = await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true });
    expect(r.warning).toBeDefined();
    expect(db.tables.admin_audit_log[0].details).toMatchObject({ unfinished: ["submissions bucket"] });
  });

  it("deletes practice conversations, emails by their address, sign-in counters and badges; certificates stay checkable", async () => {
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true });
    expect(db.tables.sim_sessions.map((r) => r.id)).toEqual(["ss2"]);
    expect(db.tables.sim_turns.map((r) => r.id)).toEqual(["t2"]);
    expect(db.tables.sim_branches).toEqual([]);
    expect(db.tables.email_inbound.map((r) => r.id)).toEqual(["e2"]);
    expect(of("email_sends", "m1")).toMatchObject({ recipient: "deleted-s1@removed.vibhapsychology.com", name: null });
    expect(of("email_sends", "m2")).toMatchObject({ recipient: "ravi@x.org" });
    expect(db.tables.crm_activities).toEqual([]);
    expect(of("link_form_submissions", "lf1")).toMatchObject({ email: null, name: null, phone: null, responses: {} });
    expect(db.tables.rate_limits.map((r) => r.key)).toEqual(["login:app:fail:ravi@x.org"]);
    expect(db.tables.credentials.map((r) => r.id)).toEqual(["cr1", "cr2"]);
    expect(of("credentials", "cr1")).toMatchObject({ recipient_email: null, recipient_phone: null });
    expect(of("credentials", "cr2")).toMatchObject({ recipient_email: "ravi@x.org" });
    expect(db.tables.certificates).toHaveLength(1);
    expect(of("app_deletion_requests", "r1")).toMatchObject({ status: "done", email: null, reason: null });
  });

  it("asks about a certificate first and changes nothing until the admin chooses", async () => {
    const r = await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW });
    expect(r).toMatchObject({ certificates: 1 });
    expect(r.error).toMatch(/Keep certificate/);
    expect(of("profiles", "s1")).toMatchObject({ name: "Asha Rao", status: "active" });
    expect(of("cohort_members", "cohort_members-s1")).toBeDefined();
  });

  it("Remove certificate withdraws it and takes the name off; Keep leaves it as it was", async () => {
    await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: false });
    expect(of("credentials", "cr1")).toMatchObject({ status: "revoked", student_name: "Deleted account", revoke_reason: "[deleted]" });
    expect(of("credentials", "cr2")).not.toHaveProperty("revoke_reason");
  });

  it("nothing of theirs is left in batches, OPD, teams, emails or enquiries, and case paper files go", async () => {
    db.tables.clinic_case_papers = [{ id: "p1", user_id: "s1", r2_key: "papers/one.pdf" }, { id: "p2", user_id: "s2", r2_key: "papers/two.pdf" }];
    db.tables.email_sends.push({ id: "m3", recipient: "asha@x.org", status: "pending" });
    db.tables.enquiries = [{ id: "q1", email: "asha@x.org" }, { id: "q2", email: "ravi@x.org" }];
    const files: string[] = [];
    expect(await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true, deletePaperFile: async (k) => void files.push(k) })).toEqual({ error: null });
    expect(files).toEqual(["papers/one.pdf"]);
    expect(db.tables.clinic_case_papers.map((r) => r.id)).toEqual(["p2"]);
    expect(of("email_sends", "m3")).toBeUndefined();
    expect(db.tables.enquiries.map((r) => r.id)).toEqual(["q2"]);
    for (const t of ["cohort_members", "course_enrollments", "clinic_opd_assignments", "clinic_team_members", "app_devices", "notifications"]) expect(db.tables[t].filter((r) => r.user_id === "s1"), t).toEqual([]);
    expect(of("clinic_teams", "clinic_teams-s1")).toMatchObject({ lead_id: null });
  });

  it("keeps the paper rows when a file could not be removed, so Delete can finish it", async () => {
    db.tables.clinic_case_papers = [{ id: "p1", user_id: "s1", r2_key: "papers/one.pdf" }];
    const r = await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true, deletePaperFile: async () => { throw new Error("storage down"); } });
    expect(r.warning).toBeDefined();
    expect(db.tables.clinic_case_papers).toHaveLength(1);
  });

  it("a database without the newer tables still finishes", async () => {
    for (const t of ["wall_posts", "sim_sessions", "app_device_changes", "email_inbound", "submissions"]) db.missing.add(t);
    expect(await deleteAccount(client, ME, "s1", "Asha Rao", { now: NOW, keepCertificates: true })).toEqual({ error: null });
    expect(of("profiles", "s1")!.email).toBeNull();
  });
});
