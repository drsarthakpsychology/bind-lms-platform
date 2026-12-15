/**
 * The website's phone rule (src/lib/phone.ts), the same code: a plain
 * 10-digit Indian mobile, or "+" and the digits for any other country. Used
 * to compare two typed numbers the way the server will store them, so
 * "+91 98765 43210" and "98765 43210" are the same number.
 */

/** The digits after a "+" or "00" prefix, or null when the number was not typed that way. */
export function internationalDigits(raw: string | null | undefined): string | null {
  const s = String(raw ?? "").trim();
  if (s.startsWith("+")) return s.replace(/\D/g, "");
  const digits = s.replace(/\D/g, "");
  if (/^[\s(]*0\s*0/.test(s) && digits.startsWith("00")) return digits.slice(2);
  return null;
}

/** 8 to 15 digits and no leading zero: a usable country code plus number. */
const INTL = /^[1-9][0-9]{7,14}$/;

/** An Indian mobile as its 10 digits (starting 6 to 9), or null. */
export function normalizeIndianMobile(raw: string): string | null {
  const intl = internationalDigits(raw);
  if (intl !== null) return /^91[6-9][0-9]{9}$/.test(intl) ? intl.slice(2) : null;
  let digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
}

/** The number as it will be stored, or null when nothing usable was typed. */
export function normalizeMobile(raw: string): string | null {
  const indian = normalizeIndianMobile(raw);
  if (indian) return indian;
  const intl = internationalDigits(raw);
  if (intl !== null) return INTL.test(intl) && !intl.startsWith("91") ? `+${intl}` : null;
  const digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 12 && digits.startsWith("91")) return null;
  return digits.length >= 11 && digits.length <= 15 ? `+${digits}` : null;
}
