/**
 * People who gave only a phone number (the form "Ask us to call you" on the
 * homepage). Every list of people is kept by email address, and the table asks
 * for one, so an address stands in that can never exist: ".invalid" is reserved
 * for that. The same number is always the same person.
 *
 * Rule: nobody ever sees this address, and nothing is ever mailed to it or gets
 * a login with it. The two guards are sendResendEmail (src/lib/auth/roster.ts)
 * and createAdminClient (src/lib/supabase/server.ts). Pure, also for the browser.
 */
const DOMAIN = "@phone-only.invalid";

export const phoneOnlyEmail = (phone: string): string => `${phone.replace(/\D/g, "")}${DOMAIN}`;
export const phoneOnly = (email: string | null | undefined): boolean => (email ?? "").trim().toLowerCase().endsWith(DOMAIN);
/** What an admin reads where an email would stand. */
export const emailShown = (email: string): string => (phoneOnly(email) ? "No email" : email);
/** On every button that needs an email, and the answer of every sender. */
export const ASK_EMAIL = "Ask for the email first";

/** An old link to somebody whose email came later: the person with that number now. */
export const nowKnownAs = <P extends { email: string; phone: string | null; source: string | null }>(email: string, people: P[]): P | undefined =>
  phoneOnly(email) ? people.find((p) => p.source === "call form" && phoneOnlyEmail(p.phone ?? "") === email.trim().toLowerCase()) : undefined;

type Made = { data: { user: unknown }; error: { message: string } | null };
/** The database client makes no login for an address that is not there, whoever asks. */
export function noLoginWithoutEmail<C extends { auth: { admin: unknown } }>(client: C): C {
  const admin = client.auth.admin as { createUser: (a: unknown) => Promise<Made> };
  const real = admin.createUser.bind(admin);
  admin.createUser = async (a) =>
    phoneOnly((a as { email?: string }).email) ? { data: { user: null }, error: Object.assign(new Error(ASK_EMAIL), { name: "AuthApiError", status: 422, code: "email_address_invalid" }) } : real(a);
  return client;
}
