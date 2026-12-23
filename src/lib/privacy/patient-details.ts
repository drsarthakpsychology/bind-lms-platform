/**
 * Stops patient details leaving in OPD work. A patient is never named in what
 * a student sends: no name, phone number, email or ID number.
 *
 * Pure and quiet on purpose: it answers WHAT KIND of thing was found, never the
 * text itself, so nothing here can end up in a log, an error report or a
 * notification. The app has the same file (apps/mobile/src/lib/patient-details.ts);
 * a test keeps the two equal.
 */

export type PatientDetail = "phone" | "email" | "id" | "name";

/** What to take out, in plain words. */
export const PATIENT_DETAIL_WORDS: Record<PatientDetail, string> = {
  phone: "a phone number",
  email: "an email address",
  id: "an ID number, like Aadhaar",
  name: "a name, on a line that starts with Name:",
};

const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
// 12 digits, in one piece or in fours. The first is never 0 or 1 in an Aadhaar number.
const AADHAAR = /[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g;
/** Not the tail of a longer number, and not part of a number with a country code. */
const aadhaarStart = (before: string) => !/\d$/.test(before) && !/\+[\d\s-]*$/.test(before);
// PAN: five letters, four digits, a letter.
const PAN = /\b[A-Z]{5}\d{4}[A-Z]\b/;
// An Indian mobile, with or without +91 or 0, with single gaps between the digits.
const MOBILE = /(?:\+?91[\s-]?|0)?[6-9](?:[\s-]?\d){9}(?!\d)/g;
const mobileStart = (before: string) => !/[\d.]$/.test(before);

/**
 * Where `re` matches with the right thing before it. "What comes before" is
 * checked here and not inside the pattern: some phones cannot load a pattern
 * that looks behind, and the app would not open.
 */
function spots(re: RegExp, t: string, start: (before: string) => boolean): [from: number, to: number][] {
  const out: [number, number][] = [];
  const r = new RegExp(re.source, "g");
  for (let m = r.exec(t); m; m = r.exec(t)) {
    if (start(t.slice(0, m.index))) out.push([m.index, m.index + m[0].length]);
    else r.lastIndex = m.index + 1;
  }
  return out;
}
/** The text with these stretches taken out. */
const without = (t: string, cut: readonly [number, number][]) => cut.reduceRight((s, [a, b]) => `${s.slice(0, a)} ${s.slice(b)}`, t);
// Any other number written with a country code.
const ABROAD = /\+\d(?:[\s().-]?\d){7,13}(?!\d)/;
// "Name: Asha", "Patient name - Asha", "Pt's name: A K". Not "Brand name:" or a blank line of a form.
const NAME = /^[\s*\-•\d.)]*(?:(?:the\s+)?(?:patient|pt|client|full|first|last|father|mother|husband|wife|son|daughter|spouse|guardian|attendant|relative)(?:['’]?s)?\s+)*name\s*(?:of\s+(?:the\s+)?(?:patient|pt|client)\s*)?(?::|=|\s[-\u2013])\s*(\S.*)$/i;
/** Saying the name is kept out is fine. */
const NO_NAME = /^(?:n\/?a|nil|none|not\b.*|no name.*|withheld.*|removed.*|hidden.*|confidential.*|anonymous.*|x+|[-\u2013._*]+)\s*$/i;

/** Digits people type in Hindi and Gujarati, read as 0 to 9. */
const plainDigits = (s: string) => s.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/[૦-૯]/g, (d) => String(d.charCodeAt(0) - 0xae6));

/** The kinds of patient detail in this text, each once, in a fixed order. Empty means it may be sent. */
export function findPatientDetails(...texts: (string | null | undefined)[]): PatientDetail[] {
  const found = new Set<PatientDetail>();
  for (const raw of texts) {
    if (!raw) continue;
    const t = plainDigits(raw);
    if (EMAIL.test(t)) found.add("email");
    const ids = spots(AADHAAR, t, aadhaarStart);
    if (ids.length || PAN.test(t)) found.add("id");
    // An ID number is not also reported as a phone number.
    const rest = without(t, ids);
    if (spots(MOBILE, rest, mobileStart).length || ABROAD.test(rest)) found.add("phone");
    for (const line of t.split(/\r?\n/)) {
      const m = NAME.exec(line);
      if (m && !NO_NAME.test(m[1]!)) found.add("name");
    }
  }
  return (["name", "phone", "email", "id"] as const).filter((k) => found.has(k));
}

/** One sentence saying what to take out, or null when the text may be sent. */
export function patientDetailsMessage(kinds: readonly PatientDetail[]): string | null {
  if (!kinds.length) return null;
  const w = kinds.map((k) => PATIENT_DETAIL_WORDS[k]);
  const list = w.length === 1 ? w[0] : `${w.slice(0, -1).join(", ")} and ${w[w.length - 1]}`;
  return `Take out ${list}. Patients must not be named in your work.`;
}
