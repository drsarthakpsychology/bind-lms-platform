import "server-only";
import { tableMissing } from "@/lib/app-api/devices";
import { notifyClinic } from "@/lib/notify/clinic";
import { markDue, NOTICE_GRACE_MS, onlineAttendance, type OnlineMarkRow } from "./online";
import type { AttendanceRow, SessionRow } from "./types";

/**
 * Writes held online marks to attendance once their class is over. Used by
 * loadBundle (every clinic view) and by the online actions, so a mark shows as
 * present the first time anyone looks after the class. Quiet before the
 * database step (no marks table: nothing happens). Never imports ./data
 * (loadBundle imports this).
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = { from: (table: string) => any };
type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

/** The online step is not in the database yet (table or column missing). */
export function onlineMissing(e: { code?: string; message?: string } | null | undefined): boolean {
  if (!e) return false;
  return tableMissing(e) || e.code === "42703" || e.code === "PGRST204" || (/clinic_online_|online_mark_id|\bmode\b/.test(e.message ?? "") && /does not exist|schema cache|could not find/i.test(e.message ?? ""));
}

/** Rows, or null when the online step is not there; other errors are thrown. */
export function softOnline<T>(r: Res<T>, fallback: T): T | null {
  if (r.error) {
    if (onlineMissing(r.error)) return null;
    throw Object.assign(new Error(`clinic online: ${r.error.message ?? r.error.code}`), { dbError: r.error });
  }
  return (r.data ?? fallback) as T;
}

/** Every mark of a cohort (or one student in it); null before the database step. */
export async function loadMarks(db: Db, cohortId: string, userId?: string): Promise<OnlineMarkRow[] | null> {
  const out: OnlineMarkRow[] = [];
  for (let from = 0; from < 50_000; from += 1000) {
    let q = db.from("clinic_online_marks").select("*").eq("cohort_id", cohortId);
    if (userId) q = q.eq("user_id", userId);
    const page = softOnline<OnlineMarkRow[]>(await q.order("id").range(from, from + 999), []);
    if (page === null) return null;
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

/** Lists in parts of this many (one claim update and one insert per part). */
const PART = 200;

function parts<T>(list: readonly T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += PART) out.push(list.slice(i, i + PART));
  return out;
}

/** Claims marks not applied yet with this outcome, in one update; answers the ids claimed. */
async function claim(db: Db, ids: readonly string[], outcome: "online" | "in_person", stamp: string): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const got = softOnline<{ id: string }[]>(await db.from("clinic_online_marks").update({ applied_at: stamp, outcome }).in("id", [...ids]).is("applied_at", null).select("id"), []);
  return new Set((got ?? []).map((g) => g.id));
}

/**
 * Applies every due mark in `marks` (class over, not applied yet): an online
 * attendance row when the student has none with a check-in, else the scan in
 * person wins and the mark is closed as "in_person". Marks are claimed first
 * (so two readers at once never write twice), in parts: one claim update per
 * outcome and one insert per part, not round trips per mark. A part whose
 * insert meets a scan made at the same moment is done one by one (the scan
 * wins); a part that fails otherwise is freed for the next reader. Updates
 * `marks` and `att` in place; answers the attendance rows written.
 */
export async function applyDueMarks(db: Db, marks: OnlineMarkRow[], sessionById: ReadonlyMap<string, SessionRow>, att: AttendanceRow[], now: number): Promise<AttendanceRow[]> {
  const due = marks.filter((m) => !m.applied_at && sessionById.has(m.session_id) && markDue(sessionById.get(m.session_id)!, now));
  if (!due.length) return [];
  const stamp = new Date(now).toISOString();
  const key = (sessionId: string, userId: string) => `${sessionId}|${userId}`;
  const attBy = new Map(att.map((a) => [key(a.session_id, a.user_id), a]));
  const written: AttendanceRow[] = [];
  const keep = (row: AttendanceRow) => {
    written.push(row);
    const have = attBy.get(key(row.session_id, row.user_id));
    if (have) Object.assign(have, row);
    else {
      att.push(row);
      attBy.set(key(row.session_id, row.user_id), row);
    }
  };
  const settle = (m: OnlineMarkRow, outcome: OnlineMarkRow["outcome"], applied: string | null) => {
    m.applied_at = applied;
    m.outcome = outcome;
  };

  for (const part of parts(due)) {
    const scanned = part.filter((m) => attBy.get(key(m.session_id, m.user_id))?.in_at);
    const online = part.filter((m) => !attBy.get(key(m.session_id, m.user_id))?.in_at);
    // A scan in person wins: closed with nothing written.
    for (const id of await claim(db, scanned.map((m) => m.id), "in_person", stamp)) settle(scanned.find((m) => m.id === id)!, "in_person", stamp);
    const mine = await claim(db, online.map((m) => m.id), "online", stamp);
    const claimed = online.filter((m) => mine.has(m.id));
    for (const m of claimed) settle(m, "online", stamp);
    // A row with no check-in already there (rare): filled in one by one. The rest: one insert.
    const fill = claimed.filter((m) => attBy.has(key(m.session_id, m.user_id)));
    const fresh = claimed.filter((m) => !attBy.has(key(m.session_id, m.user_id)));
    for (const m of fill) {
      const have = attBy.get(key(m.session_id, m.user_id))!;
      const r = (await db.from("clinic_attendance").update(onlineAttendance(m, sessionById.get(m.session_id)!, stamp)).eq("id", have.id).is("in_at", null).select("*").maybeSingle()) as Res<AttendanceRow>;
      if (r.data) keep(r.data);
      else await closeOrFree(db, m, r.error, settle);
    }
    if (!fresh.length) continue;
    const r = (await db.from("clinic_attendance").insert(fresh.map((m) => onlineAttendance(m, sessionById.get(m.session_id)!, stamp))).select("*")) as Res<AttendanceRow[]>;
    if (!r.error) {
      for (const row of r.data ?? []) keep(row);
      continue;
    }
    if (r.error.code !== "23505") {
      // Not written: free the whole part for the next reader.
      console.error("clinic online apply:", r.error.code, r.error.message);
      await db.from("clinic_online_marks").update({ applied_at: null, outcome: null }).in("id", fresh.map((m) => m.id));
      for (const m of fresh) settle(m, null, null);
      continue;
    }
    // A scan landed at the same moment for one of them: one by one, so only that one loses.
    for (const m of fresh) {
      const one = (await db.from("clinic_attendance").insert(onlineAttendance(m, sessionById.get(m.session_id)!, stamp)).select("*").maybeSingle()) as Res<AttendanceRow>;
      if (one.data) keep(one.data);
      else await closeOrFree(db, m, one.error, settle);
    }
  }
  return written;
}

/** A mark whose row was not written: a scan got there first (closed as in person), or the write failed (freed). */
async function closeOrFree(db: Db, m: OnlineMarkRow, error: Res<unknown>["error"], settle: (m: OnlineMarkRow, outcome: OnlineMarkRow["outcome"], applied: string | null) => void): Promise<void> {
  const scanned = !error || error.code === "23505";
  await db.from("clinic_online_marks").update(scanned ? { outcome: "in_person" } : { applied_at: null, outcome: null }).eq("id", m.id);
  if (scanned) settle(m, "in_person", m.applied_at);
  else {
    settle(m, null, null);
    console.error("clinic online apply:", error?.code, error?.message);
  }
}

/**
 * Marks of a cohort with the due ones applied, for loadBundle. Null before the
 * database step. A failure here never breaks the screen: it answers the marks
 * as they are.
 */
export async function marksForBundle(db: Db, cohortId: string, userId: string | undefined, sessionById: ReadonlyMap<string, SessionRow>, att: AttendanceRow[], now: number): Promise<OnlineMarkRow[] | null> {
  let marks: OnlineMarkRow[] | null;
  try {
    marks = await loadMarks(db, cohortId, userId);
  } catch (e) {
    console.error("clinic online marks:", e instanceof Error ? e.message : e);
    return null;
  }
  if (!marks) return null;
  try {
    await applyDueMarks(db, marks, sessionById, att, now);
    await tellDue(db, marks, sessionById, now);
  } catch (e) {
    console.error("clinic online apply:", e instanceof Error ? e.message : e);
  }
  return marks;
}

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/**
 * Tells each student about online present the admin gave, once it counts (the
 * class is over) and 2 minutes after the action (so an Undo in that time sends
 * nothing). One notice per student per action. Each mark is claimed first, so
 * two readers at once never tell twice. Marks from a request were told at the
 * decision.
 */
export async function tellDue(db: Db, marks: OnlineMarkRow[], sessionById: ReadonlyMap<string, SessionRow>, now: number): Promise<number> {
  const at = (iso: string | null | undefined) => (iso ? Date.parse(iso) : now);
  const due = marks.filter((m) => m.source === "admin" && m.outcome === "online" && m.applied_at && "notified_at" in m && !m.notified_at && Math.max(at(m.applied_at), m.created_at ? Date.parse(m.created_at) : 0) + NOTICE_GRACE_MS <= now);
  if (!due.length) return 0;
  const stamp = new Date(now).toISOString();
  // Claimed in parts (a long id list does not fit one request), then told once per student per action across all parts.
  const mine = new Set<string>();
  for (const part of parts(due)) {
    const got = softOnline<{ id: string }[]>(await db.from("clinic_online_marks").update({ notified_at: stamp }).in("id", part.map((m) => m.id)).is("notified_at", null).select("id"), []);
    if (got === null) return 0;
    for (const g of got) mine.add(g.id);
  }
  if (!mine.size) return 0;
  const groups = new Map<string, OnlineMarkRow[]>();
  for (const m of due) {
    if (!mine.has(m.id)) continue;
    m.notified_at = stamp;
    const k = `${m.user_id}|${m.batch_id ?? ""}`;
    groups.set(k, [...(groups.get(k) ?? []), m]);
  }
  let sent = 0;
  for (const list of groups.values()) {
    const first = sessionById.get(list[0]!.session_id);
    const what = list.length === 1 && first ? `${first.title} on ${fmtDay(first.date)}` : `${list.length} ${list.length === 1 ? "class" : "classes"}`;
    const reason = list[0]!.reason && list.every((m) => m.reason === list[0]!.reason) ? ` ${list[0]!.reason}` : "";
    try {
      sent += await notifyClinic({ userIds: [list[0]!.user_id], title: "Online attendance added", text: `${what}: you are marked present online.${reason}`, sentBy: list[0]!.granted_by });
    } catch (e) {
      // Not told: free these marks so the next read tries again.
      console.error("clinic online notice:", e instanceof Error ? e.message : e);
      for (const part of parts(list)) await db.from("clinic_online_marks").update({ notified_at: null }).in("id", part.map((m) => m.id)).eq("notified_at", stamp);
      for (const m of list) m.notified_at = null;
    }
  }
  return sent;
}
