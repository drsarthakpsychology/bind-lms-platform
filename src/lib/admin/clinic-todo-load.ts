import "server-only";
import { clinicAdminOverview } from "@/lib/clinic/actions";
import { clinicRoundAdmin } from "@/lib/clinic/round-actions";
import { notTrackedByClock } from "@/lib/clinic/start-reminder";
import { unansweredDoubtCount } from "@/lib/doubts/data";
import { clinicTodo, type ClinicTodoCohort } from "./clinic-todo";

/** At most this many cohorts are read for the Home list (each is one clinic read). */
const MAX_COHORTS = 3;

/**
 * The numbers behind the clinic lines of the admin Home. Uses the same reads
 * as the Clinic screens (so the counts always agree with the list a line
 * opens) and never fails the Home: a read that fails counts as nothing to do.
 */
export async function loadClinicTodo() {
  const now = Date.now();
  const doubtsP = unansweredDoubtCount().catch(() => 0);
  const cohorts: ClinicTodoCohort[] = [];
  try {
    const firstRes = await clinicAdminOverview(null);
    if (firstRes.ok && firstRes.data.cohortId) {
      const ids = [firstRes.data.cohortId, ...firstRes.data.cohorts.map((c) => c.id).filter((id) => id !== firstRes.data.cohortId)].slice(0, MAX_COHORTS);
      const nameOf = new Map(firstRes.data.cohorts.map((c) => [c.id, c.name]));
      const rows = await Promise.all(
        ids.map(async (id, i) => {
          const [ov, round] = await Promise.all([i === 0 ? firstRes : clinicAdminOverview(id), clinicRoundAdmin(id)]);
          if (!ov.ok) return null;
          // The same sessions the Clinic screen's Start banner shows: started by the clock, nobody pressed Start.
          const notStarted = ov.data.sessions.filter((s) => s.date === ov.data.today && s.tracking && notTrackedByClock(s, s.tracking, now)).length;
          const notChosen = round.ok && round.data.ready && round.data.round?.open ? Math.max(0, round.data.answered.total - round.data.answered.count) : 0;
          return { id, name: nameOf.get(id) ?? "Cohort", pendingLeave: ov.data.pendingLeave, notStarted, logsDue: ov.data.logsDue, notChosen } satisfies ClinicTodoCohort;
        }),
      );
      for (const r of rows) if (r) cohorts.push(r);
    }
  } catch {
    // The Home still loads; the clinic lines are simply absent this time.
  }
  return clinicTodo(cohorts, await doubtsP);
}
