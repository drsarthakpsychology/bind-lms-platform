import { useQueries, useQuery } from "@tanstack/react-query";
import * as React from "react";

import { choiceWithout, keepWhileTyping } from "@/api/choice";
import type * as W from "@/api/contract";
import { api } from "@/auth";
import { onRealSignOut } from "@/lib/real-sign-out";
import { createStore } from "@/lib/store";
import type { EditPatch } from "./calendar";
import type * as C from "./contract";
import { addDays, mondayOf, todayIST } from "./logic";
import * as S from "./safe";
import { onlineQo } from "./online";
import { readAdminVisits, readDecided, readRequests, readVisitDecided } from "./requests";

/**
 * Clinic server data (docs/app/API_CONTRACT_CLINIC.md): schedule,
 * attendance, leave and OPD for students; the admin's sessions, codes, leave
 * queue, allowances, timetable, OPD plan and trackers. Student keys start
 * with "clinic", admin keys with "admin", so one refresh after an action
 * brings every screen up to date. Answers go through ./safe.ts.
 */
const enc = encodeURIComponent;
const get = (path: string, query?: Record<string, string | number | undefined>) => api.get<unknown>(path, query ? { query } : undefined);

export const clinicKeys = {
  all: ["clinic"] as const,
  /** Keyed by the day, so yesterday's saved answer is never read as today's (the cache is kept on the phone for a week). */
  today: (day: string = clinicDay()) => ["clinic", "today", day] as const,
  week: (from: string) => ["clinic", "week", from] as const,
  leave: ["clinic", "leave"] as const,
  opd: ["clinic", "opd"] as const,
  attendance: ["clinic", "attendance"] as const,
};

/* ------------------------------------------------------------ student */

/** Today in India by the server's clock as the client knows it (a phone set to the wrong day still gets the right one). */
export function clinicDay(): string {
  return todayIST(api.serverNow());
}

const leaveRead = async () => {
  const leave = await get("/clinic/leave");
  if (Array.isArray((leave as Partial<W.ClinicMyLeave> | null)?.upcoming)) return S.leavePage(leave, []);
  // An older server sends no sessions with it: this week and the next two.
  const m = mondayOf(todayIST());
  return S.leavePage(leave, await Promise.all([0, 7, 14].map((n) => get("/clinic/week", { start: addDays(m, n) }))));
};

/**
 * Every clinic read as one query object, so a screen and the prefetcher
 * (src/api/prefetch.ts) ask for exactly the same thing.
 */
export const clinicQo = {
  today: (day: string = clinicDay()) => ({ queryKey: clinicKeys.today(day), queryFn: async () => S.today(await get("/clinic/today")), staleTime: 60_000 }),
  week: (from: string) => ({ queryKey: clinicKeys.week(from), queryFn: async () => S.week(await get("/clinic/week", { start: from })) }),
  /** My leave, with every class and OPD day of mine until the batch ends to ask for. */
  leave: () => ({ queryKey: clinicKeys.leave, queryFn: leaveRead }),
  opd: () => ({ queryKey: clinicKeys.opd, queryFn: async () => S.opdPage(await get("/clinic/opd")) }),
  attendance: () => ({ queryKey: clinicKeys.attendance, queryFn: async () => S.attendance(await get("/clinic/attendance")) }),
};

/**
 * Today's clinic day. An answer for another day (the app left open past midnight, or the
 * server still answering yesterday's) is never shown as today: no data until today's arrives.
 */
export function useClinicToday(enabled = true) {
  const day = clinicDay();
  // `select`, not a copy of the result: React Query re-renders a caller only for the fields it reads,
  // and spreading the result read every field, so each background fetch re-drew Home three times over.
  const select = React.useCallback((d: ReturnType<typeof S.today>) => (isForDay(d, day) ? d : undefined), [day]);
  return useQuery({ ...clinicQo.today(day), enabled, select });
}
export function isForDay(d: C.ClinicToday | undefined, day: string): d is C.ClinicToday {
  return !!d && d.date === day;
}
export const useClinicWeek = (from: string) => useQuery(clinicQo.week(from));
export const useLeave = () => useQuery(clinicQo.leave());
export const opdQuery = clinicQo.opd();
export const useOpd = () => useQuery(clinicQo.opd());
export const useMyAttendance = () => useQuery(clinicQo.attendance());

export const clinicCalls = {
  /** `token` is the whole text the camera read; `code` the 6 characters typed. */
  scan: async (body: W.ClinicScanBody) => S.scanResult(await api.post<unknown>("/clinic/scan", body)),
  /** Step 1: which session this code is for and where I stand in it. Saves nothing. */
  identify: async (body: W.ClinicScanIdentifyBody) => S.scanStep(await api.post<unknown>("/clinic/scan/identify", body)),
  /** Step 2: save IN or OUT. Sent straight to the server, never kept for later; the same `attemptId` again is safe. */
  confirmMark: async (body: W.ClinicScanConfirmBody) => S.markResult(await api.post<unknown>("/clinic/scan/confirm", body)),
  askLeave: async (body: W.ClinicLeaveBody) => S.leave(await api.post<unknown>("/clinic/leave", body)),
  askEarly: async (body: W.ClinicEarlyLeaveBody) => S.leave(await api.post<unknown>("/clinic/leave/early", body)),
  cancelLeave: (id: string) => api.del<{ cancelled: true }>(`/clinic/leave/${enc(id)}`),
  setBatch: async (batch: C.Batch) => S.opdPage(await api.put<unknown>("/clinic/opd/batch", { batch } satisfies W.ClinicBatchBody)),
};

/* -------------------------------------------------------------- admin */

/** The cohort the admin screens show (the overview's own cohort until the admin picks another). */
export const cohortStore = createStore<{ id: string | null }>({ id: null });
// The next admin on this phone starts on their own cohort, not the last one picked.
onRealSignOut(() => cohortStore.set({ id: null }));
const ak = (part: string, arg = "") => ["admin", "clinic", part, cohortStore.get().id ?? "", arg] as const;
const cq = (extra?: Record<string, string | number | undefined>) => ({ cohort: cohortStore.get().id ?? undefined, ...extra });

export const clinicAdminQo = {
  /** One day of the admin Clinic screen: today, or `day` picked on the calendar. */
  today: (day?: string) => ({
    queryKey: ak("overview", day ?? ""),
    queryFn: async () => {
      const t = day ?? todayIST();
      const [o, s] = await Promise.all([get("/clinic/admin/overview", cq(day ? { date: day } : undefined)), get("/clinic/admin/sessions", cq({ from: t, to: t })).catch(() => null)]);
      return S.adminToday(o, s);
    },
  }),
  /** Attendance by session: by its own title, a name to find and a date range (default the last 30 days and the next 7). */
  sessionList: (f: { q?: string; from?: string; to?: string; kind?: string } = {}) => ({ queryKey: ak("session-list", JSON.stringify(f)), queryFn: async () => S.sessionList(await get("/clinic/admin/attendance/sessions", cq({ q: f.q || undefined, from: f.from || undefined, to: f.to || undefined, kind: f.kind || undefined }))) }),
  session: (id: string) => ({ queryKey: ak("session", id), queryFn: async () => S.sessionDetail(await get(`/clinic/admin/sessions/${enc(id)}/attendance`)) }),
  /** Leave, OPD leave and online attendance asked for, in one answer. */
  requests: () => ({ queryKey: ak("requests"), queryFn: async () => readRequests(await get("/clinic/admin/requests", cq())) }),
  /** Case PDFs, one per student per OPD day. */
  visits: () => ({ queryKey: ak("opd-visits"), queryFn: async () => readAdminVisits(await get("/clinic/admin/opd/visits", cq())) }),
  trackers: () => ({ queryKey: ak("trackers"), queryFn: async () => S.trackers(await get("/clinic/admin/trackers", cq())) }),
  timetable: () => ({
    queryKey: ak("timetable"),
    queryFn: async () => {
      const t = todayIST();
      const [slots, sessions] = await Promise.all([get("/clinic/admin/timetable", cq()), get("/clinic/admin/sessions", cq({ from: t, to: addDays(t, 13) }))]);
      return S.timetable(slots, sessions);
    },
  }),
  opd: () => ({
    queryKey: ak("opd"),
    queryFn: async (): Promise<C.OpdAdmin> => {
      const [settings, plan] = await Promise.all([get("/clinic/admin/opd/settings", cq()), get("/clinic/admin/opd/plan", cq())]);
      return { cohortId: (settings as { cohortId?: string } | null)?.cohortId ?? null, settings: S.opdSettings(settings), plan: S.plan(plan) };
    },
  }),
};

/** The calendar: every session of the cohort from `from` to `to` (a month's whole weeks). */
export function useSessionMonth(from: string, to: string, enabled = true) {
  cohortStore.use((s) => s.id);
  return useQuery({
    queryKey: ak("month", `${from}|${to}`),
    queryFn: async () => S.sessionMonth(await get("/clinic/admin/sessions", cq({ from, to }))),
    enabled,
  });
}

export function useAdminClinicToday(day?: string) {
  cohortStore.use((s) => s.id);
  return useQuery(clinicAdminQo.today(day));
}
/**
 * The batch a Batch filter marks: the answer's own once it is here, the one just picked while that
 * loads. Same batch, other dates: the answer's own again (the server may answer another batch than
 * the one picked, when that one is not on this screen).
 */
export function useBatchShown(now: { cohortId: string | null } | null | undefined): string | null {
  const picked = cohortStore.use((s) => s.id);
  const [seen, setSeen] = React.useState<{ picked: string | null; id: string | null } | null>(null);
  if (now && (seen?.picked !== picked || seen.id !== now.cohortId)) setSeen({ picked, id: now.cohortId });
  return now ? now.cohortId : seen?.picked === picked ? seen.id : picked;
}
/**
 * Admin Today counts every running batch this admin sees, not only the one picked in Clinic: each with
 * its name, which rows show when there are two or more. The picked one is the overview already loaded.
 */
export type BatchToday = { id: string; name: string; d: C.AdminClinicToday; /** Papers of offline cases to accept; null for the picked batch (its own query says). */ papers: number | null };
const MAX_BATCHES = 4;
export function useBatchesToday(): { list: BatchToday[]; many: boolean; loading: boolean } {
  const own = useAdminClinicToday();
  const running = (own.data?.cohorts ?? []).filter((c) => !c.ended).slice(0, MAX_BATCHES);
  const others = running.filter((c) => c.id !== own.data?.cohortId);
  const rest = useQueries({
    queries: others.map((c) => ({ queryKey: ["admin", "clinic", "overview-of", c.id], queryFn: async () => {
        const [o, p] = await Promise.all([get("/clinic/admin/overview", { cohort: c.id }), get("/clinic/admin/opd/papers", { cohort: c.id, state: "waiting" }).catch(() => null)]);
        const papers = (p as { papers?: { caseSource?: string }[] } | null)?.papers;
        return { d: S.adminToday(o), papers: Array.isArray(papers) ? papers.filter((x) => x.caseSource !== "opd").length : 0 };
      },
    })),
  });
  if (!own.data) return { list: [], many: false, loading: own.isPending && own.fetchStatus === "fetching" };
  const mine = running.find((c) => c.id === own.data.cohortId) ?? own.data.cohorts.find((c) => c.id === own.data!.cohortId);
  const list: BatchToday[] = own.data.cohortId ? [{ id: own.data.cohortId, name: mine?.name ?? "", d: own.data, papers: null }] : [];
  others.forEach((c, i) => {
    const x = rest[i]?.data;
    if (x) list.push({ id: c.id, name: c.name, ...x });
  });
  return { list, many: running.length > 1, loading: rest.some((q) => q.isPending && q.fetchStatus === "fetching") };
}

/** The cohort id every admin write names: the one picked, or the overview's. */
export function useCohortId(): string | null {
  const picked = cohortStore.use((s) => s.id);
  const o = useAdminClinicToday();
  return picked ?? o.data?.cohortId ?? null;
}

export function useSessionList(f: { q?: string; from?: string; to?: string; kind?: string }) {
  cohortStore.use((s) => s.id);
  const list = clinicAdminQo.sessionList(f);
  return useQuery({ ...list, placeholderData: keepWhileTyping(list.queryKey, choiceWithout("q")) });
}

/** The list refreshes every 10 seconds while the screen is open, so scans show as they come in. */
export const useSessionDetail = (id: string, live = true) => useQuery({ ...clinicAdminQo.session(id), enabled: id.length > 0, refetchInterval: live ? 10_000 : false });
export function useAdminRequests() {
  cohortStore.use((s) => s.id);
  return useQuery(clinicAdminQo.requests());
}
export function useAdminVisits() {
  cohortStore.use((s) => s.id);
  return useQuery(clinicAdminQo.visits());
}
export function useClinicStudents() {
  cohortStore.use((s) => s.id);
  return useQuery(clinicAdminQo.trackers());
}
export function useTimetable() {
  cohortStore.use((s) => s.id);
  return useQuery(clinicAdminQo.timetable());
}
export function useOpdAdmin() {
  cohortStore.use((s) => s.id);
  return useQuery(clinicAdminQo.opd());
}

/** What a clinic screen asks for first (for the prefetcher: a tap starts loading before the screen draws). */
export function clinicRouteReads(path: string[]): { queryKey: readonly unknown[] }[] {
  const [a, b, c, d] = path;
  if (a === "clinic") {
    if (b === "schedule") return [clinicQo.week(mondayOf(todayIST()))];
    if (b === "leave") return [clinicQo.leave(), onlineQo.mine()];
    if (b === "opd" || b === "availability") return [clinicQo.opd()];
    if (b === "attendance") return [clinicQo.attendance()];
    return [];
  }
  if (a === "admin" && b === "clinic") {
    if (!c) return [clinicAdminQo.today()];
    if ((c === "session" || c === "code") && d) return [clinicAdminQo.session(d)];
    if (c === "requests") return [clinicAdminQo.requests()];
    if (c === "papers") return [clinicAdminQo.visits()];
    if (c === "sessions") return [clinicAdminQo.sessionList()];
    if (c === "allowances" || c === "trackers") return [clinicAdminQo.trackers()];
    if (c === "timetable") return [clinicAdminQo.timetable()];
    if (c === "opd") return [clinicAdminQo.opd()];
  }
  return [];
}

const slotBody = (d: C.SlotDraft): W.ClinicSlotBody => ({ cohortIds: d.cohortIds, weekday: (["mon", "tue", "wed", "thu", "fri", "sat", "sun"].indexOf(d.weekday) + 1) % 7, start: d.start, end: d.end, kind: d.kind, title: d.title, place: d.place, onlineLink: d.link, compulsory: d.compulsory, validFrom: d.validFrom ?? null, validTo: d.validTo ?? null, datesSet: true });

export const adminClinicCalls = {
  code: async (sessionId: string) => S.showCode(await get(`/clinic/admin/sessions/${enc(sessionId)}/code`)),
  /** One mark by hand, now. The note is optional. The server never replaces a time already there; `made` says whether this mark created it. */
  mark: async (sessionId: string, studentId: string, state: C.MarkState, note?: string) => S.handMarkResult(await api.post<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance`, { userId: studentId, direction: state === "missing" ? "clear" : state, ...(note ? { note } : {}) } satisfies W.ClinicManualMarkBody)),
  /** Start tracking (scans are taken only after it), stop check-in, or start check-in again. */
  track: async (sessionId: string, action: W.ClinicTrackingBody["action"]) => S.sessionDetail(await api.post<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/tracking`, { action } satisfies W.ClinicTrackingBody)),
  /** One action for many students: in or out at a time (counted on time or not), on time, late rule, clear. */
  bulk: async (sessionId: string, body: W.ClinicBulkMarkBody | W.ClinicBulkUndoBody) => S.bulkResult(await api.post<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance/bulk`, body)),
  /** Everyone who checked in, or everyone expected, present and on time. */
  onTimeAll: async (sessionId: string, scope: W.ClinicOnTimeAllBody["scope"]) => S.bulkResult(await api.post<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance/on-time`, { scope } satisfies W.ClinicOnTimeAllBody)),
  /** Everyone checked in with no check-out gets one (`at` default: the planned end, or now while running). */
  checkOutAll: async (sessionId: string, at?: string) => S.bulkResult(await api.post<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance/check-out-all`, (at ? { at } : {}) satisfies W.ClinicCheckOutAllBody)),
  /** In at the planned start and out at the planned end where missing, counted on time. */
  fullAttendance: async (sessionId: string, scope: W.ClinicOnTimeAllBody["scope"]) => S.bulkResult(await api.post<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance/full`, { scope } satisfies W.ClinicOnTimeAllBody)),
  csv: async (sessionId: string) => S.csvFile(await get(`/clinic/admin/sessions/${enc(sessionId)}/attendance/csv`)),
  /** Approve, decline or take back one request (leave, OPD leave or online). */
  decideRequest: async (body: W.ClinicRequestDecideBody) => readDecided(await api.post<unknown>("/clinic/admin/requests/decide", body)),
  /** Accept one OPD day's PDF (cases counted, student present), send it back, or take a decision back. */
  decideVisit: async (paperId: string, body: W.ClinicVisitDecideBody) => readVisitDecided(await api.post<unknown>(`/clinic/admin/opd/visits/${enc(paperId)}`, body)),
  /** Attendance a certificate needs in this batch, 0 to 100. */
  setAttendanceMin: (cohortId: string, min: number) => api.put<{ min: number }>("/clinic/admin/attendance-min", { cohortId, min }),
  setLeaves: (cohortId: string, set: number, note: string, userIds?: string[]) => api.put<W.ClinicAllowanceResult>("/clinic/admin/allowances", { cohortId, userIds, set, note } satisfies W.ClinicAllowanceBody),
  setCases: (cohortId: string, base: number, userIds?: string[]) => api.put<{ changed: number }>("/clinic/admin/opd/quotas", { cohortId, userIds, base } satisfies W.ClinicQuotaBody),
  extraCases: (cohortId: string, userId: string, count: number, note?: string) => api.post<unknown>("/clinic/admin/opd/extras", { cohortId, userId, count, ...(note ? { note } : {}) } satisfies W.ClinicExtraBody),
  /** Takes one gift of extra cases away again. The base stays. */
  removeExtra: (id: string) => api.del<unknown>(`/clinic/admin/opd/case-extras/${enc(id)}`),
  setBatch: (cohortId: string, userId: string, batch: C.Batch) => api.put<unknown>("/clinic/admin/opd/batch", { cohortId, userId, batch } satisfies W.ClinicAdminBatchBody),
  remind: (cohortId: string) => api.post<W.ClinicRemindResult>("/clinic/admin/opd/remind", { cohortId }),
  addSlot: (d: C.SlotDraft) => api.post<unknown>("/clinic/admin/timetable", slotBody(d)),
  editSlot: (id: string, d: C.SlotDraft) => api.put<unknown>(`/clinic/admin/timetable/${enc(id)}`, slotBody(d)),
  removeSlot: (id: string) => api.del<unknown>(`/clinic/admin/timetable/${enc(id)}`),
  /** Makes the sessions from the timetable for the next 8 weeks (adds only what is missing). */
  apply: (cohortId: string) => api.post<W.ClinicApplyResult>("/clinic/admin/timetable/apply", { cohortId, from: todayIST(), to: addDays(todayIST(), 55) } satisfies W.ClinicApplyBody),
  /** `checkOverlap`: refused (409, reason "overlap") when another session of the cohort is on then; send again without it to add anyway. */
  addSession: async (d: C.OneOffDraft, checkOverlap = false) => S.session(await api.post<unknown>("/clinic/admin/sessions", { cohortIds: d.cohortIds, date: d.date, start: d.start, end: d.end, kind: d.kind, title: d.title, place: d.place, onlineLink: d.link, compulsory: d.compulsory, note: d.note, notify: true, ...(checkOverlap ? { checkOverlap: true } : {}), ...(d.repeatUntil ? { repeatUntil: d.repeatUntil } : {}) } satisfies W.ClinicSessionBody)),
  /** A mistaken session nobody has a mark on goes for good (409 has_marks otherwise). */
  removeSession: (id: string) => api.del<W.ClinicRemoveSessionResult>(`/clinic/admin/sessions/${enc(id)}`),
  /** Ends a weekly slot and removes its future sessions nobody has a mark on. `dryRun`: only counts. */
  stopRepeating: async (slotId: string, dryRun: boolean): Promise<C.StopRepeat> => {
    const r = (await api.post<unknown>(`/clinic/admin/timetable/${enc(slotId)}/stop`, { dryRun } satisfies W.ClinicStopRepeatBody)) as Partial<W.ClinicStopRepeatResult> | null;
    return { removed: Number(r?.removed ?? 0), cancelled: Number(r?.cancelled ?? 0), kept: Number(r?.kept ?? 0), endsOn: typeof r?.endsOn === "string" ? r.endsOn : null };
  },
  /** The calendar's Edit: only the fields that changed (cohorts too on a new server; an older one keeps them, see the answer's cohortIds). */
  editSession: async (id: string, patch: EditPatch, notify: boolean) => S.session(await api.patch<unknown>(`/clinic/admin/sessions/${enc(id)}`, { ...(patch as W.ClinicSessionPatch), notify } satisfies W.ClinicSessionPatch)),
  /** Cancel or put back on, at once (the toast has Undo). */
  setSessionStatus: async (id: string, status: "scheduled" | "cancelled") => S.session(await api.patch<unknown>(`/clinic/admin/sessions/${enc(id)}`, { status, notify: true } satisfies W.ClinicSessionPatch)),
  moveSession: async (id: string, b: { date: string; start: string; end: string; note: string | null }) => S.session(await api.patch<unknown>(`/clinic/admin/sessions/${enc(id)}`, { date: b.date, start: b.start, end: b.end, note: b.note, notify: true } satisfies W.ClinicSessionPatch)),
  cancelSession: async (id: string, note: string | null) => S.session(await api.patch<unknown>(`/clinic/admin/sessions/${enc(id)}`, { status: "cancelled", note, notify: true } satisfies W.ClinicSessionPatch)),
  dayNote: (cohortId: string, date: string, note: string) => api.put<unknown>("/clinic/admin/notes", { cohortId, date, note } satisfies W.ClinicDayNoteBody),
  saveOpdSettings: (cohortId: string, s: C.OpdSettings) => api.put<unknown>("/clinic/admin/opd/settings", S.settingsBody(cohortId, s)),
  generate: async (cohortId: string) => S.plan(await api.post<unknown>("/clinic/admin/opd/generate", { cohortId } satisfies W.ClinicGenerateBody)),
  moveSeat: async (body: W.ClinicMoveBody) => S.plan(await api.post<unknown>("/clinic/admin/opd/move", body)),
  publish: (cohortId: string) => api.post<W.ClinicPublishResult>("/clinic/admin/opd/publish", { cohortId, notify: true } satisfies W.ClinicPublishBody),
  discard: (cohortId: string) => api.del<{ deleted: number }>("/clinic/admin/opd/plan", { query: { cohort: cohortId } }),
};
