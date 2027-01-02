/** A waiting write, as src/api/queued.ts keeps it. Written here again so the server's tests can read this file. */
type Kept = { method: "POST" | "PUT" | "DELETE"; path: string; body?: unknown; key?: string; maybe?: boolean };

/**
 * Which writes may be sent again after a restart when they may have arrived already: the app was closed before the
 * answer came. Only those that the server keeps once, each with the place that does it. Every other one is not sent
 * again; the person is asked to look (src/next/frame/late-no.ts). A write that surely never left the phone is always sent.
 * Every write that can wait on the phone stands in one of the two groups here (a test and a check in queueWrite see to it).
 */
type Rule = { method: Kept["method"]; path: RegExp; /** The body must carry its own name. */ named?: "clientId" | "attemptId"; /** Only once the server says so (`writesOnce` of GET /config). */ says?: OnceName; /** Harmless again only on the day it was made (India). */ today?: boolean; /** At any age: the server keeps it once by the row itself, or a second copy harms less than a lost one. */ always?: boolean };
export type OnceName = "lab" | "competency" | "read-all" | "online";
export const RESEND: readonly Rule[] = [
  // The row's id is made from the key: askDoubt, fixedId (app/(dashboard)/doubts/actions.ts).
  { method: "POST", path: /^\/doubts$/, always: true },
  // Each tap's name is kept on the row of the day: change() (lib/clinic/day-life.ts).
  { method: "POST", path: /^\/clinic\/opd\/day(\/left-when)?$/, named: "clientId" },
  // attempt_id and out_attempt: leaveSession (lib/clinic/session-leave.ts).
  { method: "POST", path: /^\/clinic\/sessions\/[^/]+\/leave$/, named: "attemptId" },
  // One row for each student and session, client_id: answerSessionQuestion (lib/clinic/session-question.ts).
  { method: "POST", path: /^\/clinic\/sessions\/[^/]+\/question$/, named: "clientId" },
  // One row for each case, client_id: saveReflection (lib/clinic/reflections.ts).
  { method: "PUT", path: /^\/clinic\/reflections$/, named: "clientId" },
  // The row's id is made from clientId: leaveRequestId, insertLeaveOnce (lib/clinic/student.ts).
  { method: "POST", path: /^\/clinic\/leave(\/early)?$/, named: "clientId" },
  // Each change carries its time and the newest wins: pushMarks (lib/study/marks-actions.ts).
  { method: "PUT", path: /^\/study\/marks$/ },
  // once(): app/api/app/v1/admin/doubts/[id]/reply and reply-many.
  { method: "POST", path: /^\/admin\/doubts\/(reply-many|[^/]+\/reply)$/ },
  // once(): app/api/app/v1/admin/doubts/[id]/notes.
  { method: "POST", path: /^\/admin\/doubts\/[^/]+\/notes$/ },
  // once(), on servers that say so: lab/[id]/run, check, reflect, casebook/[id]/done, practice/competency.
  { method: "POST", path: /^\/(lab\/[^/]+\/(run|check|reflect)|casebook\/[^/]+\/done)$/, says: "lab" },
  { method: "POST", path: /^\/practise\/records\/competency$/, says: "competency" },
  // client_id, unique for each student: insertOnce (lib/save/once.ts:55) in practice/quiz:44, osce:76, mse:99, formulation:92 (attempt/route.ts).
  { method: "POST", path: /^\/practise\/records\/(quiz|osce|mse|formulation)$/, always: true },
  // One row for each student and item, written over: practice/sct/attempt/route.ts, onConflict "item_id,user_id".
  { method: "POST", path: /^\/practise\/records\/judgment$/, always: true },
  // The same day counts once: practice/clinic/complete/route.ts, sameDay.
  { method: "POST", path: /^\/practise\/records\/clinic$/, today: true },
  // The same step written over the same row: saveProgress (lib/cases/progress-server.ts:49).
  { method: "POST", path: /^\/play\/cases\/mark$/ },
  // Only what was there when it was pressed: notifications/read-all, `until`.
  { method: "POST", path: /^\/notifications\/read-all$/, says: "read-all" },
  // once(): clinic/online/route.ts.
  { method: "POST", path: /^\/clinic\/online$/, named: "clientId", says: "online" },
];
/** Never sent a second time by the phone: the person is told, and the words are kept. */
export const TELL: readonly Pick<Rule, "method" | "path">[] = [
  // once() starts a send again that stopped in the middle, and then some people would get it twice.
  { method: "POST", path: /^\/admin\/messages$/ },
  // The server does not have it yet.
  { method: "PUT", path: /^\/study\/lines$/ },
];
const fits = (w: Pick<Kept, "method" | "path">) => (r: Pick<Rule, "method" | "path">) => r.method === w.method && r.path.test(w.path);
/** In one of the two groups, and only one. */
export const isSorted = (w: Pick<Kept, "method" | "path">): boolean => RESEND.some(fits(w)) !== TELL.some(fits(w));
const dayOf = (ms: number) => Math.floor((ms + 330 * 60_000) / 86_400_000);

/** The server forgets a key after two days, so what may have arrived is not sent again after this, except the `always` ones. */
export const UNSURE_KEPT_MS = 40 * 3_600_000;

export function mayResend(w: Kept | undefined, once: readonly string[] = [], madeToday = true): boolean {
  if (!w?.key) return false;
  const body = (w.body ?? {}) as Record<string, unknown>;
  return RESEND.some((r) => r.method === w.method && r.path.test(w.path) && (!r.named || typeof body[r.named] === "string") && (!r.says || once.includes(r.says)) && (!r.today || madeToday));
}

const anyAge = (w: Kept | undefined): boolean => !!w && RESEND.some((r) => r.always && fits(w)(r));

export type KeptWrite = { state: { isPaused: boolean; failureCount?: number; submittedAt: number; variables?: unknown } };
/**
 * The writes kept on the phone, as they come back after a restart. `again` waits and is sent; `unsure` was tried, has
 * no answer, and is not on the list (or is too old).
 */
export function afterRestart<T extends KeptWrite>(list: readonly T[] | undefined, once: readonly string[], now = Date.now()): { again: T[]; unsure: Kept[] } {
  const again: T[] = [];
  const unsure: Kept[] = [];
  for (const m of Array.isArray(list) ? list : []) {
    // Damaged on the phone: left out, it must never keep the app from opening.
    if (!m || typeof m !== "object") continue;
    // A copy without its state can not be judged and is left as it is.
    if (!m.state) {
      again.push(m);
      continue;
    }
    const v = m.state.variables as Kept | null | undefined;
    const w = v && typeof v === "object" && typeof v.path === "string" ? v : undefined;
    // `maybe` is exact; a copy of an older build only shows whether it was tried.
    const tried = w?.maybe ?? (!m.state.isPaused || (m.state.failureCount ?? 0) > 0);
    const waits = m.state.isPaused ? m : { ...m, state: { ...m.state, isPaused: true } };
    if (!tried) again.push(waits);
    else if (mayResend(w, once, dayOf(m.state.submittedAt) === dayOf(now)) && (anyAge(w) || now - m.state.submittedAt <= UNSURE_KEPT_MS)) again.push(waits);
    else if (w) unsure.push(w);
  }
  return { again, unsure };
}

let waiting: Kept[] = [];
let tell: (() => void) | null = null;
export function noteUnsure(list: readonly Kept[]): void {
  if (!list.length) return;
  waiting.push(...list);
  tell?.();
}
/** Called when there is something to tell, also what came before somebody listened. */
export function onUnsure(fn: () => void): void {
  tell = fn;
  if (waiting.length) fn();
}
export function takeUnsure(): Kept[] {
  const list = waiting;
  waiting = [];
  return list;
}
