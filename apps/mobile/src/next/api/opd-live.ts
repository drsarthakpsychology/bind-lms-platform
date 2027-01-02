import { adminCalls } from "@/admin/api";
import { studentDetailsFrom } from "@/admin/safe";
import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { adminClinicCalls, clinicAdminQo, cohortStore } from "@/clinic/api";
import { WEEKDAYS, type AdminSession } from "@/clinic/contract";
import { boardCalls, boardQo } from "@/clinic/plan-api";
import type { Board } from "@/clinic/plan";
import { readAdminVisits, readRequests } from "@/clinic/requests";
import { adminRoundCalls, readPlaceBoard, readRoundAdmin, roundQo } from "@/clinic/rounds";
import * as S from "@/clinic/safe";
import { adminUpdateCalls, readAdminUpdates } from "@/clinic/team-page";
import { adminTeamCalls, readTeams } from "@/clinic/teams";
import { readAdminTravel } from "@/clinic/travel";
import { prefs } from "@/lib/storage";
import { decideHeld } from "@/next/held";
import type { Ask, AutoMessage, Before, CaseRow, DayState, Done, Half, OpdPort, OpdRules, Papers, PaperFilter, Plan, Session, Slot, Visit } from "./opd";

/** The real server, read into the shapes of ./opd.ts. What it can not do yet is false in `can` and throws here. */
const enc = encodeURIComponent;
const cohort = () => cohortStore.get().id ?? undefined;
const get = (path: string, query?: Record<string, string | number | undefined>) => api.get<unknown>(path, { query: { cohort: cohort(), ...query } });
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const text = (v: unknown): string | null => (typeof v === "string" && v ? v : null);
const today = () => new Date(api.serverNow() + 330 * 60_000).toISOString().slice(0, 10);
const plus = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const apart = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const notYet = async (): Promise<never> => {
  throw new ApiFailure("unavailable" as ConstructorParameters<typeof ApiFailure>[0], "This does not work yet.", 503);
};
const isOpd = (s: Pick<AdminSession, "kind">) => s.kind === "opd_morning" || s.kind === "opd_evening";
const halfOf = (s: Pick<AdminSession, "kind">): Half => (s.kind === "opd_evening" ? "evening" : "morning");

/** The batch the server chooses when he picked none, so a tap does not ask again. Never the batch he picked before. */
const known: { cohortId: string | null } = { cohortId: null };
async function cohortId(): Promise<string> {
  const picked = cohortStore.get().id;
  if (picked) return picked;
  if (known.cohortId) return known.cohortId;
  known.cohortId = (await clinicAdminQo.today().queryFn()).cohortId;
  if (!known.cohortId) throw new ApiFailure("not_found", "There is no batch yet.", 404);
  return known.cohortId;
}
/** Asked every time: a round kept from another batch would put students on the wrong schedule. */
async function roundId(cohortOf?: string): Promise<string | null> {
  const r = cohortOf ? readRoundAdmin(await get("/clinic/admin/opd/round", { cohort: cohortOf })) : await roundQo.admin().queryFn();
  // While the next months are being asked, the running schedule is the last published one.
  return r.round?.status === "published" ? r.round.id : ([...r.history].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))[0]?.id ?? null);
}
/** As far ahead as the server tells free seats. */
const SEAT_DAYS = 60;
/** The schedule with his own seats for single days, which the planner's board does not know. */
export const board = async (cohortOf?: string): Promise<W.ClinicPlaceBoard | null> => {
  const id = await roundId(cohortOf);
  if (!id) return null;
  const [b, own] = await Promise.all([api.get<unknown>(`/clinic/admin/opd/round/${enc(id)}/place`).then(readPlaceBoard), soft("/clinic/admin/opd/free-seats", { days: SEAT_DAYS, ...(cohortOf ? { cohort: cohortOf } : {}) })]);
  return withSeats(b, own, today());
};
/** Only sessions with room are in the free seats, so one that is missing there is full. */
export function withSeats(b: W.ClinicPlaceBoard, own: Record<string, unknown> | null, from: string): W.ClinicPlaceBoard {
  if (!own || text(own.blocked)) return b;
  const seats = new Map(many(own.items).map((x) => [`${String(x.date)}|${String(x.batch)}`, x.seats]));
  const last = plus(from, SEAT_DAYS);
  return { ...b, sessions: b.sessions.map((s) => (s.date < from || s.date > last ? s : { ...s, seats: Math.max(s.people.length, n0(seats.get(`${s.date}|${s.batch}`), s.people.length)) })) };
}
const sessions = async (from: string, to: string) => S.sessionMonth(await get("/clinic/admin/sessions", { from, to }));

/* "Came" without papers is kept only on this phone until the server has a place for it. */
const MARKED = "vibha.next.opd.marked";
const marked = async (): Promise<string[]> => {
  try {
    return (JSON.parse((await prefs.get(MARKED)) ?? "[]") as string[]).slice(-200);
  } catch {
    return [];
  }
};
const keepMarked = async (id: string, on: boolean) => prefs.set(MARKED, JSON.stringify([...(await marked()).filter((x) => x !== id), ...(on ? [id] : [])]));

/* The routes of docs/plans-next/api-server-day.md. An older server, or one without its database step, answers null and the part stays hidden. */
const soft = async (path: string, query?: Record<string, string | number | undefined>): Promise<Record<string, unknown> | null> => {
  try {
    const r = rec(await get(path, query));
    return r.ready === false ? null : r;
  } catch {
    return null;
  }
};
const many = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.map(rec) : []);
const words = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const n0 = (v: unknown, d: number): number => (typeof v === "number" ? v : d);
const slotOf = (v: unknown): Slot | null => {
  const r = rec(v);
  return text(r.date) && (r.batch === "morning" || r.batch === "evening") ? { date: r.date as string, half: r.batch } : null;
};
const info = () => soft("/clinic/admin/opd/info");
const daySettings = () => soft("/clinic/admin/opd/day-settings");
const lostDays = () => soft("/clinic/admin/opd/cancelled");
/** The three sentences, one below another. */
const written = (v: unknown): string | null => {
  const a = rec(rec(rec(v).written).answers);
  const t = ["surprised", "differently", "hard"].map((k) => text(a[k])).filter(Boolean).join("\n\n");
  return t || null;
};

const PAPERS: Record<string, Papers> = { waiting: "waiting", sent_back: "sent_back", accepted: "accepted", to_send: "none" };

/** Today's OPD is asked for every ten seconds, for the taps. The plan, the case counts and the words beside it change seldom: once a minute is enough. */
const slow = new Map<string, { at: number; p: Promise<unknown> }>();
function aMinute<T>(name: string, on: boolean, read: () => Promise<T>): Promise<T> {
  const key = `${name}|${cohortStore.get().id ?? ""}`;
  const had = slow.get(key);
  if (on && had && Date.now() - had.at < 60_000) return had.p as Promise<T>;
  const p = read();
  slow.set(key, { at: Date.now(), p });
  p.catch(() => slow.delete(key));
  return p;
}

async function readDay(date: string): Promise<{ date: string; sessions: Session[]; canWrite: boolean }> {
  const list = (await sessions(date, date)).filter((s) => isOpd(s) && s.date === date);
  if (!list.length) return { date, sessions: [], canWrite: true };
  const [raws, travel, track, place, done, refl, inf, lost] = await Promise.all([
    Promise.all(list.map((s) => api.get<unknown>(`/clinic/admin/sessions/${enc(s.id)}/attendance`))),
    get("/clinic/admin/travel").then(readAdminTravel).catch(() => null),
    aMinute("trackers", date === today(), () => clinicAdminQo.trackers().queryFn()).catch(() => null),
    aMinute("board", date === today(), () => board()).catch(() => null),
    marked(),
    date <= today() ? soft("/clinic/admin/reflections", { date }) : null,
    aMinute("info", date === today(), info),
    list.some((s) => s.status === "cancelled") ? lostDays() : null,
  ]);
  const notes = refl?.on === true ? many(refl.items) : [];
  const now = api.serverNow();
  return {
    date,
    canWrite: true,
    sessions: list
      .map((s, i): Session => {
        const d = S.sessionDetail(raws[i]);
        const life = rec(rec(rec(raws[i]).life).people);
        const half = halfOf(s);
        const over = now >= new Date(`${s.date}T${s.end}:00+05:30`).getTime();
        const all = d.roster.map((r) => r.studentId);
        const visits = d.roster.map((r): Visit => {
          const mine = rec(life[r.studentId]);
          const tap = rec(mine.day);
          const reached = text(rec(tap.reached).at);
          const left = rec(tap.left);
          const late = rec(tap.late);
          const t = travel?.items.find((x) => x.person.userId === r.studentId && x.date === date);
          const mates = place?.people.find((p) => p.userId === r.studentId)?.partners ?? t?.linked.map((l) => l.userId) ?? [];
          const c = track?.items.find((x) => x.studentId === r.studentId);
          const cases = r.visit?.cases ?? null;
          const papers: Papers = r.visit ? (r.visit.state === "accepted" && cases === 0 ? "zero" : PAPERS[r.visit.state]!) : "none";
          const absent = !!r.markedAbsent;
          const mineNotes = notes.filter((x) => x.userId === r.studentId);
          const reflectionText = mineNotes.map(written).filter(Boolean).join("\n\n") || null;
          const from = (c?.casesDone ?? 0) + (papers === "accepted" ? 1 - (cases ?? 0) : 1);
          const n = cases ?? 2;
          return {
            id: text(mine.assignmentId) ?? `${s.id}:${r.studentId}`, userId: r.studentId, name: r.name, phone: null,
            // Which cases this day is for can only be told for today and the last day; further away it would be a guess.
            caseNos: c && Math.abs(apart(today(), date)) <= 1 ? Array.from({ length: Math.min(n, Math.max(0, c.opdTotal - from + 1)) }, (_, k) => from + k) : [],
            cases, mark: r.state === "leave" ? "leave" : absent ? "absent" : r.inAt || r.state === "in" || r.state === "out" || papers !== "none" ? "came" : "open",
            reached, ...(rec(tap.reached).byAdmin === true ? { reachedByAdmin: true } : {}), left: text(left.at) ? { at: text(left.at)!, later: left.later === true } : null,
            late: text(late.newTime) ? { time: text(late.newTime)!, reason: text(late.reason) } : t?.held ? { time: t.held.newTime, reason: t.held.reason } : null,
            notThere: tap.notThere === true, papers, ...(r.visit?.noCase ? { noCase: r.visit.noCase } : {}), paperId: r.visit?.paperId ?? null, sentAt: null, backNote: r.visit?.state === "sent_back" ? r.visit.note : null, ...(r.visit?.same ? { same: r.visit.same } : {}), reflection: mineNotes.length ? (mineNotes.every((x) => x.state === "written") ? "done" : mineNotes.some((x) => x.state === "late") ? "missing" : "none") : "none", reflectionText,
            with: d.roster.filter((o) => mates.includes(o.studentId) && all.includes(o.studentId)).map((o) => o.name), guests: t?.guests ?? 0, goingBack: t?.returnTime ?? null, note: t?.note ?? null, first: !!c && c.casesDone === 0 && c.visits === 0, extra: false, oftenLate: false,
          };
        });
        const seats = place?.sessions.find((x) => x.date === s.date && x.batch === half)?.seats ?? Math.max(visits.length, 0);
        return { id: s.id, date: s.date, half, batch: "", start: s.start, end: s.end, seats, cancelled: s.status === "cancelled", ...(rec(rec(raws[i]).life).reachedOff === true ? { reachedOff: true } : {}), note: s.status === "cancelled" ? s.note : null, bring: ownList(inf, s.date, half), marked: done.includes(s.id) || (over && visits.every((v) => v.mark !== "open")), visits, gone: goneOf(raws[i]), told: s.status === "cancelled" ? toldOf(lost, s.id) : null, want: [] };
      })
      .sort((a, b) => a.start.localeCompare(b.start)),
  };
}

/** Who was planned for this day and went, in the server's words. */
function goneOf(raw: unknown): Session["gone"] {
  return many(rec(rec(raw).life).gone).map((g) => {
    const to = rec(g.to);
    const half = to.batch === "morning" || to.batch === "evening" ? to.batch : null;
    return { userId: String(g.userId), name: text(g.name) ?? "Student", to: text(to.date) ? { date: to.date as string, half } : null };
  });
}
/** What stands on this day's list and not on the usual one. */
function ownList(inf: Record<string, unknown> | null, date: string, half: Half): string | null {
  const own = many(inf?.days).find((d) => d.date === date && d.batch === half);
  const extra = own ? words(own.bring).filter((w) => !words(inf?.bring).includes(w)) : [];
  return extra.length ? extra.join(", ") : null;
}
function toldOf(lost: Record<string, unknown> | null, sessionId: string): Session["told"] {
  const item = many(lost?.items).find((x) => x.sessionId === sessionId);
  return { read: 0, of: 0, needDay: many(item?.people).map((p) => ({ userId: String(p.userId), name: text(p.name) ?? "Student" })) };
}

const ASK_KIND = (x: W.ClinicRequestItem): Ask["kind"] => (x.section === "online" ? "online" : x.source === "change" ? "day" : x.source === "range" ? "away" : x.section === "opd" ? "opdLeave" : /early/i.test(x.what) ? "early" : "leave");
const toAsk = (x: W.ClinicRequestItem): Ask => ({ id: x.id, userId: x.userId, name: x.name ?? x.roll ?? "Student", kind: ASK_KIND(x), what: x.what, date: null, reason: x.reason, uses: x.leaves ? { n: x.leaves.uses, left: x.leaves.left, over: x.leaves.over } : null, then: null, partner: x.partners ? { userId: "", name: x.partners.names } : null, team: null, status: x.status === "waiting" ? "waiting" : x.status === "approved" ? "yes" : "no", answer: x.note, at: x.createdAt });
const source = (a: Ask): W.ClinicRequestSource => (a.kind === "online" ? "online" : a.kind === "day" || a.kind === "half" ? "change" : a.kind === "away" ? "range" : "leave");

const visitRow = (v: W.ClinicAdminVisitCase, state: PaperFilter): CaseRow => ({ id: v.assignmentId, paperId: v.paperId, userId: v.userId, name: v.name ?? v.roll ?? "Student", phone: null, date: v.date, half: v.batch, caseNos: [], cases: v.cases, state, sentAt: v.sentAt, late: false, daysLate: v.lastDate ? Math.max(0, apart(v.lastDate, today())) : 0, reminded: 0, backNote: v.note, reflectionText: null, reflection: "none", ...(v.check?.same ? { same: v.check.same } : {}), ...(v.earlier ? { earlier: v.earlier } : {}), ...(v.noCase ? { noCase: { note: v.noCase.note } } : {}) });

/** One lock and his own seats on the server: a seat goes once, and a day with more seats takes more. All of them, or nothing. */
async function putOn(ids: string[], to: Slot, instead?: Record<string, string>): Promise<Done> {
  return giveDay(await cohortId(), ids, to, instead);
}
export async function giveDay(id: string, ids: string[], to: Slot, instead?: Record<string, string>): Promise<Done> {
  // Through the door that holds the notice: nobody is told before the ten seconds are over.
  const { result, undo: back } = await decideHeld({ door: "seat", cohortId: id, date: to.date, batch: to.half, userId: ids[0]!, ...(ids.length > 1 ? { others: ids.slice(1) } : {}), ...(instead && Object.keys(instead).length ? { swaps: instead } : {}) });
  return { told: text(result.message) ?? "They are told", undo: back };
}
const boardRow = async () => (await boardQo.board().queryFn()) as Board;
const rulesOf = async (): Promise<OpdRules> => {
  const [b, set, t, mail, ds, first] = await Promise.all([boardRow(), clinicAdminQo.opd().queryFn(), get("/clinic/admin/opd/teams").then(readTeams), boardQo.emails().queryFn().catch(() => null), daySettings(), soft("/clinic/admin/opd/papers-first")]);
  const r = b.rules;
  const seats = Math.max(1, ...WEEKDAYS.flatMap((d) => [set.settings.seats[d].morning, set.settings.seats[d].evening]));
  const auto: AutoMessage[] = mail ? [{ id: "weekly", title: "OPD email", when: `Every ${mail.everyDays} days`, on: mail.enabled, time: mail.sendTime, words: mail.body, subject: mail.subject, who: mail.audience, everyDays: mail.everyDays, email: true, sample: { "{first_name}": "Riya", "{link}": "the link to the app" } }] : [];
  return { switches: ds ? { reflections: ds.reflections === true, papersAuto: ds.papersAuto === true, askPartner: ds.askPartner === true, certificateWaits: ds.certificateWaits === true, papersFirst: first?.on === true } : null, seats: ds ? n0(ds.seats, seats) : seats, cases: b.rows.length ? mostly(b.rows.map((x) => x.cases.required - (x.cases.extra ?? 0))) : 8, casesPerVisit: set.settings.casesPerVisit, times: t.times, remindAfterDays: ds ? n0(ds.papersMessageDay, r.docGraceDays) : r.docGraceDays, queueAfterDays: n0(ds?.papersCardDay, 4), reflectionDays: n0(ds?.reflectionDays, 2), outsideDays: r.offlineDocDays, paperMb: r.paperMaxMb, mmcq: r.docKinds.includes("mmcq"), changeUntil: r.choicesLockAt ?? null, opdHours: 3, startBy: (["1m", "2m", "3m", "other"] as const).map((key) => ({ key, title: { "1m": "1 month", "2m": "2 months", "3m": "3 months", other: "Another length" }[key], date: r.startRules.find((x) => x.durationKey === key)?.startDate ?? null })), auto };
};
const mostly = (n: number[]): number => [...n].sort((a, b) => n.filter((x) => x === b).length - n.filter((x) => x === a).length)[0] ?? 8;
const team = (body: W.ClinicTeamEditBody) => adminTeamCalls.change(body);
/** The published schedule of this batch. Undo uses the same one, also when he looks at another batch by then. */
const published = async () => {
  const id = await roundId();
  if (!id) throw new ApiFailure("not_found", "There is no published schedule yet.", 404);
  return (body: W.ClinicRoundLiveEdit) => adminRoundCalls.live(id, body);
};

const can: OpdPort["can"] = { allBatches: false, reflections: false, readCancel: false, bring: false, before: false, moreTime: false, askExtra: false, autoMessages: false, paperDays: false, opdHours: false, resend: true, askDetails: false, makeTeam: false, addToPlan: false, openDay: false, oneDaySeats: false };

export const liveOpd: OpdPort = {
  can,

  overview: async () => {
    const [o, r, v, q, t, ds, inf, free] = await Promise.all([clinicAdminQo.today().queryFn(), roundQo.admin().queryFn(), get("/clinic/admin/opd/visits").then(readAdminVisits), get("/clinic/admin/requests").then(readRequests), get("/clinic/admin/opd/teams").then(readTeams).catch(() => null), daySettings(), info(), soft("/clinic/admin/opd/free-seats", { days: 1 })]);
    if (!cohortStore.get().id) known.cohortId = o.cohortId;
    Object.assign(can, { reflections: ds?.reflections === true, paperDays: !!ds, moreTime: ds?.papersAuto === true, askDetails: false, bring: !!inf, before: !!inf, oneDaySeats: !!free });
    const s = r.round?.status;
    const until = s === "published" ? r.round!.endDate : (r.history[0]?.endDate ?? null);
    return {
      batches: o.cohorts.filter((c) => !c.ended || c.id === o.cohortId).map((c) => ({ id: c.id, name: c.name })), older: o.older ?? [], batchId: o.cohortId, canWrite: o.canWrite, ended: !!o.cohorts.find((c) => c.id === o.cohortId)?.ended,
      requests: Object.values(q.sections).reduce((n, x) => n + x.waiting.length, 0) + (q.needsDay?.length ?? 0), papers: v.waiting.length,
      schedule: { state: s === "collecting" ? "asking" : s === "closed" ? "closed" : s === "draft" || s === "publishing" ? "draft" : s === "published" ? "published" : "none", until, answered: r.answered.count, of: r.answered.total, undoUntil: undo.until && Date.parse(undo.until) > api.serverNow() ? undo.until : null },
      teams: t?.teams.length ?? r.liveTeams, teamsWithoutLead: t?.teams.filter((x) => !x.leadId && x.members.length).length ?? 0, stepsReady: many(inf?.steps).length > 0, holidays: {},
    };
  },
  month: async (from, to) => {
    const [list, place, v] = await Promise.all([sessions(from, to), board().catch(() => null), get("/clinic/admin/opd/visits").then(readAdminVisits).catch(() => null)]);
    const out = new Map<string, DayState>();
    const t = today();
    for (const s of list.filter(isOpd)) {
      const d = out.get(s.date) ?? { date: s.date, sessions: 0, come: 0, free: 0, cancelled: true, todo: false };
      d.sessions++;
      if (s.status !== "cancelled") {
        d.cancelled = false;
        const p = place?.sessions.find((x) => x.date === s.date && x.batch === halfOf(s));
        d.come += p?.people.length ?? s.counts.expected;
        if (p && s.date > t) d.free += Math.max(0, p.seats - p.people.length);
      }
      d.todo ||= !!v?.waiting.some((x) => x.date === s.date);
      out.set(s.date, d);
    }
    return [...out.values()];
  },
  day: readDay,
  seats: async () => {
    const [b, track] = await Promise.all([board(), clinicAdminQo.trackers().queryFn()]);
    if (!b) return { sessions: [], people: [], until: null };
    return {
      until: b.sessions[b.sessions.length - 1]?.date ?? null,
      sessions: b.sessions.map((s) => ({ id: null, date: s.date, half: s.batch, seats: s.seats, people: s.people.map((p) => ({ userId: p.userId, name: p.name ?? "Student" })) })),
      people: b.people.map((p) => {
        const c = track.items.find((x) => x.studentId === p.userId);
        return { id: p.userId, name: p.name ?? p.roll ?? "Student", phone: null, roll: p.roll, done: c?.casesDone ?? 0, need: c?.opdTotal || 8, days: p.days.filter((d) => d.date >= b.from).map((d) => ({ date: d.date, half: d.batch })), movable: p.movable, away: p.away, asked: p.timePref, partners: p.partners, behind: p.behind, joinsOn: p.joinedOn, onList: p.onList, weekdays: [] };
      }),
    };
  },
  papers: async () => {
    const [v, miss, refl] = await Promise.all([get("/clinic/admin/opd/visits").then(readAdminVisits), soft("/clinic/admin/opd/papers-missing"), soft("/clinic/admin/reflections")]);
    const notes = refl?.on === true ? many(refl.items) : [];
    const accepted = v.accepted.map((x): CaseRow => {
      const mine = notes.filter((r) => r.assignmentId === x.assignmentId);
      const t = mine.map(written).filter(Boolean).join("\n\n") || null;
      const open = mine.some((r) => r.state !== "written");
      const late = mine.some((r) => rec(r.written).late === true);
      return { ...visitRow(x, open ? "reflection" : late ? "late" : "accepted"), late, reflectionText: t, reflection: !mine.length ? "none" : open ? "missing" : "done" };
    });
    const missingRow = (x: W.ClinicAdminVisitCase): CaseRow => {
      const m = many(miss?.items).find((r) => r.assignmentId === x.assignmentId);
      return { ...visitRow(x, "missing"), reminded: text(m?.remindedAt) ? 1 : 0, ...(text(m?.moreUntil) ? { daysLate: Math.max(0, apart(String(m!.moreUntil).slice(0, 10), today())) } : {}) };
    };
    return { canWrite: true, rows: [...v.waiting.map((x) => visitRow(x, "read")), ...v.sentBack.map((x) => visitRow(x, "back")), ...accepted, ...v.notSent.map(missingRow)] };
  },
  asks: async () => {
    const [r, lost] = await Promise.all([get("/clinic/admin/requests").then(readRequests), lostDays()]);
    const day = (id: string) => slotOf(many(lost?.items).flatMap((x) => many(x.people)).find((p) => p.userId === id)?.suggest);
    const all = Object.values(r.sections);
    return { needDay: (r.needsDay ?? []).map((n) => ({ userId: n.userId, name: n.name ?? "Student", lost: n.dates, suggest: day(n.userId) })), waiting: all.flatMap((s) => s.waiting).map(toAsk).sort((a, b) => a.at.localeCompare(b.at)), answered: all.flatMap((s) => s.decided).map(toAsk).sort((a, b) => b.at.localeCompare(a.at)) };
  },
  round: async () => ({ ...(await roundQo.admin().queryFn()), undoUntil: undo.until }),
  plan: async (id) => (await roundQo.preview(id).queryFn()) as Plan,
  teams: async () => {
    const [t, s, track, b, news] = await Promise.all([get("/clinic/admin/opd/teams").then(readTeams), adminSchedule(), clinicAdminQo.trackers().queryFn(), board().catch(() => null), get("/clinic/admin/team-updates").then(readAdminUpdates).catch(() => null)]);
    const person = (u: { userId: string; name: string | null; roll: string | null }, lead: boolean) => {
      const c = track.items.find((x) => x.studentId === u.userId);
      return { id: u.userId, name: u.name ?? u.roll ?? "Student", phone: null, done: c?.casesDone ?? 0, need: c?.opdTotal || 8, lead, partners: b?.people.find((p) => p.userId === u.userId)?.partners ?? [] };
    };
    const seen = JSON.parse((await prefs.get(SEEN)) ?? "{}") as Record<string, string>;
    return {
      canWrite: true,
      teams: t.teams.map((x) => ({ id: x.id, name: x.name, half: x.batch, batch: "", leadId: x.leadId, members: x.members.map((m) => person(m, m.lead)).sort((a, c) => Number(c.lead) - Number(a.lead) || a.name.localeCompare(c.name)), days: [...new Set(s.filter((d) => d.team?.id === x.id && d.date >= today()).map((d) => d.date))].sort(), unread: news?.updates.filter((u) => u.teamId === x.id && !u.removed && u.at > (seen[x.id] ?? "")).length ?? 0, chatLink: null })),
      without: t.students.filter((x) => !x.teamId).map((x) => person(x, false)),
    };
  },
  news: async (teamId) => {
    const u = readAdminUpdates(await get("/clinic/admin/team-updates", { team: teamId }));
    const seen = JSON.parse((await prefs.get(SEEN)) ?? "{}") as Record<string, string>;
    await prefs.set(SEEN, JSON.stringify({ ...seen, [teamId]: new Date(api.serverNow()).toISOString() }));
    return u.updates.map((x) => ({ id: x.id, author: x.authorName ?? "The lead", text: x.text, at: x.at, removed: x.removed, replies: x.replies.map((r) => ({ id: r.id, author: r.authorName ?? "Student", mine: r.from === "admin", text: r.text, at: r.at, removed: r.removed })) }));
  },
  before: async () => {
    const r = await info();
    if (!r) return notYet();
    return { bring: words(r.bring), first: text(r.first) ?? "", showSteps: r.stepsOn === true, steps: many(r.steps).map((x) => ({ id: String(x.id), text: text(x.text) ?? "", photo: text(rec(x.photo).url), photoId: text(rec(x.photo).id) })) };
  },
  rules: rulesOf,
  phone: async (userId) => studentDetailsFrom(await api.get<unknown>(`/admin/students/${enc(userId)}/details`)).values?.phone || null,

  give: putOn,
  takeOff: async (userId, date) => {
    const b = await board();
    const s = b?.sessions.find((x) => x.date === date && x.people.some((p) => p.userId === userId));
    if (!b || !s) throw new ApiFailure("not_found", "This changed a moment ago. Pull down to see the new list.", 404);
    if (s.people.find((p) => p.userId === userId)?.off) {
      const r = await adminRoundCalls.place(b.roundId, { action: "off", userIds: [userId], date });
      return { told: r.told, undo: async () => { for (const u of r.undo) await adminRoundCalls.place(b.roundId, u); } };
    }
    const id = await cohortId();
    const version = (await boardRow()).rules.version;
    const r = await boardCalls.day({ cohortId: id, action: "remove", userId, date, batch: s.batch, version });
    return { told: r.note ?? "The student is told", undo: r.undo ? () => boardCalls.day({ cohortId: id, action: "restore", userId, date, batch: s.batch, version: r.version, restore: r.undo! }) : undefined };
  },
  markDay: async (sessionId, absent) => {
    // Somebody marked absent before and ticked now did come: their mark goes away.
    const was = S.sessionDetail(await api.get<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance`)).roster.filter((r) => r.markedAbsent).map((r) => r.studentId);
    const came = was.filter((id) => !absent.includes(id));
    const fresh = absent.filter((id) => !was.includes(id));
    const c = came.length ? await adminClinicCalls.bulk(sessionId, { userIds: came, action: "clear" }) : null;
    const r = fresh.length ? await adminClinicCalls.bulk(sessionId, { userIds: fresh, action: "absent" }) : null;
    await keepMarked(sessionId, true);
    return { told: "Saved", undo: async () => {
      if (r?.undoId) await adminClinicCalls.bulk(sessionId, { action: "undo", undoId: r.undoId });
      if (c) await adminClinicCalls.bulk(sessionId, { userIds: came, action: "absent" });
      await keepMarked(sessionId, false);
    } };
  },
  markOne: async (sessionId, visitId, as, takeCases) => {
    const [d, rawDay] = await Promise.all([api.get<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance`).then(S.sessionDetail), api.get<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance`)]);
    const people = rec(rec(rec(rawDay).life).people);
    const row = d.roster.find((r) => text(rec(people[r.studentId]).assignmentId) === visitId || `${sessionId}:${r.studentId}` === visitId);
    if (!row) throw new ApiFailure("not_found", "This changed a moment ago. Pull down to see the new list.", 404);
    // Accepted cases are taken back in one step with the mark, so the two never disagree.
    if (as === "absent" && takeCases && row.visit?.paperId) {
      const p = row.visit;
      await adminClinicCalls.decideVisit(p.paperId!, { decision: "absent" });
      return { told: "Saved", undo: () => adminClinicCalls.decideVisit(p.paperId!, { decision: "accept", present: true, ...(p.cases !== null ? { cases: p.cases } : {}) }) };
    }
    const r = await adminClinicCalls.bulk(sessionId, { userIds: [row.studentId], action: as === "absent" ? "absent" : "clear" });
    // Only an absent mark answers its own undo. Taking one away is undone by marking it again.
    const again = as !== "absent" && row.markedAbsent ? () => adminClinicCalls.bulk(sessionId, { userIds: [row.studentId], action: "absent" }) : undefined;
    return { told: "Saved", undo: r.undoId ? () => adminClinicCalls.bulk(sessionId, { action: "undo", undoId: r.undoId! }) : again };
  },
  zeroCases: async (visitId) => {
    await boardCalls.correctLog(visitId, { cases: 0, present: true, reason: "No patient that day" });
    return { told: "Present, 0 cases" };
  },
  markReached: async (userId, date) => {
    const id = await cohortId();
    await api.post<unknown>("/clinic/admin/opd/day/reached", { cohortId: id, userId, date });
    return { told: "Marked as reached", undo: () => api.post<unknown>("/clinic/admin/opd/day/undo", { cohortId: id, userId, date, what: "reached" }) };
  },
  undoTap: async (userId, date, what) => {
    await api.post<unknown>("/clinic/admin/opd/day/undo", { cohortId: await cohortId(), userId, date, what });
    return { told: "Taken back" };
  },
  cancel: async (s, reason, newDays) => {
    const note = S.sessionDetail(await api.get<unknown>(`/clinic/admin/sessions/${enc(s.id)}/attendance`)).session.note ?? null;
    const picks = Object.entries(newDays).flatMap(([userId, to]) => (to ? [{ userId, date: to.date, batch: to.half }] : []));
    if (await lostDays()) {
      // The server keeps who lost the day, gives all new days in one step, and can put everything back.
      const id = await cohortId();
      await adminClinicCalls.cancelSession(s.id, reason || null);
      let undoId: string | null = null;
      let told = "They are told";
      let warn: string | undefined;
      if (picks.length) {
        try {
          const r = rec(await api.post<unknown>("/clinic/admin/opd/cancelled/confirm", { cohortId: id, sessionId: s.id, picks }));
          undoId = text(r.undoId);
          told = text(r.message) ?? told;
        } catch (e) {
          // Cancelled, but a place was just taken: they stand under "Needs a day", nobody is lost.
          told = warn = `Cancelled, but the new days were not given. ${e instanceof ApiFailure ? e.message : ""} They stand under Requests.`;
        }
      }
      return { told, warn, undo: async () => { if (undoId) await api.post<unknown>("/clinic/admin/opd/cancelled/undo", { cohortId: id, undoId }); await onAgain(s.id, note); } };
    }
    // First everybody gets the new day, then the OPD is cancelled: nobody is ever left without one (engine/guard.ts:111).
    const back: (() => Promise<unknown>)[] = [];
    try {
      for (const [userId, to] of Object.entries(newDays))
        if (to) {
          const r = await putOn([userId], to, { [userId]: s.date });
          if (r.undo) back.unshift(r.undo);
        }
      await adminClinicCalls.cancelSession(s.id, reason || null);
    } catch (e) {
      for (const b of back) await b().catch(() => undefined);
      throw e;
    }
    return { told: "They are told", undo: async () => { await onAgain(s.id, note); for (const b of back) await b(); } };
  },
  putBack: async (s) => {
    // The note says why it was cancelled: it must not stand on a day that is on.
    await onAgain(s.id, null);
    return { told: "The OPD is on again", undo: () => adminClinicCalls.cancelSession(s.id, s.note) };
  },
  setTime: async (id, start, end) => {
    const was = S.sessionDetail(await api.get<unknown>(`/clinic/admin/sessions/${enc(id)}/attendance`)).session;
    await adminClinicCalls.editSession(id, { start, end }, true);
    return { told: "They are told", undo: () => adminClinicCalls.editSession(id, { start: was.start, end: was.end }, true) };
  },
  setSeats: async (slot, seats) => {
    const id = await cohortId();
    const was = many((await soft("/clinic/admin/opd/free-seats", { days: 60 }))?.items).find((x) => x.date === slot.date && x.batch === slot.half);
    const put = (n: number | null) => api.put<unknown>("/clinic/admin/opd/free-seats/seats", { cohortId: id, date: slot.date, batch: slot.half, seats: n });
    await put(seats);
    // A full session is not in the list, so its own number is not known: then there is no exact way back.
    return { told: `${seats} seats`, undo: was ? () => put(was.ownSeats === true ? n0(was.seats, 4) : null) : undefined };
  },
  setBring: async (sessionId, w) => {
    const [id, inf, d] = await Promise.all([cohortId(), info(), api.get<unknown>(`/clinic/admin/sessions/${enc(sessionId)}/attendance`).then(S.sessionDetail)]);
    if (!inf) return notYet();
    const batch = halfOf(d.session);
    const own = many(inf.days).find((x) => x.date === d.session.date && x.batch === batch);
    const put = (bring: string[] | null) => api.put<unknown>("/clinic/admin/opd/info/day", { cohortId: id, date: d.session.date, batch, bring, tell: true });
    await put(w ? [...words(inf.bring), w] : null);
    return { told: "Saved", undo: () => put(own ? words(own.bring) : null) };
  },
  openDay: notYet,
  message: async (userIds, words, email) => {
    const r = await adminCalls.send({ to: "students", userIds, title: "Message from VIBHA", body: words, alsoEmail: email });
    return { told: `Sent to ${r.sent}${r.emailed ? `, ${r.emailed} by email` : ""}` };
  },
  share: (id) => adminClinicCalls.csv(id),

  remindPapers: async (rows) => {
    const ids = (l: CaseRow[]) => [...new Set(l.map((x) => x.userId))];
    // Whose papers are accepted owes only the sentences: they must not read that papers are missing.
    const notes = ids(rows.filter((x) => x.state === "reflection"));
    const papers = ids(rows.filter((x) => x.state !== "reflection"));
    const told: string[] = [];
    if (papers.length) {
      const r = rec(await api.post<unknown>("/admin/nudge", { kind: "pdf", userIds: papers, title: "Your case papers are missing", text: "Please send the papers of your last OPD. Without them the day does not count.", alsoEmail: false }));
      told.push(text(r.message) ?? `${papers.length} are reminded`);
    }
    if (notes.length) {
      const r = await adminCalls.send({ to: "students", userIds: notes, title: "Your reflection is missing", body: "Your case papers are accepted. Please write the reflection for that OPD day too. It is open in VIBHA, under your cases.", alsoEmail: false });
      told.push(`${r.sent} ${r.sent === 1 ? "is" : "are"} reminded`);
    }
    return { told: told.join(" ") };
  },
  takeBackPaper: async (row) => ({ told: (await adminClinicCalls.decideVisit(row.paperId!, { decision: "take_back" })).message }),
  moreTime: async (row, days) => {
    const post = (b: Record<string, unknown>) => api.post<unknown>("/clinic/admin/opd/papers-missing", { assignmentId: row.id, ...b });
    const r = rec(await post({ action: "more_days", days }));
    return { told: text(r.message) ?? "Saved", undo: () => post({ action: "undo" }) };
  },
  addOutside: async (userId, count, note, seen) => {
    await boardCalls.addOffline({ cohortId: await cohortId(), userId, count, ...(note ? { remarks: note } : {}), verified: seen });
    return { told: `${count} added` };
  },

  answer: async (a, yes, o) => {
    const { result, undo: back } = await decideHeld({ door: "request", source: source(a), id: a.id, decision: yes ? "approve" : "decline", ...(o.note ? { note: o.note } : {}), ...(yes && a.partner ? { partners: "together" as const } : {}) });
    return { told: result.message, undo: back };
  },
  reopen: async (a) => {
    const r = await adminClinicCalls.decideRequest({ source: source(a), id: a.id, decision: "take_back" });
    return { told: r.message, undo: () => adminClinicCalls.decideRequest({ source: source(a), id: a.id, decision: a.status === "yes" ? "approve" : "decline", ...(a.answer ? { note: a.answer } : {}), ...(a.status === "yes" && a.partner ? { partners: "together" as const } : {}) }) };
  },
  setAway: async (userId, from, to, reason) => {
    const id = await cohortId();
    const r = await boardCalls.addRange({ cohortId: id, userId, from, to, ...(reason ? { reason } : {}) });
    return { told: "Saved", undo: () => boardCalls.removeRange(r.id, id) };
  },

  openRound: async (b) => {
    const id = await cohortId();
    const was = await roundQo.admin().queryFn();
    const r = await adminRoundCalls.open({ cohortId: id, startDate: b.from, endDate: b.to, closesOn: b.closesOn, closesTime: b.closesAt, notify: !b.fromLast, ...(b.fromLast && was.round ? { copyFromRoundId: was.round.id } : {}), ...(b.people ? { emails: was.people.filter((p) => b.people!.includes(p.userId)).map((p) => p.email ?? "").filter(Boolean) } : {}) });
    if (r.round) await prefs.set(`${WISH}${r.round.id}`, JSON.stringify({ weekdays: b.weekdays, seats: b.seats, changes: b.changes }));
    return { told: b.fromLast ? "Their last answers are used" : `${r.answered.total} are asked` };
  },
  closeRound: async (id) => { await adminRoundCalls.patch(id, { action: "close" }); return { told: "Closed", undo: () => adminRoundCalls.patch(id, { action: "reopen", closesOn: plus(today(), 1), closesTime: "21:00" }) }; },
  moreTimeToAnswer: async (id, on, at) => { await adminRoundCalls.patch(id, { action: "reopen", closesOn: on, closesTime: at }); return { told: "Saved" }; },
  stopRound: async (id) => { await adminRoundCalls.patch(id, { action: "cancel" }); return { told: "Stopped asking" }; },
  remindRound: async (id) => ({ told: `${(await adminRoundCalls.remind(id)).notified} are reminded` }),
  setLeads: async (id, ids) => { const was = (await roundQo.admin().queryFn()).round?.leadIds ?? []; await adminRoundCalls.patch(id, { action: "leads", leadIds: ids }); return { told: "Saved", undo: () => adminRoundCalls.patch(id, { action: "leads", leadIds: was }) }; },
  answerFor: async (id, userId, p) => { await adminRoundCalls.patch(id, { action: "pref", userId, pref: { timePref: p.time, weekdays: p.weekdays, unavailable: p.away } }); return { told: "Saved" }; },
  letChange: async (id, userId) => { await adminRoundCalls.patch(id, { action: "unlock", userId }); return { told: "Saved" }; },
  offList: async (id, userId) => { const p = (await roundQo.admin().queryFn()).people.find((x) => x.userId === userId); await adminRoundCalls.patch(id, { action: "uninvite", userIds: [userId] }); return { told: "Saved", undo: p?.email ? () => adminRoundCalls.patch(id, { action: "invite", emails: [p.email!] }) : undefined }; },
  addToList: async (id, emails) => { const r = (await adminRoundCalls.patch(id, { action: "invite", emails })).inviteResult; const lost = (r?.notFound.length ?? 0) + (r?.notInCohort.length ?? 0); return { told: `${r?.added ?? 0} added${lost ? `, ${lost} not found` : ""}` }; },
  fill: async (id, o) => {
    const wish = JSON.parse((await prefs.get(`${WISH}${id}`)) ?? "null") as { weekdays: number[]; seats: { morning: number; evening: number }; changes: W.ClinicSeatChange[] } | null;
    const seats = o.seats ?? wish?.seats;
    // One team for each session holds only up to 4 students; with more seats the teams may mix.
    return adminRoundCalls.make(id, { ...(wish ? { weekdays: wish.weekdays, seatChanges: wish.changes } : {}), ...(seats ? { seats } : {}), ...(seats && Math.max(seats.morning, seats.evening) > 4 ? { oneTeam: false } : {}), ...(o.changes ? { seatChanges: o.changes } : {}), ...(o.again ? { reroll: true } : {}), ...(o.keepHand ? { keepHandMoves: true } : {}) });
  },
  editPlan: (id, e) => (e.do === "visit" ? adminRoundCalls.edit(id, { action: "visit", userId: e.userId, fromDate: e.from, toDate: e.to.date, toBatch: e.to.half }) : e.do === "team" ? adminRoundCalls.edit(id, { action: "move", userId: e.userId, toTeamKey: e.teamKey }) : e.do === "lead" ? adminRoundCalls.edit(id, { action: "lead", teamKey: e.teamKey, userId: e.userId }) : e.do === "out" ? adminRoundCalls.patch(id, { action: "uninvite", userIds: [e.userId] }).then(() => adminRoundCalls.make(id, { keepTeams: true, keepHandMoves: true })) : notYet()),
  dropPlan: async (id) => { await adminRoundCalls.edit(id, { action: "discard" }); return { told: "The plan is gone" }; },
  publish: async (id, tell) => { const r = await adminRoundCalls.publish(id, { notify: tell, holdNotices: true }); undo.until = r.undoUntil ?? null; undo.id = id; return { told: tell ? "Published. Students are told in 5 minutes" : "Published. Nobody is told", undoUntil: undo.until, undo: () => adminRoundCalls.patch(id, { action: "undoPublish" }) }; },
  undoPublish: async (id) => { await adminRoundCalls.patch(id || undo.id || "", { action: "undoPublish" }); undo.until = null; return { told: "Taken back. Nobody was told" }; },
  giveAgain: async (id) => { const r = (await adminRoundCalls.live(id, { action: "regive", notify: true })).regive; return { told: r?.changed ? `Done. ${r.notified} are told` : "Nothing had to change" }; },
  resend: async (id) => { const n = rec(await api.post<unknown>(`/clinic/admin/opd/round/${enc(id)}/resend`, {})).notified; return { told: `${typeof n === "number" ? n : "All"} get their days again` }; },

  moveTeam: async (userId, toTeamId) => { const was = readTeams(await get("/clinic/admin/opd/teams")).students.find((s) => s.userId === userId)?.teamId ?? null; const live = await published(); const r = await live(was ? { action: "move", userId, toTeamId } : { action: "add", userId, toTeamId }); return { told: r.told ?? "They are told", undo: was ? () => live({ action: "move", userId, toTeamId: was }) : undefined }; },
  setLead: async (teamId, userId) => { const was = readTeams(await get("/clinic/admin/opd/teams")).teams.find((t) => t.id === teamId)?.leadId; const live = await published(); await live({ action: "lead", teamId, userId }); return { told: "Saved", undo: was ? () => live({ action: "lead", teamId, userId: was }) : undefined }; },
  swapLeads: async (a, b) => { const live = await published(); await live({ action: "swapLead", a, b }); return { told: "Both teams are told", undo: () => live({ action: "swapLead", a, b }) }; },
  outOfTeam: async (teamId, userId) => { const id = await cohortId(); await team({ cohortId: id, action: "remove", teamId, userId }); return { told: "Saved", undo: () => team({ cohortId: id, action: "move", userId, teamId }) }; },
  renameTeam: async (teamId, name) => { const id = await cohortId(); const was = readTeams(await get("/clinic/admin/opd/teams")).teams.find((t) => t.id === teamId)?.name ?? ""; await team({ cohortId: id, action: "rename", teamId, name }); return { told: "Saved", undo: () => team({ cohortId: id, action: "rename", teamId, name: was }) }; },
  makeTeam: notYet,
  deleteTeam: async (teamId) => { await team({ cohortId: await cohortId(), action: "delete", teamId }); return { told: "The team is deleted" }; },
  replyNews: async (id, t) => { await adminUpdateCalls.reply(id, { text: t }); return { told: "The team is told" }; },
  removeNews: async (id) => { await adminUpdateCalls.remove("update", id); return { told: "Students do not see it now" }; },

  saveBefore: async (p) => {
    const was = await liveOpd.before();
    const put = async (b: Partial<Before>) => {
      const body: Record<string, unknown> = {};
      if (b.bring) body.bring = b.bring;
      if (b.first !== undefined) body.first = b.first;
      if (b.steps) {
        const steps: { id: string; text: string; photoId: string | null }[] = [];
        for (const x of b.steps) steps.push({ id: x.id, text: x.text, photoId: x.photo && !x.photoId ? await sendPhoto(x.photo) : (x.photoId ?? null) });
        body.steps = steps;
      }
      if (Object.keys(body).length) await api.put<unknown>("/clinic/admin/opd/info", body);
      // The switch comes last: it needs the photos that were just saved.
      if (b.showSteps !== undefined) await api.put<unknown>("/clinic/admin/opd/info", { stepsOn: b.showSteps });
    };
    await put(p);
    return { told: "Saved", undo: () => put(Object.fromEntries(Object.keys(p).map((k) => [k, was[k as keyof Before]])) as Partial<Before>) };
  },
  saveRules: async (p) => {
    const was = await rulesOf();
    const id = await cohortId();
    // What one number for everybody writes over: the seats of each weekday, and students who had another number of cases.
    const grid = p.seats !== undefined || p.casesPerVisit !== undefined ? (await clinicAdminQo.opd().queryFn()).settings : null;
    const base = new Map<number, string[]>();
    if (p.cases !== undefined) for (const x of (await boardRow()).rows) { const n = x.cases.required - (x.cases.extra ?? 0); base.set(n, [...(base.get(n) ?? []), x.userId]); }
    const write = async (x: Partial<OpdRules>, from: Partial<OpdRules>, back = false) => {
      const sw = x.switches;
      const ds = { ...(x.remindAfterDays !== undefined ? { papersMessageDay: x.remindAfterDays } : {}), ...(x.queueAfterDays !== undefined ? { papersCardDay: x.queueAfterDays } : {}), ...(x.reflectionDays !== undefined ? { reflectionDays: x.reflectionDays } : {}), ...(x.seats !== undefined ? { seats: x.seats } : {}), ...(sw ? { reflections: sw.reflections, papersAuto: sw.papersAuto, askPartner: sw.askPartner, certificateWaits: sw.certificateWaits } : {}) };
      if (was.switches && Object.keys(ds).length) await api.put<unknown>("/clinic/admin/opd/day-settings", { cohortId: id, ...ds });
      if (sw && sw.papersFirst !== from.switches?.papersFirst) await api.put<unknown>("/clinic/admin/opd/papers-first", { cohortId: id, on: sw.papersFirst });
      const r: W.ClinicOpdRulesBody = { cohortId: id, ...(x.remindAfterDays !== undefined ? { docGraceDays: x.remindAfterDays } : {}), ...(x.outsideDays !== undefined ? { offlineDocDays: x.outsideDays } : {}), ...(x.paperMb !== undefined ? { paperMaxMb: x.paperMb } : {}), ...(x.mmcq !== undefined ? { docKinds: x.mmcq ? ["case", "mmcq"] : ["case"] } : {}), ...(x.changeUntil !== undefined ? { choicesLockAt: x.changeUntil } : {}), ...(x.casesPerVisit !== undefined ? { expectedCasesPerVisit: x.casesPerVisit } : {}) };
      if (Object.keys(r).length > 1) await boardCalls.saveRules(r);
      if (x.times) await adminTeamCalls.saveTimes({ cohortId: id, times: x.times });
      if (back && x.cases !== undefined && base.size) for (const [n, ids] of base) await adminClinicCalls.setCases(id, n, ids);
      else if (x.cases !== undefined) await adminClinicCalls.setCases(id, x.cases);
      if (x.startBy) await boardCalls.saveStartRules({ cohortId: id, rules: x.startBy.map((s) => ({ durationKey: s.key, startDate: s.date })) });
      if (grid && back) await adminClinicCalls.saveOpdSettings(id, grid);
      else if (grid) {
        const s = grid;
        const n = x.seats;
        await adminClinicCalls.saveOpdSettings(id, { ...s, casesPerVisit: x.casesPerVisit ?? s.casesPerVisit, seats: n === undefined ? s.seats : (Object.fromEntries(WEEKDAYS.map((d) => [d, { morning: s.seats[d].morning ? n : 0, evening: s.seats[d].evening ? n : 0 }])) as typeof s.seats) });
      }
    };
    await write(p, was);
    const old = Object.fromEntries(Object.keys(p).map((k) => [k, was[k as keyof OpdRules]])) as Partial<OpdRules>;
    return { told: "Saved", undo: () => write(old, p, true) };
  },
  saveAuto: async (m, test) => {
    const id = await cohortId();
    const was = await boardQo.emails().queryFn();
    const body = { cohortId: id, enabled: m.on, everyDays: m.everyDays ?? 7, sendTime: m.time ?? "18:00", audience: m.who ?? "active", subject: m.subject ?? "", body: m.words } satisfies W.ClinicOpdEmailRemindersBody;
    const r = await boardCalls.saveEmails({ ...body, ...(test ? { test: true } : {}) });
    if (test) return { told: r.test?.sent ? "The test is on its way to you" : (r.test?.reason ?? "The test was not sent") };
    return { told: "Saved", undo: was ? () => boardCalls.saveEmails({ cohortId: id, enabled: was.enabled, everyDays: was.everyDays, sendTime: was.sendTime, audience: was.audience, subject: was.subject, body: was.body }) : undefined };
  },
  clearAnswers: async (typed) => { const id = await cohortId(); const r = await boardCalls.clearAllPrefs({ cohortId: id, confirmName: typed.trim() }); return { told: `${r.cleared} answers are cleared`, undo: () => boardCalls.undoClearPrefs(id) }; },
};
/** On again, with the note it had before. */
const onAgain = (id: string, note: string | null) => api.patch<unknown>(`/clinic/admin/sessions/${enc(id)}`, { status: "scheduled", note, notify: true } satisfies W.ClinicSessionPatch);
/** The picture goes straight to the store, then the step gets its id. He has said "No patient" before this. */
async function sendPhoto(uri: string): Promise<string> {
  const m = /^data:([^;]+);base64,(.+)$/s.exec(uri);
  if (!m) throw new ApiFailure("bad_request", "This picture cannot be read. Choose it again.", 400);
  const raw = atob(m[2]!);
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  const place = rec(await api.post<unknown>("/clinic/admin/opd/info/photos", { contentType: m[1], bytes: bytes.length, noPatient: true }));
  const sent = await fetch(String(place.url), { method: "PUT", headers: rec(place.headers) as Record<string, string>, body: bytes as unknown as BodyInit });
  if (!sent.ok) throw new ApiFailure("server_error", "The photo did not go up. Try again.", sent.status);
  return String(place.photoId);
}
const undo: { until: string | null; id: string | null } = { until: null, id: null };
const SEEN = "vibha.next.opd.newsSeen";
/** The weekdays and seats chosen on Ask: the server takes them only when the schedule is filled. */
const WISH = "vibha.next.opd.wish.";
const adminSchedule = async (): Promise<W.ClinicScheduleDay[]> => ((await get("/clinic/admin/opd/schedule").catch(() => null)) as W.ClinicTeamSchedule | null)?.days ?? [];
