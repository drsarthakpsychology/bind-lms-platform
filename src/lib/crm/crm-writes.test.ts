import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ me: { id: "admin-1" } as { id: string } | null, db: null as unknown, before: false, people: [] as Record<string, unknown>[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => h.me }));
vi.mock("@/lib/auth/audit", () => ({ audit: vi.fn(async () => {}) }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/auth/roster", () => ({ deriveName: (e: string) => e }));
vi.mock("@/lib/email/personal", () => ({}));
vi.mock("@/lib/crm/people", async (orig) => ({ ...(await orig<typeof import("@/lib/crm/people")>()), loadPeople: async () => h.people }));

vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ batches: [], hiddenCohorts: new Set(), hiddenPeople: new Set(), hiddenEmails: new Set() }) }));
vi.mock("@/lib/db/counts", async (orig) => ({ ...(await orig<typeof import("@/lib/db/counts")>()), emailTotals: async () => new Map(), visitTotals: async () => new Map(), progressTotals: async () => new Map() }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { addPerson, changePerson, deletePerson, setStage } from "@/app/(dashboard)/admin/people/actions";
import * as web from "@/app/(dashboard)/admin/people/colleges/actions";
import { addCollege, changeCollege, collegesDue, listColleges, oneCollege, pasteColleges } from "./colleges-store";
import { loadCrmWeek } from "./week";

const A = "riya@example.com";
const ID = "3f0c1a52-6f0e-4b0a-9d2c-0a1b2c3d4e5f";
const TODAY = Date.parse("2027-01-05T06:00:00Z");
let db: TestDb;
const as = () => db as never;
/** A database where 2027_01_02_crm.sql is not in: the new columns and the word "visit" are refused. */
function oldDb(): unknown {
  return { from: (t: string) => {
    const q = db.from(t);
    if (t !== "crm_contacts") return q;
    const real = q.upsert.bind(q) as (p: Record<string, unknown>, o: unknown) => unknown;
    return Object.assign(q, { upsert: (p: Record<string, unknown>, o: unknown) => {
      if ("came_from" in p || "lost_at" in p) return Promise.resolve({ error: { message: "Could not find the 'lost_at' column of 'crm_contacts' in the schema cache" } });
      if (p.stage === "visit") return Promise.resolve({ error: { message: 'violates check constraint "crm_contacts_stage_check"' } });
      return real(p, o);
    } });
  } };
}
beforeEach(() => {
  h.me = { id: "admin-1" };
  h.people = [];
  db = makeTestDb({ crm_contacts: [], crm_activities: [], enquiries: [], profiles: [], crm_colleges: [], crm_college_notes: [] });
  db.unique = { crm_colleges: [["same_key"]] };
  h.db = db;
});
const contact = () => db.tables.crm_contacts![0];
const lines = () => db.tables.crm_activities!.map((a) => [a.kind, a.body]);

describe("one change to a person", () => {
  it("is refused for anybody but the Super Admin, and nothing is written", async () => {
    h.me = null;
    const said = [await changePerson(A, { step: "talked" }), await addPerson({ name: "Riya", phone: "9000000001", from: "whatsapp" }), await deletePerson(A), await web.addCollege({ name: "Example College" }), await web.changeCollege(ID, { stage: "no" }), await web.deleteCollege(ID), await web.pasteColleges("Example College", true)];
    expect(said.map((r) => r.error)).toEqual(Array(7).fill("Not authorized."));
    expect(db.log).toEqual([]);
  });
  it("Lost keeps the reason and takes the next day away; coming back clears both", async () => {
    await changePerson(A, { next: "2027-01-08" });
    expect(contact()).toMatchObject({ next_follow_up_at: "2027-01-08T03:30:00.000Z" });
    await changePerson(A, { step: "lost", reason: "distance" });
    expect(contact()).toMatchObject({ stage: "not_interested", lost_reason: "distance", next_follow_up_at: null });
    expect(contact()!.lost_at).toBeTruthy();
    await changePerson(A, { step: "price", next: "2027-01-10" });
    expect(contact()).toMatchObject({ stage: "fee_shared", lost_reason: null, lost_at: null });
    expect(lines()).toEqual([["stage", "Moved to Lost: Distance"], ["stage", "Moved to Price sent"]]);
  });
  it("the old way to set Lost takes the next day away too; other stages leave it", async () => {
    await changePerson(A, { next: "2027-01-08" });
    await setStage(A, "fee_shared");
    expect(contact()).toMatchObject({ next_follow_up_at: "2027-01-08T03:30:00.000Z" });
    await setStage(A, "no_reply");
    expect(contact()).toMatchObject({ stage: "no_reply", next_follow_up_at: null, lost_reason: "no_answer" });
  });
  it("an installed app that saves the same step again changes nothing: a visit stays, the reason and the day of a loss too", async () => {
    await changePerson(A, { step: "visit" });
    await setStage(A, "call_done");
    expect(contact()).toMatchObject({ stage: "visit" });
    await changePerson(A, { step: "lost", reason: "price" });
    contact()!.lost_at = "2026-12-01T07:00:00Z";
    await setStage(A, "not_interested");
    expect(contact()).toMatchObject({ lost_reason: "price", lost_at: "2026-12-01T07:00:00Z" });
    await changePerson(A, { step: "lost", reason: "time" });
    expect(contact()).toMatchObject({ lost_reason: "time", lost_at: "2026-12-01T07:00:00Z" });
  });
  it("a talk makes New Talked, and moves nobody back", async () => {
    await changePerson(A, { call: "talked", note: "Free after 4", next: "2027-01-06" });
    expect(contact()).toMatchObject({ stage: "call_done" });
    await changePerson(A, { step: "price" });
    await changePerson(A, { call: "talked" });
    expect(contact()).toMatchObject({ stage: "fee_shared" });
    expect(lines()[0]).toEqual(["call", "Talked. Free after 4"]);
  });
  it("no answer leaves the step, and is never counted as a talk", async () => {
    await changePerson(A, { call: "no_answer", next: "2027-01-07" });
    expect(contact()!.stage).toBeUndefined();
    expect(lines()).toEqual([["call", "No answer"]]);
  });
  it("words it does not know change nothing", async () => {
    for (const b of [{ step: "paid" }, { step: "x" }, { from: "radio" }, { reason: "price" }, { next: "soon" }, {}]) expect((await changePerson(A, b as never)).error).toBeTruthy();
    expect(db.log).toEqual([]);
  });
  it("before the database step: what the old columns hold is saved, the rest says so", async () => {
    h.db = oldDb();
    expect((await changePerson(A, { step: "lost", reason: "price" })).error).toBeNull();
    expect(contact()).toMatchObject({ stage: "not_interested" });
    expect(lines()).toEqual([["stage", "Moved to Lost: Price"]]);
    for (const b of [{ step: "visit" as const }, { from: "event" as const }]) expect(await changePerson(A, b)).toMatchObject({ missingStep: true, error: expect.stringMatching(/^Not switched on yet/) });
  });
});

describe("somebody added by hand", () => {
  it("only a number: kept under it, with where they came from and the next day", async () => {
    const r = await addPerson({ name: "Riya Shah", phone: "90000 00001", from: "whatsapp", next: "2027-01-05", note: "Asked about the fee" });
    expect(r.error).toBeNull();
    expect(db.tables.enquiries![0]).toMatchObject({ name: "Riya Shah", email: "919000000001@phone-only.invalid", phone: "+91 90000 00001", source: "WhatsApp" });
    // The same moment in both rows: it does not stand there as "nobody has answered".
    expect(contact()!.updated_at).toBe(db.tables.enquiries![0]!.created_at);
    expect(lines()).toEqual([["note", "Asked about the fee"]]);
  });
  it("the same number twice opens the first one; no number and no email is refused", async () => {
    h.people = [{ email: A, name: "Riya Shah", phone: "9000000001", key: "k1" }];
    expect(await addPerson({ name: "Riya", phone: "+91 90000 00001", from: "college" })).toMatchObject({ taken: true, openKey: "k1" });
    expect((await addPerson({ name: "Dev", from: "college" })).error).toMatch(/mobile number or an email/);
    expect((await addPerson({ name: "Dev", phone: "123", from: "college" })).error).toMatch(/mobile number/);
    expect(db.tables.enquiries).toEqual([]);
  });
});

describe("deleting a person", () => {
  beforeEach(() => {
    db.tables.enquiries = [{ id: "e1", email: "Riya@Example.com", name: "Riya" }, { id: "e2", email: "dev@example.com", name: "Dev" }];
    db.tables.crm_activities = [{ id: "a1", email: A, kind: "note", body: "x" }, { id: "a2", email: "dev@example.com", kind: "note", body: "y" }];
    db.tables.crm_contacts = [{ email: A, stage: "new", paid_at: null }];
  });
  it("takes the notes, the calls and the enquiry, and nobody else's", async () => {
    expect((await deletePerson(A)).error).toBeNull();
    expect([db.tables.enquiries!.map((x) => x.id), db.tables.crm_activities!.map((x) => x.id), db.tables.crm_contacts]).toEqual([["e2"], ["a2"], []]);
  });
  it("never a student, and never a payment", async () => {
    db.tables.profiles = [{ id: "u1", email: A }];
    expect((await deletePerson(A)).error).toMatch(/account/);
    db.tables.profiles = [];
    db.tables.crm_contacts![0]!.paid_at = "2027-01-01T00:00:00Z";
    expect((await deletePerson(A)).error).toMatch(/payment/);
    expect(db.tables.crm_activities).toHaveLength(2);
  });
});

describe("colleges", () => {
  const row = (over: Record<string, unknown> = {}) => ({ id: ID, name: "Example College", city: "North Town", same_key: "example college|north town", kind: null, stage: "to_call", need: null, door: null, students: null, distance: null, money: null, contact_name: "", contact_role: "", phone: "", email: "", next_on: null, updated_at: "2027-01-01T00:00:00Z", ...over });
  it("before the database step the list says so, nobody waits, and a save says what to do", async () => {
    db.missing = new Set(["crm_colleges", "crm_college_notes"]);
    expect(await listColleges(as(), true)).toMatchObject({ ready: false, items: [] });
    expect(await collegesDue(as(), "2027-01-05")).toBe(0);
    expect(await addCollege(as(), "a", { name: "Example College" })).toMatchObject({ code: "not_ready" });
  });
  it("the same name in the same city is not added twice, and the one there is named", async () => {
    db.tables.crm_colleges = [row()];
    expect(await addCollege(as(), "a", { name: "EXAMPLE  college", city: "North Town" })).toMatchObject({ code: "twice", openId: ID });
    expect(await addCollege(as(), "a", { name: "Example College", city: "South Town", score: { need: 2 } })).toMatchObject({ error: null });
    expect(db.tables.crm_colleges).toHaveLength(2);
  });
  it("a second number in the field goes to the notes, added or changed", async () => {
    const r = await addCollege(as(), "a", { name: "Example College", phone: "9000000001 / 9000000002", note: "Big" });
    expect(r.error).toBeNull();
    expect(db.tables.crm_colleges![0]).toMatchObject({ phone: "9000000001" });
    db.tables.crm_colleges = [row()];
    await changeCollege(as(), "a", ID, { phone: "079-26301234, 9000000003" }, TODAY);
    expect(db.tables.crm_colleges![0]).toMatchObject({ phone: "079-26301234" });
    expect(db.tables.crm_college_notes!.map((n) => n.body)).toEqual(["Other number: 9000000002. Big", "Other number: 9000000003"]);
  });
  it("Resting comes back in three months, a call makes it Called, each leaves a line", async () => {
    db.tables.crm_colleges = [row({ next_on: "2027-01-05" })];
    await changeCollege(as(), "a", ID, { call: "talked", note: "Ask again", next: "2027-01-06" }, TODAY);
    expect(db.tables.crm_colleges![0]).toMatchObject({ stage: "called", next_on: "2027-01-06" });
    await changeCollege(as(), "a", ID, { stage: "resting" }, TODAY);
    expect(db.tables.crm_colleges![0]).toMatchObject({ stage: "resting", next_on: "2027-04-06" });
    expect(db.tables.crm_college_notes!.map((n) => [n.kind, n.stage, n.body])).toEqual([["call", null, "Ask again"], ["stage", "called", null], ["stage", "resting", null]]);
    expect((await oneCollege(as(), ID, true))?.college).toMatchObject({ name: "Example College", stage: "resting" });
  });
  it("only what is waiting today is counted: not No, not a day to come, not one without a day", async () => {
    db.tables.crm_colleges = [row({ next_on: "2027-01-04" }), row({ id: "2", next_on: "2027-01-05" }), row({ id: "3", next_on: "2027-01-06" }), row({ id: "4" }), row({ id: "5", next_on: "2027-01-01", stage: "no" })];
    expect(await collegesDue(as(), "2027-01-05")).toBe(2);
  });
  it("a pasted list is shown first and saved only when asked", async () => {
    db.tables.crm_colleges = [row()];
    const text = "Name,City,Notes\nExample College,North Town,\nSample College,South Town,Big group\nSample College,South Town,";
    expect(await pasteColleges(as(), "a", { text, save: false })).toMatchObject({ fresh: 1, saved: 0, rows: [{ skip: "have" }, { skip: null }, { skip: "twice" }] });
    expect(db.tables.crm_colleges).toHaveLength(1);
    expect(await pasteColleges(as(), "a", { text, save: true })).toMatchObject({ saved: 1 });
    expect(db.tables.crm_colleges).toHaveLength(2);
    expect(db.tables.crm_college_notes).toMatchObject([{ kind: "note", body: "Big group" }]);
  });
});

describe("the numbers of a week", () => {
  const SENT = (t: string, over: Record<string, unknown>) => ({ created_at: t, ...over });
  it("counts people once, from where, and what was written down", async () => {
    Object.assign(db.tables, {
      enquiries: [SENT("2027-01-04T07:00:00Z", { id: "1", email: A, name: "Riya", source: "landing" }), SENT("2027-01-04T07:00:00Z", { id: "2", email: "dev@example.com", name: "Dev", source: "WhatsApp" }), SENT("2026-12-20T07:00:00Z", { id: "3", email: "old@example.com", name: "Old", source: "landing" })],
      crm_contacts: [
        { email: A, stage: "call_done", next_follow_up_at: null, paid_at: "2027-01-05T05:00:00Z", came_from: "college", updated_at: "2027-01-05T05:00:00Z" },
        { email: "old@example.com", stage: "not_interested", lost_reason: "price", lost_at: "2027-01-04T07:00:00Z", next_follow_up_at: null, paid_at: null, updated_at: "2027-01-04T07:00:00Z" },
      ],
      crm_activities: [SENT("2027-01-04T07:30:00Z", { id: "1", email: A, kind: "call", body: "Talked" }), SENT("2027-01-04T07:40:00Z", { id: "2", email: A, kind: "stage", body: "Moved to Talked" }), SENT("2027-01-04T08:00:00Z", { id: "3", email: "dev@example.com", kind: "call", body: "No answer" })],
      credential_invites: [], email_inbound: [], cohorts: [], cohort_members: [],
      crm_colleges: [{ id: "c1", stage: "called", next_on: "2027-01-09" }, { id: "c2", stage: "no", next_on: null }],
      crm_college_notes: [SENT("2027-01-04T07:00:00Z", { id: "n1", college_id: "c1", kind: "call" }), SENT("2027-01-04T07:00:00Z", { id: "n2", college_id: "c1", kind: "stage", stage: "called" }), SENT("2027-01-04T07:00:00Z", { id: "n3", college_id: "c2", kind: "no_answer" })],
    });
    const r = await loadCrmWeek(as(), 0, TODAY);
    expect(r.failed).toEqual([]);
    expect(r.lines.map((l) => [l.key, l.value, l.sub])).toEqual([
      ["new", "2", "College 1, WhatsApp 1"], ["fast", "1 of 1", "From 11 am to 5 pm, as written down here"], ["talks", "1", null], ["paid", "1", "College 1"],
      ["colleges", "1", null], ["dates", "1", null], ["lost", "Price", "1 of 1 with a reason"],
    ]);
  });
  it("who asks again is not new again, and an email from here is an answer", async () => {
    const mail = (id: string, recipient: string, template_id: string, sent_at: string) => ({ id, recipient, template_id, sent_at, status: "sent" });
    Object.assign(db.tables, {
      enquiries: [SENT("2026-12-21T07:00:00Z", { id: "1", email: A, name: "Riya", source: "landing" }), SENT("2027-01-04T07:00:00Z", { id: "2", email: A, name: "Riya", source: "landing" }), ...["mail", "login", "auto"].map((n) => SENT("2027-01-04T07:00:00Z", { id: n, email: `${n}@example.com`, name: n, source: "landing" }))],
      crm_contacts: [], crm_activities: [], credential_invites: [], email_inbound: [], cohorts: [], cohort_members: [],
      email_sends: [mail("1", "mail@example.com", "pipeline", "2027-01-04T07:30:00Z"), mail("2", "login@example.com", "credential", "2027-01-04T07:30:00Z"), mail("3", "auto@example.com", "nudge", "2027-01-04T07:30:00Z")],
    });
    const of = async (back: number) => Object.fromEntries((await loadCrmWeek(as(), back, TODAY)).lines.map((l) => [l.key, l.value]));
    expect(await of(0)).toMatchObject({ new: "3", fast: "1 of 3" });
    expect(await of(2)).toMatchObject({ new: "1" });
  });
  it("a part that could not be read is named, never a zero", async () => {
    const q: object = new Proxy({}, { get: (_t, k) => (k === "then" ? (ok: (v: unknown) => void) => ok({ data: null, error: { message: "away" }, count: null }) : () => q) });
    const r = await loadCrmWeek({ from: () => q } as never, 1, TODAY);
    expect(r).toMatchObject({ back: 1, from: "2026-12-28", to: "2027-01-03", lines: [] });
    expect(r.failed.sort()).toEqual(["calls", "colleges", "people"]);
  });
});
