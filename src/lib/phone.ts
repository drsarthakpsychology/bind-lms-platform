/**
 * Normalize an Indian mobile to its 10 digits (starting 6-9).
 *
 * Accepts the many shapes people actually type: "98765 43210", "+91 98765 43210",
 * "0091-98765-43210", "098765 43210". A country code (91) or leading zeros are
 * removed ONLY when doing so leaves exactly 10 digits, so a genuine number that
 * happens to start with 9 then 1 (e.g. 9123456789) is kept, not mangled. Returns
 * null only when the result isn't a real 10-digit Indian mobile.
 */
export function normalizeIndianMobile(raw: string): string | null {
  let digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
}

/**
 * Normalize a WhatsApp/mobile number for storage: a plain 10-digit Indian
 * mobile (unchanged, same shape as before), or an international number typed
 * with its country code, kept as digits only (no "+", no spaces, no leading
 * zero) so it matches what `waNumber`/`waLink` in `@/lib/crm/views` expect.
 * A bare 10-digit number is always read as Indian (matches the rest of the
 * app); typing the country code is what makes a number international, e.g.
 * "+971 58 695 3353" -> "971586953353". Returns null when nothing usable was
 * typed.
 */
export function normalizeMobile(raw: string): string | null {
  const indian = normalizeIndianMobile(raw);
  if (indian) return indian;
  const digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  return digits.length >= 11 && digits.length <= 15 ? digits : null;
}
