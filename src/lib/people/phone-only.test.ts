import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Somebody who asked for a call gave a name and a number, no email. They must be
 * seen in People, and nothing may ever mail them or make a login for the address
 * that stands in for the missing one. This walks every sender.
 */
const h = vi.hoisted(() => ({ db: null as unknown, created: [] as unknown[], push: [] as { href: string; title: string }[], fetch: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), unstable_cache: (f: unknown) => f }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "admin-1", email: "owner@x.co", role: "admin" }), requireAdmin: async () => ({ id: "admin-1", email: "owner@x.co", role: "admin" }) }));
vi.mock("@/lib/auth/audit", () => ({ audit: vi.fn(async () => {}), auditQuietly: vi.fn(async () => {}) }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ batches: [], hiddenCohorts: new Set(), hiddenPeople: new Set(), hiddenEmails: new Set() }) }));
vi.mock("@/lib/db/counts", async (orig) => ({ ...(await orig<typeof import("@/lib/db/counts")>()), emailTotals: async () => new Map(), visitTotals: async () => new Map(), progressTotals: async () => new Map() }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: (rows: { href: string; title: string }[]) => void h.push.push(...rows) }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({ auth: { admin: { createUser: async (x: unknown) => (h.created.push(x), { data: { user: { id: "new" } }, error: null }) } } }) }));

import { sendCampaignEmail } from "@/app/(dashboard)/admin/emails/actions";
import { addEmail, convertToStudent, emailPeople, sendInvite } from "@/app/(dashboard)/admin/people/actions";
import { personOut } from "@/lib/app-api/admin-extras";
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
import { sendCredentialEmails, sendResendEmail } from "@/lib/auth/roster";
import { personFacts } from "@/lib/crm/person-facts";
import { emailFromKey, loadPipeline, loadTimeline, personKey } from "@/lib/crm/people";
import { sendPersonalEmails } from "@/lib/email/personal";
import { localDate } from "@/lib/clinic/time";
import { cleanEmail } from "@/lib/email/personal-plan";
import { saveCallRequest } from "@/lib/enquiry";
import { LEGAL } from "@/lib/legal-constants";
import { isRobotEmail } from "./hidden";
import { ASK_EMAIL, nowKnownAs, phoneOnly, phoneOnlyEmail } from "./phone-only";

const FAKE = phoneOnlyEmail("+91 98765 43210");
let db: FakeDb;
beforeEach(() => {
  db = fakeDb({ enquiries: [], profiles: [{ id: "admin-1", role: "admin", status: "active" }], cohorts: [], cohort_members: [], crm_contacts: [], credential_invites: [], email_inbound: [], crm_activities: [], email_sends: [], admin_settings: [], account_setup_tokens: [] });
  h.db = db;
  h.created = [];
  h.push = [];
  h.fetch = vi.fn(async () => Response.json({ id: "re_1" }));
  vi.stubGlobal("fetch", h.fetch);
  vi.stubEnv("RESEND_API_KEY", "test");
});
const ask = (over: object = {}) => saveCallRequest({ name: "Riya Shah", phone: "+91 98765 43210", how: "online", ...over });

describe("a call request", () => {
  it("is seen in People with name and phone and no email, and the notice opens that very record", async () => {
    expect(await ask()).toBe("saved");
    await vi.waitFor(() => expect(h.push).toHaveLength(1));
    const { people } = await loadPipeline(db as never);
    expect(people).toHaveLength(1);
    const p = people[0]!;
    expect(p).toMatchObject({ name: "Riya Shah", phone: "+91 98765 43210", isEnquiry: true, stage: "new", source: "call form" });
    expect(emailFromKey(h.push[0]!.href.split("/").pop()!)).toBe(p.email);
    // The made-up address is never shown: not on the website, not in the app.
    expect(personFacts(p, true)[0]).toEqual({ label: "Email", value: "No email" });
    const out = personOut(p, Date.now());
    expect(out).toMatchObject({ email: "", phone: "+91 98765 43210", whatsapp: "https://wa.me/919876543210" });
    expect(JSON.stringify({ ...out, key: "" })).not.toContain("invalid");
  });

  it("the same number on the same day renews its row, is marked and tells the team again; the next day it is new", async () => {
    await ask();
    db.tables.enquiries![0]!.created_at = `${localDate(Date.now())}T00:00:00+05:30`;
    expect(await ask({ name: "Riya S", how: "person" })).toBe("saved");
    expect(db.tables.enquiries).toHaveLength(1);
    expect(db.tables.enquiries![0]).toMatchObject({ name: "Riya S", message: "Asked again today, first at 00:00. Please call me. I want to join in person." });
    // The new time lifts it in the list; the first time stays in the words, also the third time.
    expect(Date.now() - Date.parse(String(db.tables.enquiries![0]!.created_at))).toBeLessThan(60_000);
    await ask();
    expect(db.tables.enquiries![0]!.message).toBe("Asked again today, first at 00:00. Please call me. I want to join online.");
    await vi.waitFor(() => expect(h.push.map((p) => p.title).sort()).toEqual(["Asked again: Riya S", "Asked again: Riya Shah", "New enquiry: Riya Shah"]));
    db.tables.enquiries![0]!.created_at = "2026-01-01T00:00:00.000Z";
    await ask();
    expect(db.tables.enquiries).toHaveLength(2);
    await vi.waitFor(() => expect(h.push).toHaveLength(4));
  });

  it("from the phone app: no \"how\", an email typed the first time is kept, and the address of a row is never changed from outside", async () => {
    await ask({ how: undefined });
    expect(db.tables.enquiries![0]).toMatchObject({ email: FAKE, message: "Please call me." });
    await ask({ how: undefined, email: "riya@example.org" });
    expect(db.tables.enquiries).toHaveLength(1);
    expect(db.tables.enquiries![0]).toMatchObject({ email: FAKE, message: expect.stringMatching(/Email: riya@example\.org$/) });
    await ask({ how: undefined, email: "other@example.org" });
    expect(db.tables.enquiries![0]).toMatchObject({ email: FAKE, message: expect.stringMatching(/Please call me\. Email: other@example\.org$/) });
  });

  it("says when the database is away", async () => {
    db.missingTables.push("enquiries");
    expect(await ask()).toBe("away");
    expect(h.push).toHaveLength(0);
  });
});

describe("nothing goes to an address that is not there", () => {
  it("knows it, and still hides real robots", () => {
    expect(phoneOnly(FAKE)).toBe(true);
    expect(phoneOnly(FAKE.toUpperCase())).toBe(true);
    expect(phoneOnly("a@gmail.com")).toBe(false);
    expect(phoneOnly("x@evil-phone-only.invalid")).toBe(false);
    expect(isRobotEmail(FAKE)).toBe(false);
    expect(isRobotEmail("bot@test.invalid")).toBe(true);
    expect(cleanEmail(FAKE)).toBeNull();
  });

  it("the one place where mail leaves refuses it", async () => {
    expect(await sendResendEmail(FAKE, "Hi", "Text")).toMatchObject({ ok: false, error: ASK_EMAIL });
    expect(h.fetch).not.toHaveBeenCalled();
    expect((await sendResendEmail("a@gmail.com", "Hi", "Text")).ok).toBe(true);
  });

  it("every way an admin can write or invite says so, sends nothing, queues nothing and makes no account", async () => {
    await ask();
    expect((await emailPeople({ emails: [FAKE], subject: "Hi", body: "Text" })).error).toBe(ASK_EMAIL);
    const c = await sendCampaignEmail({ subject: "Hi", html: "", text: "Text", recipientEmails: [FAKE], templateId: null });
    expect(c).toMatchObject({ error: ASK_EMAIL, sent: 0 });
    const both = await sendCampaignEmail({ subject: "Hi", html: "", text: "Text", recipientEmails: [FAKE, "a@gmail.com"], templateId: null });
    expect(both).toMatchObject({ error: null, sent: 1, failed: 1 });
    expect(both.results).toContainEqual({ email: FAKE, ok: false, outcome: "failed", reason: ASK_EMAIL });
    const personal = await sendPersonalEmails(db as never, [{ email: FAKE, name: "Riya" }], { subject: "Hi", body: "Text", templateId: "x", sentBy: "admin-1" });
    expect(personal).toMatchObject({ sent: [], queued: [], noEmail: ["Riya"] });
    expect(await convertToStudent(FAKE, "Riya")).toEqual({ error: ASK_EMAIL, setupUrl: null });
    expect(await sendInvite(FAKE, "Riya")).toMatchObject({ error: ASK_EMAIL, sent: false });
    const cred = await sendCredentialEmails([FAKE], { admin: db as never, appUrl: "https://x", sendEmail: sendResendEmail });
    expect(cred).toMatchObject({ sent: 0, failed: 1, queued: 0, results: [{ ok: false, reason: ASK_EMAIL }] });
    // Only the real address got something, and the team its notice of the request.
    await vi.waitFor(() => expect(h.fetch).toHaveBeenCalledTimes(2));
    const to = (h.fetch.mock.calls as unknown as [string, { body: string }][]).map(([, x]) => (JSON.parse(x.body) as { to: string[] }).to[0]);
    expect(to.sort()).toEqual(["a@gmail.com", LEGAL.contactEmail]);
    expect((db.tables.email_sends ?? []).filter((r) => phoneOnly(String(r.recipient)))).toEqual([]);
    expect(db.tables.credential_invites).toEqual([]);
  });

  it("the database client itself makes no login for it, whoever asks", async () => {
    const { createAdminClient } = await vi.importActual<typeof import("@/lib/supabase/server")>("@/lib/supabase/server");
    const admin = createAdminClient().auth.admin;
    const r = await admin.createUser({ email: FAKE, password: "x" });
    expect(r.data.user).toBeNull();
    expect(r.error?.message).toBe(ASK_EMAIL);
    expect(h.created).toEqual([]);
    expect((await admin.createUser({ email: "a@gmail.com" })).error).toBeNull();
    expect(h.created).toHaveLength(1);
  });
});

describe("the email comes later", () => {
  const NEW = "riya@gmail.com";
  const known = () => {
    db.tables.crm_contacts!.push({ email: FAKE, stage: "called", next_follow_up_at: "2027-01-05T03:30:00Z" });
    db.tables.crm_activities!.push({ id: "a1", email: FAKE, kind: "call", body: "Talked", created_at: "2026-12-27T08:00:00Z" });
  };
  const all = () => JSON.stringify([db.tables.crm_contacts, db.tables.crm_activities, db.tables.enquiries]);

  it("moves the whole person, and everything works from then on", async () => {
    await ask();
    known();
    expect(await addEmail(FAKE, " Riya@Gmail.com ")).toEqual({ error: null, key: personKey(NEW) });
    expect(all()).not.toContain("invalid");
    const { people } = await loadPipeline(db as never);
    expect(people).toHaveLength(1);
    expect(people[0]).toMatchObject({ email: NEW, name: "Riya Shah", phone: "+91 98765 43210", followUpAt: "2027-01-05T03:30:00Z" });
    expect((await loadTimeline(db as never, NEW)).map((t) => t.title).sort()).toEqual(["Call", "Enquired via call form", "Note"]);
    expect(personOut(people[0]!, Date.now()).email).toBe(NEW);
    expect((await emailPeople({ emails: [NEW], subject: "Hi", body: "Text" })).sent).toEqual(["Riya Shah"]);
    // A notice from before still finds the person.
    expect(nowKnownAs(FAKE, people)?.email).toBe(NEW);
    expect(nowKnownAs(phoneOnlyEmail("+91 90000 00000"), people)).toBeUndefined();
  });

  it("the same number later stays this person", async () => {
    await ask();
    await addEmail(FAKE, NEW);
    await ask({ how: "person" });
    expect(db.tables.enquiries).toHaveLength(1);
    db.tables.enquiries![0]!.created_at = "2026-01-01T00:00:00.000Z";
    await ask();
    expect(db.tables.enquiries!.map((e) => e.email)).toEqual([NEW, NEW]);
  });

  it("refuses an address that another person has, in any table and any case, and says who", async () => {
    await ask();
    known();
    for (const [table, row] of [["enquiries", { id: "e9", email: "Riya@gmail.com", name: "Other", created_at: "2026-12-01T00:00:00Z" }], ["profiles", { id: "s1", email: NEW, role: "student", status: "active" }], ["crm_contacts", { email: NEW, stage: "new" }]] as const) {
      db.tables[table]!.push({ ...row });
      const before = all();
      expect(await addEmail(FAKE, NEW), table).toEqual({ error: "Another person already has this email.", taken: true, openKey: personKey(NEW) });
      expect(all()).toBe(before);
      db.tables[table]!.pop();
    }
    // An admin's own login is not in People: refused, with nobody to open.
    db.tables.profiles![0]!.email = "owner@x.co";
    expect(await addEmail(FAKE, "owner@x.co")).toMatchObject({ taken: true, openKey: null });
  });

  it("refuses what is no email, and somebody who has one", async () => {
    await ask();
    for (const bad of ["", "riya", "riya@", "a b@c.co", "x@phone-only.invalid", "x@test.invalid", `${"a".repeat(200)}@gmail.com`]) expect(await addEmail(FAKE, bad), bad).toEqual({ error: "Check the email address." });
    expect((await addEmail("a@gmail.com", NEW)).error).toBe("This person already has an email.");
    expect((await addEmail(phoneOnlyEmail("+91 90000 00000"), NEW)).error).toBe("This person was not found.");
    expect(db.tables.enquiries![0]!.email).toBe(FAKE);
  });

  it("puts everything back when one step fails", async () => {
    await ask();
    known();
    const before = all();
    const from = db.from.bind(db);
    db.from = ((t: string) => {
      const q = from(t);
      if (t === "enquiries") q.update = () => ({ in: async () => ({ error: { message: "away" } }) }) as never;
      return q;
    }) as typeof db.from;
    expect((await addEmail(FAKE, NEW)).error).toMatch(/Nothing was changed/);
    expect(all()).toBe(before);
  });
});

describe("there is no other way out", () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : /\.tsx?$/.test(f.name) && !/\.test\./.test(f.name) ? [join(dir, f.name)] : []));
  const code = files(join(process.cwd(), "src")).map((path) => ({ path: path.slice(process.cwd().length + 1), text: readFileSync(path, "utf8") }));
  const having = (re: RegExp) => code.filter((f) => re.test(f.text)).map((f) => f.path);

  it("mail leaves from one file only", () => {
    expect(having(/api\.resend\.com\/emails["'`]/)).toEqual(["src/lib/auth/roster.ts"]);
    expect(having(/from ["'](nodemailer|resend|@sendgrid|postmark|mailgun)/)).toEqual([]);
    expect(having(/\.(inviteUserByEmail|resetPasswordForEmail|signInWithOtp)\(/)).toEqual([]);
  });
  it("the service key makes a database client in one file only, and logins are made through it", () => {
    expect(having(/createServerClient\([\s\S]{0,120}SUPABASE_SERVICE_ROLE_KEY/)).toEqual(["src/lib/supabase/server.ts"]);
    for (const p of having(/\.createUser\(/).filter((x) => x !== "src/lib/supabase/server.ts")) {
      const f = code.find((x) => x.path === p)!.text;
      expect(/createAdminClient\(|admin: SupabaseClient|deps/.test(f), p).toBe(true);
      expect(/from ["']@supabase\/(supabase-js|ssr)["']/.test(f.replace(/import type .*/g, "")), p).toBe(false);
    }
  });
});
