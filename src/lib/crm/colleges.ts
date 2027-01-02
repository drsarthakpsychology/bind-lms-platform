import { COLLEGE_KINDS, type CollegeKind, type PastedCollege } from "@/lib/app-api/contract-crm";

/**
 * Colleges: the rules without the database. When two are the same one, and how a pasted list or a CSV is read.
 * Pure, so the tests and the preview before saving follow the same words.
 */

/**
 * Name and city in small letters, without signs and double spaces: "St. Mary's  College" is "st marys college".
 * Only accents on Latin letters go. The vowel signs of Gujarati and Hindi are part of the word and stay.
 */
export const sameKey = (name: string, city: string): string =>
  [name, city].map((x) => x.normalize("NFKD").replace(/[\u0300-\u036f\u200b-\u200d]/g, "").toLowerCase().replace(/['’.]/g, "").replace(/&/g, " and ").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim()).join("|");

export const PASTE_ROWS = 500;
export const PASTE_CHARS = 200_000;

/** The rows of a sheet: copied from a table (tabs), or a CSV with commas or semicolons, also inside quotes. */
export function cells(text: string): string[][] {
  const t = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const first = t.split("\n").find((l) => l.trim()) ?? "";
  const sep = first.includes("\t") ? "\t" : (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const end = () => (row.push(cell.replace(/\s+/g, " ").trim()), (cell = ""));
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (t[i + 1] === '"') {
        cell += '"';
        i++;
      }
      else quoted = false;
    } else if (c === '"' && !cell.trim()) {
      quoted = true;
      cell = "";
    }
    else if (c === sep) end();
    else if (c === "\n") {
      end();
      rows.push(row);
      row = [];
    } else cell += c;
  }
  end();
  rows.push(row);
  return rows.filter((r) => r.some(Boolean));
}

type Field = "name" | "city" | "kind" | "contact" | "role" | "phone" | "email" | "note";
/** What people write above a column. */
const HEAD: Record<Field, string[]> = {
  name: ["name", "college", "college name", "name of college", "name of the college", "institute", "institution", "school", "university"],
  city: ["city", "town", "place", "location"],
  kind: ["kind", "type", "kind of college", "category"],
  contact: ["contact", "contact person", "person", "contact name", "who", "teacher"],
  role: ["role", "designation", "position", "post"],
  phone: ["phone", "mobile", "phone number", "mobile number", "number", "contact number", "phone no", "mobile no"],
  email: ["email", "mail", "e mail", "email id", "email address"],
  note: ["note", "notes", "remark", "remarks", "comment", "comments"],
};
const headOf = (cell: string): Field | null => {
  const w = cell.toLowerCase().replace(/[^a-z]+/g, " ").trim();
  return (Object.keys(HEAD) as Field[]).find((f) => HEAD[f].includes(w)) ?? null;
};

/** The kind in plain words: "Govt aided", "private high fee", "University". */
export function kindOf(words: string): CollegeKind | null {
  const w = words.trim().toLowerCase();
  if (!w) return null;
  const same = COLLEGE_KINDS.find((k) => k.id === w || k.label.toLowerCase() === w);
  if (same) return same.id;
  if (/school/.test(w)) return "school";
  if (/distance|open learning|correspond/.test(w)) return "distance";
  if (/gov|aided|public/.test(w)) return "government";
  if (/high/.test(w)) return "private_high";
  if (/private|middle/.test(w)) return "private_middle";
  return /universit/.test(w) ? "university" : null;
}

const isMail = (c: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
const isPhone = (c: string): boolean => /^[+\d][\d\s()-]{6,}$/.test(c) && c.replace(/\D/g, "").length >= 7;
const digits = (c: string): number => c.replace(/\D/g, "").length;
/**
 * Two numbers in one field: the first to call, the others as words for the note. "079/26301234" is one number, so it
 * is only parted where at least 8 digits stand on both sides.
 */
export function splitPhones(words: string): { phone: string; others: string } {
  for (const m of words.matchAll(/[/,;|&]|\b(?:or|and)\b/gi)) {
    const [a, b] = [words.slice(0, m.index), words.slice(m.index + m[0].length)];
    if (digits(a) >= 8 && digits(b) >= 8) return { phone: a.trim(), others: b.trim() };
  }
  return { phone: words.trim(), others: "" };
}
export const otherNumber = (others: string): string => (others ? `Other number: ${others}` : "");

const KIND_WORDS = new Set("gov govt government aided public private high middle fee university school distance open learning correspondence college or".split(" "));
/** Nothing but words for a kind. A name that only begins like one ("Govind") is a person. */
const onlyKind = (c: string): boolean => Boolean(kindOf(c)) && c.toLowerCase().split(/[^\p{L}\p{M}]+/u).every((w) => !w || KIND_WORDS.has(w));
/** Without words above the columns: a mail and a number show themselves, the rest is name, city, kind, person, role, note. */
function guess(row: string[]): Record<Field, string> {
  const out: Record<Field, string> = { name: "", city: "", kind: "", contact: "", role: "", phone: "", email: "", note: "" };
  const rest: string[] = [];
  row.forEach((c, i) => {
    if (i > 0 && isMail(c) && !out.email) out.email = c;
    else if (i > 0 && isPhone(splitPhones(c).phone) && !out.phone) out.phone = c;
    else if (i > 1 && !out.kind && onlyKind(c)) out.kind = c;
    else if (i < 2 || c) rest.push(c);
  });
  [out.name = "", out.city = "", out.contact = "", out.role = ""] = rest;
  out.note = rest.slice(4).filter(Boolean).join(", ");
  return out;
}

/** Reads a pasted list. `have`: the keys (sameKey) already saved. Nothing is dropped without a word: each row says why it is left out. */
export function readPaste(text: string, have: ReadonlySet<string>): { rows: PastedCollege[]; cut: number } {
  const all = cells(text.slice(0, PASTE_CHARS));
  const heads = (all[0] ?? []).map(headOf);
  const named = heads.includes("name") && (heads.length === 1 || heads.filter(Boolean).length > 1);
  const body = named ? all.slice(1) : all;
  const seen = new Set<string>();
  const rows = body.slice(0, PASTE_ROWS).map((r, i): PastedCollege => {
    const f = named ? ({ ...guess([]), ...Object.fromEntries(heads.flatMap((h, c) => (h && r[c] ? [[h, r[c]]] : []))) } as Record<Field, string>) : guess(r);
    const kind = kindOf(f.kind);
    const name = f.name.slice(0, 200);
    const city = f.city.slice(0, 100);
    const key = sameKey(name, city);
    const skip = !key.split("|")[0] ? "no_name" : have.has(key) ? "have" : seen.has(key) ? "twice" : null;
    seen.add(key);
    const { phone: number, others } = splitPhones(f.phone);
    // "NA" under Phone, or two addresses in one cell, would stop every later save: they stay as words in the note.
    const phone = isPhone(number) ? number : "";
    const email = isMail(f.email) ? f.email : "";
    // A kind nobody knows and a second number are kept as a note, not thrown away.
    const note = [f.kind && !kind ? f.kind : "", phone ? "" : number, otherNumber(others), email ? "" : f.email, f.note].filter(Boolean).join(". ").slice(0, 2000);
    return { line: i + 1, name, city, kind, contact: f.contact.slice(0, 120), role: f.role.slice(0, 120), phone: phone.slice(0, 40), email: email.slice(0, 200), note, skip };
  });
  return { rows, cut: Math.max(0, body.length - rows.length) };
}
