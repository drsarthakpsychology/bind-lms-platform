import type { Mutation } from "@tanstack/react-query";

import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { queueWrite, WRITE_KEY, type QueuedWrite } from "@/api/queued";
import { toast } from "@/ds/toast";
import { createStore } from "@/lib/store";
import { clinicKeys } from "./api";

/**
 * How many cases a visit had, written up with no internet: kept on the phone
 * and sent by itself later (also after a restart). Safe to repeat: the server
 * keeps one log per OPD day (an upsert) and answers a repeated key with the
 * first result. Only the count waits like this. Attendance never does: a scan,
 * a mark by the admin and "I was absent" always need the internet.
 */
export const LOG_PATH = "/clinic/opd/logs";
export type WaitingLog = { assignmentId: string; cases: number };

const isLog = (m: Mutation): boolean => m.options.mutationKey?.[0] === WRITE_KEY[0] && (m.state.variables as QueuedWrite | undefined)?.path === LOG_PATH;
const logOf = (m: Mutation): WaitingLog | null => {
  const b = (m.state.variables as QueuedWrite | undefined)?.body as Partial<WaitingLog> | undefined;
  return b?.assignmentId ? { assignmentId: b.assignmentId, cases: Number(b.cases ?? 0) } : null;
};

/** The counts still waiting to be sent, for "Waiting to send". */
const store = createStore<{ list: WaitingLog[] }>({ list: [] });
export const waitingCases = { get: () => store.get().list, use: <S,>(pick: (l: WaitingLog[]) => S): S => store.use((s) => pick(s.list)) };

const read = () => {
  const list = queryClient.getMutationCache().getAll().filter((m) => isLog(m) && m.state.status === "pending").flatMap((m) => logOf(m) ?? []);
  const had = store.get().list;
  if (list.length === had.length && list.every((x, i) => x.assignmentId === had[i]!.assignmentId && x.cases === had[i]!.cases)) return;
  store.set({ list });
};

queryClient.getMutationCache().subscribe((e) => {
  if (!e.mutation || !isLog(e.mutation)) return;
  // After the cache has finished its own change (a screen may be drawing).
  setTimeout(read, 0);
  if (e.type !== "updated") return;
  if (e.action.type === "success") void queryClient.invalidateQueries({ queryKey: clinicKeys.all });
  // The server said no (the day was changed meanwhile): said once, never lost in silence.
  if (e.action.type === "error") toast.show(`Your case count was not saved. ${messageOf(e.action.error)}`, 6000);
});

/** Keep this count and send it when the internet allows. A newer count for the same day takes the place of one still waiting. */
export function queueCaseCount(body: { assignmentId: string; cases: number; note?: string }): void {
  const cache = queryClient.getMutationCache();
  for (const m of cache.getAll()) if (isLog(m) && m.state.isPaused && logOf(m)?.assignmentId === body.assignmentId) cache.remove(m);
  void queueWrite({ method: "POST", path: LOG_PATH, body, scope: `case-count:${body.assignmentId}` }).catch(() => undefined);
}
