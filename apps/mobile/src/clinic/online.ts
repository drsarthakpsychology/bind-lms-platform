/**
 * Online attendance for in-person classes (docs/app/ONLINE_ATTENDANCE.md): a
 * student who cannot come watches the recording and asks for online
 * attendance; the admin approves, or marks students online present directly.
 * Online present is full present; it only carries a small "Online" label.
 *
 * Every answer goes through a reader here, so a missing or odd field never
 * breaks a screen. A server without these routes (404) or before its database
 * step (503, or `ready: false`) reads as `ready: false, off: true`: students
 * see nothing new and the admin sees one calm line. Reads never throw for it.
 */
import { useQuery } from "@tanstack/react-query";

import type * as W from "@/api/contract";
import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { cohortStore } from "./api";
import { addDays, clockOf, dateLabel, inIndia, rangeLabel, relDay, todayIST } from "./logic";

const enc = encodeURIComponent;
const KINDS = ["opd_morning", "opd_evening", "class", "online_class", "early_class", "other"] as const;
const STATUSES = ["pending", "approved", "declined", "withdrawn"] as const;
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);

/**
 * The routes are not on this server (404), or its database step is not done (503 with the
 * server's own `unavailable`). Any other 503 is a server that is down for a moment: an error
 * with "Pull to try again", never "not set up".
 */
export function onlineOff(e: unknown): boolean {
  return e instanceof ApiFailure && (e.status === 404 || e.code === "not_found" || e.code === "unavailable");
}

/* ----------------------------------------------------------------- readers */

export function readSession(v: unknown): W.ClinicOnlineSession {
  const r = obj(v);
  return { id: str(r.id), date: str(r.date), start: str(r.start, "00:00"), end: str(r.end, "00:00"), title: str(r.title, "Class"), kind: oneOf(r.kind, KINDS, "class") };
}

export function readRequest(v: unknown): W.ClinicOnlineRequest {
  const r = obj(v);
  const status = oneOf(r.status, STATUSES, "pending");
  return {
    id: str(r.id),
    userId: str(r.userId),
    cohortId: str(r.cohortId),
    session: readSession(r.session),
    reason: strOr(r.reason),
    status,
    decidedAt: strOr(r.decidedAt),
    decisionNote: strOr(r.decisionNote),
    createdAt: str(r.createdAt),
    canWithdraw: r.canWithdraw === undefined ? status === "pending" : bool(r.canWithdraw),
  };
}

/** `over` from the server; an answer without it works it out from the class's planned end (India time). */
const readRow = (v: unknown): W.ClinicOnlineQueueRow => {
  const r = readRequest(v);
  const o = obj(v).over;
  return { ...r, name: strOr(obj(v).name), roll: strOr(obj(v).roll), over: typeof o === "boolean" ? o : Date.now() > Date.parse(`${r.session.date}T${r.session.end}:00+05:30`) };
};
const cohorts = (v: unknown): W.ClinicCohortRef[] => arr(v).map((c) => ({ id: str(obj(c).id), name: str(obj(c).name, "Cohort") })).filter((c) => c.id);

export type MyOnline = W.ClinicMyOnline & { /** Not on this server yet. */ off?: boolean };
export function readMyOnline(v: unknown): MyOnline {
  const r = obj(v);
  return {
    v: 1,
    ready: bool(r.ready),
    cohortId: strOr(r.cohortId),
    choices: arr(r.choices)
      .map((c) => ({ ...readSession(c), askUntil: str(obj(c).askUntil), past: bool(obj(c).past) }))
      .filter((c) => c.id),
    requests: arr(r.requests).map(readRequest).filter((x) => x.id),
  };
}
export const OFF_MINE: MyOnline = { v: 1, ready: false, cohortId: null, choices: [], requests: [], off: true };

export type Queue = W.ClinicOnlineQueue & { off?: boolean };
export function readQueue(v: unknown): Queue {
  const r = obj(v);
  const c = obj(r.counts);
  return {
    v: 1,
    ready: bool(r.ready),
    cohorts: cohorts(r.cohorts),
    cohortId: strOr(r.cohortId),
    status: oneOf(r.status, ["pending", "approved", "declined", "all"] as const, "all"),
    counts: { pending: num(c.pending), approved: num(c.approved), declined: num(c.declined) },
    requests: arr(r.requests).map(readRow).filter((x) => x.id),
  };
}
const OFF_QUEUE: Queue = { v: 1, ready: false, cohorts: [], cohortId: null, status: "all", counts: { pending: 0, approved: 0, declined: 0 }, requests: [], off: true };

export type AssignOptions = W.ClinicOnlineAssignOptions & { off?: boolean };
export function readBatch(v: unknown): W.ClinicOnlineBatch {
  const r = obj(v);
  return { id: str(r.id), kind: r.kind === "decide" ? "decide" : "assign", at: str(r.at), by: strOr(r.by), students: num(r.students), sessions: num(r.sessions), reason: strOr(r.reason), undone: bool(r.undone) };
}
export function readAssignOptions(v: unknown): AssignOptions {
  const r = obj(v);
  const t = todayIST();
  return {
    v: 1,
    ready: bool(r.ready),
    cohorts: cohorts(r.cohorts),
    cohortId: strOr(r.cohortId),
    from: str(r.from, t),
    to: str(r.to, addDays(t, 30)),
    students: arr(r.students)
      .map((p) => ({ userId: str(obj(p).userId), name: strOr(obj(p).name), roll: strOr(obj(p).roll) }))
      .filter((p) => p.userId),
    sessions: arr(r.sessions).map(readSession).filter((s) => s.id),
    batches: arr(r.batches).map(readBatch).filter((b) => b.id),
  };
}
const OFF_ASSIGN = (): AssignOptions => ({ v: 1, ready: false, cohorts: [], cohortId: null, from: todayIST(), to: addDays(todayIST(), 30), students: [], sessions: [], batches: [], off: true });

export function readAssignResult(v: unknown): W.ClinicOnlineAssignResult {
  const r = obj(v);
  const k = obj(r.skipped);
  return { batchId: strOr(r.batchId), sessions: arr(r.sessions).map(readSession).filter((s) => s.id), students: num(r.students), marked: num(r.marked), held: num(r.held), skipped: { already: num(k.already), inPerson: num(k.inPerson), onLeave: num(k.onLeave) } };
}
export function readDecideResult(v: unknown): W.ClinicOnlineDecideResult {
  const r = obj(v);
  return { changed: num(r.changed), skipped: num(r.skipped), batchId: strOr(r.batchId), requests: arr(r.requests).map(readRow).filter((x) => x.id) };
}

/* ------------------------------------------------------------ reads, hooks */

/** A read that answers "not set up" calmly instead of failing. */
async function soft<T>(path: string, query: Record<string, string | undefined>, read: (v: unknown) => T, off: () => T): Promise<T> {
  try {
    return read(await api.get<unknown>(path, { query }));
  } catch (e) {
    if (onlineOff(e)) return off();
    throw e;
  }
}

export const onlineKeys = {
  mine: ["clinic", "online"] as const,
  queue: (cohort: string) => ["admin", "clinic", "online-queue", cohort] as const,
  assign: (cohort: string, from: string, to: string) => ["admin", "clinic", "online-assign", cohort, from, to] as const,
};

export const onlineQo = {
  mine: () => ({ queryKey: onlineKeys.mine, queryFn: () => soft("/clinic/online", {}, readMyOnline, () => OFF_MINE) }),
  /** Every request of the cohort (withdrawn ones left out); the chips split them on the phone, so their counts are always right. */
  queue: () => {
    const cohort = cohortStore.get().id ?? "";
    return { queryKey: onlineKeys.queue(cohort), queryFn: () => soft("/clinic/admin/online", { cohort: cohort || undefined, status: "all" }, readQueue, () => OFF_QUEUE) };
  },
  assign: (from: string, to: string) => {
    const cohort = cohortStore.get().id ?? "";
    return { queryKey: onlineKeys.assign(cohort, from, to), queryFn: () => soft("/clinic/admin/online/assign", { cohort: cohort || undefined, from: from || undefined, to: to || undefined }, readAssignOptions, OFF_ASSIGN) };
  },
};

export const useMyOnline = () => useQuery(onlineQo.mine());
export function useOnlineQueue() {
  cohortStore.use((s) => s.id);
  return useQuery(onlineQo.queue());
}
export function useOnlineAssign(from: string, to: string) {
  cohortStore.use((s) => s.id);
  return useQuery({ ...onlineQo.assign(from, to), placeholderData: (prev: AssignOptions | undefined) => prev });
}

/* ------------------------------------------------------------------ writes */

export const onlineCalls = {
  ask: async (body: W.ClinicOnlineRequestBody) => arr(obj(await api.post<unknown>("/clinic/online", body)).requests).map(readRequest),
  withdraw: (id: string) => api.del<W.ClinicOnlineWithdrawResult>(`/clinic/online/${enc(id)}`),
};
export const adminOnlineCalls = {
  decide: async (body: W.ClinicOnlineDecideBody) => readDecideResult(await api.post<unknown>("/clinic/admin/online/decide", body)),
  assign: async (body: W.ClinicOnlineAssignBody) => readAssignResult(await api.post<unknown>("/clinic/admin/online/assign", body)),
  undo: async (batchId: string) => ({ undone: num(obj(await api.post<unknown>("/clinic/admin/online/undo", { batchId } satisfies W.ClinicOnlineUndoBody)).undone) }),
};

/** A fresh id for one filled form, kept after a failure so Try again never stores twice. */
export function onlineFormId(): string {
  return `on-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ------------------------------------------------------------------- words */

export const ONLINE_WORD: Record<W.ClinicOnlineStatus, string> = { pending: "Waiting", approved: "Approved", declined: "Not approved", withdrawn: "Withdrawn" };
export const ONLINE_TONE: Record<W.ClinicOnlineStatus, "info" | "ok" | "alert" | "quiet"> = { pending: "info", approved: "ok", declined: "alert", withdrawn: "quiet" };

/** "Today, 10:00 am to 1:00 pm" (India time, labelled on a phone abroad). */
export function classWhen(s: Pick<W.ClinicOnlineSession, "date" | "start" | "end">, today = todayIST()): string {
  return `${relDay(s.date, today)}, ${inIndia(rangeLabel(s.start, s.end))}`;
}

/** "Ask by Sun 22 Dec, 1:00 pm" for a class already over. */
export function askByLine(askUntil: string): string {
  const t = Date.parse(askUntil);
  if (!Number.isFinite(t)) return "";
  return `Ask by ${dateLabel(todayIST(t))}, ${inIndia(clockOf(askUntil))}`;
}

/** Classes a student can still pick: not already asked for (waiting, approved or not approved). Over ones first, newest first; then coming ones. */
export function openChoices(d: Pick<W.ClinicMyOnline, "choices" | "requests">): { over: W.ClinicOnlineChoice[]; coming: W.ClinicOnlineChoice[] } {
  const taken = new Set(d.requests.filter((r) => r.status !== "withdrawn").map((r) => r.session.id));
  const free = d.choices.filter((c) => !taken.has(c.id));
  const key = (c: W.ClinicOnlineChoice) => `${c.date} ${c.start}`;
  return { over: free.filter((c) => c.past).sort((a, b) => (key(a) < key(b) ? 1 : -1)), coming: free.filter((c) => !c.past).sort((a, b) => (key(a) < key(b) ? -1 : 1)) };
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const skippedOf = (r: W.ClinicOnlineAssignResult) => r.skipped.already + r.skipped.inPerson + r.skipped.onLeave;

/** Why some were skipped: "2 came in person, 1 on leave". */
export function skippedWhy(r: W.ClinicOnlineAssignResult): string {
  const k = r.skipped;
  return [k.inPerson ? `${k.inPerson} came in person` : "", k.onLeave ? `${k.onLeave} on leave` : "", k.already ? `${k.already} already online` : ""].filter(Boolean).join(", ");
}

/** The dry run before Confirm: "12 will be marked online, 8 held for future classes, 2 skipped." */
export function previewLine(r: W.ClinicOnlineAssignResult): string {
  if (!r.sessions.length) return "No in-person classes in those dates.";
  const z = skippedOf(r);
  return `${r.marked} will be marked online, ${r.held} held for future classes, ${z} skipped.`;
}

/** What an assign did, for the notice with Undo. */
export function assignLine(r: W.ClinicOnlineAssignResult): string {
  const total = r.marked + r.held;
  if (!total) return "Nothing new was marked.";
  const parts = [r.marked ? `${r.marked} now` : "", r.held ? `${r.held} after their class` : ""].filter(Boolean).join(", ");
  const z = skippedOf(r);
  return `Marked online present: ${parts}.${z ? ` ${z} skipped.` : ""}`;
}

/** What an approve or decline did. */
export function decideLine(decision: "approve" | "decline", r: Pick<W.ClinicOnlineDecideResult, "changed" | "skipped">): string {
  const word = decision === "approve" ? "Approved" : "Not approved";
  const head = r.changed ? `${word}: ${plural(r.changed, "request")}.` : "Nothing changed.";
  // Approve also skips a class the student has approved leave for (the server counts it as skipped).
  return r.skipped ? `${head} ${r.skipped} skipped (${decision === "approve" ? "already approved or on leave" : "already not approved"}).` : head;
}
