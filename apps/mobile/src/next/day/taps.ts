import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { dropUnsent, queueWrite, settled } from "@/api/queued";
import { clinicCalls } from "@/clinic/api";
import { istInstant } from "@/clinic/logic";
import { haptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { dayCalls, dayKeys, readLife, readQuestion, tapId } from "@/next/api/day";
import { changed, type Action } from "@/next/connections";
import { dayNow, tapTime } from "./now";

/**
 * The student's taps. Each shows at once, is sent through today's queue (src/api/queued.ts: it waits without internet
 * and goes by itself, with the time of the tap) and refreshes every place it belongs to. A no from the server puts the
 * screen back and says why. `arrivedAt` empty means: not sent yet.
 */
type Life = W.ClinicOpdDayAnswer;
/** The saved copy may be of another day (nobody was online yet today): then today begins empty. Its times come from the plan. */
const emptyDay = (date: string): W.ClinicOpdDayLife => ({ date, batch: "morning", start: "", end: "", sessionId: null, cancelled: false, reached: null, left: null, notThere: false, late: null, question: null, partners: [] });
const setLife = (date: string, change: (d: W.ClinicOpdDayLife) => W.ClinicOpdDayLife) => queryClient.setQueryData<Life>(dayKeys.life, (old) => (old ? { ...old, day: change(old.day?.date === date ? old.day : emptyDay(date)) } : old));

function send(path: string, body: unknown, action: Action, scope: string, took?: (r: unknown) => void): void {
  void queueWrite({ method: "POST", path, body, scope }).then(
    (r) => {
      took?.(r);
      changed(action);
    },
    (e: unknown) => {
      haptic.warn();
      toast.show(messageOf(e));
      changed(action);
    },
  );
}
const tookLife = (r: unknown) => queryClient.setQueryData<Life>(dayKeys.life, readLife(r));
const mine = (): W.ClinicDayTap => ({ at: tapTime(), arrivedAt: "", undoUntil: new Date(dayNow() + 30 * 60_000).toISOString() });
const day = (date: string, body: Record<string, unknown>, action: Action) => {
  // An older refresh still under way must not put the screen back.
  void queryClient.cancelQueries({ queryKey: dayKeys.life });
  send("/clinic/opd/day", { ...body, date, clientId: tapId(), tappedAt: tapTime() }, action, "opd-day", tookLife);
};

/**
 * "I have left" comes up in the place of "I have reached", under the same finger. Somebody who presses many times
 * because nothing seems to happen must not leave in the moment they came: it counts only after a short rest.
 */
const REST_MS = 1500;
let pressedAt = 0;
export function reached(date: string): void {
  pressedAt = Date.now();
  haptic.success();
  day(date, { action: "reached" }, "opd.reached");
  setLife(date, (d) => ({ ...d, reached: mine(), late: null, notThere: false }));
}
export function left(date: string): void {
  const now = Date.now();
  if (now - pressedAt >= 0 && now - pressedAt < REST_MS) return void (pressedAt = now);
  haptic.success();
  day(date, { action: "left" }, "opd.left");
  setLife(date, (d) => ({ ...d, left: { ...mine(), later: false } }));
}
export function undo(date: string, what: "reached" | "left" | "late"): void {
  haptic.select();
  day(date, { action: "undo", what }, what === "late" ? "opd.late" : what === "left" ? "opd.left" : "opd.reached");
  setLife(date, (d) => (what === "reached" ? { ...d, reached: null, left: null } : { ...d, [what]: null }));
}
/** Goes now or not at all: a late message that arrives late helps nobody. True when it arrived. */
export async function late(date: string, minutes: 10 | 20 | 30): Promise<boolean> {
  if (netStore.get().offline) return false;
  try {
    tookLife(await dayCalls.late(date, minutes, tapTime()));
    changed("opd.late");
    haptic.success();
    return true;
  } catch (e) {
    haptic.warn();
    toast.show(messageOf(e));
    return false;
  }
}
/** The evening question. `null`: I did not go. */
export function whenLeft(date: string, time: string | null): void {
  haptic.success();
  void queryClient.cancelQueries({ queryKey: dayKeys.life });
  send("/clinic/opd/day/left-when", { date, clientId: tapId(), tappedAt: tapTime(), ...(time ? { leftAt: time } : { notThere: true }) }, "opd.whenLeft", "opd-day", tookLife);
  setLife(date, (d) => ({
    ...d,
    notThere: !time,
    left: time ? { at: new Date(istInstant(date, time)).toISOString(), arrivedAt: "", undoUntil: null, later: true } : null,
    question: d.question ? { ...d.question, answer: { leftAt: time, notThere: !time } } : null,
  }));
}
export async function readCancel(date: string): Promise<void> {
  await dayCalls.readCancel(date);
  queryClient.setQueryData(dayKeys.read(date), { ready: true, at: tapTime() });
  haptic.success();
}

/** Leave a session. Before the last 15 minutes with a reason; Kavya sees it once the 5 minutes for Undo are over. */
const leaveScope = (id: string) => `leave-${id}`;
const LEAVE_UNDO_MS = 5 * 60_000;
export function leaveSession(id: string, reason: string | null): void {
  haptic.success();
  const at = tapTime();
  send(`/clinic/sessions/${encodeURIComponent(id)}/leave`, { attemptId: tapId(), tappedAt: at, ...(reason ? { reason } : {}) }, "session.leave", leaveScope(id));
  showMine(id, { state: "done", outAt: at, leaveUndoUntil: new Date(Date.parse(at) + LEAVE_UNDO_MS).toISOString() });
}
/** Pressed by mistake. The server counts the 5 minutes, so this goes now or not at all, never later by itself. */
export async function undoLeave(id: string): Promise<void> {
  // Still on this phone: nobody has heard of it, so it is only thrown away.
  if (!dropUnsent(leaveScope(id))) {
    if (netStore.get().offline) return void (haptic.warn(), toast.show("No internet. Try again as soon as you are online."));
    try {
      // The press itself may be on its way: first that, then this.
      await settled(leaveScope(id));
      const r = await dayCalls.undoLeave(id);
      if (r.outAt) toast.show(r.message);
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
      return changed("session.leave");
    }
  }
  haptic.select();
  showMine(id, { state: "in", outAt: null, leaveUndoUntil: undefined });
  changed("session.leave");
}
/** Today's saved copy says it too, so the card changes before the server has answered. */
function showMine(id: string, mine: { state: string; outAt: string | null; leaveUndoUntil: string | undefined }): void {
  type S = { id: string; mine: { state: string; outAt: string | null } | null };
  // An older refresh still under way must not put the screen back.
  void queryClient.cancelQueries({ queryKey: ["clinic", "today"] });
  queryClient.setQueryData<W.ClinicLeaveInfo>(dayKeys.leave(id), (old) => (old ? { ...old, outAt: mine.outAt, canLeave: !mine.outAt } : old));
  queryClient.setQueriesData<{ sessions?: S[] }>({ queryKey: ["clinic", "today"] }, (old) => (old?.sessions ? { ...old, sessions: old.sessions.map((s) => (s.id === id && s.mine ? { ...s, mine: { ...s.mine, ...mine } } : s)) } : old));
}
export function answerQuestion(id: string, answer: string | null): void {
  haptic.success();
  queryClient.setQueryData(dayKeys.question(id), (old: ReturnType<typeof readQuestion> | undefined) => (old ? { ...old, answer, skipped: answer === null } : old));
  queryClient.setQueryData(dayKeys.open, { v: 1, open: null });
  send(`/clinic/sessions/${encodeURIComponent(id)}/question`, answer === null ? { clientId: tapId(), skip: true } : { clientId: tapId(), answer }, "session.answer", `question-${id}`, (r) => queryClient.setQueryData(dayKeys.question(id), readQuestion(r)));
}
export async function takeBackLeave(id: string): Promise<void> {
  try {
    await clinicCalls.cancelLeave(id);
    haptic.select();
    toast.show("Taken back");
  } catch (e) {
    haptic.warn();
    toast.show(messageOf(e));
  }
  changed("leave.ask");
}
