import { beforeEach, describe, expect, it, vi } from "vitest";
import { shortFault, siteLine, siteNumber, type SiteFactKey } from "@/lib/app-api/contract-site";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, appReq, noParams, params, profileRow, read, STUDENT_ID } from "@/lib/app-api/test-kit";

const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
const fresh = vi.hoisted(() => ({ tags: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: (t: string) => void fresh.tags.push(t), unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());

import { GET as facts, PUT as save } from "@/app/api/app/v1/admin/site-facts/route";
import { POST as undo } from "@/app/api/app/v1/admin/site-facts/undo/route";
import { GET as desk, PUT as asking } from "@/app/api/app/v1/admin/student-words/route";
import { POST as decide } from "@/app/api/app/v1/admin/student-words/[id]/route";
import { DELETE as takeBack, GET as mine, PUT as write } from "@/app/api/app/v1/me/words/route";
import { POST as answer } from "@/app/api/app/v1/me/words/answer/route";
import { POST as asked } from "@/app/api/app/v1/me/words/asked/route";
import { deleteAccount, removeAccess, type RemovalDb } from "@/lib/people/removal";
import { clearDeviceCache } from "@/lib/app-api/devices";
import { FIRST, statesOf } from "./facts";
import { announcedStart, publicView, saveHours, siteFacts } from "./server";
import { firstNameOf, studentWords } from "./student-words";

const boss = { token: ADMIN_TOKEN };
const NOW = Date.parse("2026-12-27T06:00:00Z");
const DONE = "33333333-3333-4333-8333-333333333333";
const WID = "44444444-4444-4444-8444-444444444444";
const seed = (over: Record<string, Record<string, unknown>[]> = {}, missing: string[] = []) => {
  resetGuard(
    {
      profiles: [profileRow(), profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }), profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }), profileRow({ id: "t", is_test: true })],
      cohorts: [{ id: DONE, completed_at: "2026-11-01T00:00:00Z", is_test: false }, { id: "run", completed_at: null, is_test: false }, { id: "try", completed_at: "2026-11-01T00:00:00Z", is_test: true }],
      cohort_members: [{ cohort_id: DONE, user_id: STUDENT_ID }, { cohort_id: DONE, user_id: "t" }, { cohort_id: "try", user_id: VIEW_ID }],
      clinic_case_papers: [], site_facts: [], student_words: [], admin_settings: [], admin_audit_log: [],
      ...over,
    },
    missing,
  );
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@example.com" };
  G.db.tables.app_devices!.push({ id: "d3", user_id: VIEW_ID, device_id: "phone-aaaaaaaaaaaaaaaa", name: "x", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null });
};
beforeEach(() => {
  clearDeviceCache();
  fresh.tags = [];
  seed();
});
const put = (key: SiteFactKey, rev: number, value: unknown, shown = true, who: object = boss) => save(appReq("/admin/site-facts", { method: "PUT", body: { key, rev, shown, value }, ...who }), noParams).then(read);
const back = (key: SiteFactKey, rev: number) => undo(appReq("/admin/site-facts/undo", { body: { key, rev }, ...boss }), noParams).then(read);
const of = (r: { data: { facts: { key: string }[] } }, key: string) => r.data.facts.find((f) => f.key === key) as unknown as { value: Record<string, unknown>; shown: boolean; by: string | null; rev: number; before: { value: Record<string, unknown> } | null };

describe("the facts", () => {
  it("before the database step the first values stand, and a save says why it cannot", async () => {
    seed({}, ["site_facts", "student_words"]);
    const f = await siteFacts(NOW);
    expect(f.start?.line).toBe("Batch 3 enrolment starts in January 2027");
    expect(f.seats?.line).toBe("55 seats left in Batch 3");
    expect(f.price).toBeNull();
    expect(f.fee).toEqual({ line: "Your fee depends on your college, your hours and how you join.", hours: [90, 180] });
    expect(f.trained).toEqual({ n: 1, line: "1 student on our platform", confirmed: null });
    expect(f.seats?.confirmed).toBe("2026-12-27");
    expect(f.workshops?.line).toBe("More than 250 students came to our workshops, 4 hours each");
    expect(f.whatsapp?.href).toMatch(/^https:\/\/wa\.me\/\d{12}$/);
    expect(f.announcement).toBeNull();
    const r = await facts(appReq("/admin/site-facts", boss), noParams).then(read);
    expect(r.data.ready).toBe(false);
    expect((await put("seats", 0, { n: 40 })).error?.details).toEqual({ reason: "not_ready" });
  });

  it("a save shows at once, says who, and Undo puts the value before back (and can be undone)", async () => {
    const a = await put("seats", 0, { n: 40 });
    expect(of(a, "seats")).toMatchObject({ value: { n: 40 }, by: "Owner", rev: 1, before: { value: { n: 55 } } });
    expect(fresh.tags).toContain("site-facts");
    expect((await siteFacts(NOW)).seats?.n).toBe(40);
    expect(of(await back("seats", 1), "seats")).toMatchObject({ value: { n: 55 }, before: { value: { n: 40 } } });
    expect(of(await back("seats", 2), "seats").value).toEqual({ n: 40 });
  });

  it("two people never overwrite each other, and the same value again keeps Undo", async () => {
    await put("seats", 0, { n: 40 });
    expect((await put("seats", 0, { n: 30 })).error?.code).toBe("conflict");
    expect(of(await put("seats", 1, { n: 40 }), "seats").before?.value).toEqual({ n: 55 });
  });

  it("the same number saved again confirms it: a new day, the value before stays", async () => {
    await put("seats", 0, { n: 40 });
    G.db.tables.site_facts![0]!.changed_at = "2026-12-01T06:00:00.000Z";
    expect((await siteFacts(NOW)).seats?.confirmed).toBe("2026-12-01");
    expect(of(await put("seats", 1, { n: 40 }), "seats")).toMatchObject({ rev: 2, before: { value: { n: 55 } } });
    expect((await siteFacts(NOW)).seats?.confirmed).not.toBe("2026-12-01");
  });

  it("only a super admin writes; any admin reads; a student does neither", async () => {
    expect((await put("seats", 0, { n: 1 }, true, { token: VIEW_TOKEN })).status).toBe(403);
    expect((await put("seats", 0, { n: 1 }, true, {})).status).toBe(403);
    expect((await facts(appReq("/admin/site-facts", { token: VIEW_TOKEN }), noParams).then(read)).data.canWrite).toBe(false);
    expect((await facts(appReq("/admin/site-facts"), noParams)).status).toBe(403);
  });

  it("refuses what is not a fact", async () => {
    for (const [k, v] of [["seats", { n: -1 }], ["seats", { n: 2.5 }], ["price", { n: 0, line: "" }], ["courses", { text: "90 and 180" }], ["date", { day: "2027-02-31" }], ["whatsapp", { text: "12" }], ["hours", { from: "17:00", to: "11:00" }], ["trained", { auto: false, n: null }], ["gstin", { text: "24ABC" }], ["batch", { text: "  " }]] as const) expect((await put(k, 0, v)).status, k).toBe(400);
    expect(of(await put("phone", 0, { text: "9876543210" }), "phone").value).toEqual({ text: "+91 98765 43210" });
  });

  it("counts everybody with a student account, no test account, no robot and nobody who was removed", async () => {
    const p = (id: string, more: object = {}) => ({ id, email: `${id}@gmail.com`, role: "student", status: "active", is_test: false, block_reason: null, ...more });
    seed({ profiles: [p("a"), p("b", { role: "alumni" }), p("c", { is_test: true }), p("d", { email: "e2e@lumen.app" }), p("e", { role: "admin" }), p("f", { status: "blocked", block_reason: "[removed] left" })] });
    const n = (await siteFacts(NOW)).trained?.n;
    expect(n).toBe(2);
  });

  it("the GST number is empty until he writes it, and never invented", async () => {
    expect((await siteFacts(NOW)).gstin).toBeNull();
    await put("gstin", 0, { text: "24 abcde1234f 1z5" });
    expect((await siteFacts(NOW)).gstin).toBe("24ABCDE1234F1Z5");
  });

  it("a price shows only when he wrote one and shows it; empty takes it away again", async () => {
    await put("price", 0, { n: 5000, line: "Including GST" }, false);
    expect((await siteFacts(NOW)).price).toBeNull();
    await put("price", 1, { n: 5000, line: "Including GST" });
    expect((await siteFacts(NOW)).price?.line).toBe("From Rs 5,000. Including GST");
    await put("price", 2, { n: null, line: "Including GST" });
    expect((await siteFacts(NOW)).price).toBeNull();
    await put("courses", 0, { text: "360,90 , 180" });
    expect((await siteFacts(NOW)).fee.hours).toEqual([90, 180, 360]);
  });

  it("an old date takes itself down, with the words before it", async () => {
    await put("date", 0, { day: "2027-01-10" });
    const f = await siteFacts(NOW);
    expect(f.start?.line).toBe("Batch 3 starts on 10 January 2027");
    expect(announcedStart(f)).toEqual({ cohort: "Batch 3", long: "10 January 2027", short: "Jan 2027", month: "January", lastDay: "2027-01-10" });
    expect((await siteFacts(Date.parse("2027-01-10T18:00:00Z"))).start).not.toBeNull();
    const after = await siteFacts(Date.parse("2027-01-10T18:31:00Z"));
    expect([after.start, after.seats]).toEqual([null, null]);
  });

  it("hidden means nothing is there, and a typed number replaces the counted one", async () => {
    await put("seats", 0, { n: 55 }, false);
    await put("trained", 0, { auto: false, n: 90 });
    const f = await siteFacts(NOW);
    expect(f.seats).toBeNull();
    expect(f.trained?.n).toBe(90);
  });

  it("the hours are one thing: the line in the app and the website change together", async () => {
    await put("hours", 0, { from: "10:00", to: "16:30" });
    expect(G.db.tables.admin_settings![0]).toMatchObject({ key: "reply_hours", value: { from: "10:00", to: "16:30" } });
    await saveHours({ id: ADMIN_ID, name: "Owner", email: null } as never, { from: "12:00", to: "17:00" });
    expect((await siteFacts(NOW)).hours?.line).toBe("We reply between 12 pm and 5 pm");
  });

  it("the database away: the last known facts, never an error", async () => {
    await put("seats", 0, { n: 12 });
    await siteFacts(NOW);
    const from = G.db.from;
    G.db.from = () => { throw new Error("fetch failed"); };
    expect((await siteFacts(NOW)).seats?.n).toBe(12);
    expect(await studentWords()).toEqual([]);
    G.db.from = from;
  });

  it("zero seats is full, one is one seat", () => {
    const s = (n: number) => siteLine({ ...FIRST, seats: { value: { n }, shown: true } }, "seats", "2026-12-27", null);
    expect([s(0), s(1)]).toEqual(["Batch 3 is full", "1 seat left in Batch 3"]);
    expect(siteNumber(125000)).toBe("1,25,000");
    expect(publicView({ states: statesOf([]) && FIRST, counted: null, days: { seats: null, trained: null } }, NOW).trained).toBeNull();
  });
});

const ANSWERS = { afraid: "I was afraid to say the wrong thing. My hands were cold.", can: "I can ask about sleep, mood and safety without looking at my paper.", tell: "" };
const send = (over: object = {}) => write(appReq("/me/words", { method: "PUT", body: { answers: ANSWERS, name: "first", website: true, adult: true, ...over } }), noParams).then(read);
const look = () => mine(appReq("/me/words"), noParams).then(read);
const turnOn = () => asking(appReq("/admin/student-words", { method: "PUT", body: { asking: true, rev: 0 }, ...boss }), noParams).then(read);
const say = (id: string, rev: number, use: unknown, who: object = boss) => decide(appReq(`/admin/student-words/${id}`, { body: { rev, use }, ...who }), params({ id })).then(read);

describe("students' own words", () => {
  it("nobody is asked until he turns it on, then once", async () => {
    expect((await look()).data).toMatchObject({ ask: false, open: false });
    expect((await send()).status).toBe(403);
    expect((await turnOn()).data.asking).toBe(true);
    expect((await look()).data.ask).toBe(true);
    await asked(appReq("/me/words/asked", { body: {} }), noParams);
    expect((await look()).data).toMatchObject({ ask: false, open: true, mine: null });
  });

  it("asks only after a real moment", async () => {
    seed({ cohort_members: [{ cohort_id: "run", user_id: STUDENT_ID }] });
    await turnOn();
    expect((await look()).data.ask).toBe(false);
    G.db.tables.clinic_case_papers!.push({ id: "p", user_id: STUDENT_ID, status: "approved", removed_at: null });
    expect((await look()).data.ask).toBe(true);
  });

  const row = () => G.db.tables.student_words![0]!;
  const ready = async (over: object = {}) => {
    await turnOn();
    G.db.tables.student_words!.push({ id: WID, user_id: STUDENT_ID, rev: 1, sent_at: null, decision: null });
    await send(over);
  };
  const whole = { ...ANSWERS, tell: null };
  const short = { afraid: "I was afraid to say the wrong thing...", can: null, tell: null };
  const yes = (rev: number, ok = true) => answer(appReq("/me/words/answer", { body: { rev, yes: ok } }), noParams).then(read);

  it("whole answers: the admin's yes is enough, and they go at once when taken back", async () => {
    await ready();
    expect(await studentWords()).toEqual([]);
    const item = (await desk(appReq("/admin/student-words", boss), noParams).then(read)).data.items[0];
    expect(item).toMatchObject({ who: "Asha Rao", showAs: "Asha", state: "new", rev: 2, adult: true });
    expect((await say(WID, 2, { afraid: "I was brave.", can: null, tell: null })).status).toBe(400);
    expect((await say(WID, 2, { afraid: null, can: null, tell: null })).status).toBe(400);
    expect((await say(WID, 2, null, { token: VIEW_TOKEN })).status).toBe(403);
    expect((await say(WID, 2, whole)).data.items[0]).toMatchObject({ state: "shown", by: "Owner" });
    expect(await studentWords()).toEqual([{ id: WID, name: "Asha", words: [{ question: "Before my first patient", text: ANSWERS.afraid }, { question: "What I can do now", text: ANSWERS.can }] }]);
    fresh.tags = [];
    await takeBack(appReq("/me/words", { method: "DELETE" }), noParams);
    expect(fresh.tags).toContain("student-words");
    expect(await studentWords()).toEqual([]);
    expect(row()).toMatchObject({ afraid: null, can: null, website: false, adult: false, use: null, decision: null, student_ok_at: null, name_text: null });
    expect((await say(WID, 3, null)).error?.code).toBe("conflict");
    expect((await look()).data.ask).toBe(false);
  });

  it("shortened: public only after the student said yes to exactly that text, and the first text stays", async () => {
    await ready();
    expect((await say(WID, 2, short)).data.items[0].state).toBe("asked");
    expect(await studentWords()).toEqual([]);
    const page = (await look()).data.mine;
    expect(page).toMatchObject({ rev: 3, pending: { name: "Asha", use: short }, shown: null, answers: { afraid: ANSWERS.afraid } });
    expect((await yes(2)).error?.code).toBe("conflict");
    fresh.tags = [];
    expect((await yes(3)).data.mine.shown.use).toEqual(short);
    expect(fresh.tags).toContain("student-words");
    expect(await studentWords()).toEqual([{ id: WID, name: "Asha", words: [{ question: "Before my first patient", text: short.afraid }] }]);
    expect(row().afraid).toBe(ANSWERS.afraid);
    // Shortened once more: the old yes does not count for the new text.
    expect((await say(WID, 4, { ...short, afraid: "I was afraid..." })).data.items[0].state).toBe("asked");
    expect(await studentWords()).toEqual([]);
  });

  it("the student's no keeps it off, and the admin sees it", async () => {
    await ready();
    await say(WID, 2, short);
    expect((await yes(3, false)).data.mine).toMatchObject({ pending: null, shown: null });
    expect(await studentWords()).toEqual([]);
    expect((await desk(appReq("/admin/student-words", boss), noParams).then(read)).data.items[0].state).toBe("refused");
    expect((await yes(4)).error?.code).toBe("conflict");
  });

  it("the name stays as it was agreed: a later rename never reaches the page", async () => {
    await ready();
    await say(WID, 2, whole);
    G.db.tables.profiles!.find((p) => p.id === STUDENT_ID)!.name = "Buy Shoes";
    expect((await studentWords())[0]?.name).toBe("Asha");
    await send();
    expect(await studentWords()).toEqual([]);
    expect((await desk(appReq("/admin/student-words", boss), noParams).then(read)).data.items[0].showAs).toBe("Buy");
  });

  it.each([["blocked", { status: "blocked" }], ["removed", { removed_at: "2026-12-01T00:00:00Z" }], ["deleted", { deleted_at: "2026-12-01T00:00:00Z" }], ["a test account", { is_test: true }], ["an admin now", { role: "admin" }]])("words of somebody who is %s are not public; an ended batch keeps them", async (_n, change) => {
    await ready();
    await say(WID, 2, whole);
    expect(await studentWords()).toHaveLength(1);
    Object.assign(G.db.tables.profiles!.find((p) => p.id === STUDENT_ID)!, change);
    expect(await studentWords()).toEqual([]);
  });

  it("ending or deleting a person makes the pages new at once", async () => {
    await ready();
    await say(WID, 2, whole);
    const db = { from: (t: string) => G.db.from(t), auth: { admin: { updateUserById: async () => ({ error: null }) } } } as unknown as RemovalDb;
    fresh.tags = [];
    expect((await removeAccess(db, { id: ADMIN_ID, role: "admin" }, STUDENT_ID)).error).toBeNull();
    expect(fresh.tags).toContain("student-words");
    expect(await studentWords()).toEqual([]);
    fresh.tags = [];
    await deleteAccount(db, { id: ADMIN_ID, role: "admin" }, STUDENT_ID, "Asha Rao");
    expect(fresh.tags).toContain("student-words");
    expect(G.db.tables.student_words).toEqual([]);
  });

  it("no yes for the website: he can read it, never show it", async () => {
    await turnOn();
    G.db.tables.student_words!.push({ id: WID, user_id: STUDENT_ID, rev: 1, sent_at: null, decision: null });
    await send({ website: false, adult: false });
    const item = (await desk(appReq("/admin/student-words", boss), noParams).then(read)).data.items[0];
    expect(item.state).toBe("private");
    expect((await say(WID, item.rev, { afraid: ANSWERS.afraid, can: null, tell: null })).status).toBe(403);
  });

  it("the website needs 18, and changed words wait for a new yes", async () => {
    await turnOn();
    expect((await send({ adult: false })).status).toBe(400);
    G.db.tables.student_words!.push({ id: WID, user_id: STUDENT_ID, rev: 1, sent_at: null, decision: null });
    await send();
    await say(WID, 2, { ...ANSWERS, tell: null });
    expect(await studentWords()).toHaveLength(1);
    await send({ name: "none" });
    expect(await studentWords()).toEqual([]);
  });

  it("before the database step nobody is asked and the switch says why", async () => {
    seed({}, ["site_facts", "student_words"]);
    expect((await look()).data.ask).toBe(false);
    expect((await turnOn()).error?.details).toEqual({ reason: "not_ready" });
    expect(await studentWords()).toEqual([]);
  });

  it("words can be shortened with ..., never changed", () => {
    const o = "I was not afraid of the patient, but of my own silence. It passed.";
    for (const ok of [o, "I was not afraid of the patient...", "... my own silence. It passed.", "I was not afraid ... It passed.", "I was not afraid of the patient, but of my own silence…"]) expect(shortFault(o, ok), ok).toBeNull();
    for (const no of ["", "...", "I was afraid of the patient...", "my own silence. It passed.", "I was not afraid", "I was not afr...", "It passed. ... I was not afraid ..."]) expect(shortFault(o, no), no).not.toBeNull();
  });

  it("no cut inside a word: not in Hindi or Gujarati, not in can't", () => {
    const hi = "मुझे किताब से डर नहीं लगता। अब मैं सुनती हूँ।";
    expect(shortFault(hi, "मुझे किताब से डर नहीं लगता...")).toBeNull();
    for (const no of ["मुझे कित...", "मुझे क...", "मुझे किताब से डर नह..."]) expect(shortFault(hi, no), no).not.toBeNull();
    const gu = "હું દર્દી સાથે વાત કરી શકું છું.";
    expect(shortFault(gu, "હું દર્દી સાથે વાત...")).toBeNull();
    for (const no of ["હું દર્દ...", "હું દ...", "હું દર્દી સાથે વા..."]) expect(shortFault(gu, no), no).not.toBeNull();
    expect(shortFault("I can't wait to go back.", "I can...")).not.toBeNull();
    expect(shortFault("I can\u2019t wait to go back.", "I can...")).not.toBeNull();
  });

  it("the first name keeps its title", () => {
    expect([firstNameOf("Dr. Asha Rao"), firstNameOf("Asha"), firstNameOf(" ")]).toEqual(["Dr. Asha", "Asha", null]);
  });
});
