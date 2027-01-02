import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * "Database updates": which of the pending database steps the owner has not
 * pasted yet, found safely on the server. Each step is checked by looking for
 * the tables, columns or row that step adds, with a read that asks for no
 * rows of student data (limit 1, only the probed columns, nothing returned to
 * the caller). Nothing here writes.
 *
 * What a non Super Admin sees: the step's plain name, what it turns on, and
 * whether it is waiting. The file name, and the SQL to paste, are added for a
 * Super Admin only. SQL text, table and column names never leave this file
 * for anyone else.
 */

export type StepState = "applied" | "waiting" | "unknown";

export type PendingStepView = {
  id: string;
  title: string;
  /** What pasting it turns on, in plain words. */
  turnsOn: string;
  state: StepState;
  /** False: nothing safe to read shows whether it is in, so it always says "Could not check". */
  canCheck: boolean;
  /** A plain line for the owner, when the state needs one. */
  note?: string;
  /** The file in supabase/migrations_pending, for a Super Admin only. */
  file?: string;
  /** The migration's SQL, read from the repo, for a Super Admin only. */
  sql?: string;
  /** Where the file is, shown to a Super Admin when the SQL could not be read here. */
  sqlPath?: string;
};

export type PendingSteps = { checkedAt: string; steps: PendingStepView[]; waiting: number };


/** One thing a step adds: a table with columns, or one row of a table. */
type Probe = { table: string; columns: string } | { table: string; columns: string; eq: [string, string]; needRow: true };

/** A step with no probes changes only rules or functions: it cannot be seen with a plain read. */
type Step = { id: string; title: string; turnsOn: string; file: string; probes: Probe[] };

export const CANNOT_CHECK = "This one cannot be checked from here. Paste the file if it is not done yet.";

export const STEPS: readonly Step[] = [
  {
    id: "attendance",
    title: "Attendance tracking",
    turnsOn: "Start and stop tracking for each session, and on time marks. After it is pasted, students can scan only once tracking is started.",
    file: "2026_12_06_attendance_tracking.sql",
    probes: [
      { table: "clinic_sessions", columns: "tracking_started_at, tracking_stopped_at" },
      { table: "clinic_attendance", columns: "on_time" },
    ],
  },
  {
    id: "opd-teams",
    title: "OPD teams",
    turnsOn: "Morning and evening OPD teams, same day every week requests, and each team's days.",
    file: "2026_12_06_opd_teams.sql",
    probes: [
      { table: "clinic_teams", columns: "id" },
      { table: "clinic_team_members", columns: "team_id" },
      { table: "clinic_day_requests", columns: "id" },
    ],
  },
  {
    id: "lab-work",
    title: "Lab runs",
    turnsOn: "The teacher's lab work page and class totals for lab practicals.",
    file: "2026_12_06_lab_runs.sql",
    probes: [{ table: "lab_runs", columns: "id" }],
  },
  {
    id: "testing-lab",
    title: "Testing Lab switch",
    turnsOn: "Its own row in Features for students. Until then it follows the OSCE switch.",
    file: "2026_12_07_testing_lab_flag.sql",
    probes: [{ table: "feature_flags", columns: "key", eq: ["key", "testing_lab"], needRow: true }],
  },
  {
    id: "lecture-tasks",
    title: "Lecture tasks",
    turnsOn: "Link, quiz and written tasks under a lecture, with redo and resubmit.",
    file: "2026_12_13_lecture_tasks.sql",
    // assignment_quizzes is keyed by assignment_id (it has no id column); is_required is one of the columns the step adds to assignments.
    probes: [
      { table: "assignment_quizzes", columns: "assignment_id" },
      { table: "assignments", columns: "is_required" },
    ],
  },
  {
    id: "skip-dates",
    title: "Removed sessions stay removed",
    turnsOn: "A session you remove never comes back when sessions are made again, and a session with attendance marks cannot be deleted.",
    file: "2026_12_13_clinic_skip_dates.sql",
    probes: [{ table: "clinic_timetable_slots", columns: "skip_dates" }],
  },
  {
    id: "phone-abroad",
    title: "Phone numbers from abroad",
    turnsOn: "Students outside India can save their WhatsApp number with the country code.",
    file: "2026_12_13_mobile_number_international.sql",
    probes: [],
  },
  {
    id: "roll-number-delete",
    title: "Roll number goes with a deleted account",
    turnsOn: "When an account is deleted, its roll number is cleared as the delete page promises.",
    file: "2026_12_13_roll_number_on_delete.sql",
    probes: [],
  },
  {
    id: "roll-number-edit",
    title: "Change a roll number",
    turnsOn: "You can correct a student's roll number from their page.",
    file: "2026_12_23_roll_number_admin_edit.sql",
    probes: [],
  },
  {
    id: "online-attendance",
    title: "Online attendance",
    turnsOn: "Students ask to attend an in-person class online (they watch the recording) and the admin approves; the admin can also mark students online present for past or future classes.",
    file: "2026_12_20_online_attendance.sql",
    probes: [
      { table: "clinic_online_requests", columns: "id" },
      { table: "clinic_online_marks", columns: "id" },
      { table: "clinic_attendance", columns: "mode, online_mark_id" },
    ],
  },
  {
    id: "team-updates",
    title: "Team updates and numbers",
    turnsOn: "Team leads post updates to their team, students reply, and each student chooses whether teammates see their number.",
    file: "2026_12_23_team_updates.sql",
    probes: [
      { table: "clinic_phone_sharing", columns: "user_id" },
      { table: "clinic_team_updates", columns: "id" },
      { table: "clinic_team_replies", columns: "id" },
    ],
  },
  {
    id: "admin-today",
    title: "Your Today in the new app",
    turnsOn: "Things you put off come back on time, and a notice waits ten seconds so Undo can stop it.",
    file: "2026_12_26_admin_today.sql",
    probes: [
      { table: "admin_today_later", columns: "item_key" },
      { table: "notice_holds", columns: "id" },
    ],
  },
  {
    id: "day-life",
    title: "The OPD day and leaving a class",
    turnsOn: "Students can tap reached, left and running late on their OPD day, and leave a class with one tap. Adds a switch, off at first, so OPD present needs accepted papers.",
    file: "2026_12_26_day_life.sql",
    probes: [
      { table: "clinic_day_taps", columns: "day" },
      { table: "clinic_session_leaves", columns: "session_id" },
      { table: "clinic_opd_settings", columns: "opd_papers_first" },
    ],
  },
  {
    id: "opd-remind-once",
    title: "One reminder for each OPD day",
    turnsOn: "The reminder to send the cases of an OPD day goes to a student once, not again and again.",
    file: "2026_12_29_opd_remind_once.sql",
    probes: [{ table: "clinic_opd_assignments", columns: "reminded_at" }],
  },
  {
    id: "task-decisions",
    title: "Every answer to a lecture task is kept",
    turnsOn: "You and the student can read your earlier answers and notes on a lecture task again. Until then only the newest note shows.",
    file: "2027_01_02_task_decisions.sql",
    probes: [{ table: "submission_decisions", columns: "id" }],
  },
  {
    id: "concern-notes",
    title: "Your own notes on a private concern",
    turnsOn: "You write notes on a private concern that only admins see, and close one with a kind line for the student instead of a reply.",
    file: "2027_01_02_concern_notes.sql",
    probes: [
      { table: "doubt_notes", columns: "id" },
      { table: "doubt_closings", columns: "id" },
    ],
  },
  {
    id: "crm",
    title: "Colleges, and where people come from",
    turnsOn: "A list of colleges with the next day to call. For each person: where they came from, the step Visit or trial, and why somebody was lost.",
    file: "2027_01_02_crm.sql",
    probes: [
      { table: "crm_contacts", columns: "came_from, lost_reason, lost_at" },
      { table: "crm_colleges", columns: "id" },
      { table: "crm_college_notes", columns: "id" },
    ],
  },
  {
    id: "day-reached-by-admin",
    title: "Who marked that a student has reached",
    turnsOn: "When an admin marks a student as reached on an OPD day, the page says that an admin did it. Until then only the student can say it.",
    file: "2027_01_02_day_reached_by_admin.sql",
    probes: [{ table: "clinic_day_taps", columns: "reached_mark" }],
  },
  {
    id: "session-recording",
    title: "The recording of a class",
    turnsOn: "On a past class you choose which lecture is its recording. A student who missed it can then press Watch the recording. Until then they see All lectures.",
    file: "2027_01_02_session_recording.sql",
    probes: [{ table: "clinic_sessions", columns: "recording_lesson_id" }],
  },
  {
    id: "server-day",
    title: "Reflections, OPD info and the question after a session",
    turnsOn: "Three answers for each case, what to bring and the way to the room, asking the travel partner, missing papers by themselves, and one question after a session. Every switch starts off.",
    file: "2026_12_26_server_day.sql",
    probes: [
      { table: "clinic_reflections", columns: "id" },
      { table: "clinic_opd_info", columns: "id" },
      { table: "clinic_partner_asks", columns: "id" },
      { table: "clinic_session_questions", columns: "session_id" },
      { table: "clinic_opd_settings", columns: "reflections_on" },
    ],
  },
  {
    id: "live",
    title: "Changes at once, messages for tomorrow and new points",
    turnsOn: "Phones and the website see a change within about 10 seconds. A message can go tomorrow at 9 or ask for \"I have read it\". Sessions get a kind, and joining online works. The new points are counted beside the old ones.",
    file: "2026_12_27_live.sql",
    probes: [
      { table: "live_marks", columns: "scope" },
      { table: "message_schedule", columns: "id" },
      { table: "weekly_points_v2", columns: "week" },
      { table: "clinic_sessions", columns: "sort" },
    ],
  },
  {
    id: "profile-identity",
    title: "Nobody changes their own email address by themselves",
    turnsOn: "A student cannot change the email address on their own account behind your back. Only you can.",
    file: "2026_12_27_profile_identity.sql",
    probes: [{ table: "_migrations_applied", columns: "name", eq: ["name", "2026_12_27_profile_identity.sql"], needRow: true }],
  },
  {
    id: "website-facts",
    title: "Your website, and students' own words",
    turnsOn: "You change the seats, the price, the start and the contact lines of the website yourself, with Undo. Students can be asked for their own words. That switch starts off.",
    file: "2026_12_27_website_facts.sql",
    probes: [
      { table: "site_facts", columns: "key" },
      { table: "student_words", columns: "id" },
    ],
  },
  {
    id: "lecture-files",
    title: "Old video files leave the storage",
    turnsOn: "Video files you replaced, deleted or never finished are removed from the storage every night.",
    file: "2026_12_28_lecture_files.sql",
    probes: [
      { table: "lecture_files", columns: "storage_key" },
    ],
  },
  {
    id: "parent-yes",
    title: "A parent's signed yes",
    turnsOn: "On a student's page you record who was under 18 when joining, and the signed yes of a parent. Those students read in Me what we still need. Nobody is locked out.",
    file: "2026_12_28_parent_yes.sql",
    probes: [
      { table: "parent_age_answers", columns: "user_id" },
      { table: "parent_consents", columns: "id" },
    ],
  },
  {
    id: "site-photos",
    title: "Pictures of your website",
    turnsOn: "You send the pictures of the website as one zip file, and hide one picture or every picture of a person yourself.",
    file: "2026_12_28_site_photos.sql",
    probes: [{ table: "site_photos", columns: "id, people, shown, hidden_at, hidden_for" }],
  },
  {
    id: "mended-later",
    title: "Points for a repaired mistake, from the next day",
    turnsOn: "A question answered wrong gives the points for a repaired mistake only when the right answer comes on a later day.",
    file: "2026_12_27_mended_later.sql",
    probes: [{ table: "answer_weeks", columns: "mended_on" }],
  },
  {
    id: "team-numbers",
    title: "The OPD team sees each other's numbers",
    turnsOn: "Every student sees one page about their number. After that their OPD team can call them. You can hide one person's number.",
    file: "2026_12_27_team_numbers.sql",
    probes: [{ table: "clinic_phone_sharing", columns: "asked_doubt" }],
  },
  {
    id: "leave-backs",
    title: "Pressed Leave and came back",
    turnsOn: "On the list of a session you read when somebody pressed Leave and came back within 5 minutes.",
    file: "2026_12_27_leave_backs.sql",
    probes: [{ table: "clinic_leave_backs", columns: "left_at" }],
  },
];

type DbError = { code?: string; message?: string } | null | undefined;

/** "Not there yet": no such table, or no such column. */
export function isMissing(error: DbError): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  if (code === "42P01" || code === "PGRST205" || code === "42703" || code === "PGRST204") return true;
  return /does not exist|schema cache/i.test(error.message ?? "");
}

type Res = { data: unknown; error: DbError };
type Q = PromiseLike<Res> & { eq: (c: string, v: string) => Q; limit: (n: number) => Q };
/** Only what the checks use, so a stand-in can be handed in by tests. */
export type ProbeDb = { from: (table: string) => { select: (cols: string) => Q } };

async function probeState(db: ProbeDb, p: Probe): Promise<StepState> {
  try {
    let q = db.from(p.table).select(p.columns);
    if ("eq" in p) q = q.eq(p.eq[0], p.eq[1]);
    const { data, error } = await q.limit(1);
    if (isMissing(error)) return "waiting";
    if (error) return "unknown";
    if ("needRow" in p) return Array.isArray(data) && data.length > 0 ? "applied" : "waiting";
    return "applied";
  } catch {
    return "unknown";
  }
}

/** Waiting if any part is missing; unknown if a check failed and nothing is missing. */
export function combine(states: StepState[]): StepState {
  if (states.includes("waiting")) return "waiting";
  if (states.includes("unknown")) return "unknown";
  return "applied";
}

/** The folder the owner's pending migrations live in, shown when the SQL cannot be read from the deploy. */
const MIGRATIONS_DIR = "supabase/migrations_pending";

/** The migration's SQL, read from the repo for a Super Admin only. Null when the file is not reachable (e.g. not in the deploy). */
function readSql(file: string): string | null {
  try {
    return readFileSync(join(process.cwd(), MIGRATIONS_DIR, file), "utf8");
  } catch {
    return null;
  }
}

export async function loadPendingSteps(db: ProbeDb, opts: { superAdmin: boolean; now?: number }): Promise<PendingSteps> {
  const steps = await Promise.all(
    STEPS.map(async (s): Promise<PendingStepView> => {
      const canCheck = s.probes.length > 0;
      const state = canCheck ? combine(await Promise.all(s.probes.map((p) => probeState(db, p)))) : "unknown";
      const note = !canCheck ? CANNOT_CHECK : state === "unknown" ? "The check did not answer just now. Try again in a minute." : undefined;
      const sql = opts.superAdmin ? readSql(s.file) : null;
      return {
        id: s.id,
        title: s.title,
        turnsOn: s.turnsOn,
        state,
        canCheck,
        ...(note ? { note } : {}),
        ...(opts.superAdmin ? { file: s.file, ...(sql ? { sql } : { sqlPath: `${MIGRATIONS_DIR}/${s.file}` }) } : {}),
      };
    }),
  );
  return { checkedAt: new Date(opts.now ?? Date.now()).toISOString(), steps, waiting: steps.filter((s) => s.state === "waiting").length };
}
