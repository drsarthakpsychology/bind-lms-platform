import { useQuery } from "@tanstack/react-query";

import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import { newWriteKey } from "@/api/client";
import type * as W from "@/api/contract";
import type * as D from "@/api/contract-day";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { istParts } from "@/clinic/logic";

/**
 * The student's side of a day: the OPD day, what to bring, reflections, leaving a session and the question after it.
 * The shapes are the server's own (src/api/contract.ts and contract-day.ts; docs/plans-next/api-day-life.md and
 * api-server-day.md). A server that does not have a part yet answers "not found" or `ready: false`: then the part is
 * not there at all. Only `readCancel` still waits for the server ("I have read it" on a cancelled OPD).
 */
const enc = encodeURIComponent;
/** The start of these keys is what `connections.ts` fetches again after an action. */
export const dayKeys = {
  life: ["next", "my-opd-day", "life"] as const,
  read: (date: string) => ["next", "my-opd-day", "read", date] as const,
  info: (date: string) => ["next", "my-opd-day", "info", date] as const,
  leave: (id: string) => ["next", "my-today", "leave", id] as const,
  question: (id: string) => ["next", "my-today", "question", id] as const,
  online: (id: string) => ["next", "my-today", "online", id] as const,
  open: ["next", "my-today", "open-question"] as const,
  asks: ["next", "my-today", "partner-asks"] as const,
  reflections: ["next", "reflections"] as const,
};

/** Not on this server yet: the part is simply not there. Every other fault is a fault. */
export async function orNotYet<T>(ask: () => Promise<unknown>, read: (v: unknown) => T): Promise<T> {
  try {
    return read(await ask());
  } catch (e) {
    if (e instanceof ApiFailure && (e.status === 404 || e.code === "not_found" || e.code === "unavailable")) return read({ ready: false });
    throw e;
  }
}

/* ------------------------------------------------------------- readers */

const tap = (v: unknown): W.ClinicDayTap | null => {
  const r = obj(v);
  return str(r.at) ? { at: str(r.at), arrivedAt: str(r.arrivedAt), undoUntil: strOr(r.undoUntil) } : null;
};
const words = (v: unknown): string[] => arr<unknown>(v).map((x) => str(x)).filter(Boolean);

export function readLife(v: unknown): W.ClinicOpdDayAnswer {
  const r = obj(v);
  const d = r.day && typeof r.day === "object" ? obj(r.day) : null;
  if (!d || !str(d.date)) return { v: 1, ready: bool(r.ready), today: str(r.today), day: null };
  const left = tap(d.left);
  const late = obj(d.late);
  const q = d.question && typeof d.question === "object" ? obj(d.question) : null;
  const a = q?.answer && typeof q.answer === "object" ? obj(q.answer) : null;
  return {
    v: 1,
    ready: bool(r.ready),
    today: str(r.today),
    day: {
      date: str(d.date),
      batch: d.batch === "evening" ? "evening" : "morning",
      start: str(d.start),
      end: str(d.end),
      sessionId: strOr(d.sessionId),
      cancelled: bool(d.cancelled),
      reached: tap(d.reached),
      left: left ? { ...left, later: bool(obj(d.left).later) } : null,
      notThere: bool(d.notThere),
      late: str(late.newTime) ? { minutes: late.minutes === 10 || late.minutes === 20 || late.minutes === 30 ? late.minutes : null, newTime: str(late.newTime), at: str(late.at), undoUntil: strOr(late.undoUntil) } : null,
      question: q ? { key: "left_when", text: str(q.text, "When did you leave?"), until: str(q.until), choices: arr(q.choices).map((c) => ({ time: str(obj(c).time), label: str(obj(c).label) })).filter((c) => c.time), canSayNotThere: bool(q.canSayNotThere), answer: a ? { leftAt: strOr(a.leftAt), notThere: bool(a.notThere) } : null } : null,
      partners: arr(d.partners)
        .map((p) => {
          const x = obj(p);
          const l = obj(x.late);
          return { name: str(x.name), reachedAt: strOr(x.reachedAt), late: str(l.newTime) ? { newTime: str(l.newTime), at: str(l.at) } : null, phone: strOr(x.phone) };
        })
        .filter((p) => p.name),
    },
  };
}
const slot = (v: unknown): D.DaySlot | null => {
  const r = obj(v);
  return str(r.date) ? { date: str(r.date), batch: r.batch === "evening" ? "evening" : "morning" } : null;
};
export function readInfo(v: unknown): D.MyOpdInfo {
  const r = obj(v);
  const f = r.first && typeof r.first === "object" ? obj(r.first) : null;
  return {
    v: 1,
    ready: bool(r.ready),
    slot: slot(r.slot),
    bring: words(r.bring),
    onlyThisDay: words(r.onlyThisDay),
    steps: arr(r.steps).map((s, i) => {
      const x = obj(s);
      const p = obj(x.photo);
      return { id: str(x.id, String(i)), text: str(x.text), photo: str(p.url) ? { id: str(p.id), url: str(p.url) } : null };
    }).filter((s) => s.text || s.photo),
    first: f && str(f.text) ? { text: str(f.text), show: bool(f.show) } : null,
  };
}
function readLeave(v: unknown): W.ClinicLeaveInfo {
  const r = obj(v);
  return { v: 1, ready: bool(r.ready), sessionId: str(r.sessionId), inAt: strOr(r.inAt), outAt: strOr(r.outAt), canLeave: bool(r.canLeave), freeFrom: str(r.freeFrom), reasonNeeded: bool(r.reasonNeeded), reasons: words(r.reasons) };
}
export function readQuestion(v: unknown): D.MySessionQuestion {
  const r = obj(v);
  return { v: 1, ready: bool(r.ready), sessionId: str(r.sessionId), title: str(r.title), question: strOr(r.question), until: strOr(r.until), canAnswer: bool(r.canAnswer), answer: strOr(r.answer), skipped: bool(r.skipped) };
}
function readOpen(v: unknown): D.OpenSessionQuestion {
  const o = obj(obj(v).open);
  return { v: 1, open: str(o.sessionId) && str(o.question) ? { sessionId: str(o.sessionId), title: str(o.title), question: str(o.question), until: str(o.until) } : null };
}
function readAsks(v: unknown): D.PartnerAsks {
  const r = obj(v);
  return {
    v: 1,
    ready: bool(r.ready),
    asks: arr(r.asks).flatMap((a) => {
      const x = obj(a);
      const s = slot(x.slot);
      return s && str(x.id) ? [{ id: str(x.id), slot: s, partner: str(x.partner, "Your partner"), partnerDay: slot(x.partnerDay), text: str(x.text), canMove: bool(x.canMove), until: str(x.until) }] : [];
    }),
  };
}
export const QUESTIONS: D.ReflectionQuestion[] = [
  { key: "surprised", text: "What surprised you about this patient?" },
  { key: "differently", text: "What would you ask differently next time?" },
  { key: "hard", text: "What did you find hard?" },
];
const STATES = ["todo", "late", "old", "written"] as const;
export function readReflection(v: unknown): D.ReflectionCase {
  const r = obj(v);
  const w = r.written && typeof r.written === "object" ? obj(r.written) : null;
  const a = obj(w?.answers);
  return {
    caseId: str(r.caseId),
    assignmentId: strOr(r.assignmentId),
    date: str(r.date),
    batch: r.batch === "evening" ? "evening" : r.batch === "morning" ? "morning" : null,
    caseNo: num(r.caseNo) > 0 ? num(r.caseNo) : null,
    accepted: bool(r.accepted),
    state: STATES.find((s) => s === r.state) ?? "old",
    dueAt: strOr(r.dueAt),
    canEdit: bool(r.canEdit),
    written: w ? { answers: { surprised: str(a.surprised), differently: str(a.differently), hard: str(a.hard) }, at: str(w.at), changedAt: strOr(w.changedAt), late: bool(w.late) } : null,
  };
}
export function readReflections(v: unknown): D.MyReflections {
  const r = obj(v);
  const c = obj(r.counts);
  const q = arr(r.questions).flatMap((x): D.ReflectionQuestion[] => {
    const known = QUESTIONS.find((k) => k.key === obj(x).key);
    return known ? [{ key: known.key, text: str(obj(x).text, known.text) }] : [];
  });
  return { v: 1, ready: bool(r.ready), cohortId: strOr(r.cohortId), days: num(r.days, 2), questions: q.length === 3 ? q : QUESTIONS, maxLength: Math.max(100, num(r.maxLength, 600)), counts: { accepted: num(c.accepted), complete: num(c.complete), missing: num(c.missing) }, cases: arr(r.cases).map(readReflection).filter((x) => x.caseId && x.date) };
}

/* --------------------------------------------------------------- reads */

export const useOpdLife = (enabled = true) => useQuery({ queryKey: dayKeys.life, queryFn: () => orNotYet(() => api.get<unknown>("/clinic/opd/day"), readLife), staleTime: 20_000, enabled });
/** What to bring, the steps to the room and the first OPD page. Photo links live for an hour. */
export const useOpdInfo = (date: string, enabled = true) => useQuery({ queryKey: dayKeys.info(date), queryFn: () => orNotYet(() => api.get<unknown>("/clinic/opd/info", date ? { query: { date } } : undefined), readInfo), staleTime: 10 * 60_000, enabled });
export const useReflections = (enabled = true) => useQuery({ queryKey: dayKeys.reflections, queryFn: () => orNotYet(() => api.get<unknown>("/clinic/reflections"), readReflections), staleTime: 60_000, enabled });
export const useLeaveInfo = (id: string, enabled = true) => useQuery({ queryKey: dayKeys.leave(id), queryFn: () => orNotYet(() => api.get<unknown>(`/clinic/sessions/${enc(id)}/leave`), readLeave), staleTime: 20_000, enabled: enabled && !!id });
export const useSessionQuestion = (id: string, enabled = true) => useQuery({ queryKey: dayKeys.question(id), queryFn: () => orNotYet(() => api.get<unknown>(`/clinic/sessions/${enc(id)}/question`), readQuestion), staleTime: 60_000, enabled: enabled && !!id });
export const useOpenQuestion = (enabled = true) => useQuery({ queryKey: dayKeys.open, queryFn: () => orNotYet(() => api.get<unknown>("/clinic/question"), readOpen), staleTime: 60_000, enabled });
/** Did I open the link of this online session already? Also known after the phone closed the app while the call ran. */
export const useOnlineJoined = (id: string, enabled = true) => useQuery({ queryKey: dayKeys.online(id), queryFn: () => orNotYet(() => api.get<unknown>(`/clinic/sessions/${enc(id)}/online`), (v) => ({ joinedAt: strOr(obj(v).joinedAt) })), staleTime: 60_000, enabled: enabled && !!id });
export const usePartnerAsks = (enabled = true) => useQuery({ queryKey: dayKeys.asks, queryFn: () => orNotYet(() => api.get<unknown>("/clinic/opd/partner-asks"), readAsks), staleTime: 60_000, enabled });
/** Waits for the server: has the student said "I have read it" for the cancelled OPD of this day? */
export const useCancelRead = (date: string, enabled = true) => useQuery({ queryKey: dayKeys.read(date), queryFn: () => orNotYet(() => api.get<unknown>("/clinic/opd/day/read", { query: { date } }), (v) => ({ ready: bool(obj(v).ready), at: strOr(obj(v).at) })), staleTime: 60_000, enabled: enabled && !!date });

/** The name of a tap: the same on every try, so it counts once. The server takes letters, digits, _ and -. */
export const tapId = (): string => newWriteKey().replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64).padEnd(8, "0");
export const dayCalls = {
  /** Never kept for later: a late message that arrives late helps nobody. */
  late: async (date: string, minutes: 10 | 20 | 30, tappedAt: string) => readLife(await api.post<unknown>("/clinic/opd/day", { action: "late", minutes, date, clientId: tapId(), tappedAt } satisfies W.ClinicOpdDayTapBody)),
  /** The link was opened. A note for Kavya, never attendance: without it the call opens all the same. */
  joined: (id: string) => api.post<W.ClinicOnlineInfo>(`/clinic/sessions/${enc(id)}/online`, { action: "join", attemptId: tapId() } satisfies W.ClinicOnlineBody),
  /** Pressed Leave by mistake. */
  undoLeave: (id: string) => api.post<W.ClinicLeaveUndoResult>(`/clinic/sessions/${enc(id)}/leave/undo`, {}),
  readCancel: (date: string) => api.post<unknown>("/clinic/opd/day/read", { date }),
  firstSeen: () => api.post<D.FirstSeen>("/clinic/opd/info/first-seen"),
};
/** "17:05" in India for a moment. */
export const hm = (iso: string | null | undefined): string => (iso && Number.isFinite(Date.parse(iso)) ? istParts(Date.parse(iso)).time : "");
