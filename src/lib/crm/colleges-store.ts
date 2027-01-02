import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { COLLEGE_KINDS, COLLEGE_STAGES, CRM_SQL_NEEDED, collegeNext, crmDay, crmWord, scoreOf, SCORE_ASKS, type College, type CollegeAddBody, type CollegeChange, type CollegeFields, type CollegeNote, type CollegePage, type CollegePasted, type Colleges, type CollegeScore } from "@/lib/app-api/contract-crm";
import { every } from "./new-enquiries";
import { otherNumber, PASTE_CHARS, readPaste, sameKey, splitPhones } from "./colleges";

/**
 * The list of colleges (crm_colleges, crm_college_notes; 2027_01_02_crm.sql). Used by the website's actions and the
 * app's routes. Nothing here checks who asks: every caller checks first (admins read, the Super Admin writes).
 */
type Row = Record<string, unknown>;
type Fail = { error: string; code: "bad" | "gone" | "twice" | "not_ready" | "away"; openId?: string };
export type Done<T = object> = ({ error: null } & T) | Fail;

const AWAY: Fail = { error: "Could not save. Nothing was changed. Try again.", code: "away" };
const GONE: Fail = { error: "This college is not in the list any more.", code: "gone" };
const NOT_READY: Fail = { error: CRM_SQL_NEEDED, code: "not_ready" };
/** The tables are not there yet. */
export const tablesMissing = (e: { code?: string; message?: string } | null | undefined): boolean => Boolean(e) && (["42P01", "PGRST205"].includes(e!.code ?? "") || /does not exist|schema cache|could not be found/i.test(e!.message ?? ""));
const failed = (e: { code?: string; message?: string }): Fail => {
  if (tablesMissing(e)) return NOT_READY;
  if (e.code === "23505") return { error: "This college is in the list already.", code: "twice" };
  console.error("colleges:", e.code, e.message);
  return AWAY;
};

const COLUMNS = "id, name, city, kind, stage, need, door, students, distance, money, contact_name, contact_role, phone, email, next_on, updated_at";
const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
const text = (v: unknown): string => String(v ?? "");
const out = (r: Row): College => ({
  id: text(r.id), name: text(r.name), city: text(r.city), kind: (r.kind as College["kind"]) ?? null, stage: (r.stage as College["stage"]) ?? "to_call",
  score: Object.fromEntries(SCORE_ASKS.map((q) => [q.id, num(r[q.id])])) as CollegeScore,
  contact: text(r.contact_name), role: text(r.contact_role), phone: text(r.phone), email: text(r.email), next: (r.next_on as string | null) ?? null, touched: text(r.updated_at),
});

/** Every college, or `ready` false before the database step. Throws when the list cannot be read: never half a list. */
export async function listColleges(db: SupabaseClient, canWrite: boolean): Promise<Colleges> {
  const probe = await db.from("crm_colleges").select("id").limit(1);
  if (tablesMissing(probe.error)) return { v: 1, ready: false, items: [], canWrite };
  const rows = await every("colleges", () => db.from("crm_colleges").select(COLUMNS).order("id"));
  return { v: 1, ready: true, items: rows.map(out), canWrite };
}

/** How many colleges wait today. Before the database step nobody does. Throws when it cannot be read. */
export async function collegesDue(db: SupabaseClient, today: string): Promise<number> {
  const { count, error } = await db.from("crm_colleges").select("id", { count: "exact", head: true }).not("next_on", "is", null).lte("next_on", today).neq("stage", "no");
  if (!error) return count ?? 0;
  // A count asks without a body, so an answer without words is looked at once more.
  const again = await db.from("crm_colleges").select("id").limit(1);
  if (tablesMissing(error) || tablesMissing(again.error)) return 0;
  throw new Error("colleges could not be read");
}

const KIND_TITLE: Record<string, string> = { note: "Note", call: "Call", no_answer: "No answer" };
/** One college with its history, newest first. Null: not there. */
export async function oneCollege(db: SupabaseClient, id: string, canWrite: boolean): Promise<CollegePage | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const [c, n] = await Promise.all([db.from("crm_colleges").select(COLUMNS).eq("id", id).maybeSingle(), db.from("crm_college_notes").select("id, kind, stage, body, created_at").eq("college_id", id).order("created_at", { ascending: false }).limit(300)]);
  if (tablesMissing(c.error)) return null;
  if (c.error || n.error) throw new Error("the college could not be read");
  if (!c.data) return null;
  const notes = ((n.data ?? []) as Row[]).map((x): CollegeNote => ({ id: text(x.id), at: text(x.created_at), title: x.kind === "stage" ? crmWord(COLLEGE_STAGES, text(x.stage)) : (KIND_TITLE[text(x.kind)] ?? "Note"), body: (x.body as string | null) ?? null }));
  return { v: 1, college: out(c.data as Row), notes, canWrite };
}

const ids = <T extends string>(list: readonly { id: T }[]) => z.enum(list.map((x) => x.id) as [T, ...T[]]);
const point = z.union([z.literal(0), z.literal(1), z.literal(2), z.null()]);
const fields = {
  name: z.string().trim().min(1).max(200),
  city: z.string().trim().max(100),
  kind: ids(COLLEGE_KINDS).nullable(),
  contact: z.string().trim().max(120),
  role: z.string().trim().max(120),
  phone: z.string().trim().max(40).refine((v) => !v || v.replace(/\D/g, "").length >= 7),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().pipe(z.email().max(200))]),
  score: z.object({ need: point, door: point, students: point, distance: point, money: point }).partial(),
};
const note = z.string().max(2000);
export const collegeAddShape = z.object({ ...fields, note }).partial().required({ name: true });
export const collegeChangeShape = z.object({ ...fields, note, stage: ids(COLLEGE_STAGES), next: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.null()]), call: z.enum(["talked", "no_answer"]) }).partial();
export const collegePasteShape = z.object({ text: z.string().max(PASTE_CHARS), save: z.boolean() });

const wrong = (e: z.ZodError): Fail => {
  const at = String(e.issues[0]?.path[0] ?? "");
  return { error: at === "name" ? "Write the name of the college." : at === "phone" ? "Check the phone number." : at === "email" ? "Check the email address." : "That could not be read. Nothing was saved.", code: "bad" };
};
/** One number to call; a second one written in the same field becomes words for the note. */
function onePhone<T extends CollegeFields>(b: T): { b: T; other: string } {
  if (!b.phone) return { b, other: "" };
  const { phone, others } = splitPhones(b.phone);
  return { b: { ...b, phone }, other: otherNumber(others) };
}
const columnsOf = (b: CollegeFields): Row => ({
  ...(b.name !== undefined ? { name: b.name } : {}), ...(b.city !== undefined ? { city: b.city } : {}), ...(b.kind !== undefined ? { kind: b.kind } : {}),
  ...(b.contact !== undefined ? { contact_name: b.contact } : {}), ...(b.role !== undefined ? { contact_role: b.role } : {}), ...(b.phone !== undefined ? { phone: b.phone } : {}), ...(b.email !== undefined ? { email: b.email } : {}),
  ...(b.score ?? {}),
});

export async function addCollege(db: SupabaseClient, by: string, input: CollegeAddBody): Promise<Done<{ id: string }>> {
  const p = collegeAddShape.safeParse(input);
  if (!p.success) return wrong(p.error);
  const { b, other } = onePhone(p.data as CollegeAddBody);
  const key = sameKey(b.name, b.city ?? "");
  const r = await db.from("crm_colleges").insert({ ...columnsOf(b), same_key: key, created_by: by }).select("id").single();
  if (r.error) {
    const f = failed(r.error);
    if (f.code !== "twice") return f;
    const had = await db.from("crm_colleges").select("id").eq("same_key", key).maybeSingle();
    return { ...f, openId: (had.data as { id?: string } | null)?.id };
  }
  const id = String((r.data as { id: string }).id);
  const words = [other, (b.note ?? "").trim()].filter(Boolean).join(". ").slice(0, 2000);
  if (words) {
    const n = await db.from("crm_college_notes").insert({ college_id: id, kind: "note", body: words, created_by: by });
    if (n.error) return { error: "The college is saved, but the note is not. Open it and write the note again.", code: "away", openId: id };
  }
  return { error: null, id };
}

/** One change: the details, the stage, the next day, a note, how the call went. Only what is given changes. */
export async function changeCollege(db: SupabaseClient, by: string, id: string, input: CollegeChange, now: number = Date.now()): Promise<Done> {
  const p = collegeChangeShape.safeParse(input);
  if (!p.success) return wrong(p.error);
  if (!z.uuid().safeParse(id).success) return GONE;
  const { b, other } = onePhone(p.data as CollegeChange);
  const words = (b.note ?? "").trim();
  const had = await db.from("crm_colleges").select(COLUMNS).eq("id", id).maybeSingle();
  if (had.error) return failed(had.error);
  if (!had.data) return GONE;
  const was = out(had.data as Row);
  // A talk with a college that only waited for the first call is "Called".
  const stage = b.stage ?? (b.call === "talked" && (was.stage === "to_call" || was.stage === "resting" || was.stage === "no") ? "called" : undefined);
  const row: Row = { ...columnsOf(b), updated_at: new Date(now).toISOString() };
  if (b.name !== undefined || b.city !== undefined) row.same_key = sameKey(b.name ?? was.name, b.city ?? was.city);
  if (stage) row.stage = stage;
  const next = collegeNext(was.next, { stage, next: b.next }, crmDay(new Date(now).toISOString()));
  if (next !== was.next) row.next_on = next;
  const done = await db.from("crm_colleges").update(row).eq("id", id).select("id");
  if (done.error) return failed(done.error);
  if (!(done.data as unknown[] | null)?.length) return GONE;
  const lines: Row[] = [];
  if (b.call) lines.push({ kind: b.call === "talked" ? "call" : "no_answer", body: words || null, stage: null });
  else if (words) lines.push({ kind: "note", body: words, stage: null });
  if (other) lines.push({ kind: "note", body: other, stage: null });
  if (stage && stage !== was.stage) lines.push({ kind: "stage", stage, body: null });
  if (lines.length) {
    const n = await db.from("crm_college_notes").insert(lines.map((l) => ({ ...l, college_id: id, created_by: by })));
    if (n.error) return { error: words || other ? "Saved, but the note was not. Write it again." : "Saved, but it is missing in the history.", code: "away" };
  }
  return { error: null };
}

/** Deletes a college, its contact person and its notes (the notes go with it in the database). */
export async function deleteCollege(db: SupabaseClient, id: string): Promise<Done> {
  if (!z.uuid().safeParse(id).success) return GONE;
  const r = await db.from("crm_colleges").delete().eq("id", id);
  return r.error ? failed(r.error) : { error: null };
}

/** Shows what a pasted list would add, or adds it. The list is read again when it is saved, so a college added meanwhile is not added twice. */
export async function pasteColleges(db: SupabaseClient, by: string, input: { text: string; save: boolean }): Promise<Done<CollegePasted>> {
  const p = collegePasteShape.safeParse(input);
  if (!p.success) return { error: "That is too much for one go. Paste half of it.", code: "bad" };
  const probe = await db.from("crm_colleges").select("id").limit(1);
  if (probe.error) return failed(probe.error);
  const have = await every("colleges", () => db.from("crm_colleges").select("id, same_key").order("id")).catch(() => null);
  if (!have) return { error: "The list could not be read, so nothing was saved. Try again.", code: "away" };
  const { rows, cut } = readPaste(p.data.text, new Set(have.map((r) => text(r.same_key))));
  const fresh = rows.filter((r) => !r.skip);
  if (!p.data.save || !fresh.length) return { error: null, rows, fresh: fresh.length, saved: 0, cut };
  const made = await db.from("crm_colleges").upsert(
    fresh.map((r) => ({ name: r.name, city: r.city, same_key: sameKey(r.name, r.city), kind: r.kind, contact_name: r.contact, contact_role: r.role, phone: r.phone, email: r.email, created_by: by })),
    { onConflict: "same_key", ignoreDuplicates: true },
  ).select("id, same_key");
  if (made.error) return failed(made.error);
  const idOf = new Map(((made.data ?? []) as Row[]).map((r) => [text(r.same_key), text(r.id)]));
  const notes = fresh.flatMap((r) => (r.note && idOf.has(sameKey(r.name, r.city)) ? [{ college_id: idOf.get(sameKey(r.name, r.city)), kind: "note", body: r.note, created_by: by }] : []));
  if (notes.length && (await db.from("crm_college_notes").insert(notes)).error) return { error: `${idOf.size} saved, but their notes are not. Add them by hand.`, code: "away" };
  return { error: null, rows, fresh: fresh.length, saved: idOf.size, cut };
}

/** Best first inside one day: the score decides who is called first. */
export const scoreRank = (c: College): number => scoreOf(c.score) ?? -1;
