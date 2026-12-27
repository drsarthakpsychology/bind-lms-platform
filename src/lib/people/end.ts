import "server-only";
import { audit } from "@/lib/auth/audit";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { isEnded } from "@/lib/cohorts/ended";
import { batchKey } from "./visible";
import { isTestCohort } from "@/lib/test-mode/rules";
import { rememberStatus } from "@/lib/cohorts/reopen";
import { deleteAccount, type Outcome, type RemovalDb } from "./removal";
import { confirmWord, nameMatches, REFUSE, removalOf, type Actor } from "./removal-rules";

/**
 * Ending a batch for good ("End and delete everything for good") and the
 * counts shown before a batch or a student is deleted. Ending with the
 * records kept is not here: for a batch it is completeCohort (Reopen undoes
 * it), for a student removeAccess (Restore undoes it).
 *
 * How the delete runs, so stopping half way is safe:
 *  1. The batch is marked ended first, so from that moment it is in no list.
 *  2. Its students, a few at a time. A student who is only in this batch is
 *     deleted completely (deleteAccount). One who is also in another batch,
 *     and staff, keep their account; what they did in THIS batch goes with it.
 *     So nothing starts while any of them (or a student who moved on to
 *     another batch) has attendance or cases here, unless the admin ticked
 *     that those go too (`eraseStaying`). Their rows are never moved.
 *  3. When nobody is left, the batch's own rows and files go, the batch last.
 * Every step can run again: what is gone is not found, what is left is. The
 * answer says how many are left, and the screen calls again until it is 0.
 * Failing files keep their rows, so a second run still finds them.
 */

type Err = { code?: string; message?: string } | null;
type Row = Record<string, unknown>;
type Res<T = Row[]> = { data: T | null; error: Err };
type Cohort = { id: string; name?: string | null; status?: string | null; is_test?: boolean | null; completed_at?: string | null };
type Who = Actor & { email?: string | null };

const gone = (e: Err) => Boolean(e) && (/^(42P01|42703|PGRST205|PGRST204)$/.test(e!.code ?? "") || /does not exist|could not find the (table|'.*' column)|schema cache/i.test(e!.message ?? ""));

/** Rows that belong to a batch but that no database rule removes with it. */
export const LOOSE_BATCH_ROWS: readonly { table: string; clear?: boolean }[] = [
  { table: "module_access" },
  // A lab run is the student's own work: it stays with a student who stays, without the batch.
  { table: "lab_runs", clear: true },
];

/** Every table that holds a batch's rows and goes with it (the database removes them with the batch; removed here first so nothing depends on that). Order matters: marks before sessions, members last. */
export const BATCH_TABLES = [
  "clinic_online_marks", "clinic_online_requests", "clinic_online_batches", "clinic_reflections", "clinic_partner_asks", "clinic_paper_waits", "clinic_opd_day_info", "clinic_case_papers", "clinic_case_records", "clinic_case_logs", "clinic_case_extras", "clinic_case_quotas",
  "clinic_day_requests", "clinic_day_notes", "clinic_leave_requests", "clinic_leave_allowance_log", "clinic_leave_allowances", "clinic_opd_email_sends", "clinic_opd_email_settings",
  "clinic_opd_extra_interests", "clinic_opd_extras", "clinic_opd_pairs", "clinic_opd_away", "clinic_opd_away_ranges", "clinic_opd_round_prefs", "clinic_opd_prefs", "clinic_opd_rounds", "clinic_opd_runs",
  "clinic_opd_assignments", "clinic_opd_student_staff", "clinic_opd_students", "clinic_opd_start_rules", "clinic_team_members", "clinic_teams", "clinic_opd_settings", "clinic_opd_events",
  "lesson_cohorts", "staff_permissions", "cohort_members",
] as const;

async function loadCohort(db: RemovalDb, id: string): Promise<Cohort | null> {
  const r: Res<Cohort> = await db.from("cohorts").select("*").eq("id", id).maybeSingle();
  if (r.error) throw new Error("cohort not read");
  return r.data;
}

type Member = { user_id: string; elsewhere: boolean; staff: boolean; gone: boolean; name: string | null; email: string | null };

/** The batch's people, with who is also in another real batch (they stay). Throws when it cannot be read: a guess could delete someone who should stay. */
async function membersOf(db: RemovalDb, cohortId: string): Promise<Member[]> {
  const mine = await allRows<{ user_id: string }>(() => db.from("cohort_members").select("user_id").eq("cohort_id", cohortId).order("user_id"));
  if (mine.error || !mine.data) throw new Error("members not read");
  const ids = mine.data.map((m) => m.user_id);
  if (!ids.length) return [];
  const [all, people, cohorts] = await Promise.all([
    allRowsIn<{ user_id: string; cohort_id: string }>(ids, (c) => db.from("cohort_members").select("user_id, cohort_id").in("user_id", c).order("user_id").order("cohort_id")),
    allRowsIn<Row & { id: string }>(ids, (c) => db.from("profiles").select("*").in("id", c).order("id")),
    allRows<Cohort>(() => db.from("cohorts").select("*").order("id")),
  ]);
  if (all.error || people.error || cohorts.error || !all.data || !people.data || !cohorts.data) throw new Error("members not read");
  const real = new Set(cohorts.data.filter((c) => !isTestCohort(c)).map((c) => c.id));
  const other = new Set(all.data.filter((m) => m.cohort_id !== cohortId && real.has(m.cohort_id)).map((m) => m.user_id));
  const by = new Map(people.data.map((p) => [p.id, p]));
  return ids.map((id) => {
    const p = by.get(id);
    return {
      user_id: id,
      elsewhere: other.has(id),
      // Never a guess: someone whose profile did not come back is not deleted, only taken out.
      staff: !p || (p.role !== "student" && p.role !== "alumni"),
      gone: Boolean(p) && removalOf(p as never) === "deleted",
      name: (p?.name as string | null) ?? null,
      email: (p?.email as string | null) ?? null,
    };
  });
}

/* ------------------------------------------------------------- the counts */

export type EndCount = { label: string; n: number };
/** Someone whose account stays but whose records in this batch would be erased with it. */
export type Staying = { id: string; name: string; attendance: number; cases: number; logs: number; papers: number };
export type EndPreview = {
  /** What to type. */
  word: string;
  /** Students deleted completely, and people only taken out of the batch. */
  students: number;
  stay: number;
  counts: EndCount[];
  /** Batches only: whose records would be lost although they stay. Not empty: the delete needs its own tick. */
  staying?: Staying[];
};

/** What is counted, in the order shown. Each group adds up its tables. */
const COUNTED: readonly { label: string; tables: readonly string[]; col?: string; batch?: boolean }[] = [
  { label: "Certificates", tables: ["credentials"] },
  { label: "Attendance marks", tables: ["clinic_attendance"] },
  { label: "OPD days", tables: ["clinic_opd_assignments"], batch: true },
  { label: "Case records", tables: ["clinic_case_records"], batch: true },
  { label: "Case logs", tables: ["clinic_case_logs"], batch: true },
  { label: "Case papers", tables: ["clinic_case_papers"], batch: true },
  { label: "Leave and online requests", tables: ["clinic_leave_requests", "clinic_online_requests", "clinic_opd_away_ranges"], batch: true },
  { label: "Assignments handed in", tables: ["submissions"] },
  { label: "Tests and answers", tables: ["quiz_attempts", "osce_attempts", "mse_attempts", "formulation_attempts", "prep_answers", "answer_history"] },
  { label: "Notes, bookmarks and journal", tables: ["library_notes", "study_marks", "journal_entries"] },
  { label: "Doubts and replies", tables: ["doubts", "doubt_replies"] },
];

async function countIn(db: RemovalDb, table: string, col: string, ids: readonly string[], more?: (q: never) => unknown): Promise<number> {
  let n = 0;
  for (let i = 0; i < ids.length; i += 100) {
    const q = db.from(table).select("*", { count: "exact", head: true }).in(col, ids.slice(i, i + 100));
    const r = (await (more ? more(q as never) : q)) as { count?: number | null; error: Err };
    if (r.error) {
      if (gone(r.error)) return 0;
      throw new Error(`${table} not counted`);
    }
    n += r.count ?? 0;
  }
  return n;
}

/** Rows of this batch in one table that belong to anyone who is not deleted with it. */
async function restOfBatch(db: RemovalDb, table: string, cohortId: string, deleted: readonly string[]): Promise<number> {
  const r = (await db.from(table).select("*", { count: "exact", head: true }).eq("cohort_id", cohortId)) as { count?: number | null; error: Err };
  if (r.error) {
    if (gone(r.error)) return 0;
    throw new Error(`${table} not counted`);
  }
  const theirs = await countIn(db, table, "user_id", deleted, ((q: { eq: (c: string, v: string) => unknown }) => q.eq("cohort_id", cohortId)) as never);
  return Math.max(0, (r.count ?? 0) - theirs);
}

/**
 * Everyone not deleted with the batch who has attendance, cases, logs or
 * papers in it. Found from the rows, not from the members, so a student who
 * already moved to another batch is found too. Throws when it cannot be read.
 */
async function stayingIn(db: RemovalDb, cohortId: string, leaving: readonly string[]): Promise<Staying[]> {
  type Mark = { user_id: string | null };
  const out = new Set(leaving);
  const by = new Map<string, Staying>();
  const add = (key: "attendance" | "cases" | "logs" | "papers", rows: readonly Mark[]) => {
    for (const { user_id: id } of rows) {
      if (!id || out.has(id)) continue;
      const s = by.get(id) ?? { id, name: "No name", attendance: 0, cases: 0, logs: 0, papers: 0 };
      s[key]++;
      by.set(id, s);
    }
  };
  const read = async (table: string, run: () => PromiseLike<{ data: Mark[] | null; error: unknown }>): Promise<Mark[]> => {
    const r = await run();
    if (r.error && !gone(r.error as Err)) throw new Error(`${table} not read`);
    return r.error ? [] : (r.data ?? []);
  };
  // Marks of sessions shared with another batch stay with that batch.
  const sessions = (await batchDays(db, cohortId)).filter((d) => d.table === "clinic_sessions" && d.ids.every((x) => x === cohortId)).map((d) => d.id);
  add("attendance", await read("clinic_attendance", () => allRowsIn<Mark>(sessions, (c) => db.from("clinic_attendance").select("id, user_id").in("session_id", c).order("id"))));
  for (const [key, table] of [["cases", "clinic_case_records"], ["logs", "clinic_case_logs"], ["papers", "clinic_case_papers"]] as const) add(key, await read(table, () => allRows<Mark>(() => db.from(table).select("id, user_id").eq("cohort_id", cohortId).order("id"))));
  if (!by.size) return [];
  const people = await allRowsIn<Row & { id: string }>([...by.keys()], (c) => db.from("profiles").select("*").in("id", c).order("id"));
  if (people.error || !people.data) throw new Error("people not read");
  for (const p of people.data) {
    // Leftovers of an account that is already deleted belong to nobody.
    if (removalOf(p as never) === "deleted") by.delete(p.id);
    else by.get(p.id)!.name = confirmWord(p as never) || "No name";
  }
  return [...by.values()].sort((a, b) => a.name.localeCompare(b.name));
}

async function counts(db: RemovalDb, deleted: readonly string[], cohort: { id: string } | null, staying: readonly Staying[]): Promise<EndCount[]> {
  const out = await Promise.all(
    COUNTED.map(async (g) => {
      const each = await Promise.all(
        g.tables.map(async (t) => {
          const issued = t === "credentials" ? (q: { eq: (c: string, v: string) => { eq: (c: string, v: string) => unknown } }) => q.eq("type", "certificate").eq("status", "issued") : undefined;
          const theirs = await countIn(db, t, g.col ?? "user_id", deleted, issued as never);
          // Rows of this batch that belong to people who stay go with the batch too.
          const more = !cohort ? 0 : t === "clinic_attendance" ? staying.reduce((n, s) => n + s.attendance, 0) : g.batch ? await restOfBatch(db, t, cohort.id, deleted) : 0;
          return theirs + more;
        }),
      );
      return { label: g.label, n: each.reduce((a, b) => a + b, 0) };
    }),
  );
  return out.filter((c) => c.n > 0);
}

/** What "delete everything" would remove for a batch. Reads only. */
export async function previewBatchDelete(db: RemovalDb, actor: Who, cohortId: string): Promise<EndPreview | { error: string }> {
  if (actor.role !== "admin") return { error: REFUSE.notAllowed };
  const c = await loadCohort(db, cohortId);
  if (!c || isTestCohort(c)) return { error: "That batch could not be found." };
  const people = (await membersOf(db, cohortId)).filter((m) => !m.gone);
  const deleted = people.filter((m) => !m.elsewhere && !m.staff).map((m) => m.user_id);
  const staying = await stayingIn(db, cohortId, deleted);
  const list = await counts(db, deleted, c, staying);
  const sessions = (await batchDays(db, cohortId)).filter((s) => s.table === "clinic_sessions" && s.ids.length === 1).length;
  return { word: String(c.name ?? "").trim(), students: deleted.length, stay: people.length - deleted.length, staying, counts: sessions ? [...list, { label: "Class and OPD sessions", n: sessions }] : list };
}

/** What "delete everything" would remove for one student. Reads only. */
export async function previewStudentDelete(db: RemovalDb, actor: Who, userId: string): Promise<EndPreview | { error: string }> {
  if (actor.role !== "admin") return { error: REFUSE.notAllowed };
  const r: Res<Row> = await db.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (r.error) throw new Error("person not read");
  if (!r.data) return { error: REFUSE.notFound };
  return { word: confirmWord(r.data as never), students: 1, stay: 0, counts: await counts(db, [userId], null, []) };
}

/* ------------------------------------------------------------- the delete */

type Day = { table: "clinic_sessions" | "clinic_timetable_slots"; id: string; ids: string[] };

/** Sessions and timetable rows of a batch, with every batch each is for. */
async function batchDays(db: RemovalDb, cohortId: string): Promise<Day[]> {
  const out: Day[] = [];
  for (const table of ["clinic_sessions", "clinic_timetable_slots"] as const) {
    const r = await allRows<{ id: string; cohort_ids: string[] | null }>(() => db.from(table).select("id, cohort_ids").contains("cohort_ids", [cohortId]).order("id"));
    if (r.error) {
      if (gone(r.error as Err)) continue;
      throw new Error(`${table} not read`);
    }
    for (const x of r.data ?? []) out.push({ table, id: x.id, ids: x.cohort_ids ?? [] });
  }
  return out;
}

export type BatchDeleteResult = { error: string | null; /** Students still to go; 0 when everything is gone. */ left: number; done: boolean; /** Some of it could not be removed: press Delete again. */ warning?: string };

export const BATCH_WARNING = "Some of it could not be deleted just now. The batch stays ended and hidden. Press Delete again to finish.";

export type BatchDeleteOptions = {
  now?: Date;
  /** Stop starting new people after this time (ms). The answer then says how many are left. */
  until?: number;
  /** The admin ticked that the attendance and cases of people who stay are erased too. */
  eraseStaying?: boolean;
  deletePaperFile?: (key: string) => Promise<unknown>;
  deleteCertificateFile?: (key: string) => Promise<unknown>;
};

const AT_ONCE = 4;

/** "End and delete everything for good" for a batch. Super Admin, the batch's name typed. Call again while `left` is not 0. */
export async function deleteBatch(db: RemovalDb, actor: Who, cohortId: string, typedName: string, opts: BatchDeleteOptions = {}): Promise<BatchDeleteResult> {
  const no = (error: string): BatchDeleteResult => ({ error, left: 0, done: false });
  if (actor.role !== "admin") return no(REFUSE.notAllowed);
  let cohort: Cohort | null;
  let people: Member[];
  try {
    cohort = await loadCohort(db, cohortId);
    if (!cohort || isTestCohort(cohort)) return no("That batch could not be found.");
    if (!nameMatches(typedName, { name: cohort.name ?? "", email: null })) return no(REFUSE.nameMismatch);
    people = await membersOf(db, cohortId);
    if (opts.eraseStaying !== true) {
      const staying = await stayingIn(db, cohortId, people.filter((m) => !m.elsewhere && !m.staff).map((m) => m.user_id));
      if (staying.length) return no(REFUSE.stayingRecords);
    }
  } catch (e) {
    console.error("batch delete:", e instanceof Error ? e.message : e);
    return no("Could not read the batch. Nothing was changed. Try again.");
  }
  const at = (opts.now ?? new Date()).toISOString();

  // 1. Ended first: from here on it is in no list, whatever happens next.
  const [wasStatus, wasEnded] = [cohort.status, isEnded(cohort)];
  if (cohort.status !== "ended" || ("completed_at" in cohort && !cohort.completed_at)) {
    const patch: Row = { status: "ended", ...("completed_at" in cohort ? { completed_at: at, completed_by: actor.id } : {}) };
    const r: Res = await db.from("cohorts").update(patch).eq("id", cohortId);
    if (r.error) return no("Could not end the batch. Nothing was deleted. Try again.");
    if (!wasEnded) await rememberStatus(db, cohortId, wasStatus, actor.id);
  }

  // 2. Its people, a few at a time. Those only in this batch go completely; an unfinished one stays in the batch for the next run.
  const mine = people.filter((m) => !m.elsewhere && !m.staff);
  const failed: string[] = [];
  let next = 0;
  const work = async () => {
    while (next < mine.length) {
      if (opts.until && Date.now() > opts.until) return;
      const m = mine[next++]!;
      let r: Outcome;
      try {
        r = await deleteAccount(db, actor, m.user_id, confirmWord(m), { now: opts.now, keepCertificates: false, placeLast: true, deletePaperFile: opts.deletePaperFile, deleteCertificateFile: opts.deleteCertificateFile });
      } catch (e) {
        r = { error: e instanceof Error ? e.message : String(e) };
      }
      // A finished delete already took them out of the batch. One already deleted before is only taken out.
      if (r.error === REFUSE.alreadyDeleted) await db.from("cohort_members").delete().eq("user_id", m.user_id).eq("cohort_id", cohortId);
      else if (r.error || r.warning) {
        failed.push(m.user_id);
        console.error("batch delete: a student was not finished:", m.user_id, r.error ?? r.warning);
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  const left = mine.length - next + failed.length;
  if (next < mine.length) return { error: null, left, done: false };
  // An unfinished one is still in the batch (placeLast), hidden everywhere, and found by the next run.
  if (failed.length) return { error: null, left, done: false, warning: BATCH_WARNING };

  // 3. The batch's own files and rows, the batch last.
  const broken = await deleteBatchRows(db, cohortId, opts.deletePaperFile);
  await audit(db as never, { action: broken.length ? "cohort.delete_unfinished" : "cohort.deleted", targetType: "cohort", targetId: cohortId, details: { students: mine.length, takenOut: people.length - mine.length, ...(broken.length ? { unfinished: broken } : {}) }, actor: { id: actor.id, email: actor.email ?? null } });
  return broken.length ? { error: null, left: 0, done: false, warning: BATCH_WARNING } : { error: null, left: 0, done: true };
}

async function deleteBatchRows(db: RemovalDb, cohortId: string, removeFile?: (key: string) => Promise<unknown>): Promise<string[]> {
  const broken: string[] = [];
  const step = async (what: string, run: () => PromiseLike<{ error: Err }>) => {
    try {
      const { error } = await run();
      if (error && !gone(error)) throw new Error(error.message ?? error.code);
    } catch (e) {
      console.error(`batch delete: ${what}:`, e instanceof Error ? e.message : e);
      broken.push(what);
    }
  };

  // Files behind case papers of people who stay (the rows hold the only address of the file).
  let papersGone = true;
  const papers = await allRows<{ r2_key: string | null }>(() => db.from("clinic_case_papers").select("id, r2_key").eq("cohort_id", cohortId).order("id"));
  if (papers.error && !gone(papers.error as Err)) papersGone = false;
  else {
    try {
      const keys = [...new Set((papers.data ?? []).map((p) => p.r2_key).filter((k): k is string => Boolean(k)))];
      const store = keys.length && !removeFile ? (await import("@/lib/clinic/papers/storage")).paperStore() : null;
      for (const k of keys) await (removeFile ? removeFile(k) : store!.remove(k));
    } catch (e) {
      console.error("batch delete: case paper files:", e instanceof Error ? e.message : e);
      papersGone = false;
    }
  }
  if (!papersGone) return ["case paper files"];

  // Sessions and timetable rows: those only for this batch go (marks first), shared ones just lose this batch.
  let days: Day[];
  try {
    days = await batchDays(db, cohortId);
  } catch {
    return ["sessions"];
  }
  const only = days.filter((d) => d.ids.every((x) => x === cohortId));
  const ids = only.filter((d) => d.table === "clinic_sessions").map((d) => d.id);
  for (let i = 0; i < ids.length; i += 100) {
    const part = ids.slice(i, i + 100);
    for (const t of ["clinic_attendance", "clinic_attendance_removed", "clinic_online_marks", "clinic_online_requests", "clinic_session_secrets"]) await step(t, () => db.from(t).delete().in("session_id", part));
    await step("clinic_sessions", () => db.from("clinic_sessions").delete().in("id", part));
  }
  const slots = only.filter((d) => d.table === "clinic_timetable_slots").map((d) => d.id);
  for (let i = 0; i < slots.length; i += 100) await step("clinic_timetable_slots", () => db.from("clinic_timetable_slots").delete().in("id", slots.slice(i, i + 100)));
  for (const d of days.filter((x) => !only.includes(x))) await step(d.table, () => db.from(d.table).update({ cohort_ids: d.ids.filter((x) => x !== cohortId) }).eq("id", d.id));

  for (const l of LOOSE_BATCH_ROWS) await step(l.table, () => (l.clear ? db.from(l.table).update({ cohort_id: null }).eq("cohort_id", cohortId) : db.from(l.table).delete().eq("cohort_id", cohortId)));
  // Certificates and doubts of people who stay are theirs: only the link to the batch goes.
  for (const t of ["credentials", "doubts"]) await step(t, () => db.from(t).update({ cohort_id: null }).eq("cohort_id", cohortId));
  await step("batch setting", () => db.from("feature_flags").delete().eq("key", batchKey(cohortId)));
  if (broken.length) return broken;
  for (const t of BATCH_TABLES) await step(t, () => db.from(t).delete().eq("cohort_id", cohortId));
  if (broken.length) return broken;
  await step("the batch", () => db.from("cohorts").delete().eq("id", cohortId));
  return broken;
}

/** A batch on the "End" page. */
export type EndBatch = { id: string; name: string; ended: boolean; endedAt: string | null; people: number };

/** Every real batch, running ones first, ended ones newest first. */
export async function loadEndBatches(db: RemovalDb): Promise<EndBatch[]> {
  const [cohorts, members] = await Promise.all([allRows<Cohort & { reopened_at?: string | null }>(() => db.from("cohorts").select("*").order("id")), allRows<{ cohort_id: string }>(() => db.from("cohort_members").select("cohort_id, user_id").order("cohort_id").order("user_id"))]);
  const n = new Map<string, number>();
  for (const m of members.data ?? []) n.set(m.cohort_id, (n.get(m.cohort_id) ?? 0) + 1);
  return (cohorts.data ?? [])
    .filter((c) => !isTestCohort(c))
    .map((c) => ({ id: c.id, name: String(c.name ?? "Batch"), ended: isEnded(c), endedAt: isEnded(c) ? (c.completed_at ?? null) : null, people: n.get(c.id) ?? 0 }))
    .sort((a, b) => Number(a.ended) - Number(b.ended) || String(b.endedAt ?? "").localeCompare(String(a.endedAt ?? "")) || a.name.localeCompare(b.name));
}
