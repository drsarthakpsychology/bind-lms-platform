import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { stripMarkup } from "@/lib/sanitize";
import { policyVersion } from "@/lib/legal-constants";
import { hhmm, localDate, localTime } from "@/lib/clinic/time";
import { phoneOnlyEmail } from "@/lib/people/phone-only";
import { tellTeam } from "@/lib/enquiry-notice";

/**
 * Store one "request an invitation" enquiry (table enquiries, service role:
 * the browser and the app have no insert path). Shared by the website's
 * waitlist form (submitWaitlist) and the app's POST /public/request-invitation.
 * Callers validate, rate limit and check the policy box first.
 */
export type EnquiryInput = { name: string; email: string; phone?: string | null; status: "student" | "early_career" | "practitioner" | "other"; message?: string | null };

export async function saveEnquiry(input: EnquiryInput, source: "landing" | "app"): Promise<{ ok: boolean }> {
  const admin = createAdminClient();
  const { error } = await admin.from("enquiries").insert({
    // stripMarkup at write time (defense-in-depth): React escapes on render,
    // but no future raw-HTML/export path can execute a stored payload.
    name: stripMarkup(input.name),
    email: stripMarkup(input.email),
    phone: input.phone ? stripMarkup(input.phone) : null,
    status: input.status,
    message: input.message ? stripMarkup(input.message) : null,
    source,
    // The acceptance record: what makes the no-refund term defensible if a
    // waitlisted lead later challenges it.
    policy_acceptance_at: new Date().toISOString(),
    policy_version: policyVersion(),
  });
  if (error) {
    console.error("[enquiry] insert failed:", error.message);
    return { ok: false };
  }
  // A phone notice to the admins who want one and an email to the team; never blocks or fails the enquiry.
  tellTeam({ name: stripMarkup(input.name), email: stripMarkup(input.email), phone: input.phone ? stripMarkup(input.phone) : null, at: Date.now() });
  return { ok: true };
}

/** Stands in the message of a request whose hidden box was filled. */
const SUSPICIOUS = "(May be a robot: a hidden box was filled.)";

/**
 * Somebody who asked to be called and gave only a name and a number (the form
 * "Ask us to call you"; see src/lib/people/phone-only.ts). The same number
 * again on the same day in India renews its row: the new time, marked "Asked again",
 * and the team is told again.
 * Whose email was added since (addEmail) stays that person. The phone app may send an email too, and does not ask how.
 * No terms are accepted here, so none are recorded. "away": not saved.
 */
export async function saveCallRequest(input: { name: string; phone: string; how?: "person" | "online"; email?: string; suspicious?: true }, now = Date.now()): Promise<"saved" | "away"> {
  const name = stripMarkup(input.name).trim();
  const ask = `Please call me.${input.how ? ` I want to join ${input.how === "online" ? "online" : "in person"}.` : ""}${input.suspicious ? ` ${SUSPICIOUS}` : ""}`;
  try {
    const db = createAdminClient();
    const today = new Date(`${localDate(now)}T00:00:00+05:30`).toISOString();
    const had = await db.from("enquiries").select("id, email, message, created_at").eq("phone", input.phone).eq("source", "call form").order("created_at", { ascending: false }).limit(1);
    if (had.error) throw new Error(had.error.message);
    const last = had.data?.[0] as { id: string; email: string; message: string | null; created_at: string } | undefined;
    // A row we have keeps its address, also one without an email: a typed one stands in the words, and Kavya adds it.
    const typed = input.email ? stripMarkup(input.email) : undefined;
    const email = last?.email ?? typed ?? phoneOnlyEmail(input.phone);
    const said = typed && typed !== email ? `${ask} Email: ${typed}` : ask;
    const sameDay = last && Date.parse(last.created_at) >= Date.parse(today) ? last : undefined;
    // The first time of the day stays in the words, because the row takes the new time.
    const first = sameDay && (/^Asked again today, first at (\d\d:\d\d)\./.exec(sameDay.message ?? "")?.[1] ?? hhmm(localTime(Date.parse(sameDay.created_at))));
    const row = { name, phone: input.phone, message: first ? `Asked again today, first at ${first}. ${said}` : said };
    const done = sameDay ? await db.from("enquiries").update({ ...row, email, created_at: new Date(now).toISOString() }).eq("id", sameDay.id) : await db.from("enquiries").insert({ ...row, email, status: "other", source: "call form" });
    if (done.error) throw new Error(done.error.message);
    tellTeam({ name, email, phone: input.phone, how: input.how, again: Boolean(last), suspicious: input.suspicious, at: now });
    return "saved";
  } catch (e) {
    console.error("[enquiry] call request not saved:", e instanceof Error ? e.message : e);
    return "away";
  }
}
