import "server-only";
import { z } from "zod";
import type { AdminOpdInfo, AdminOpdInfoBody, AdminOpdInfoDayBody, AdminOpdInfoDayResult, DaySlot, MyOpdInfo, OpdStep, StepPhotoBody, StepPhotoUpload } from "@/lib/app-api/contract-day";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { assertSandbox, must, requireCohort, todayOf, type Db } from "./data";
import { needDay, notReady, softDay, type DayRes } from "./day-settings";
import { fmtDay } from "./opd-day-memory";
import { PHOTO_MAX, PHOTO_TYPES, photoKey, type PhotoStore } from "./step-photos";
import { addDays, instant, isDate } from "./time";
import type { AssignmentRow } from "./types";

/**
 * What students read before an OPD: what to bring (one list for every batch,
 * changeable for one OPD), the steps to the room with photos, and the first OPD
 * text, shown once. Tables of 2026_12_26_server_day.sql. Students see the steps
 * only while the switch is on AND at least one step has a photo.
 */
const PHOTO_SECONDS = 3600;
const UPLOAD_SECONDS = 900;
const MAIN = "main";

const line = z.string().trim().min(1).max(120);
const batch = z.enum(["morning", "evening"]);
const slot = { date: z.string().refine(isDate, "date"), batch };
const bring = z.array(line).max(30);
export const infoSchema = z
  .object({
    bring,
    first: z.string().trim().max(3000).nullable(),
    steps: z.array(z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/), text: z.string().trim().min(1).max(300), photoId: z.string().uuid().nullable() }).strict()).max(20),
    stepsOn: z.boolean(),
  })
  .partial()
  .strict();
export const infoDaySchema = z.object({ cohortId: z.string().uuid(), ...slot, bring: bring.nullable(), tell: z.boolean().optional() }).strict();
export const photoSchema = z.object({ contentType: z.enum(Object.keys(PHOTO_TYPES) as [keyof typeof PHOTO_TYPES]), bytes: z.number().int().min(1).max(PHOTO_MAX), noPatient: z.literal(true) }).strict();

type Step = { id: string; text: string; photo: string | null; key: string | null };
type InfoRow = { id: string; bring: string[]; first_text: string | null; steps: Step[]; steps_on: boolean; updated_at: string };
type DayRow = { cohort_id: string; date: string; batch: ClinicBatch; bring: string[] | null };

const EMPTY: InfoRow = { id: MAIN, bring: [], first_text: null, steps: [], steps_on: false, updated_at: "" };
const once = (list: readonly string[]) => [...new Map(list.map((x) => [x.trim().toLowerCase(), x.trim()])).values()];
const added = (day: readonly string[], main: readonly string[]) => day.filter((x) => !main.some((m) => m.toLowerCase() === x.toLowerCase()));

/** The one row. `ready` false before the database step. */
async function infoRow(db: Db): Promise<{ ready: boolean; row: InfoRow }> {
  const r = (await db.from("clinic_opd_info").select("*").eq("id", MAIN).maybeSingle()) as DayRes<InfoRow>;
  if (softDay(r, EMPTY) === null) return { ready: false, row: EMPTY };
  return { ready: true, row: { ...EMPTY, ...(r.data ?? {}) } };
}
const dayRow = async (db: Db, cohortId: string, s: DaySlot): Promise<DayRow | null> => softDay((await db.from("clinic_opd_day_info").select("*").eq("cohort_id", cohortId).eq("date", s.date).eq("batch", s.batch).maybeSingle()) as DayRes<DayRow>, null as DayRow | null);

/** A photo whose link cannot be made is left out: the sentence still helps. */
async function stepsView(steps: readonly Step[], store: PhotoStore | null): Promise<OpdStep[]> {
  return Promise.all(
    steps.map(async (s) => {
      const url = s.photo && s.key && store ? await store.signGet(s.key, PHOTO_SECONDS).catch(() => null) : null;
      return { id: s.id, text: s.text, photo: url && s.photo ? { id: s.photo, url } : null };
    }),
  );
}
const shown = (r: InfoRow) => r.steps_on && r.steps.some((s) => s.photo);

/* ------------------------------------------------------------- student */

/** GET /clinic/opd/info */
export async function myOpdInfo(db: Db, store: PhotoStore | null, userId: string, date: string | null, now: number): Promise<MyOpdInfo> {
  const { ready, row } = await infoRow(db);
  const none: MyOpdInfo = { v: 1, ready, slot: null, bring: [], onlyThisDay: [], steps: [], first: null };
  if (!ready) return none;
  const [days, member, seen] = await Promise.all([
    db.from("clinic_opd_assignments").select("*").eq("user_id", userId).eq("state", "published").order("date"),
    db.from("cohort_members").select("cohort_id").eq("user_id", userId),
    db.from("clinic_opd_first_seen").select("user_id").eq("user_id", userId).maybeSingle(),
  ]);
  const mine = new Set(must(member as DayRes<{ cohort_id: string }[]>, []).map((m) => m.cohort_id));
  const all = must(days as DayRes<AssignmentRow[]>, []).filter((a) => mine.has(a.cohort_id));
  const today = todayOf(now);
  const a = all.find((x) => (date ? x.date === date : x.date >= today)) ?? null;
  const own = a ? ((await dayRow(db, a.cohort_id, a))?.bring ?? null) : null;
  const text = row.first_text?.trim();
  return {
    ...none,
    slot: a ? { date: a.date, batch: a.batch } : null,
    bring: own ?? row.bring,
    onlyThisDay: own ? added(own, row.bring) : [],
    steps: shown(row) ? await stepsView(row.steps, store) : [],
    // Only before their very first OPD, and only once.
    first: text ? { text, show: !(seen as DayRes<unknown>).data && all.some((x) => x.date >= today) && !all.some((x) => x.date < today) } : null,
  };
}

/** POST /clinic/opd/info/first-seen */
export async function seenFirst(db: Db, userId: string, now: number): Promise<{ seen: true }> {
  needDay((await db.from("clinic_opd_first_seen").upsert({ user_id: userId, seen_at: new Date(now).toISOString() }, { onConflict: "user_id", ignoreDuplicates: true })) as DayRes<null>, null);
  return { seen: true };
}

/* --------------------------------------------------------------- admin */

/** GET /clinic/admin/opd/info */
export async function adminOpdInfo(db: Db, store: PhotoStore | null, now: number): Promise<AdminOpdInfo> {
  const { ready, row } = await infoRow(db);
  const days = ready ? must((await db.from("clinic_opd_day_info").select("*").gte("date", todayOf(now)).not("bring", "is", null).order("date").limit(500)) as DayRes<DayRow[]>, []) : [];
  return { v: 1, ready, bring: row.bring, first: row.first_text, steps: await stepsView(row.steps, store), stepsOn: row.steps_on, stepsShown: shown(row), updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null, days: days.map((d) => ({ cohortId: d.cohort_id, date: d.date, batch: d.batch, bring: d.bring! })) };
}

/** PUT /clinic/admin/opd/info. Super Admin only (the route checks). */
export async function saveOpdInfo(db: Db, store: PhotoStore | null, b: AdminOpdInfoBody, actor: string, now: number): Promise<AdminOpdInfo> {
  const { ready, row } = await infoRow(db);
  if (!ready) throw notReady();
  let steps = row.steps;
  if (b.steps) {
    if (new Set(b.steps.map((s) => s.id)).size !== b.steps.length) throw new ApiFail("bad_request", "Two steps have the same id.", { fields: ["steps"] });
    steps = [];
    for (const s of b.steps) steps.push({ id: s.id, text: s.text, photo: s.photoId, key: s.photoId ? await keyOf(db, store, s.photoId, row.steps) : null });
  }
  const photo = steps.some((s) => s.photo);
  if (b.stepsOn && !photo) throw new ApiFail("conflict", "Add a photo to a step first. Then students can see the steps.", { reason: "no_photo" });
  const next = {
    id: MAIN,
    bring: b.bring ? once(b.bring) : row.bring,
    first_text: b.first === undefined ? row.first_text : b.first?.trim() || null,
    steps,
    // The last photo went: the steps hide by themselves.
    steps_on: photo && (b.stepsOn ?? row.steps_on),
    updated_by: actor,
    updated_at: new Date(now).toISOString(),
  };
  needDay((await db.from("clinic_opd_info").upsert(next, { onConflict: "id" })) as DayRes<null>, null);
  return adminOpdInfo(db, store, now);
}

/** Where this photo is, once it has really arrived. One already in use is not looked at again. */
async function keyOf(db: Db, store: PhotoStore | null, id: string, had: readonly Step[]): Promise<string> {
  const known = had.find((s) => s.photo === id)?.key;
  if (known) return known;
  const p = needDay((await db.from("clinic_opd_photos").select("*").eq("id", id).maybeSingle()) as DayRes<{ r2_key: string }>, null as { r2_key: string } | null);
  const file = p && store ? await store.head(p.r2_key) : null;
  if (!p || !file?.size || file.size > PHOTO_MAX) throw new ApiFail("conflict", "The photo did not arrive. Send it again.", { reason: "photo_missing", photoId: id });
  return p.r2_key;
}

/** POST /clinic/admin/opd/info/photos */
export async function startPhoto(db: Db, store: PhotoStore, b: StepPhotoBody, actor: string, now: number): Promise<StepPhotoUpload> {
  const id = crypto.randomUUID();
  const key = photoKey(id, b.contentType);
  needDay((await db.from("clinic_opd_photos").insert({ id, r2_key: key, content_type: b.contentType, created_by: actor, created_at: new Date(now).toISOString() })) as DayRes<null>, null);
  return { photoId: id, url: await store.signPut(key, b.contentType, b.bytes, UPLOAD_SECONDS), headers: { "Content-Type": b.contentType }, expiresAt: new Date(now + UPLOAD_SECONDS * 1000).toISOString() };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

/** PUT /clinic/admin/opd/info/day: the list of one OPD. */
export async function saveOpdInfoDay(db: Db, b: AdminOpdInfoDayBody, actor: string, now: number, send: typeof sendNotifications = sendNotifications): Promise<AdminOpdInfoDayResult> {
  const cohortId = await requireCohort(db, b.cohortId);
  await assertSandbox([cohortId]);
  const { ready, row } = await infoRow(db);
  if (!ready) throw notReady();
  const today = todayOf(now);
  if (b.date < today) throw new ApiFail("bad_request", "That day is over.", { fields: ["date"] });
  const before = (await dayRow(db, cohortId, b))?.bring ?? row.bring;
  const list = b.bring ? once(b.bring) : null;
  needDay((await db.from("clinic_opd_day_info").upsert({ cohort_id: cohortId, date: b.date, batch: b.batch, bring: list, updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id,date,batch" })) as DayRes<null>, null);
  const now_ = list ?? row.bring;
  const fresh = added(now_, before);
  let told = 0;
  // A change for today or tomorrow is said; a later one is read on the Get ready page.
  if (b.tell && fresh.length && b.date <= addDays(today, 1) && instant(b.date, "23:59") > now) {
    const users = must((await db.from("clinic_opd_assignments").select("user_id").eq("cohort_id", cohortId).eq("date", b.date).eq("batch", b.batch).eq("state", "published")) as DayRes<{ user_id: string }[]>, []).map((x) => x.user_id);
    if (users.length) {
      const r = await send({ userIds: users, title: b.date === today ? "For your OPD today" : "For your OPD tomorrow", html: `<p>Also bring: ${esc(fresh.join(", "))}.</p><p><a href="/opd">Open OPD</a></p>`, sentBy: actor, batchId: batchIdFor(`opd-bring:${cohortId}:${b.date}:${b.batch}:${fresh.join("|")}`) }).catch(() => null);
      told = r?.created ?? 0;
      if (!r || r.error) console.warn(`opd bring list: students of ${fmtDay(b.date)} not told`);
    }
  }
  return { bring: now_, onlyThisDay: added(now_, row.bring), own: list !== null, told };
}
