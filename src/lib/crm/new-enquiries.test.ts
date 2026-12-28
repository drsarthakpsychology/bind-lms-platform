import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ hidden: new Set<string>(), sends: new Map<string, { sent: number; lastSent: string | null; opened: boolean }>() }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ batches: [], hiddenCohorts: new Set(), hiddenPeople: h.hidden, hiddenEmails: new Set() }) }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({}), createClient: async () => ({}) }));
vi.mock("@/lib/db/counts", async (orig) => ({ ...(await orig<typeof import("@/lib/db/counts")>()), emailTotals: async () => h.sends, visitTotals: async () => new Map(), progressTotals: async () => new Map() }));
import { fakeDb } from "@/lib/certificates/fake-db";
import { isAutomaticEmail, loadWaitingEnquiries } from "./new-enquiries";
import { loadPipeline, loadTimeline } from "./people";
import { filterPipeline } from "./views";

type Row = Record<string, unknown>;
const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}T06:00:00+00:00`;
const NOW = Date.parse(day(28));
// The stand-in database sorts by the last order only (id), so ids run newest first as the real answer does.
const ask = (who: string, n: number): Row => ({ id: `${99 - n}${who}`, name: who, email: `${who}@x.co`, message: "Hi", source: "landing", created_at: day(n) });
const contact = (who: string, stage: string, n: number, over: Row = {}): Row => ({ email: `${who}@x.co`, stage, updated_at: day(n), next_follow_up_at: null, paid_at: null, paid_amount: null, ...over });
const student = (who: string, n: number): Row => ({ id: who, email: `${who}@x.co`, role: "student", status: "active", is_test: false, block_reason: null, created_at: day(n) });
const world = (over: Record<string, Row[]> = {}) => fakeDb({ enquiries: [], profiles: [], cohorts: [], cohort_members: [], crm_contacts: [], credential_invites: [], email_inbound: [], crm_activities: [], email_sends: [], ...over });
/** The list, the view and the light count must name the same people. */
async function waiting(db: ReturnType<typeof world>) {
  const { people } = await loadPipeline(db as never);
  const list = filterPipeline(people, { view: "new" }, NOW).map((p) => p.email.split("@")[0]).sort();
  const light = [...(await loadWaitingEnquiries(db as never, NOW)).fresh].map((e) => e.split("@")[0]).sort();
  expect(light).toEqual(list);
  return list;
}
beforeEach(() => {
  h.hidden = new Set();
  h.sends = new Map();
});

describe("a new enquiry waits until somebody has dealt with it", () => {
  it("waits when nothing was done; a call, a stage, an invite or an email since then ends it", async () => {
    h.sends = new Map([["mailed@x.co", { sent: 1, lastSent: day(21), opened: false }], ["before@x.co", { sent: 1, lastSent: day(2), opened: false }]]);
    const db = world({
      enquiries: ["fresh", "called", "staged", "invited", "mailed", "before"].map((w) => ask(w, 20)),
      crm_activities: [{ id: "1", email: "called@x.co", kind: "call", created_at: day(21) }],
      crm_contacts: [contact("staged", "contacted", 21)],
      credential_invites: [{ email: "invited@x.co", name: null, sent_at: day(21), setup_completed_at: null }],
    });
    expect(await waiting(db)).toEqual(["before", "fresh"]);
  });

  it("asks again after 'Not interested', an old contact or paying: waits again, comes first, and the stage stays", async () => {
    const db = world({
      enquiries: [ask("no", 1), ask("no", 26), ask("old", 1), ask("old", 25), ask("paid", 24), ask("done", 1)],
      crm_contacts: [contact("no", "not_interested", 5), contact("old", "contacted", 5), contact("paid", "joined", 5, { paid_at: day(5), paid_amount: 100 }), contact("done", "contacted", 23)],
      crm_activities: [{ id: "1", email: "old@x.co", kind: "call", created_at: day(5) }, { id: "2", email: "done@x.co", kind: "call", created_at: day(23) }],
      profiles: [student("paid", 3)],
    });
    expect(await waiting(db)).toEqual(["no", "old", "paid"]);
    const { people } = await loadPipeline(db as never);
    expect(people.map((p) => [p.name, p.stage])).toEqual([["no", "not_interested"], ["old", "contacted"], ["paid", "joined"], ["done", "contacted"]]);
    expect(people.find((p) => p.name === "paid")).toMatchObject({ paidAt: day(5), paidAmount: 100 });
    // Where /admin/enquiries lands: back in it while the new enquiry waits.
    expect(filterPipeline(people, { view: "not_converted" }, NOW).map((p) => p.name)).toEqual(["no", "old", "done"]);
  });

  it("a student's automatic mail answers nothing; an email an admin wrote does", async () => {
    h.sends = new Map(["auto", "wrote"].map((w) => [`${w}@x.co`, { sent: 2, lastSent: day(27), opened: false }]));
    const db = world({
      enquiries: [ask("auto", 20), ask("wrote", 20)],
      profiles: [student("auto", 1), student("wrote", 1)],
      email_sends: [
        { id: "1", recipient: "auto@x.co", status: "sent", template_id: "notification", sent_at: day(27) },
        { id: "2", recipient: "wrote@x.co", status: "sent", template_id: "reply", sent_at: day(27) },
      ],
    });
    expect(await waiting(db)).toEqual(["auto"]);
    expect(["nudge", "opd-reminder:c:1", "certificate"].every(isAutomaticEmail)).toBe(true);
    expect(["pipeline", "designed", "custom", null].some(isAutomaticEmail)).toBe(false);
  });

  it("leaves out robots and students of batches the admin does not see, unless they asked again since", async () => {
    h.hidden = new Set(["gone", "again"]);
    const db = world({ enquiries: [ask("gone", 1), ask("again", 20), { ...ask("bot", 20), email: "bot@test.invalid" }], profiles: [student("gone", 5), student("again", 5)] });
    expect(await waiting(db)).toEqual(["again"]);
  });

  it("counts follow-ups due", async () => {
    const db = world({ crm_contacts: [contact("a", "contacted", 5, { next_follow_up_at: day(27) }), contact("b", "contacted", 5, { next_follow_up_at: day(30) })] });
    expect([...(await loadWaitingEnquiries(db as never, NOW)).due]).toEqual(["a@x.co"]);
  });
});

describe("what cannot be read is never an empty list", () => {
  it.each(["enquiries", "profiles", "crm_contacts", "crm_activities", "credential_invites"])("%s", async (table) => {
    const db = world({ enquiries: [ask("a", 20)] });
    db.missingTables.push(table);
    await expect(loadPipeline(db as never)).rejects.toThrow(/could not be read/);
    await expect(loadWaitingEnquiries(db as never, NOW)).rejects.toThrow(/could not be read/);
  });
  it("a person's history", async () => {
    const db = world();
    db.missingTables.push("email_sends");
    await expect(loadTimeline(db as never, "a@x.co")).rejects.toThrow(/could not be read/);
  });
  it("without the payment step people still load, and Mark paid says it is not ready", async () => {
    const db = world({ enquiries: [ask("a", 20)] });
    db.missingColumns.crm_contacts = ["paid_at", "paid_amount"];
    expect(await loadPipeline(db as never)).toMatchObject({ paymentReady: false, people: [{ name: "a" }] });
  });
});

it("a history is asked for with '_' escaped, so a_b never matches acb", async () => {
  const asked: string[] = [];
  const db = world();
  const from = db.from.bind(db);
  db.from = ((t: string) => {
    const q = from(t);
    const real = q.ilike.bind(q);
    q.ilike = ((c: string, v: string) => (asked.push(v), real(c, v))) as typeof q.ilike;
    return q;
  }) as typeof db.from;
  await loadTimeline(db as never, "A_b@x.co");
  expect(new Set(asked)).toEqual(new Set(["a\\_b@x.co"]));
});
