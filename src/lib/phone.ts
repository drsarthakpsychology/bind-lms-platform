/**
 * Phone numbers, one rule for the whole site (the app's copies in
 * `apps/mobile/src/admin/format.ts` and `screens/visitor/request.tsx` follow it):
 *
 * - Typed with "+" or "00" in front: international. The digits after it are
 *   the country code and the number (8 to 15 digits). "+91" followed by a real
 *   Indian mobile is still stored as the plain 10-digit Indian number.
 * - Anything else is read the old way: 10 digits starting 6 to 9 is Indian
 *   (a leading 0 or 91 is dropped), and 11 to 15 bare digits already carry a
 *   country code.
 *
 * Stored shape (profiles.mobile_number): a plain Indian mobile "9876543210",
 * or "+" and the digits for any other country, e.g. "+6591234567". The "+" is
 * what keeps a 10-digit Singapore or Denmark number from being read as Indian.
 * Old stored values (10 bare digits) mean what they always meant.
 *
 * A UK number typed in its local form ("07911 123456") cannot be told apart
 * from an Indian one typed with a leading 0, so it is read as Indian; people
 * abroad are asked to type their country code.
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

/**
 * Normalize an Indian mobile to its 10 digits (starting 6-9).
 *
 * Accepts the many shapes people actually type: "98765 43210", "+91 98765 43210",
 * "0091-98765-43210", "098765 43210". A country code (91) or leading zeros are
 * removed ONLY when doing so leaves exactly 10 digits, so a genuine number that
 * happens to start with 9 then 1 (e.g. 9123456789) is kept, not mangled. A
 * number typed with another country code ("+65 9123 4567") is not Indian.
 * Returns null when the result isn't a real 10-digit Indian mobile.
 */
export function normalizeIndianMobile(raw: string): string | null {
  const intl = internationalDigits(raw);
  if (intl !== null) return /^91[6-9][0-9]{9}$/.test(intl) ? intl.slice(2) : null;
  let digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
}

/**
 * Normalize a WhatsApp/mobile number for storage: a plain 10-digit Indian
 * mobile (same shape as before), or "+" and the digits for any other country,
 * e.g. "+971 58 695 3353" -> "+971586953353", "+65 9123 4567" -> "+6591234567".
 * Returns null when nothing usable was typed.
 */
export function normalizeMobile(raw: string): string | null {
  const indian = normalizeIndianMobile(raw);
  if (indian) return indian;
  const intl = internationalDigits(raw);
  // "+91" that is not a real Indian mobile is a typing mistake, not a foreign number.
  if (intl !== null) return INTL.test(intl) && !intl.startsWith("91") ? `+${intl}` : null;
  const digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  // "91" and 10 digits that are not a real Indian mobile is a mistake, not a foreign number
  // (the app's request form refuses it the same way).
  if (digits.length === 12 && digits.startsWith("91")) return null;
  return digits.length >= 11 && digits.length <= 15 ? `+${digits}` : null;
}

/**
 * The number WhatsApp wants (country code and digits, no "+"), for a stored
 * value or anything typed into a form. Null when the number is unusable.
 */
export function waDigits(phone: string | null | undefined): string | null {
  const intl = internationalDigits(phone);
  if (intl !== null) return INTL.test(intl) ? intl : null;
  const d = String(phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (d.length === 10) return `91${d}`;
  if (d.length >= 11 && d.length <= 15) return d;
  return null;
}

/** To ring the number. Null when it is unusable. */
export function telLink(phone: string | null | undefined): string | null {
  const n = waDigits(phone);
  return n ? `tel:+${n}` : null;
}

/** How to show a mobile number: "+91 9876543210" for an Indian number, "+<country code and digits>" for any other. */
export function mobileDisplay(phone: string | null | undefined): string | null {
  const n = waDigits(phone);
  if (!n) return null;
  return n.length === 12 && n.startsWith("91") ? `+91 ${n.slice(2)}` : `+${n}`;
}
