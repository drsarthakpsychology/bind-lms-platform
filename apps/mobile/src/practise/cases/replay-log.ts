import { prefs } from "@/lib/storage";
import type { InvestigateItem } from "../types";

/** Where a replay's moves are kept on this phone; emptied on sign-out (src/lib/sign-out-clean.ts). */
export const REPLAY_PREFIX = "vibha.replay.";
const MAX_LOG = 160;

export async function readReplayLog(caseId: string): Promise<unknown[]> {
  try {
    const raw = await prefs.get(`${REPLAY_PREFIX}${caseId}`);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.slice(0, MAX_LOG) : [];
  } catch {
    return [];
  }
}

/**
 * Saves and clears of one case's log run one after another, in the order asked, so an older
 * save can never land after "Start again" has cleared the log. A save that was started before
 * a clear (its server reply came back late) is dropped: `epoch` says which round it belongs to.
 */
const queues = new Map<string, Promise<unknown>>();
const epochs = new Map<string, number>();

export function replayEpoch(caseId: string): number {
  return epochs.get(caseId) ?? 0;
}

function enqueue(caseId: string, job: () => Promise<void>): Promise<void> {
  const next = (queues.get(caseId) ?? Promise.resolve()).then(job, job).catch(() => undefined);
  queues.set(caseId, next);
  return next;
}

export function writeReplayLog(caseId: string, log: unknown[], epoch?: number): Promise<void> {
  return enqueue(caseId, async () => {
    if (epoch !== undefined && epoch !== replayEpoch(caseId)) return;
    await prefs.set(`${REPLAY_PREFIX}${caseId}`, JSON.stringify(log.slice(0, MAX_LOG))).catch(() => undefined);
  });
}

export function clearReplayLog(caseId: string): Promise<void> {
  epochs.set(caseId, replayEpoch(caseId) + 1);
  return enqueue(caseId, () => prefs.remove(`${REPLAY_PREFIX}${caseId}`).catch(() => undefined));
}

/** Filter the list by who and where, and to cases with the consultant's path. Pure. */
export function filterCases(cases: InvestigateItem[], q: string, guided: boolean): InvestigateItem[] {
  const term = q.trim().toLowerCase();
  return cases.filter((c) => (!guided || c.guided) && (!term || `${c.who} ${c.setting}`.toLowerCase().includes(term)));
}
