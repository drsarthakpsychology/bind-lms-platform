import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { z } from "zod";
import { SITE_FEE_WORDS, siteClock, siteCourses, siteDay, siteLine, siteNumber, type SiteFact, type SiteFactKey, type SiteFactsAdmin, type SiteFactState } from "@/lib/app-api/contract-site";
import { ApiFail } from "@/lib/app-api/respond";
import { factsPlaces } from "@/lib/front/live";
import { auditQuietly } from "@/lib/auth/audit";
import type { Profile } from "@/lib/auth/session";
import { localDate } from "@/lib/clinic/time";
import { allRows } from "@/lib/db/all-rows";
import { readSetting, saveSetting, SETTING } from "@/lib/ops/app-settings";
import { isMissing } from "@/lib/ops/pending-steps";
import { isGone } from "@/lib/people/visible";
import type { AnnouncedStart } from "@/lib/seo/next-start";
import { createAdminClient } from "@/lib/supabase/server";
import { checkValue, CONFIRMED, FACT_KEYS, factsOf, FIRST, FIRST_SEATS_DAY, statesOf, STEADY, type FactRow } from "./facts";

/**
 * The facts of the public website, in the table site_facts. Admins read and
 * change them here; the public pages call siteFacts() and nothing else.
 */
export const FACTS_TAG = "site-facts";
/** The name of the switch for students' own words. It lives beside the facts, so it has the same history. */
export const ASK_KEY = "ask_students";
const COLS = "key, value, shown, before, rev, changed_by_name, changed_at";
export const NOT_READY = "This starts once the database update is run.";
/** Every page with these facts is made again on its next visit. `expire: 0`: nobody gets the old one. */
export const refreshFacts = (tag: string = FACTS_TAG) => revalidateTag(tag, { expire: 0 });

type Db = ReturnType<typeof createAdminClient>;

/** Every row, or null before the database step. Throws when the database does not answer. */
async function readRows(db: Db): Promise<FactRow[] | null> {
  const { data, error } = await db.from("site_facts").select(COLS);
  if (isMissing(error)) return null;
  if (error) throw new Error(`site facts: ${error.message}`);
  return (data ?? []) as FactRow[];
}

/** The hours he answers in were a setting before they were a fact: until they have a row, that setting counts. */
async function firstValues(): Promise<Record<SiteFactKey, SiteFactState>> {
  const h = checkValue("hours", await readSetting(SETTING.hours));
  return "value" in h ? { ...FIRST, hours: { value: h.value, shown: true } } : FIRST;
}

/** Everybody with a student account, each once: no test or robot account, nobody who was removed. Null when it cannot be counted. */
async function countStudents(db: Db): Promise<number | null> {
  try {
    const r = await allRows<{ id: string; email: string | null; is_test: boolean | null; status: string | null; block_reason: string | null }>(() => db.from("profiles").select("id, email, is_test, status, block_reason").in("role", ["student", "alumni"]).order("id"));
    return r.error ? null : (r.data ?? []).filter((p) => !isGone(p)).length;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------ admin side */

export async function adminFacts(canWrite: boolean, now = Date.now()): Promise<SiteFactsAdmin> {
  const db = createAdminClient();
  const [rows, first, counted] = await Promise.all([readRows(db), firstValues(), countStudents(db)]);
  return { v: 1, places: factsPlaces(), ready: rows !== null, canWrite, today: localDate(now), counted, facts: factsOf(rows ?? [], first) };
}

const key = z.enum(FACT_KEYS);
export const factSchema = z.object({ key, rev: z.number().int().min(0), shown: z.boolean(), value: z.record(z.string(), z.unknown()) }).strict();
export const factUndoSchema = z.object({ key, rev: z.number().int().min(1) }).strict();

const CHANGED = "Somebody changed this a moment ago. Look at it again, then save.";
const NOT_SAVED = "Not saved. Try again.";
const whoIs = (p: Profile) => p.name?.trim() || p.email || "An admin";

/** Writes one row, only over the version the person saw. */
export async function writeRow(db: Db, p: Profile, row: { key: string; value: unknown; shown: boolean; before: unknown }, rev: number): Promise<void> {
  const next = { ...row, rev: rev + 1, changed_by: p.id, changed_by_name: whoIs(p), changed_at: new Date().toISOString() };
  const r = rev === 0 ? await db.from("site_facts").insert(next).select("key") : await db.from("site_facts").update(next).eq("key", row.key).eq("rev", rev).select("key");
  if (isMissing(r.error)) throw new ApiFail("unavailable", NOT_READY, { reason: "not_ready" });
  if (r.error?.code === "23505") throw new ApiFail("conflict", CHANGED);
  if (r.error) throw new ApiFail("server_error", NOT_SAVED);
  if (!(r.data ?? []).length) throw new ApiFail("conflict", CHANGED);
  await auditQuietly(db, { action: "site_fact.set", targetType: "site_fact", targetId: row.key, details: { value: row.value, shown: row.shown }, actor: { id: p.id, email: p.email } });
}

async function put(p: Profile, now: SiteFact, next: SiteFactState): Promise<void> {
  const db = createAdminClient();
  await writeRow(db, p, { key: now.key, ...next, before: { value: now.value, shown: now.shown, by: now.by, at: now.at } }, now.rev);
  // The line students read after writing to him uses the same hours.
  if (now.key === "hours" && (await saveSetting(SETTING.hours, { from: next.value.from, to: next.value.to }, p.id))) {
    refreshFacts();
    throw new ApiFail("server_error", "The website has the new hours, the app does not yet. Save once more.");
  }
}

async function current(k: SiteFactKey, rev: number): Promise<SiteFact> {
  const db = createAdminClient();
  const [rows, first] = await Promise.all([readRows(db), firstValues()]);
  if (rows === null) throw new ApiFail("unavailable", NOT_READY, { reason: "not_ready" });
  const f = factsOf(rows, first).find((x) => x.key === k)!;
  if (f.rev !== rev) throw new ApiFail("conflict", CHANGED);
  return f;
}

const same = (a: SiteFactState, b: SiteFactState) => a.shown === b.shown && JSON.stringify(Object.entries(a.value).sort()) === JSON.stringify(Object.entries(b.value).sort());

export async function saveFact(p: Profile, b: z.infer<typeof factSchema>): Promise<SiteFactsAdmin> {
  const v = checkValue(b.key, b.value);
  if ("fault" in v) throw new ApiFail("bad_request", v.fault, { fields: ["value"] });
  const now = await current(b.key, b.rev);
  const next = { value: v.value, shown: b.shown };
  // The same value again would push the real value before out of Undo.
  if (!same(now, next)) await put(p, now, next);
  // The same number saved again means "still true today": the day is new, the value before stays for Undo.
  else if (CONFIRMED.has(b.key)) await writeRow(createAdminClient(), p, { key: now.key, ...next, before: now.before }, now.rev);
  else if (b.key === "hours") await saveSetting(SETTING.hours, { from: v.value.from, to: v.value.to }, p.id);
  refreshFacts();
  return adminFacts(true);
}

/** Back to the value before. What stood now becomes the value before, so Undo can itself be undone. */
export async function undoFact(p: Profile, b: z.infer<typeof factUndoSchema>): Promise<SiteFactsAdmin> {
  const now = await current(b.key, b.rev);
  if (!now.before) throw new ApiFail("conflict", "There is no value before this one.");
  await put(p, now, { value: now.before.value, shown: now.before.shown });
  refreshFacts();
  return adminFacts(true);
}

/** From the page My hours: the fact follows, with its history. Before the database step only the setting is saved. */
export async function saveHours(p: Profile, hours: { from: string; to: string }): Promise<void> {
  const db = createAdminClient();
  const [rows, first] = await Promise.all([readRows(db).catch(() => null), firstValues()]);
  if (rows) {
    const f = factsOf(rows, first).find((x) => x.key === "hours")!;
    const next = { value: hours, shown: f.shown };
    if (!same(f, next)) await put(p, f, next);
    refreshFacts();
    return;
  }
  if (await saveSetting(SETTING.hours, hours, p.id)) throw new ApiFail("server_error", NOT_SAVED);
}

/* ----------------------------------------------------------- public side */

/** What the public pages show. Null means: show nothing for it. Every `line` is a whole sentence part, ready to print. */
export type SiteFacts = {
  /** "Batch 3 enrolment starts in January 2027", or "Batch 3 starts on 10 January 2027". Null after that day. */
  start: { line: string; batch: string | null; day: string | null } | null;
  /** `confirmed`: the day (YYYY-MM-DD) he last saved the number. The pages stop showing it after 14 days. */
  seats: { n: number; line: string; confirmed: string | null } | null;
  /** Null while he shows no price. Then print `fee.line`. */
  price: { amount: number; from: string; note: string; line: string } | null;
  /** Always there: the honest words about the fee, and the hours a visitor can choose in the fee helper ("more" is always a choice too). */
  fee: { line: string; hours: number[] };
  /** All students on the platform. Print it only with that label, and never add it to `workshops`. */
  trained: { n: number; line: string; confirmed: string | null } | null;
  workshops: { n: number; note: string; line: string } | null;
  whatsapp: { text: string; href: string } | null;
  phone: { text: string; href: string } | null;
  address: string | null;
  /** The bare number, or null while he has not written it. */
  gstin: string | null;
  hours: { from: string; to: string; line: string } | null;
  announcement: string | null;
};

type Kept = { states: Record<SiteFactKey, SiteFactState>; counted: number | null; /** The day of the last save of a number he confirms. */ days: { seats: string | null; trained: string | null } };

async function readPublic(): Promise<Kept> {
  const db = createAdminClient();
  const [rows, first] = await Promise.all([readRows(db), firstValues()]);
  const facts = factsOf(rows ?? [], first);
  const states = statesOf(facts);
  const t = states.trained;
  const savedOn = (k: SiteFactKey) => {
    const at = facts.find((f) => f.key === k)?.at;
    return at ? localDate(Date.parse(at)) : null;
  };
  return { days: { seats: savedOn("seats") ?? FIRST_SEATS_DAY, trained: savedOn("trained") }, states, counted: t.shown && t.value.auto ? await countStudents(db) : null };
}
/** Kept until he saves; the count of students is looked at again every ten minutes. */
const kept = unstable_cache(readPublic, ["site-facts-v3"], { tags: [FACTS_TAG], revalidate: 600 });
let last: Kept | null = null;
const WAIT_MS = 2500;
const AWAY: Kept = { counted: null, days: { seats: null, trained: null }, states: Object.fromEntries(FACT_KEYS.map((k) => [k, STEADY.has(k) ? FIRST[k] : { ...FIRST[k], shown: false }])) as Record<SiteFactKey, SiteFactState> };

async function within<T>(work: Promise<T>, ms: number): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([work, new Promise<never>((_, no) => (t = setTimeout(() => no(new Error("site facts: too slow")), ms)))]);
  } finally {
    clearTimeout(t);
  }
}

/** Pure: from the stored facts to what a page prints. */
export function publicView({ states, counted, days }: Kept, now: number): SiteFacts {
  const today = localDate(now);
  const line = (k: SiteFactKey) => siteLine(states, k, today, counted);
  const v = (k: SiteFactKey) => states[k].value;
  const digits = (k: SiteFactKey) => (v(k).text ?? "").replace(/\D/g, "");
  const start = line("start");
  const seats = line("seats");
  const price = states.price.shown && v("price").n ? line("price") : null;
  const trained = line("trained");
  const workshops = line("workshops");
  const hours = line("hours");
  return {
    start: start ? { line: start, batch: states.batch.shown ? v("batch").text! : null, day: states.date.shown ? (v("date").day ?? null) : null } : null,
    seats: seats ? { n: v("seats").n!, line: seats, confirmed: days.seats } : null,
    price: price ? { amount: v("price").n!, from: `From Rs ${siteNumber(v("price").n!)}`, note: v("price").line ?? "", line: price } : null,
    fee: { line: SITE_FEE_WORDS, hours: line("courses") ? siteCourses(v("courses").text) : [] },
    trained: trained ? { n: (v("trained").auto ? counted : v("trained").n)!, line: trained, confirmed: days.trained } : null,
    workshops: workshops ? { n: v("workshops").n!, note: v("workshops").line ?? "", line: workshops } : null,
    whatsapp: line("whatsapp") ? { text: v("whatsapp").text!, href: `https://wa.me/${digits("whatsapp")}` } : null,
    phone: line("phone") ? { text: v("phone").text!, href: `tel:+${digits("phone")}` } : null,
    address: line("address"),
    gstin: line("gstin") ? v("gstin").text! : null,
    hours: hours ? { from: siteClock(v("hours").from!), to: siteClock(v("hours").to!), line: hours } : null,
    announcement: line("announcement"),
  };
}

/** The facts for a public page. Never throws and never waits longer than a moment. */
export async function siteFacts(now: number = Date.now()): Promise<SiteFacts> {
  try {
    last = await within(kept(), WAIT_MS);
    return publicView(last, now);
  } catch (e) {
    console.warn("site facts: not read, the last known are shown:", e instanceof Error ? e.message : e);
    return publicView(last ?? AWAY, now);
  }
}

/** The announced start in the shape startFacts() of src/lib/seo/next-start.ts takes, or null without a date. */
export function announcedStart(f: SiteFacts): AnnouncedStart | null {
  if (!f.start?.day) return null;
  const long = siteDay(f.start.day);
  const [, month = "", year = ""] = long.split(" ");
  return { cohort: f.start.batch ?? "The next batch", long, short: `${month.slice(0, 3)} ${year}`, month, lastDay: f.start.day };
}
