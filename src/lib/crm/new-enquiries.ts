import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { allRowsIn } from "@/lib/db/all-rows";
import { emailTotals, pageAll, type EmailTotals } from "@/lib/db/counts";
import { isRobotEmail } from "@/lib/people/hidden";
import { adminSight } from "@/lib/people/sight";
import { isGone, type Sight } from "@/lib/people/visible";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * One rule for "this enquiry waits": the person's latest enquiry or call
 * request is newer than anything an admin did with them. A logged call, note
 * or message, a stage, a follow-up, a payment, an email, an invite or a new
 * account all count as dealt with. The stage itself is never changed by an
 * enquiry, so "Not interested" and a paid student keep theirs and still show.
 */
type Row = Record<string, unknown>;
export type EnquiryRows = { enquiries: Row[]; students: Row[]; contacts: Row[]; acts: Row[]; invites: Row[]; sends: ReadonlyMap<string, EmailTotals> };

const low = (v: unknown) => String(v ?? "").trim().toLowerCase();
const ms = (v: unknown) => (v ? Date.parse(String(v)) || 0 : 0);

/** The people were read or this throws: half a list must never look like the whole one. */
export async function every(what: string, build: () => unknown): Promise<Row[]> {
  const rows = await pageAll<Row>(build as Parameters<typeof pageAll<Row>>[0], { label: `enquiries: ${what}` });
  if (!rows) throw new Error(`${what} could not be read`);
  return rows;
}

/** Each person's latest enquiry, in ms. */
export function latestEnquiry(enquiries: readonly Row[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const e of enquiries) {
    const email = low(e.email);
    if (email) out.set(email, Math.max(out.get(email) ?? 0, ms(e.created_at)));
  }
  return out;
}

/** Students outside Batches I see. One who asked again after they joined stays. */
export function hiddenStudentEmails(students: readonly Row[], sight: Pick<Sight, "hiddenPeople">, asked: ReadonlyMap<string, number>): Set<string> {
  const again = (s: Row) => !isGone(s) && Boolean(s.created_at) && (asked.get(low(s.email)) ?? 0) > ms(s.created_at);
  return new Set(students.filter((s) => sight.hiddenPeople.has(String(s.id)) && !again(s)).map((s) => low(s.email)));
}

/** Mail VIBHA sends a student by itself: it answers no enquiry. */
export const isAutomaticEmail = (template: unknown): boolean => /^(notification|nudge|doubt-answered|certificate|achievement|opd-)/.test(String(template ?? ""));

export async function findNewEnquiries(admin: SupabaseClient, r: EnquiryRows): Promise<Set<string>> {
  const asked = latestEnquiry(r.enquiries);
  const dealt = new Map<string, number>();
  const mark = (email: unknown, at: unknown) => {
    const e = low(email);
    if (asked.has(e)) dealt.set(e, Math.max(dealt.get(e) ?? 0, ms(at)));
  };
  for (const c of r.contacts) mark(c.email, c.updated_at);
  for (const a of r.acts) mark(a.email, a.created_at);
  for (const i of r.invites) mark(i.email, i.sent_at);
  for (const s of r.students) mark(s.email, s.created_at);
  const waits = (e: string) => asked.get(e)! > (dealt.get(e) ?? 0);

  // Nobody but an admin mails somebody without an account. A student's mail may be automatic, so theirs is looked at.
  const students = new Set(r.students.map((s) => low(s.email)));
  const look: string[] = [];
  for (const [e, t] of r.sends) {
    if (!asked.has(e) || !waits(e) || ms(t.lastSent) <= asked.get(e)!) continue;
    if (students.has(e)) look.push(e);
    else mark(e, t.lastSent);
  }
  if (look.length) {
    const from = new Date(Math.min(...look.map((e) => asked.get(e)!))).toISOString();
    const sent = await allRowsIn<Row>(look, (chunk) => admin.from("email_sends").select("id, recipient, template_id, sent_at").eq("status", "sent").in("recipient", chunk).gte("sent_at", from).order("id"));
    if (sent.error) throw new Error("emails could not be read");
    for (const s of sent.data ?? []) if (!isAutomaticEmail(s.template_id)) mark(s.recipient, s.sent_at);
  }
  return new Set([...asked.keys()].filter(waits));
}

/**
 * The same people as the "New enquiries" view, and who has a follow-up due by
 * `dueBy`, without loading the whole list. Throws when something cannot be read.
 */
export async function loadWaitingEnquiries(admin: SupabaseClient, dueBy: number): Promise<{ fresh: Set<string>; due: Set<string> }> {
  const [enquiries, students, contacts, acts, invites, sends, sight] = await Promise.all([
    every("enquiries", () => admin.from("enquiries").select("id, email, created_at").order("id")),
    every("students", () => admin.from("profiles").select("id, email, status, block_reason, is_test, created_at").eq("role", "student").order("id")),
    every("contacts", () => admin.from("crm_contacts").select("email, updated_at, next_follow_up_at").order("email")),
    every("history", () => admin.from("crm_activities").select("id, email, created_at").order("id")),
    every("invites", () => admin.from("credential_invites").select("email, sent_at").order("email")),
    emailTotals(admin, { strict: true }),
    adminSight(),
  ]);
  const hidden = hiddenStudentEmails(students, sight, latestEnquiry(enquiries));
  const seen = (e: string) => !hidden.has(e) && !isRobotEmail(e);
  const fresh = await findNewEnquiries(admin, { enquiries, students, contacts, acts, invites, sends });
  const due = contacts.filter((c) => c.next_follow_up_at && ms(c.next_follow_up_at) <= dueBy).map((c) => low(c.email));
  return { fresh: new Set([...fresh].filter(seen)), due: new Set(due.filter(seen)) };
}

/** How many new enquiries wait, for the menu and Home. Null: could not be read. Read once per page. */
export const newEnquiryCount = cache(async (): Promise<number | null> => {
  try {
    return (await loadWaitingEnquiries(createAdminClient(), 0)).fresh.size;
  } catch (e) {
    console.error("new enquiries:", e instanceof Error ? e.message : e);
    return null;
  }
});
