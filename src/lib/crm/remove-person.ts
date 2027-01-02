import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { escapeLike } from "@/lib/auth/master-login";
import { tombstoneEmail } from "@/lib/people/removal-rules";

const AWAY = { error: "Not everything could be deleted. Try again." };
/** A table or column of a step that is not in holds nothing to delete. */
const notThere = (e: { code?: string; message?: string }): boolean => ["42P01", "42703", "PGRST204", "PGRST205"].includes(e.code ?? "") || /does not exist|schema cache/i.test(e.message ?? "");

/**
 * Deletes a person who only asked about joining, and everything kept by their address: notes, calls, mails, form
 * answers. The enquiry goes last, so after a failure the person still stands in the list and can be deleted again.
 * Somebody with an account is deleted under Students (src/lib/people/removal.ts); a payment stays for the accounts.
 */
export async function removePerson(admin: SupabaseClient, email: string): Promise<{ error: string | null }> {
  const like = escapeLike(email.trim().toLowerCase());
  const [account, paid] = await Promise.all([admin.from("profiles").select("id").ilike("email", like).limit(1), admin.from("crm_contacts").select("*").ilike("email", like).limit(1)]);
  if (account.error || paid.error) return { error: "Could not check this person. Nothing was deleted. Try again." };
  if (account.data?.length) return { error: "They have an account. Delete them under Students, Ended." };
  if ((paid.data?.[0] as { paid_at?: string | null } | undefined)?.paid_at) return { error: "They paid, and a payment stays for the accounts. Was it a mistake? Mark not paid first." };

  const gone = tombstoneEmail(crypto.randomUUID());
  const steps: (() => PromiseLike<{ error: { code?: string; message?: string } | null }>)[] = [
    () => admin.from("crm_activities").delete().ilike("email", like),
    () => admin.from("email_inbound").delete().ilike("from_email", like),
    () => admin.from("email_sends").delete().ilike("recipient", like).eq("status", "pending"),
    // A sent mail stays only as a number for the day's count: no address, no name, no words.
    () => admin.from("email_sends").update({ recipient: gone, name: null, body_text: null, html: null }).ilike("recipient", like),
    () => admin.from("link_form_submissions").update({ name: null, email: null, phone: null, responses: {} }).ilike("email", like),
    () => admin.from("credential_invites").delete().ilike("email", like),
    () => admin.from("contacts").delete().ilike("email", like),
    () => admin.from("crm_contacts").delete().ilike("email", like),
    () => admin.from("enquiries").delete().ilike("email", like),
  ];
  for (const step of steps) {
    const { error } = await step();
    if (error && !notThere(error)) {
      console.error("person delete:", error.code, error.message);
      return AWAY;
    }
  }
  return { error: null };
}
