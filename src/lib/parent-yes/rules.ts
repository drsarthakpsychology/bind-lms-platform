import { DATE_RE, addDays } from "@/lib/clinic/time";
import { normalizeMobile } from "@/lib/phone";

/**
 * The signed yes of a parent or guardian for a student of 16 or 17: what is
 * asked, and what the answers mean. Pure, for the server and the browser.
 */

export const PARENT_SQL = "2026_12_28_parent_yes.sql";
export const PARENT_BUCKET = "parent-consents";
export const FILE_MAX = 10 * 1024 * 1024;
/** The kinds of scan we take, by ending. The first bytes are checked too (fileKind). */
export const FILE_TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };

export const RELATIONS = { mother: "Mother", father: "Father", guardian: "Legal guardian" } as const;
export const CAME_AS = { paper: "Paper", scan: "Scan", whatsapp: "WhatsApp photo" } as const;
export type Relation = keyof typeof RELATIONS;
export type CameAs = keyof typeof CAME_AS;

/** "Under 18 when joining". Null: not asked yet. `turns18` is the first day of the month of the 18th birthday. */
export type Age = { under18: boolean; turns18: string | null } | null;
export type ParentState = "not_asked" | "adult" | "turned_18" | "missing" | "withdrawn" | "signed";

const nextMonth = (month: string): string => addDays(`${month.slice(0, 7)}-28`, 4).slice(0, 7) + "-01";

/** We know only the month, so somebody counts as 18 when that month is over. */
export const isEighteen = (turns18: string, today: string): boolean => today >= nextMonth(turns18);

/** Where this student stands. `newest`: the last yes that was recorded, also a withdrawn one. */
export function parentState(age: Age, newest: { withdrawn: boolean } | null, today: string): ParentState {
  if (!age) return "not_asked";
  if (!age.under18 || !age.turns18) return "adult";
  if (isEighteen(age.turns18, today)) return "turned_18";
  return !newest ? "missing" : newest.withdrawn ? "withdrawn" : "signed";
}

/** What the lists count: under 18 without a yes, and nobody asked. */
export type ParentGap = "missing" | "ask";
export const gapOf = (s: ParentState): ParentGap | null => (s === "missing" || s === "withdrawn" ? "missing" : s === "not_asked" ? "ask" : null);

/** The month and year typed in, as the first day of that month. Between 16 and 18 today means at most 24 months ahead; long past means a typing mistake. */
export function readMonth(month: string, year: string, today: string): { ok: true; turns18: string } | { ok: false; error: string } {
  const m = Number(month);
  const y = Number(year);
  if (!/^\d{1,2}$/.test(month.trim()) || m < 1 || m > 12 || !/^\d{4}$/.test(year.trim())) return { ok: false, error: "Write the month as a number from 1 to 12, and the year with four numbers." };
  const months = y * 12 + m - (Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)));
  if (months > 24) return { ok: false, error: "Then they are not 16 yet. VIBHA takes students from 16." };
  if (months < -60) return { ok: false, error: "That is more than five years ago. Check the year." };
  return { ok: true, turns18: `${y}-${String(m).padStart(2, "0")}-01` };
}

export type YesForm = { name: string; relation: string; phone: string; signedOn: string; cameAs: string; photos: string };
export const EMPTY_YES: YesForm = { name: "", relation: "", phone: "", signedOn: "", cameAs: "", photos: "" };
export type YesFields = { name: string; relation: Relation; phone: string; signedOn: string; cameAs: CameAs; photosOk: boolean };

/** The earliest day a letter can have been signed. */
export const signedFrom = (today: string): string => addDays(today, -3 * 365);

/** Checked in the browser first and always again on the server. */
export function checkYes(raw: YesForm, today: string, hasFile: boolean): { ok: true; value: YesFields } | { ok: false; error: string } {
  const bad = (error: string) => ({ ok: false as const, error });
  const s = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
  const name = s(raw?.name);
  if (name.length < 2 || name.length > 120) return bad("Write the name of the parent or guardian.");
  const relation = s(raw.relation);
  if (!Object.hasOwn(RELATIONS, relation)) return bad("Choose who signed: mother, father or legal guardian.");
  const phone = normalizeMobile(s(raw.phone));
  if (!phone) return bad("Check the phone number of the parent or guardian.");
  const signedOn = s(raw.signedOn);
  if (!DATE_RE.test(signedOn) || Number.isNaN(Date.parse(signedOn)) || signedOn > today || signedOn < signedFrom(today)) return bad("Choose the day it was signed.");
  const cameAs = s(raw.cameAs);
  if (!Object.hasOwn(CAME_AS, cameAs)) return bad("Choose how it came: paper, scan or WhatsApp photo.");
  if (raw.photos !== "yes" && raw.photos !== "no") return bad("Choose yes or no for photos and videos.");
  if (cameAs !== "paper" && !hasFile) return bad("Add the scan or the photo.");
  return { ok: true, value: { name, relation: relation as Relation, phone, signedOn, cameAs: cameAs as CameAs, photosOk: raw.photos === "yes" } };
}

/** What a file really is, by its first bytes. Null: nothing we take. */
export function fileKind(b: Uint8Array): string | null {
  const at = (i: number, text: string) => [...text].every((c, n) => b[i + n] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && at(1, "PNG")) return "png";
  if (at(0, "RIFF") && at(8, "WEBP")) return "webp";
  return at(0, "%PDF-") ? "pdf" : null;
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
/** A file only ever counts in the student's own folder, under a name the server made. */
export const ownFile = (path: unknown, userId: string): path is string => typeof path === "string" && path.startsWith(`${userId}/`) && new RegExp(`^${UUID}\\.(jpg|png|webp|pdf)$`).test(path.slice(userId.length + 1));

/** The row in Me: ask for the yes, or say for two months that nothing is needed any more. */
export function studentRow(age: Age, newest: { withdrawn: boolean } | null, today: string): "ask" | "turned_18" | null {
  const s = parentState(age, newest, today);
  if (gapOf(s) === "missing") return "ask";
  const done = newest && !newest.withdrawn;
  return s === "turned_18" && !done && today < addDays(nextMonth(age!.turns18!), 60) ? "turned_18" : null;
}
