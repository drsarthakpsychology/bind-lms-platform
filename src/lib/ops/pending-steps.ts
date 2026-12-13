import "server-only";

/**
 * "Database updates": which of the pending database steps the owner has not
 * pasted yet, found safely on the server. Each step is checked by looking for
 * the tables, columns or row that step adds, with a read that asks for no
 * rows of student data (limit 1, only the probed columns, nothing returned to
 * the caller). Nothing here writes.
 *
 * What a non Super Admin sees: the step's plain name, what it turns on, and
 * whether it is waiting. The file name is added for a Super Admin only. SQL
 * text, table and column names never leave this file.
 */

export type StepState = "applied" | "waiting" | "unknown";

export type PendingStepView = {
  id: string;
  title: string;
  /** What pasting it turns on, in plain words. */
  turnsOn: string;
  state: StepState;
  /** The file in supabase/migrations_pending, for a Super Admin only. */
  file?: string;
};

export type PendingSteps = { checkedAt: string; steps: PendingStepView[]; waiting: number };

/** One thing a step adds: a table with columns, or one row of a table. */
type Probe = { table: string; columns: string } | { table: string; columns: string; eq: [string, string]; needRow: true };

type Step = { id: string; title: string; turnsOn: string; file: string; probes: Probe[] };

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
    probes: [{ table: "assignment_quizzes", columns: "id" }],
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

export async function loadPendingSteps(db: ProbeDb, opts: { superAdmin: boolean; now?: number }): Promise<PendingSteps> {
  const steps = await Promise.all(
    STEPS.map(async (s): Promise<PendingStepView> => {
      const state = combine(await Promise.all(s.probes.map((p) => probeState(db, p))));
      return { id: s.id, title: s.title, turnsOn: s.turnsOn, state, ...(opts.superAdmin ? { file: s.file } : {}) };
    }),
  );
  return { checkedAt: new Date(opts.now ?? Date.now()).toISOString(), steps, waiting: steps.filter((s) => s.state === "waiting").length };
}
