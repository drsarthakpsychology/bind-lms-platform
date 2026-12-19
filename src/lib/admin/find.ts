/**
 * Finding one person in a long admin list: the plain rules behind the shared
 * finder (src/components/admin/list-finder.tsx). No React and no browser here,
 * so the app can mirror this file line for line with the same test cases.
 *
 * Typing two letters is enough: a word of the query matches the START of any
 * word of the name ("as" finds Asha Rao and Kiran Asthana, not Prakash), the
 * start of the roll, the start of a part of the email, or digits anywhere in
 * the phone number. Case, accents, dots and extra spaces do not matter.
 */

export type FindPerson = {
  name?: string | null;
  roll?: string | null;
  email?: string | null;
  phone?: string | null;
};

/** Lower case, no accents, dots and other marks become spaces, one space between words. */
export function fold(s: string | null | undefined): string {
  return (s ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9@+]+/g, " ")
    .trim();
}

const digits = (s: string | null | undefined) => (s ?? "").replace(/\D/g, "");

/** Does this person match what was typed? An empty query matches everyone. */
export function matchesPerson(p: FindPerson, query: string): boolean {
  const q = fold(query);
  if (!q) return true;

  const name = fold(p.name);
  const words = name ? name.split(" ") : [];
  const roll = fold(p.roll).replace(/ /g, "");
  const email = (p.email ?? "").trim().toLowerCase();
  const emailParts = email ? email.split(/[^a-z0-9]+/).filter(Boolean) : [];
  const phone = digits(p.phone);

  // A phone number typed with spaces, dashes or +91: compare digits only.
  const typedDigits = digits(query);
  if (typedDigits.length >= 3 && /^[\d\s+()-]+$/.test(query.trim())) {
    if (phone && phone.includes(typedDigits)) return true;
    if (roll && roll.includes(typedDigits)) return true;
    return false;
  }

  // A whole or part email address.
  if (q.includes("@")) return Boolean(email) && email.includes(query.toLowerCase().replace(/\s+/g, ""));

  // "ashak" or "a.rao" typed without the space: the start of the name read as one word.
  const squashed = q.replace(/ /g, "");
  if (words.length > 1 && words.join("").startsWith(squashed)) return true;
  if (roll && roll.startsWith(squashed)) return true;
  if (email && email.startsWith(squashed)) return true;

  return q.split(" ").every((t) => words.some((w) => w.startsWith(t)) || (roll !== "" && roll.startsWith(t)) || emailParts.some((e) => e.startsWith(t)) || (/^\d{3,}$/.test(t) && phone.includes(t)));
}

/** By name, A to Z, numbers in order ("Batch 2" before "Batch 10"); no name goes last. */
export function byName(a: { name?: string | null }, b: { name?: string | null }): number {
  const x = (a.name ?? "").trim();
  const y = (b.name ?? "").trim();
  if (!x || !y) return x ? -1 : y ? 1 : 0;
  return x.localeCompare(y, "en", { sensitivity: "base", numeric: true });
}

/** One filter chip. No `test` means "everyone". */
export type FindChip<T> = { id: string; label: string; test?: (item: T) => boolean };

/** How many rows each chip would show (over the whole list, so the numbers stay still while typing). */
export function chipCounts<T>(items: readonly T[], chips: readonly FindChip<T>[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of chips) out[c.id] = c.test ? items.reduce((n, it) => n + (c.test!(it) ? 1 : 0), 0) : items.length;
  return out;
}

/**
 * The rows to show: the chip's rows that match the query, in the order given.
 * `keep` holds a row on screen whatever the filters say (the row whose form is
 * open must not vanish when a refresh moves it out of the chip).
 */
export function findIn<T>(items: readonly T[], opts: { query?: string; chip?: string | null; chips?: readonly FindChip<T>[]; person: (item: T) => FindPerson; keep?: (item: T) => boolean }): T[] {
  const test = opts.chips?.find((c) => c.id === opts.chip)?.test;
  const query = opts.query ?? "";
  const plain = !fold(query);
  return items.filter((it) => opts.keep?.(it) || ((!test || test(it)) && (plain || matchesPerson(opts.person(it), query))));
}

/** "150 students", or "32 of 150" once the list is narrowed. */
export function countLine(shown: number, total: number, noun: { one: string; many: string } = { one: "student", many: "students" }): string {
  if (shown === total) return `${total} ${total === 1 ? noun.one : noun.many}`;
  return `${shown} of ${total}`;
}

/** A chip id from the address bar, or the default when it names no chip. */
export function chipFrom<T>(value: string | null | undefined, chips: readonly FindChip<T>[], fallback: string): string {
  return value && chips.some((c) => c.id === value) ? value : fallback;
}

/**
 * The page address with the finder's state in it, so Back and a reload keep
 * the search. Other parameters are kept; an empty search and the default chip
 * leave no trace.
 */
export function findUrl(pathname: string, search: string, state: { query: string; chip: string; defaultChip: string }, keys: { query: string; chip: string } = { query: "q", chip: "show" }): string {
  const p = new URLSearchParams(search);
  const q = state.query.trim();
  if (q) p.set(keys.query, q);
  else p.delete(keys.query);
  if (state.chip && state.chip !== state.defaultChip) p.set(keys.chip, state.chip);
  else p.delete(keys.chip);
  const s = p.toString();
  return s ? `${pathname}?${s}` : pathname;
}

/** The finder's first state from a page's searchParams (pass the result as `initial`). */
export function findFrom(sp: Record<string, string | string[] | undefined>, keys: { query: string; chip: string } = { query: "q", chip: "show" }): { query: string | null; chip: string | null } {
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : null);
  return { query: one(sp[keys.query]), chip: one(sp[keys.chip]) };
}
