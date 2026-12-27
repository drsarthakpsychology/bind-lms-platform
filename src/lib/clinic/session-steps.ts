import "server-only";
import { after } from "next/server";
import type { ClinicLiveAttendance, ClinicSessionSteps } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { toAppTarget } from "@/lib/app-api/target";
import { isEnded } from "@/lib/cohorts/ended";
import { batchIdFor, sendNotifications, type NotifyInput, type NotifyReport } from "@/lib/notify/send";
import { switchOn } from "@/lib/ops/app-settings";
import { isTestCohort } from "@/lib/test-mode/rules";
import { liveAttendance } from "./admin";
import { chunk, fetchAll, must, type Db } from "./data";
import { isOpdKind } from "./scannable";
import { clockAt } from "./scan-flow";
import { localDate } from "./time";
import { toSession } from "./timetable";
import { lateBase, sessionTimes, trackingOf } from "./tracking";
import type { SessionRow } from "./types";

/**
 * What students hear about a session that was started: a sound at the start,
 * a reminder after 10 minutes and one message after 20 to those not in yet.
 * It only tells people: nothing here writes attendance.
 *
 *   - Nothing goes out before HOLD_MS, so a wrong tap that is taken back rings nobody.
 *   - Each step has one fixed key for each session, so it reaches a person once,
 *     whoever sends it (the press itself, the clock, or both at the same moment).
 *   - Not to anyone who is in, on leave, or online for this session, and not to
 *     test batches or batches that ended.
 *   - Off until the switch "session_notices" is on.
 */
export const HOLD_MS = 10_000;
const MIN = 60_000;
/** A clock that comes later than this after the press keeps quiet: "has started" would be old news. */
const START_FRESH = 9 * MIN;
const REMIND = 10 * MIN;
const ASK = 20 * MIN;
const ASK_UNTIL = 45 * MIN;

export type Step = "start" | "remind" | "ask";
export const stepBatch = (sessionId: string, step: Step) => batchIdFor(`session-steps:${sessionId}:${step}`);

/** Which step is due now. Pure. */
export function dueStep(row: SessionRow, now: number): Step | null {
  const t = trackingOf(row);
  if (row.status !== "scheduled" || isOpdKind(row.kind) || !t.startedAt || t.stoppedAt || t.endedAt) return null;
  const s = toSession(row);
  if (now >= sessionTimes(s).endsAt) return null;
  // Counted from the press, or from the planned start when he pressed early.
  const since = now - lateBase(s, t.startedAt);
  if (since >= ASK && since < ASK_UNTIL) return "ask";
  if (since >= REMIND && since < ASK) return "remind";
  const pressed = now - Date.parse(t.startedAt);
  return pressed >= HOLD_MS && pressed < START_FRESH && since < REMIND ? "start" : null;
}

type Row = ClinicLiveAttendance["rows"][number];
const notIn = (rows: readonly Row[]) => rows.filter((r) => !r.inAt && !r.online && !r.onlineHeld && (r.status === "upcoming" || r.status === "absent"));

const words = (row: SessionRow, step: Step): { title: string; text: string } => {
  const how = row.online_link ? "Join, and type the code you see there." : "Scan the code in the room.";
  if (step === "start") return { title: `${row.title} has started`, text: how };
  if (step === "remind") return { title: "You are not in yet", text: `${row.title} is on. ${how}` };
  const start = clockAt(lateBase(toSession(row), null)).replace(/:00/, "");
  return { title: `The session started at ${start}. Are you coming?`, text: `${row.title}. ${how}` };
};
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] as string);

export type StepsReport = { on: boolean; sent: number; errors: string[] };
export type StepsDeps = { db: Db; now: number; notify?: (i: NotifyInput) => Promise<NotifyReport>; /** Only this session (right after the press). */ sessionId?: string; on?: boolean };

export async function runSessionSteps({ db, now, notify = sendNotifications, sessionId, on }: StepsDeps): Promise<StepsReport> {
  if (!(on ?? (await switchOn("session_notices")))) return { on: false, sent: 0, errors: [] };
  const rows = await fetchAll<SessionRow>(() => {
    const q = db.from("clinic_sessions").select("*").eq("date", localDate(now));
    return (sessionId ? q.eq("id", sessionId) : q).order("id");
  });
  const due = rows.flatMap((row) => {
    const step = dueStep(row, now);
    return step ? [{ row, step }] : [];
  });
  if (!due.length) return { on: true, sent: 0, errors: [] };
  // The press itself runs as the admin: in test mode only the test student hears it. The clock leaves test and ended batches out.
  const skip = new Set<string>();
  if (!sessionId)
    for (const ids of chunk([...new Set(due.flatMap((x) => x.row.cohort_ids))])) {
      const list = must(await db.from("cohorts").select("*").in("id", ids), [] as { id: string; name?: string | null; is_test?: boolean | null; status?: string | null; completed_at?: string | null }[]);
      for (const c of list) if (isTestCohort(c) || isEnded(c)) skip.add(c.id);
    }
  let sent = 0;
  const errors: string[] = [];
  for (const { row, step } of due) {
    if (row.cohort_ids.every((c) => skip.has(c))) continue;
    try {
      const to = notIn((await liveAttendance(db, row.id, now)).rows).map((r) => r.userId);
      if (!to.length) continue;
      const w = words(row, step);
      const r = await notify({ userIds: to, title: w.title, html: `<p>${esc(w.text)}</p><p><a href="/clinic">Open it</a></p>`, sentBy: null, batchId: stepBatch(row.id, step), pushExtra: { target: toAppTarget("/clinic") } });
      sent += r.created;
      if (r.error && r.created === 0 && !/Pick at least one/.test(r.error)) errors.push(`${row.id} ${step}: ${r.error}`);
    } catch (e) {
      errors.push(`${row.id} ${step}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { on: true, sent, errors };
}

/** Right after Start: waits HOLD_MS, looks again whether it still runs, then tells. The clock is the spare. */
export function tellAfterStart(db: Db, sessionId: string): void {
  const run = async () => {
    if (!(await switchOn("session_notices"))) return;
    await new Promise((r) => setTimeout(r, HOLD_MS + 500));
    const r = await runSessionSteps({ db, now: Date.now(), sessionId });
    if (r.errors.length) console.warn("session start notice:", r.errors.join(" | "));
  };
  try {
    after(() => run().catch((e: unknown) => console.warn("session start notice failed:", e instanceof Error ? e.message : e)));
  } catch {
    // Outside a request (tests, scripts) there is nothing to wait in; the clock tells them.
  }
}

/** How many were told, step by step, and the names. Null for an OPD, or before anything was started. */
export async function stepsOf(db: Db, live: ClinicLiveAttendance, now: number): Promise<ClinicSessionSteps | undefined> {
  const t = live.tracking;
  if (isOpdKind(live.session.kind) || !t?.startedAt) return undefined;
  const id = live.session.id;
  const batch: Record<Step, string> = { start: stepBatch(id, "start"), remind: stepBatch(id, "remind"), ask: stepBatch(id, "ask") };
  const [on, r] = await Promise.all([switchOn("session_notices"), db.from("notifications").select("batch_id").in("batch_id", Object.values(batch)).limit(1000) as Promise<{ data: { batch_id: string }[] | null }>]);
  const count = (s: Step) => (r.data ?? []).filter((x) => x.batch_id === batch[s]).length;
  const told = count("start");
  const until = Date.parse(t.startedAt) + HOLD_MS;
  return {
    on,
    undoUntil: !t.endedAt && !told && now < until && !live.rows.some((x) => x.inAt) ? new Date(until).toISOString() : null,
    told,
    reminded: count("remind"),
    asked: count("ask"),
    notIn: notIn(live.rows).map((x) => ({ userId: x.userId, name: x.name })),
  };
}

export async function withSteps(db: Db, live: ClinicLiveAttendance, now: number): Promise<ClinicLiveAttendance> {
  const steps = await stepsOf(db, live, now).catch(() => undefined);
  return steps ? { ...live, steps } : live;
}

/** Start pressed by mistake: back to not started, while nobody came in and nobody was told. */
export async function undoStart(db: Db, row: SessionRow): Promise<void> {
  const t = trackingOf(row);
  if (!t.startedAt) return;
  if (t.endedAt) throw new ApiFail("conflict", "This session has ended.", { reason: "ended" });
  const [marks, told] = await Promise.all([
    db.from("clinic_attendance").select("id").eq("session_id", row.id).not("in_at", "is", null).limit(1),
    db.from("notifications").select("id").eq("batch_id", stepBatch(row.id, "start")).limit(1),
  ]);
  if (must(marks, [] as { id: string }[]).length) throw new ApiFail("conflict", "Someone is already in. Press Stop instead.", { reason: "someone_in" });
  if ((told.data ?? []).length) throw new ApiFail("conflict", "Students already got a notice. Press Stop instead.", { reason: "told" });
  must(await db.from("clinic_sessions").update({ tracking_started_at: null, tracking_started_by: null, tracking_stopped_at: null, tracking_stopped_by: null }).eq("id", row.id).eq("tracking_started_at", t.startedAt), null);
}

