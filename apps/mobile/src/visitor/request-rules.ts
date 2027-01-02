/** What a request to join needs before it can be sent. One rule for today's app and the new one. */
/**
 * The server's rule (`src/lib/phone.ts`): typed with "+" or "00" it carries a country code
 * ("+91" must then be a real Indian mobile); otherwise 10 digits starting 6-9 is Indian and
 * 11 to 15 digits already has a country code.
 */
function validMobile(raw: string): boolean {
  const s = raw.trim();
  const all = s.replace(/\D/g, "");
  const intl = s.startsWith("+") ? all : /^[\s(]*0\s*0/.test(s) && all.startsWith("00") ? all.slice(2) : null;
  if (intl !== null) return intl.startsWith("91") ? /^91[6-9]\d{9}$/.test(intl) : /^[1-9]\d{7,14}$/.test(intl);
  const digits = all.replace(/^0+/, "");
  if (digits.length === 12 && digits.startsWith("91")) return /^[6-9]\d{9}$/.test(digits.slice(2));
  if (digits.length === 10) return /^[6-9]\d{9}$/.test(digits);
  return digits.length >= 11 && digits.length <= 15;
}

export function validateRequest(v: { name: string; email: string; phone: string; agreed: boolean }): Partial<Record<"name" | "email" | "phone" | "agreed", string>> {
  const e: Partial<Record<"name" | "email" | "phone" | "agreed", string>> = {};
  if (v.name.trim().length < 2) e.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (v.phone.trim() && !validMobile(v.phone)) e.phone = "Enter a 10-digit mobile number, or add your country code if you are outside India. You can also leave it empty.";
  if (!v.agreed) e.agreed = "Tick the box to carry on.";
  return e;
}

/** "Ask for a call": a name and a number. The email can stay empty. */
export function validateCall(v: { name: string; email: string; phone: string }): Partial<Record<"name" | "email" | "phone", string>> {
  const e: Partial<Record<"name" | "email" | "phone", string>> = {};
  if (v.name.trim().length < 2) e.name = "Write your name.";
  if (!validMobile(v.phone)) e.phone = v.phone.trim() ? "Check the number. In India it has 10 digits. Outside India, start with + and your country code." : "Write your WhatsApp number.";
  if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "That does not look like an email address.";
  return e;
}
