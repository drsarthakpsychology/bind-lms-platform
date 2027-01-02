import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CAME_FROM, crmAddDays, crmDay, crmWord, LOST_REASONS, type CrmWeek, type CrmWeekLine } from "@/lib/app-api/contract-crm";
import { mondayOf } from "@/lib/clinic/time";
import { loadPipeline } from "./people";
import { allRowsIn } from "@/lib/db/all-rows";
import { every, isAutomaticEmail } from "./new-enquiries";
import { personFrom, personLost, type Person } from "./stages";
import { tablesMissing } from "./colleges-store";

/**
 * The numbers he reads every Monday (Monday to Sunday, India). Counted from what stands in the lists, so they are
 * only as good as what was written down. Call only after the admin check.
 */
type Row = Record<string, unknown>;
type Act = { email: string; kind: string; body: string; at: number };
const HOUR = 3600000;
const IST = 5.5 * HOUR;
/** He answers from 11 am to 5 pm. */
const OPEN = 11;
const CLOSE = 17;
export const WEEKS_BACK = 26;

/** Milliseconds between two moments that lie between 11 am and 5 pm in India. */
export function openTime(from: number, to: number): number {
  let sum = 0;
  for (let d = Math.floor((from + IST) / (24 * HOUR)); d * 24 * HOUR <= to + IST; d++) {
    const day = d * 24 * HOUR - IST;
    sum += Math.max(0, Math.min(to, day + CLOSE * HOUR) - Math.max(from, day + OPEN * HOUR));
  }
  return sum;
}

/** "Website 4, WhatsApp 2": the most first. */
export function fromWhere(people: readonly Person[]): string | null {
  const n = new Map<string, number>();
  for (const p of people) n.set(personFrom(p), (n.get(personFrom(p)) ?? 0) + 1);
  const words = [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([id, k]) => `${crmWord(CAME_FROM, id)} ${k}`);
  return words.length ? words.join(", ") : null;
}

/** The week they came in is the one of their first question: asking again makes nobody new. */
const firstAsked = (p: Person): string | null => p.firstEnquiredAt ?? p.enquiredAt;

/** Those who asked by a form and were answered within two open hours, as far as it was written down. Null: nobody asked. */
export function answeredFast(asked: readonly Person[], acts: readonly Act[], now: number): { fast: number; of: number } | null {
  let fast = 0;
  let of = 0;
  for (const p of asked) {
    // Added by hand: the talk had begun before they stood here.
    const since = firstAsked(p);
    if (!since || !/^(landing|website|app|call form)$/i.test(p.source ?? "")) continue;
    const at = Date.parse(since);
    const first = Math.min(...acts.filter((a) => a.email === p.email && a.at >= at && ["call", "whatsapp", "email", "meeting"].includes(a.kind)).map((a) => a.at));
    if (openTime(at, Math.min(first, now)) <= 2 * HOUR) {
      // Still inside the two hours without an answer: not counted yet.
      if (!Number.isFinite(first)) continue;
      fast++;
    }
    of++;
  }
  return of ? { fast, of } : null;
}

const isTalk = (a: Act): boolean => a.kind === "meeting" || (a.kind === "call" && !/^No answer\b/.test(a.body)) || (a.kind === "stage" && /^Moved to (Talked|Call done)$/.test(a.body));
const inside = (iso: string | null | undefined, from: string, to: string): boolean => Boolean(iso) && crmDay(iso!) >= from && crmDay(iso!) <= to;

export async function loadCrmWeek(db: SupabaseClient, backIn = 0, now: number = Date.now()): Promise<CrmWeek> {
  const back = Math.min(WEEKS_BACK, Math.max(0, Math.trunc(backIn) || 0));
  const from = crmAddDays(mondayOf(crmDay(new Date(now).toISOString())), -7 * back);
  const to = crmAddDays(from, 6);
  const start = new Date(`${from}T00:00:00+05:30`).toISOString();
  const end = new Date(`${crmAddDays(to, 1)}T00:00:00+05:30`).toISOString();
  const lines: CrmWeekLine[] = [];
  const failed: string[] = [];
  const soft = async <T,>(what: string, p: Promise<T>): Promise<T | null> =>
    p.catch((e: unknown) => {
      console.error("crm week:", what, e instanceof Error ? e.message : e);
      failed.push(what);
      return null;
    });

  const [pipe, rows, colleges] = await Promise.all([
    soft("people", loadPipeline(db)),
    // The answer to a Sunday evening may come on Monday, so what came after the week is read too.
    soft("calls", every("history of the week", () => db.from("crm_activities").select("id, email, kind, body, created_at").gte("created_at", start).order("created_at").order("id"))),
    soft("colleges", collegesOf(db, start, end)),
  ]);
  const acts = rows?.map((a): Act => ({ email: String(a.email).toLowerCase(), kind: String(a.kind), body: String(a.body ?? ""), at: Date.parse(String(a.created_at)) })) ?? null;
  if (pipe) {
    const asked = pipe.people.filter((p) => p.isEnquiry && inside(firstAsked(p), from, to));
    lines.push({ key: "new", label: "New enquiries", value: String(asked.length), sub: fromWhere(asked) });
    const mails = acts && (await soft("emails", mailsTo(db, asked, start)));
    const fast = mails && answeredFast(asked, [...acts, ...mails], now);
    if (fast) lines.push({ key: "fast", label: "Answered within 2 hours", value: `${fast.fast} of ${fast.of}`, sub: "From 11 am to 5 pm, as written down here" });
    if (acts) {
      const here = new Set(pipe.people.map((p) => p.email));
      lines.push({ key: "talks", label: "Talks", value: String(new Set(acts.filter((a) => a.at < Date.parse(end) && here.has(a.email) && isTalk(a)).map((a) => a.email)).size), sub: null });
    }
    const paid = pipe.people.filter((p) => inside(p.paidAt, from, to));
    if (pipe.paymentReady) lines.push({ key: "paid", label: "Paid", value: String(paid.length), sub: fromWhere(paid) });
  }
  if (colleges) {
    lines.push({ key: "colleges", label: "Colleges reached", value: String(colleges.reached), sub: null });
    lines.push({ key: "dates", label: "Colleges with a next day", value: String(colleges.dates), sub: back ? "Now, not in that week" : null });
  }
  if (pipe?.crmReady) {
    const n = new Map<string, number>();
    const lost = pipe.people.filter((p) => inside(p.lostAt, from, to) && personLost(p));
    for (const p of lost) n.set(personLost(p)!, (n.get(personLost(p)!) ?? 0) + 1);
    const top = [...n].sort((a, b) => b[1] - a[1])[0];
    lines.push({ key: "lost", label: "Most lost because of", value: top ? crmWord(LOST_REASONS, top[0]) : "Nobody lost", sub: top ? `${top[1]} of ${lost.length} with a reason` : null });
  }
  return { v: 1, back, from, to, lines, failed };
}

/** What an admin mailed these people from here. Mail that goes out by itself, and the login link, answer nobody. */
async function mailsTo(db: SupabaseClient, people: readonly Person[], start: string): Promise<Act[]> {
  const sent = await allRowsIn<Row>(people.map((p) => p.email), (chunk) => db.from("email_sends").select("id, recipient, template_id, sent_at").eq("status", "sent").in("recipient", chunk).gte("sent_at", start).order("id"));
  if (sent.error) throw new Error("emails could not be read");
  return (sent.data ?? []).filter((m) => !isAutomaticEmail(m.template_id) && m.template_id !== "credential").map((m) => ({ email: String(m.recipient).toLowerCase(), kind: "email", body: "", at: Date.parse(String(m.sent_at)) }));
}

/** Reached: a call, a mail or a step forward in the week. Null before the database step. */
async function collegesOf(db: SupabaseClient, start: string, end: string): Promise<{ reached: number; dates: number } | null> {
  const probe = await db.from("crm_colleges").select("id").limit(1);
  if (tablesMissing(probe.error)) return null;
  const [notes, list] = await Promise.all([
    every("college history", () => db.from("crm_college_notes").select("id, college_id, kind, stage").gte("created_at", start).lt("created_at", end).order("id")),
    every("colleges", () => db.from("crm_colleges").select("id, next_on, stage").order("id")),
  ]);
  const reached = new Set(notes.filter((n: Row) => n.kind === "call" || (n.kind === "stage" && !["to_call", "resting"].includes(String(n.stage)))).map((n) => String(n.college_id)));
  return { reached: reached.size, dates: list.filter((c) => c.next_on && c.stage !== "no").length };
}
