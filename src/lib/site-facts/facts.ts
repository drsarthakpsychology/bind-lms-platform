import { z } from "zod";
import { siteCourses, type SiteFact, type SiteFactKey, type SiteFactPast, type SiteFactState, type SiteFactValue } from "@/lib/app-api/contract-site";
import { LEGAL } from "@/lib/legal-constants";
import { REPLY_HOURS_FIRST } from "./hours";

/**
 * The first value of every fact of the public website, the check of what is
 * typed, and how a stored row becomes a fact. Pure: no database here.
 * A fact without a row (or before the database step) has its first value.
 */
const fact = (value: SiteFactValue, shown = true): SiteFactState => ({ value, shown });
export const FIRST: Record<SiteFactKey, SiteFactState> = {
  batch: fact({ text: "Batch 3" }),
  start: fact({ text: "enrolment starts in January 2027" }),
  date: fact({ day: null }),
  seats: fact({ n: 55 }),
  // No price until he writes one: then visitors read SITE_FEE_WORDS.
  price: fact({ n: null, line: "" }, false),
  courses: fact({ text: "90, 180" }),
  // VIBHA is registered for GST (Kavya, 27 December 2026). He types the number himself; it is never guessed.
  gstin: fact({ text: "" }),
  trained: fact({ auto: true, n: null }),
  workshops: fact({ n: 250, line: "4 hours each" }),
  whatsapp: fact({ text: LEGAL.phone }),
  phone: fact({ text: LEGAL.phone }),
  address: fact({ text: "M2, Mahakant Complex, Ellisbridge, Paldi, Ahmedabad, Gujarat 380007" }),
  hours: fact({ ...REPLY_HOURS_FIRST }),
  announcement: fact({ text: "" }, false),
};
/** The day the first number of seats was true: he wrote it on 27 December 2026. */
export const FIRST_SEATS_DAY = "2026-12-27";
/** A number that he confirms by saving it, also when it stays the same. The day of the last save goes to the public pages. */
export const CONFIRMED: ReadonlySet<SiteFactKey> = new Set<SiteFactKey>(["seats"]);
export const FACT_KEYS = Object.keys(FIRST) as [SiteFactKey, ...SiteFactKey[]];
/** Facts that stay true for years. When the database is away and nothing is kept, only these are shown: an old seat count would be a lie. */
export const STEADY: ReadonlySet<SiteFactKey> = new Set<SiteFactKey>(["whatsapp", "phone", "address", "hours"]);

const text = (max: number, min = 1) => z.string().transform((s) => s.replace(/\s+/g, " ").trim()).pipe(z.string().min(min).max(max));
const count = (max: number, min = 0) => z.number().int().min(min).max(max);
/** "+91 78770 49920". Ten digits get +91; any other number needs its country code. */
const phone = z.string().transform((s, ctx) => {
  const digits = s.replace(/\D/g, "");
  if (digits.length === 10 && !s.trim().startsWith("+")) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  if (s.trim().startsWith("+") && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  ctx.addIssue({ code: "custom", message: "phone" });
  return z.NEVER;
});
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const realDay = z.string().regex(/^20\d\d-\d\d-\d\d$/).refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d);
const CHECK: Record<SiteFactKey, z.ZodType<SiteFactValue>> = {
  batch: z.object({ text: text(40) }),
  start: z.object({ text: text(60) }),
  date: z.object({ day: realDay.nullable() }),
  seats: z.object({ n: count(9999) }),
  price: z.object({ n: count(9_999_999, 1).nullable(), line: text(160, 0) }),
  courses: z.object({ text: z.string().regex(/^\s*\d{1,4}\s*(,\s*\d{1,4}\s*){0,5}$/).transform((s) => [...new Set(siteCourses(s))].sort((a, b) => a - b).join(", ")).pipe(z.string().min(1)) }),
  gstin: z.object({ text: z.string().transform((s) => s.replace(/\s+/g, "").toUpperCase()).pipe(z.string().regex(/^(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])?$/)) }),
  trained: z.object({ auto: z.boolean(), n: count(999_999).nullable() }).refine((v) => v.auto || v.n !== null),
  workshops: z.object({ n: count(999_999, 1), line: text(80, 0) }),
  whatsapp: z.object({ text: phone }),
  phone: z.object({ text: phone }),
  address: z.object({ text: text(200) }),
  hours: z.object({ from: clock, to: clock }).refine((v) => v.to > v.from),
  announcement: z.object({ text: text(140, 0) }),
};
const FAULT: Partial<Record<SiteFactKey, string>> = {
  date: "Choose a real day.",
  seats: "Write a whole number.",
  courses: "Write the hours with commas, like 90, 180.",
  price: "Write the price as a whole number, and keep the line under it short.",
  gstin: "A GSTIN has 15 letters and numbers. Look at it once more, or leave it empty.",
  trained: "Write a whole number, or let it count by itself.",
  workshops: "Write a whole number, and keep the line short.",
  whatsapp: "Write the number with its country code, like +91.",
  phone: "Write the number with its country code, like +91.",
  hours: "The end is before the start.",
};

/** The tidied value, or what is wrong with it. */
export function checkValue(key: SiteFactKey, value: unknown): { value: SiteFactValue } | { fault: string } {
  const r = CHECK[key].safeParse(value);
  return r.success ? { value: r.data } : { fault: FAULT[key] ?? "Write something, and keep it short." };
}

export type FactRow = { key: string; value: unknown; shown: unknown; before: unknown; rev: unknown; changed_by_name: string | null; changed_at: string | null };
const past = (key: SiteFactKey, raw: unknown): SiteFactPast | null => {
  const b = raw as Partial<SiteFactPast> | null;
  if (!b || typeof b !== "object") return null;
  const v = CHECK[key].safeParse(b.value);
  return v.success ? { value: v.data, shown: b.shown === true, by: typeof b.by === "string" ? b.by : null, at: typeof b.at === "string" ? b.at : null } : null;
};

/** Every fact, from the stored rows. A row that cannot be read keeps its place in the count but gives the first value. */
export function factsOf(rows: readonly FactRow[], first: Record<SiteFactKey, SiteFactState> = FIRST): SiteFact[] {
  const by = new Map(rows.map((r) => [r.key, r]));
  return FACT_KEYS.map((key) => {
    const r = by.get(key);
    if (!r) return { key, ...first[key], by: null, at: null, rev: 0, before: null };
    const v = CHECK[key].safeParse(r.value);
    return { key, value: v.success ? v.data : first[key].value, shown: r.shown === true, by: r.changed_by_name ?? null, at: r.changed_at ?? null, rev: Number(r.rev) || 1, before: past(key, r.before) };
  });
}
export const statesOf = (facts: readonly SiteFact[]): Record<SiteFactKey, SiteFactState> => Object.fromEntries(facts.map((f) => [f.key, { value: f.value, shown: f.shown }])) as Record<SiteFactKey, SiteFactState>;
