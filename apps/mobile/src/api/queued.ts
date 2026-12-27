import { api, beforeSignOut, onSignedOut, session } from "@/auth";
import { newWriteKey } from "./client";
import { ApiFailure } from "./errors";
import { queryClient, retryDelay, shouldRetryWrite } from "./queries";
import { isSorted } from "./resend";

/**
 * Writes that must arrive even on a weak or missing connection: a finished
 * practise attempt, a half-done case, a bookmark or note, a reaction on the
 * "mark all read". Each is a React Query mutation with the key
 * ["write"]:
 *  - it goes out at once when the phone is online;
 *  - while the phone is offline it waits (paused) and is sent by itself when
 *    the internet is back;
 *  - a write still waiting is kept on the phone with the cache, so it is sent
 *    after the app was closed too (resumeWrites, once the account is open);
 *  - a failed try is repeated with a growing wait (shouldRetryWrite).
 * Writes with the same `scope` go one after another, in order (a reaction
 * switched on and off again ends the way the student left it).
 *
 * Watch progress, finished lectures, study progress and answer history use
 * the save outbox instead (src/api/outbox.ts): it batches them into one call.
 */
export type QueuedWrite = {
  method: "POST" | "PUT" | "DELETE";
  path: string;
  body?: unknown;
  scope?: string;
  /** Made once per write and kept with it (also across a restart): the server stores a record named by it only once. */
  key?: string;
  /** Kept with it: it may have reached the server (false: surely not). Absent before the first try. */
  maybe?: boolean;
  /** Longer time limit for a write the server needs minutes for (a message to everybody, with emails). */
  timeoutMs?: number;
};

export const WRITE_KEY = ["write"] as const;

/** Practice records are new rows on the server: a retry after a lost answer must not add a second one. */
const KEYED = /^\/practise\/records\//;

/** The body as sent: a finished practice record carries its write's key (clientId), the same on every try. */
export function bodyOf(w: QueuedWrite): unknown {
  if (w.method !== "POST" || !w.key || !KEYED.test(w.path) || !w.body || typeof w.body !== "object" || Array.isArray(w.body)) return w.body;
  return { ...(w.body as Record<string, unknown>), clientId: w.key };
}

/** Writes of this run without an answer yet, and those that belonged to somebody who has signed out since. */
const open = new Set<string>();
/** The same for writes that came back after a restart: nobody in this run made them. */
const resumed = new Set<string>();
const gone = new Set<string>();
onSignedOut(() => {
  for (const s of [open, resumed]) {
    s.forEach((k) => gone.add(k));
    s.clear();
  }
});

type Refused = (w: QueuedWrite, e: unknown) => void;
let refusedLater: Refused | null = null;
/** The server said no to a write from before a restart: no screen waits for it any more, so the app itself has to say it. */
export function onRefusedLater(fn: Refused): void {
  refusedLater = fn;
}
queryClient.getMutationCache().subscribe((e) => {
  if (e.type !== "updated" || e.mutation.options.mutationKey?.[0] !== WRITE_KEY[0]) return;
  const w = e.mutation.state.variables as QueuedWrite | undefined;
  const failed = e.action.type === "success" ? (e.action.data as { failed?: { id?: string }[] } | null | undefined)?.failed : undefined;
  // Several answers in one: some went, the others did not.
  if (w?.key && resumed.has(w.key) && Array.isArray(failed) && failed.length) refusedLater?.({ ...w, body: { ...(w.body as object), ids: failed.flatMap((x) => x.id ?? []) } }, new ApiFailure("server_error", `${failed.length} did not get it.`));
  if (w?.key && (e.action.type === "error" || e.action.type === "success")) resumed.delete(w.key);
  if (e.action.type === "error" && w && !(w.key && open.has(w.key))) refusedLater?.(w, e.action.error);
});

/** Each try of a queued write carries the write's own key, so the server does it once however often it is sent. */
function send(w: QueuedWrite): Promise<unknown> {
  // Signed out while this one waited for its next try: it must not go out under the next person's name.
  if (w.key && gone.has(w.key)) return new Promise(() => undefined);
  if (w.key && !open.has(w.key)) resumed.add(w.key);
  const named = w.key || w.timeoutMs ? { ...(w.key ? { key: w.key } : {}), ...(w.timeoutMs ? { timeoutMs: w.timeoutMs } : {}) } : undefined;
  const before = w.maybe === true;
  w.maybe = true;
  const call = w.method === "PUT" ? api.put(w.path, w.body, named) : w.method === "DELETE" ? api.del(w.path) : api.post(w.path, bodyOf(w), named);
  return call.catch((e: unknown) => {
    if (!before && e instanceof ApiFailure && e.details.sent === false) w.maybe = false;
    throw e;
  });
}

export { newWriteKey };

queryClient.setMutationDefaults(WRITE_KEY, {
  mutationFn: (w: QueuedWrite) => send(w),
  networkMode: "online",
  retry: shouldRetryWrite,
  retryDelay,
  // A write waiting for the internet stays for a week, like the cache it is saved with.
  gcTime: 7 * 24 * 60 * 60 * 1000,
});

/**
 * Send now, or as soon as the internet allows. The promise settles when the
 * server has answered; it rejects only when the server refused the write (so
 * a screen can undo what it showed). Most callers do not wait for it.
 */
export function queueWrite(w: QueuedWrite): Promise<unknown> {
  // Every write that can wait on the phone must be sorted in ./resend.ts, or a restart could drop it without a word.
  if (__DEV__ && !isSorted(w)) throw new Error(`${w.method} ${w.path} is not sorted in src/api/resend.ts`);
  const m = queryClient.getMutationCache().build(queryClient, { mutationKey: WRITE_KEY, scope: w.scope ? { id: w.scope } : undefined });
  // The key is part of the write's saved variables, so a retry (or a resume after a restart) sends the same one.
  const key = w.key ?? newWriteKey();
  open.add(key);
  return m.execute({ ...w, key }).finally(() => open.delete(key));
}

const inScope = (scope: string) =>
  queryClient
    .getMutationCache()
    .getAll()
    .filter((m) => m.options.mutationKey?.[0] === WRITE_KEY[0] && (m.state.variables as QueuedWrite | undefined)?.scope === scope && m.state.status === "pending");

/** Throws away what waits in this scope and surely never left the phone (`maybe` is true from the moment a try begins). True when that was everything there was. */
export function dropUnsent(scope: string): boolean {
  const list = inScope(scope);
  const unsent = list.filter((m) => (m.state.variables as QueuedWrite).maybe !== true);
  if (!list.length || unsent.length < list.length) return false;
  for (const m of unsent) {
    const key = (m.state.variables as QueuedWrite).key;
    // Should anything still wake it up, it goes nowhere.
    if (key) gone.add(key);
    queryClient.getMutationCache().remove(m);
  }
  return true;
}

/** Waits for the writes of this scope that are under way (never longer than a few seconds). */
export async function settled(scope: string, ms = 8000): Promise<void> {
  for (const until = Date.now() + ms; inScope(scope).length && Date.now() < until; ) await new Promise((r) => setTimeout(r, 150));
}

/** How many queued writes are still waiting. */
export function waitingWrites(): number {
  return queryClient
    .getMutationCache()
    .getAll()
    .filter((m) => m.options.mutationKey?.[0] === "write" && (m.state.isPaused || m.state.status === "pending")).length;
}

/** Send the writes kept from before (a restart, or the internet coming back). Only for an open account. */
export function resumeWrites(): Promise<unknown> {
  if (!session.hasTokens()) return Promise.resolve();
  return queryClient.resumePausedMutations().catch(() => undefined);
}

// A chosen sign-out sends what is waiting first, while the sign-in still works (never waits long).
beforeSignOut(() => Promise.race([resumeWrites(), new Promise((r) => setTimeout(r, 3000))]).then(() => undefined));
