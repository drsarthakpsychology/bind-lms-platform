import { useQuery } from "@tanstack/react-query";

import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { TOPIC_KEYS } from "./words";

/** Calls with the admin: my booking, and the admin's list and hours. An older server has none of it: a calm "not open". */
const enc = encodeURIComponent;
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function readCall(v: unknown): W.MyCall {
  const r = obj(v);
  return { id: str(r.id), startsAt: str(r.startsAt), minutes: num(r.minutes, 15), topic: oneOf(r.topic, TOPIC_KEYS, "other"), reason: str(r.reason), phone: str(r.phone), status: oneOf(r.status, ["booked", "over", "done", "missed", "cancelled"] as const, "over"), cancelledBy: r.cancelledBy === "student" || r.cancelledBy === "admin" ? r.cancelledBy : null, cancelReason: strOr(r.cancelReason), canCancel: bool(r.canCancel) };
}
const real = (c: Pick<W.MyCall, "id" | "startsAt">) => Boolean(c.id) && Number.isFinite(Date.parse(c.startsAt));
export function readMyCalls(v: unknown): W.MyCalls {
  const r = obj(v);
  const next = r.next ? readCall(r.next) : null;
  return {
    v: 1,
    ready: bool(r.ready),
    open: bool(r.open),
    minutes: num(r.minutes, 15),
    noticeHours: num(r.noticeHours),
    phone: strOr(r.phone),
    days: arr(r.days).map(obj).map((d) => ({ date: str(d.date), times: arr(d.times).map(obj).map((t) => ({ startsAt: str(t.startsAt), time: str(t.time) })).filter((t) => Number.isFinite(Date.parse(t.startsAt)) && t.time) })).filter((d) => DATE.test(d.date) && d.times.length),
    next: next && real(next) ? next : null,
    past: arr(r.past).map(readCall).filter(real),
  };
}
function readSetup(v: unknown): W.CallSetup {
  const r = obj(v);
  return { minutes: num(r.minutes, 15), noticeHours: num(r.noticeHours, 3), daysAhead: num(r.daysAhead, 14), paused: bool(r.paused), hours: arr(r.hours).map(obj).map((h) => ({ weekday: num(h.weekday), start: str(h.start), end: str(h.end) })).filter((h) => h.start && h.end), daysOff: arr<unknown>(r.daysOff).map(String).filter((d) => DATE.test(d)) };
}
export function readAdminCalls(v: unknown): W.AdminCalls {
  const r = obj(v);
  const list = (x: unknown) =>
    arr(x)
      .map((i): W.AdminCall => {
        const o = obj(i);
        return { ...readCall(i), userId: str(o.userId), name: strOr(o.name), roll: strOr(o.roll), note: strOr(o.note) };
      })
      .filter(real);
  return { v: 1, ready: bool(r.ready), canWrite: bool(r.canWrite), today: str(r.today), setup: readSetup(r.setup), upcoming: list(r.upcoming), toMark: list(r.toMark), past: list(r.past) };
}

async function soft<T>(ask: () => Promise<unknown>, read: (v: unknown) => T): Promise<T> {
  try {
    return read(await ask());
  } catch (e) {
    if (e instanceof ApiFailure && (e.code === "not_found" || e.code === "unavailable")) return read({ ready: false });
    throw e;
  }
}
export const callKeys = { mine: ["calls", "mine"] as const, admin: ["admin", "calls"] as const };
export const useMyCalls = () => useQuery({ queryKey: callKeys.mine, queryFn: () => soft(() => api.get<unknown>("/me/calls"), readMyCalls) });
export const useAdminCalls = () => useQuery({ queryKey: callKeys.admin, queryFn: () => soft(() => api.get<unknown>("/admin/calls"), readAdminCalls) });

const message = (v: unknown): W.CallResult => ({ message: str(obj(v).message, "Saved.") });
export const callCalls = {
  book: async (b: W.CallBookBody) => readCall(await api.post<unknown>("/me/calls", b)),
  cancel: async (id: string) => message(await api.del<unknown>(`/me/calls/${enc(id)}`)),
  problem: (title: string, body: string) => api.post<{ id?: string }>("/doubts", { title, body, markAs: "complaint" }),
  save: async (s: W.CallSetup) => message(await api.put<unknown>("/admin/calls", s)),
  decide: async (b: W.CallDecideBody) => message(await api.post<unknown>("/admin/calls/decide", b)),
};
/** The same id on a second try, so a call that did arrive is not booked twice. */
export const callFormId = (): string => `call-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
