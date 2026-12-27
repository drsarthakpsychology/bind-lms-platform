import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { stripMarkup } from "@/lib/sanitize";
import { policyVersion } from "@/lib/legal-constants";
import { localDate } from "@/lib/clinic/time";
import { phoneOnlyEmail } from "@/lib/people/phone-only";
import { pushNewEnquiry } from "@/lib/app-api/admin-push";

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
  // A phone notice to the admins who want one; never blocks or fails the enquiry.
  void pushNewEnquiry({ name: stripMarkup(input.name), email: stripMarkup(input.email) });
  return { ok: true };
}

/**
 * Somebody who asked to be called and gave only a name and a number (the form
 * "Ask us to call you"; see src/lib/people/phone-only.ts). The same number
 * again on the same day in India renews its row and makes no second notice.
 * Whose email was added since (addEmail) stays that person.
 * No terms are accepted here, so none are recorded. "away": not saved.
 */
export async function saveCallRequest(input: { name: string; phone: string; how: "person" | "online" }, now = Date.now()): Promise<"saved" | "away"> {
  const row = { name: stripMarkup(input.name).trim(), phone: input.phone, message: `Please call me. I want to join ${input.how === "online" ? "online" : "in person"}.` };
  try {
    const db = createAdminClient();
    const today = new Date(`${localDate(now)}T00:00:00+05:30`).toISOString();
    const had = await db.from("enquiries").select("id, email, created_at").eq("phone", input.phone).eq("source", "call form").order("created_at", { ascending: false }).limit(1);
    if (had.error) throw new Error(had.error.message);
    const last = had.data?.[0] as { id: string; email: string; created_at: string } | undefined;
    const email = last?.email ?? phoneOnlyEmail(input.phone);
    const id = last && Date.parse(last.created_at) >= Date.parse(today) ? last.id : undefined;
    const done = id ? await db.from("enquiries").update(row).eq("id", id) : await db.from("enquiries").insert({ ...row, email, status: "other", source: "call form" });
    if (done.error) throw new Error(done.error.message);
    if (!id) void pushNewEnquiry({ name: row.name, email });
    return "saved";
  } catch (e) {
    console.error("[enquiry] call request not saved:", e instanceof Error ? e.message : e);
    return "away";
  }
}
