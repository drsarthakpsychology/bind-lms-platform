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

/**
 * Applies every due mark in `marks` (class over, not applied yet): an online
 * attendance row when the student has none with a check-in, else the scan in
 * person wins and the mark is closed as "in_person". Each mark is claimed
 * first, so two readers at once never write it twice. Updates `marks` and
 * `att` in place; answers the attendance rows written.
 */
export async function applyDueMarks(db: Db, marks: OnlineMarkRow[], sessionById: ReadonlyMap<string, SessionRow>, att: AttendanceRow[], now: number): Promise<AttendanceRow[]> {
  const due = marks.filter((m) => !m.applied_at && sessionById.has(m.session_id) && markDue(sessionById.get(m.session_id)!, now));
  if (!due.length) return [];
  const stamp = new Date(now).toISOString();
  const attBy = new Map(att.map((a) => [`${a.session_id}|${a.user_id}`, a]));
  const written: AttendanceRow[] = [];
  for (const m of due) {
    const have = attBy.get(`${m.session_id}|${m.user_id}`);
    const outcome = have?.in_at ? "in_person" : "online";
    const claim = softOnline<{ id: string }[]>(await db.from("clinic_online_marks").update({ applied_at: stamp, outcome }).eq("id", m.id).is("applied_at", null).select("id"), []);
    if (!claim?.length) continue; // another reader took it (or the step is gone)
    m.applied_at = stamp;
    m.outcome = outcome;
    if (outcome === "in_person") continue;
    const row = onlineAttendance(m, sessionById.get(m.session_id)!, stamp);
    let r: Res<AttendanceRow>;
    if (have) r = await db.from("clinic_attendance").update(row).eq("id", have.id).is("in_at", null).select("*").maybeSingle();
    else r = await db.from("clinic_attendance").insert(row).select("*").maybeSingle();
    if (r.error || !r.data) {
      // A scan in person landed at the same moment (it wins), or the write failed: close or free the mark.
      const scanned = r.error?.code === "23505" || (!r.error && !r.data);
      await db.from("clinic_online_marks").update(scanned ? { outcome: "in_person" } : { applied_at: null, outcome: null }).eq("id", m.id);
      m.outcome = scanned ? "in_person" : null;
      if (!scanned) m.applied_at = null;
      if (r.error && !scanned) console.error("clinic online apply:", r.error.code, r.error.message);
      continue;
    }
    written.push(r.data);
    if (have) Object.assign(have, r.data);
    else {
      att.push(r.data);
      attBy.set(`${m.session_id}|${m.user_id}`, r.data);
    }
  }
  return written;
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
  const claimed = softOnline<{ id: string }[]>(await db.from("clinic_online_marks").update({ notified_at: stamp }).in("id", due.map((m) => m.id)).is("notified_at", null).select("id"), []);
  if (!claimed?.length) return 0;
  const mine = new Set(claimed.map((c) => c.id));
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
    const what = list.length === 1 && first ? `${first.title} on ${fmtDay(first.date)}` : `${list.length} classes`;
    const reason = list[0]!.reason && list.every((m) => m.reason === list[0]!.reason) ? ` ${list[0]!.reason}` : "";
    sent += await notifyClinic({ userIds: [list[0]!.user_id], title: "Online attendance added", text: `${what}: you are marked present online.${reason}`, sentBy: list[0]!.granted_by });
  }
  return sent;
}
