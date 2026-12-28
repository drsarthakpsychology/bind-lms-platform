import "server-only";
import { randomUUID } from "node:crypto";
import { auditQuietly } from "@/lib/auth/audit";
import { localDate } from "@/lib/clinic/time";
import { allRows } from "@/lib/db/all-rows";
import { once } from "@/lib/idempotency";
import { ApiFail } from "@/lib/app-api/respond";
import { removalOf } from "@/lib/people/removal-rules";
import { createAdminClient } from "@/lib/supabase/server";
import { checkYes, FILE_MAX, FILE_TYPES, fileKind, gapOf, ownFile, PARENT_BUCKET, parentState, readMonth, studentRow, type Age, type CameAs, type ParentGap, type ParentState, type Relation, type YesForm } from "./rules";

/**
 * Reads and writes of the parents' yes (tables of 2026_12_28_parent_yes.sql,
 * service role). Callers check for a full admin first; the only thing a
 * student's own page gets is which row to show (myParentRow).
 */

type Err = { code?: string; message?: string } | null;
type Actor = { id: string; email?: string | null };
type AgeRow = { user_id: string; under_18: boolean; turns_18: string | null };
type YesRow = {
  id: string; user_id: string; parent_name: string; relation: Relation; parent_phone: string; signed_on: string; came_as: CameAs; file_path: string | null; photos_ok: boolean;
  recorded_by: string | null; recorded_at: string; withdrawn_at: string | null; withdrawn_by: string | null; withdraw_reason: string | null;
};

export type ParentYes = {
  id: string; name: string; relation: Relation; phone: string; signedOn: string; cameAs: CameAs; hasFile: boolean; photosOk: boolean;
  recordedBy: string; recordedAt: string; withdrawn: { at: string; by: string; reason: string } | null;
};
export type ParentCard = { ready: true; age: Age; state: ParentState; /** Newest first; the first one counts. */ list: ParentYes[] } | { ready: false; why: "step" | "failed" };
export type Result = { error: string | null };

export const NO_STEP = "The database step for this is missing. Paste it first, then save again.";
const FAILED = "That was not saved. Try again in a minute.";
const AGES = "parent_age_answers";
const YESES = "parent_consents";
const YES_COLS = "id, user_id, parent_name, relation, parent_phone, signed_on, came_as, file_path, photos_ok, recorded_by, recorded_at, withdrawn_at, withdrawn_by, withdraw_reason";

const missing = (e: Err) => Boolean(e && (e.code === "42P01" || e.code === "PGRST205" || /does not exist|schema cache/i.test(e.message ?? "")));
const said = (e: Err): string => (missing(e) ? NO_STEP : FAILED);
const ageOf = (r: AgeRow | null | undefined): Age => (r ? { under18: r.under_18, turns18: r.turns_18?.slice(0, 10) ?? null } : null);

/** In the log only "private record": the log is open to admins who may not see this. */
const log = (by: Actor, userId: string, what: "age" | "saved" | "withdrawn" | "opened", record?: string) =>
  auditQuietly(createAdminClient(), { action: "person.private_record", targetType: "profile", targetId: userId, details: { what, ...(record ? { record } : {}) }, actor: { id: by.id, email: by.email ?? null } });

async function rowsOf(userId: string) {
  const db = createAdminClient();
  const [a, y] = await Promise.all([
    db.from(AGES).select("user_id, under_18, turns_18").eq("user_id", userId).maybeSingle(),
    db.from(YESES).select(YES_COLS).eq("user_id", userId).order("recorded_at", { ascending: false }).order("id"),
  ]);
  return { error: (a.error ?? y.error) as Err, age: ageOf(a.data as AgeRow | null), yeses: (y.data ?? []) as YesRow[] };
}

/** Everything on the card of one student. */
export async function loadParentCard(userId: string, now = Date.now()): Promise<ParentCard> {
  try {
    const { error, age, yeses } = await rowsOf(userId);
    if (error) return { ready: false, why: missing(error) ? "step" : "failed" };
    const ids = [...new Set(yeses.flatMap((r) => [r.recorded_by, r.withdrawn_by]).filter((x): x is string => Boolean(x)))];
    const { data } = ids.length ? await createAdminClient().from("profiles").select("id, name, email").in("id", ids) : { data: [] };
    const names = new Map(((data ?? []) as { id: string; name: string | null; email: string | null }[]).map((p) => [p.id, p.name?.trim() || p.email || "An admin"]));
    const by = (id: string | null) => (id && names.get(id)) || "An admin";
    const list = yeses.map((r): ParentYes => ({
      id: r.id, name: r.parent_name, relation: r.relation, phone: r.parent_phone, signedOn: r.signed_on, cameAs: r.came_as, hasFile: Boolean(r.file_path), photosOk: r.photos_ok,
      recordedBy: by(r.recorded_by), recordedAt: r.recorded_at, withdrawn: r.withdrawn_at ? { at: r.withdrawn_at, by: by(r.withdrawn_by), reason: r.withdraw_reason ?? "" } : null,
    }));
    return { ready: true, age, state: parentState(age, list[0] ? { withdrawn: Boolean(list[0].withdrawn) } : null, localDate(now)), list };
  } catch {
    return { ready: false, why: "failed" };
  }
}

/** For the list of students: who has a gap. Null before the database step, or when it cannot be read. */
export async function loadParentGaps(ids: readonly string[], now = Date.now()): Promise<Record<string, ParentGap> | null> {
  try {
    const db = createAdminClient();
    const [a, y] = await Promise.all([
      allRows<AgeRow>(() => db.from(AGES).select("user_id, under_18, turns_18").order("user_id")),
      allRows<Pick<YesRow, "user_id" | "recorded_at" | "withdrawn_at">>(() => db.from(YESES).select("user_id, recorded_at, withdrawn_at").order("recorded_at", { ascending: false }).order("id")),
    ]);
    if (a.error || y.error) return null;
    const ages = new Map((a.data ?? []).map((r) => [r.user_id, ageOf(r)]));
    const newest = new Map<string, { withdrawn: boolean }>();
    for (const r of y.data ?? []) if (!newest.has(r.user_id)) newest.set(r.user_id, { withdrawn: Boolean(r.withdrawn_at) });
    const today = localDate(now);
    return Object.fromEntries(ids.flatMap((id) => {
      const gap = gapOf(parentState(ages.get(id) ?? null, newest.get(id) ?? null, today));
      return gap ? [[id, gap]] : [];
    }));
  } catch {
    return null;
  }
}

/** The student's own page: only which row to show, never what is recorded. Anything unreadable shows nothing. */
export async function myParentRow(me: { id: string; role: string }, now = Date.now()): Promise<"ask" | "turned_18" | null> {
  if (me.role !== "student") return null;
  try {
    const { error, age, yeses } = await rowsOf(me.id);
    return error ? null : studentRow(age, yeses[0] ? { withdrawn: Boolean(yeses[0].withdrawn_at) } : null, localDate(now));
  } catch {
    return null;
  }
}

/** A student who is still here. */
async function isStudent(userId: string): Promise<boolean> {
  const { data } = await createAdminClient().from("profiles").select("role, status, block_reason").eq("id", userId).maybeSingle();
  return Boolean(data && data.role === "student" && removalOf(data) !== "deleted");
}
const NO_STUDENT = "This student could not be found.";

/** "Under 18 when joining": yes with a month, no, or back to not asked yet. */
export async function saveAge(by: Actor, userId: string, raw: { answer: string; month?: string; year?: string }, now = Date.now()): Promise<Result> {
  if (!["yes", "no", "not_asked"].includes(raw?.answer)) return { error: "Choose yes, no or not asked yet." };
  const month = raw.answer === "yes" ? readMonth(String(raw.month ?? ""), String(raw.year ?? ""), localDate(now)) : null;
  if (month && !month.ok) return { error: month.error };
  if (!(await isStudent(userId))) return { error: NO_STUDENT };
  const next: Age = raw.answer === "not_asked" ? null : { under18: raw.answer === "yes", turns18: month?.ok ? month.turns18 : null };
  const before = await rowsOf(userId);
  if (before.error) return { error: said(before.error) };
  if (JSON.stringify(before.age) === JSON.stringify(next)) return { error: null };
  const table = createAdminClient().from(AGES);
  const { error } = next
    ? await table.upsert({ user_id: userId, under_18: next.under18, turns_18: next.turns18, updated_by: by.id, updated_at: new Date(now).toISOString() }, { onConflict: "user_id" })
    : await table.delete().eq("user_id", userId);
  if (error) return { error: said(error) };
  await log(by, userId, "age");
  return { error: null };
}

const bucket = () => createAdminClient().storage.from(PARENT_BUCKET);

/** A place for one scan: the browser sends the file straight to the private store, with a link that works once. */
export async function prepareFile(userId: string, file: { type: string; size: number }): Promise<{ ok: true; path: string; token: string } | { ok: false; error: string }> {
  const ext = Object.keys(FILE_TYPES).find((k) => FILE_TYPES[k] === file?.type);
  if (!ext) return { ok: false, error: "Choose a photo (JPG, PNG or WebP) or a PDF." };
  if (!(file.size > 0) || file.size > FILE_MAX) return { ok: false, error: "The file must be smaller than 10 MB." };
  if (!(await isStudent(userId))) return { ok: false, error: NO_STUDENT };
  const { error: closed } = await rowsOf(userId);
  if (closed) return { ok: false, error: said(closed) };
  await tidy(userId);
  const { data, error } = await bucket().createSignedUploadUrl(`${userId}/${randomUUID()}.${ext}`);
  return error || !data ? { ok: false, error: "The file could not be sent. Try again in a minute." } : { ok: true, path: data.path, token: data.token };
}

/** The uploaded file is there, small enough, and really a photo or a PDF. A wrong one is removed at once. */
async function fileError(path: string): Promise<string | null> {
  const { data, error } = await bucket().download(path);
  if (error || !data) return "The file did not arrive. Choose it again.";
  const bytes = new Uint8Array(await data.arrayBuffer());
  if (bytes.length <= FILE_MAX && fileKind(bytes) === path.split(".").pop()) return null;
  await bucket().remove([path]).catch(() => undefined);
  return "This file is not a photo or a PDF we can keep. Choose another one.";
}

/** Files that were sent and never saved with a yes leave the store (after an hour, so one being saved now stays). */
async function tidy(userId: string, now = Date.now()): Promise<void> {
  try {
    const [{ data }, { error, yeses }] = await Promise.all([bucket().list(userId, { limit: 100 }), rowsOf(userId)]);
    if (error) return;
    const used = new Set(yeses.map((r) => r.file_path));
    const old = (data ?? []).filter((f) => f.created_at && Date.parse(f.created_at) < now - 3_600_000).map((f) => `${userId}/${f.name}`).filter((p) => !used.has(p));
    if (old.length) await bucket().remove(old);
  } catch {
    // The next upload tidies again.
  }
}

/** A plain refusal inside `once`: it frees the key, so the corrected form can be sent. */
class Refused extends Error {}

/** Record a yes, or a changed one: always a new row, so what was there before stays in the history. */
export async function saveYes(by: Actor, userId: string, raw: { form: YesForm; file: string | null; /** Keep the scan of the yes that counts now. */ keepFile: boolean; /** One press, one key. */ key: string }, now = Date.now()): Promise<Result> {
  const file = raw?.file ?? null;
  if (file !== null && !ownFile(file, userId)) return { error: "The file did not arrive. Choose it again." };
  try {
    return await once({ key: raw.key, userId: by.id, scope: `parent-yes:${userId}`, input: raw, db: createAdminClient() }, async () => {
      if (!(await isStudent(userId))) throw new Refused(NO_STUDENT);
      const { error, age, yeses } = await rowsOf(userId);
      if (error) throw new Refused(said(error));
      if (!age?.under18) throw new Refused("Save first that they were under 18 when joining.");
      const kept = raw.keepFile && yeses[0] && !yeses[0].withdrawn_at ? yeses[0].file_path : null;
      const checked = checkYes(raw.form, localDate(now), Boolean(file ?? kept));
      if (!checked.ok) throw new Refused(checked.error);
      const wrong = file ? await fileError(file) : null;
      if (wrong) throw new Refused(wrong);
      const v = checked.value;
      const id = randomUUID();
      const saved = await createAdminClient().from(YESES).insert({
        id, user_id: userId, parent_name: v.name, relation: v.relation, parent_phone: v.phone, signed_on: v.signedOn, came_as: v.cameAs, file_path: file ?? kept, photos_ok: v.photosOk,
        recorded_by: by.id, recorded_at: new Date(now).toISOString(), withdrawn_at: null, withdrawn_by: null, withdraw_reason: null,
      });
      if (saved.error) throw new Refused(said(saved.error));
      await log(by, userId, "saved", id);
      return { error: null };
    });
  } catch (e) {
    if (e instanceof Refused || e instanceof ApiFail) return { error: e.message };
    console.error("parent yes not saved:", e instanceof Error ? e.message : e);
    return { error: FAILED };
  }
}

/** The parent took the yes back. The row stays, with the day and the reason. */
export async function withdrawYes(by: Actor, userId: string, yesId: string, rawReason: string, now = Date.now()): Promise<Result> {
  const reason = typeof rawReason === "string" ? rawReason.replace(/\s+/g, " ").trim() : "";
  if (reason.length < 3 || reason.length > 500) return { error: "Write in a few words why." };
  const { error, yeses } = await rowsOf(userId);
  if (error) return { error: said(error) };
  if (!yeses[0] || yeses[0].id !== yesId) return { error: "This has changed in the meantime. Refresh the page." };
  const done = await createAdminClient().from(YESES).update({ withdrawn_at: new Date(now).toISOString(), withdrawn_by: by.id, withdraw_reason: reason }).eq("id", yesId).eq("user_id", userId).is("withdrawn_at", null).select("id");
  if (done.error) return { error: said(done.error) };
  // A second press finds it withdrawn already: nothing is written twice.
  if ((done.data ?? []).length) await log(by, userId, "withdrawn", yesId);
  return { error: null };
}

/** A link to one scan that works for five minutes. */
export async function openFile(by: Actor, userId: string, yesId: string): Promise<string | null> {
  const { data } = await createAdminClient().from(YESES).select("file_path").eq("id", yesId).eq("user_id", userId).maybeSingle();
  if (!ownFile(data?.file_path, userId)) return null;
  const { data: link, error } = await bucket().createSignedUrl(data.file_path, 5 * 60);
  if (error || !link) return null;
  await log(by, userId, "opened", yesId);
  return link.signedUrl;
}
