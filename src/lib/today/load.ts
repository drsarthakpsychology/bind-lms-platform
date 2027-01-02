import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadInbox } from "@/app/(dashboard)/admin/inbox/data";
import { failedEmails, wallReports } from "@/lib/app-api/admin-r2b";
import type { ClinicOpdToMark } from "@/lib/app-api/contract";
import type { AdminTodayData, TodayBatch, TodayCard, TodayDay, TodayKind, TodayLive, TodayMissing } from "@/lib/app-api/contract-today";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { loadSubmissionReview } from "@/lib/admin/submissions-review";
import { isSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { adminCalls } from "@/lib/calls/store";
import { liveAttendance } from "@/lib/clinic/admin";
import { changeReplacements } from "@/lib/clinic/change-requests";
import { balanceOf, cohortList, cohortStudents, loadBundle, myVisits, opdSessionOf, opdToMark, quotaFor, seenCohorts, type Bundle, type Db, type Person } from "@/lib/clinic/data";
import { opdPeople } from "@/lib/clinic/day-life";
import { waitingNoCases } from "@/lib/clinic/no-case-read";
import { listPapers } from "@/lib/clinic/papers/review";
import { requestsWithDays, type RequestWithDay } from "@/lib/clinic/requests";
import { loadRounds, publishedRound } from "@/lib/clinic/rounds";
import { isOpdKind } from "@/lib/clinic/scannable";
import { leavingsToSee } from "@/lib/clinic/session-leave";
import { notTrackedByClock } from "@/lib/clinic/start-reminder";
import { instant, localDate } from "@/lib/clinic/time";
import { partnersByDay } from "@/lib/clinic/travel-partners";
import { adminTravel } from "@/lib/clinic/travel";
import type { SessionRow } from "@/lib/clinic/types";
import { adminVisitCases } from "@/lib/clinic/visit-cases";
import { adminRequests as courseRequests } from "@/lib/course-end/store";
import { loadWaitingEnquiries } from "@/lib/crm/new-enquiries";
import { collegesDue } from "@/lib/crm/colleges-store";
import { readOnce } from "@/lib/db/read-once";
import { openDeletionRequests, type RemovalDb } from "@/lib/people/removal";
import { adminSight } from "@/lib/people/sight";
import { reviewsToMark } from "@/lib/prep/written-server";
import * as C from "./cards";
import { cancelledOpds, freeSeats, papersMissingOf } from "./day-parts";
import { doneToday } from "./done";
import { isLeft, readLater } from "./later";
import { CALL_SOON_MS, dueToday, inOrder, laterState } from "./order";

/**
 * Kavya's Today in one answer: every waiting thing in one ordered list, the live OPD or session
 * card, what he put off, and what he did today.
 *
 * Nothing here decides what waits. Each kind comes from the reader of its own page, side by side.
 * The readers of one batch ask for the same rows, so they share one client that asks once
 * (src/lib/db/read-once.ts). A part that fails or takes too long is named in `missing` and the
 * rest still comes. Call only after the admin check.
 */

/** Running batches read at once, as on the website's Today. */
export const MAX_BATCHES = 4;
/** The most cards one answer carries. */
export const MAX_CARDS = 300;
/** A part that takes longer is named as missing. */
export const PART_MS = 9_000;
/** Cards on top: what is on now, what comes next. */
const LIVE_AHEAD = 4;
/** An early leaving he says nothing about stays fine and leaves the queue after this. */
const LEAVING_MS = 7 * 86_400_000;

export type TodayDeps = { db: Db; partMs?: number };

class Slow extends Error {}
function within<T>(ms: number, p: Promise<T>): Promise<T> {
  let t: ReturnType<typeof setTimeout>;
  return Promise.race([p, new Promise<never>((_, bad) => void (t = setTimeout(() => bad(new Slow("too slow")), ms)))]).finally(() => clearTimeout(t));
}

/** The one-off extras of a card are never worth losing the card for. */
const orNull = <T>(p: Promise<T>): Promise<T | null> => p.catch(() => null);

export async function loadToday(me: Profile, cohort: string | null, now: number, deps: TodayDeps): Promise<AdminTodayData> {
  const db = readOnce(deps.db);
  const partMs = deps.partMs ?? PART_MS;
  const admin = db as unknown as SupabaseClient;
  const today = localDate(now);
  const canWrite = isSuperAdmin(me);
  const missing: TodayMissing[] = [];
  const closed = new Set<TodayKind>();
  const cards: TodayCard[] = [];
  const endedHidden: Partial<Record<TodayKind, number>> = {};

  /** One part: its cards, or its name in `missing`. Not switched on yet counts as nothing, not allowed as closed. */
  const part = async <T>(names: TodayMissing["part"][], batch: TodayBatch | null, work: () => Promise<T>): Promise<T | null> => {
    try {
      return await within(partMs, work());
    } catch (e) {
      if (e instanceof ApiFail && e.code === "unavailable") return null;
      if (e instanceof ApiFail && e.code === "forbidden") return void names.forEach((n) => closed.add(n as TodayKind)) as unknown as null;
      if (!(e instanceof Slow)) console.error(`admin today, ${names.join(" ")}:`, e instanceof Error ? e.message : e);
      for (const n of names) if (!missing.some((m) => m.part === n && m.batch?.id === batch?.id)) missing.push({ part: n, batch, slow: e instanceof Slow });
      return null;
    }
  };

  // Ended batches and the ones he unticked are not here.
  const every = await seenCohorts(db, null);
  const running = every.filter((c) => !c.ended && !c.completed).map((c): TodayBatch => ({ id: c.id, name: c.name }));
  if (cohort && !running.some((c) => c.id === cohort)) throw new ApiFail("not_found", "That batch is not running.");
  const read = cohort ? running.filter((c) => c.id === cohort) : running.slice(0, MAX_BATCHES);

  /* ------------------------------------------------------------- one batch */

  const peopleOf = new Map<string, Person[]>();
  // A batch cannot be ended while papers wait. One that was ended before that rule still shows its unread papers.
  const withPapers = async (): Promise<TodayBatch[]> => {
    if (cohort) return [];
    // The picker leaves ended batches out, so they are asked for here.
    const ended = (await cohortList(db)).filter((c) => c.ended || c.completed);
    if (!ended.length) return [];
    const r = (await db.from("clinic_case_papers").select("id, cohort_id").in("cohort_id", ended.map((c) => c.id)).in("status", ["submitted", "under_review"]).limit(1000)) as { data: { cohort_id: string }[] | null; error: { code?: string; message?: string } | null };
    if (r.error) {
      if (tableMissing(r.error)) return [];
      throw new Error(r.error.message ?? "papers of ended batches could not be read");
    }
    const has = new Set([...(r.data ?? []).map((x) => x.cohort_id), ...(await waitingNoCases(db, ended.map((c) => c.id)).catch(() => [])).map((c) => c.cohortId)]);
    return ended.filter((c) => has.has(c.id)).map((c) => ({ id: c.id, name: c.name, ended: true as const }));
  };
  const oldPapers = async () => void (await Promise.all(((await part(["paper"], null, withPapers)) ?? []).map(paperCards)));
  /** What they tapped on an OPD day. Never costs the card. */
  const tapsOn = async (cohortId: string, date: string, batch: TodayDay["batch"]) => (await orNull(opdPeople(db, [cohortId], date, batch)))?.people ?? {};

  const batchPeople = Promise.all(read.map((c) => part(["batches"], c, async () => void peopleOf.set(c.id, await cohortStudents(db, c.id)))));

  async function requestCards(c: TodayBatch): Promise<void> {
    const kinds: TodayKind[] = ["leave", "dayChange", "online", "needsDay"];
    const made = await part(kinds, c, async () => {
      const list = await requestsWithDays(db, c.id, canWrite, now);
      const waiting = [...list.sections.leave.waiting, ...list.sections.opd.waiting, ...list.sections.online.waiting];
      const owed = list.needsDay ?? [];
      if (!waiting.length && !owed.length) return [];
      const b = await loadBundle(db, c.id, undefined, { now });
      const ctx = { now, batch: c, act: canWrite };
      const people = new Map((await cohortStudents(db, c.id)).map((p) => [p.userId, p]));
      const roundId = owed.length ? ((await orNull(loadRounds(db, c.id).then((r) => publishedRound(r ?? [])?.id ?? null))) ?? null) : null;
      return Promise.all([
        ...waiting.filter((r) => people.has(r.userId)).map(async (r) => C.requestCard(ctx, r, await extrasOf(b, r))),
        ...owed.map(async (n) => C.needsDayCard(ctx, { ...n, roll: people.get(n.userId)?.roll ?? null }, { roundId, start: null, free: await freeDays(c.id, n.userId, n.dates[0]!) })),
      ]);
    });
    cards.push(...(made ?? []));
  }

  const freeDays = (cohortId: string, userId: string, date: string) => orNull(changeReplacements(db, cohortId, userId, date, now).then((l) => l.map((o) => ({ date: o.date, batch: o.batch, seats: o.freeSeats }))));

  async function extrasOf(b: Bundle, r: RequestWithDay): Promise<C.RequestExtras> {
    const mine = r.about.date ? b.assignments.find((a) => a.user_id === r.userId && a.date === r.about.date) : undefined;
    const from: TodayDay | null = mine ? { date: mine.date, batch: mine.batch } : null;
    const start = from ? (opdSessionOf(b, from.date, from.batch)?.start_time.slice(0, 5) ?? null) : null;
    const bal = r.leaves ? balanceOf(b, r.userId) : null;
    const [free, together] = await Promise.all([
      r.about.change?.kind === "date" && r.about.date ? freeDays(b.cohortId, r.userId, r.about.date) : null,
      r.about.opdDays.length ? orNull(partnersByDay(db, b.cohortId, r.userId, today)) : new Map<string, string[]>(),
    ]);
    return { start, from, free, leaves: r.leaves && bal ? { uses: r.leaves.uses, used: bal.used, allowance: bal.allowance, over: r.leaves.over } : null, partners: together && [...new Set(r.about.opdDays.flatMap((d) => together.get(d) ?? []))] };
  }

  /** Every page of them: the reader gives 200 at a time, newest first. */
  async function waitingPapers(cohortId: string) {
    const read = (cursor: string | null) => listPapers(db, me, { cohort: cohortId, student: null, q: null, from: null, to: null, state: "waiting", kind: null, cursor }, now);
    const first = await read(null);
    const papers = [...first.papers];
    for (let next = first.cursor; next; ) {
      const page = await read(next);
      papers.push(...page.papers);
      next = page.cursor;
    }
    return { papers };
  }

  async function paperCards(c: TodayBatch): Promise<void> {
    const made = await part(["paper"], c, async () => {
      const [visits, offline] = await Promise.all([
        adminVisitCases(db, me, c.id, now, { earlier: false }),
        waitingPapers(c.id).catch((e: unknown) => {
          if (e instanceof ApiFail && e.code === "unavailable") return null;
          throw e;
        }),
      ]);
      const alone = (offline?.papers ?? []).filter((p) => p.caseSource !== "opd");
      if (!visits.waiting.length && !alone.length) return [];
      const b = await loadBundle(db, c.id, undefined, { now });
      const people = new Set((await cohortStudents(db, c.id)).map((p) => p.userId));
      const progress = (u: string) => {
        const q = quotaFor(b, u, myVisits(b, u, today));
        return q.total ? { done: q.done, total: q.total } : null;
      };
      // The readers above let this admin through, so they may decide here too.
      const ctx = { now, batch: c, act: true };
      const made = await Promise.all(
        visits.waiting.map(async (v) => {
          const t = (await tapsOn(c.id, v.date, v.batch))[v.userId]?.day;
          return C.visitCard(ctx, v, progress(v.userId), t && (t.reached || t.left) ? { reachedAt: t.reached?.at ?? null, leftAt: t.left?.at ?? null } : null);
        }),
      );
      return [...made, ...alone.filter((p) => people.has(p.userId)).map((p) => C.offlineCard(ctx, p, progress(p.userId)))].filter((x) => x !== null);
    });
    cards.push(...(made ?? []));
  }

  /** OPDs that are over with students nobody marked and who sent nothing: the same days as "to mark" on Clinic. */
  async function opdDayCards(c: TodayBatch): Promise<void> {
    const made = await part(["opdDay"], c, async () => {
      const [b, people, late] = await Promise.all([loadBundle(db, c.id, undefined, { now }), cohortStudents(db, c.id), papersMissingOf(db, c.id, canWrite, now)]);
      const days = new Map<string, { x: ClinicOpdToMark; who: Person[] }>();
      for (const p of people)
        for (const x of opdToMark(b, [p.userId], now)) {
          if (!x.left) continue;
          const a = b.assignments.find((y) => y.user_id === p.userId && y.date === x.date && y.batch === x.batch);
          // With the papers switch on, the student is reminded first and he sees them from the card day on.
          if (late.on && a && x.date >= late.from && !late.items.has(a.id)) continue;
          const had = days.get(x.sessionId) ?? { x, who: [] };
          days.set(x.sessionId, { x, who: [...had.who, p] });
        }
      return Promise.all(
        [...days.values()].map(async ({ x, who }) => {
          const taps = await tapsOn(c.id, x.date, x.batch);
          const list = who.map((p): C.OpdPerson => {
            const t = taps[p.userId];
            const id = b.assignments.find((y) => y.user_id === p.userId && y.date === x.date && y.batch === x.batch)?.id ?? null;
            return { userId: p.userId, name: p.name, roll: p.roll, assignmentId: id, reachedAt: t?.day?.reached?.at ?? null, leftAt: t?.day?.left?.at ?? null, notThere: t?.day?.notThere ?? false, remindedAt: (id && late.items.get(id)?.remindedAt) || null };
          });
          return C.opdDayCard({ now, batch: c, act: canWrite }, { sessionId: x.sessionId, date: x.date, batch: x.batch, end: b.sessionById.get(x.sessionId)?.end_time.slice(0, 5) ?? "23:59" }, list, late.on);
        }),
      );
    });
    cards.push(...(made ?? []));
  }

  async function leavingCards(c: TodayBatch): Promise<void> {
    const made = await part(["leftEarly"], c, async () => {
      const b = await loadBundle(db, c.id, undefined, { now });
      const from = new Date(now - LEAVING_MS);
      const near = b.sessions.filter((s) => !isOpdKind(s.kind) && s.date >= localDate(from) && s.date <= today);
      const people = new Map((await cohortStudents(db, c.id)).map((p) => [p.userId, p]));
      return (await leavingsToSee(db, near.map((s) => s.id), from.toISOString().slice(0, 13) + ":00:00.000Z", now)).flatMap((l) => {
        const s = b.sessionById.get(l.sessionId)!;
        const p = people.get(l.userId);
        const att = b.att.find((a) => a.session_id === l.sessionId && a.user_id === l.userId);
        // Two batches in one session: the card stands once, with the first of them.
        if (!p || !att?.in_at || read.find((r) => s.cohort_ids.includes(r.id) && peopleOf.get(r.id)?.some((x) => x.userId === l.userId))?.id !== c.id) return [];
        return [C.leftEarlyCard({ now, batch: c, act: canWrite }, { sessionId: s.id, who: { userId: p.userId, name: p.name, roll: p.roll }, title: s.title, end: s.end_time.slice(0, 5), inAt: att.in_at, leftAt: l.at, reason: l.reason, over: now >= instant(s.date, s.end_time) || Boolean((s as { tracking_ended_at?: string | null }).tracking_ended_at) })];
      });
    });
    cards.push(...(made ?? []));
  }

  async function seatCards(c: TodayBatch): Promise<void> {
    const ctx = { now, batch: c, act: canWrite };
    const [seats, gone] = await Promise.all([part(["freeSeat"], c, () => freeSeats(db, c.id, canWrite, now)), part(["cancelledOpd"], c, () => cancelledOpds(db, c.id, canWrite, now))]);
    cards.push(...(seats?.items ?? []).map((s) => C.freeSeatCard(ctx, s)).filter((x) => x !== null), ...(gone?.items ?? []).map((x) => C.cancelledCard(ctx, x, gone!.blocked)));
  }

  /* ---------------------------------------------- today's OPD and sessions */

  async function liveCards(): Promise<TodayLive[]> {
    const rows = new Map<string, SessionRow>();
    const papers = new Map<string, { waiting: number; left: number }>();
    const held = new Map<string, TodayLive["heldUp"]>();
    await Promise.all(
      read.map((c) =>
        part(["live"], c, async () => {
          const b = await loadBundle(db, c.id, undefined, { now });
          for (const s of b.sessions) if (s.status === "scheduled" && s.date >= today) rows.set(s.id, s);
          for (const x of opdToMark(b, (await cohortStudents(db, c.id)).map((p) => p.userId), now)) {
            const had = papers.get(x.sessionId) ?? { waiting: 0, left: 0 };
            papers.set(x.sessionId, { waiting: had.waiting + x.waiting, left: had.left + x.left });
          }
          if (!b.sessions.some((s) => s.status === "scheduled" && s.date === today)) return;
          const t = await orNull(adminTravel(db, c.id, canWrite, now));
          if (!t) return void missing.push({ part: "live", batch: c, slow: false });
          held.set(c.id, t.items.flatMap((i) => (i.held && i.date === today ? [{ userId: i.person.userId, name: i.person.name, roll: i.person.roll, reachesAt: i.held.newTime, reason: i.held.reason, note: i.held.note, at: i.held.at }] : [])));
        }),
      ),
    );
    /** Running late, as tapped on the OPD day. The older "held up" follows for everybody else. */
    const lateOf = (list: { userId: string; name: string | null; roll: string | null }[], life: Awaited<ReturnType<typeof opdPeople>>["people"] | undefined): TodayLive["heldUp"] =>
      list.flatMap((r) => {
        const x = life?.[r.userId]?.day;
        return x?.late && !x.reached ? [{ userId: r.userId, name: r.name, roll: r.roll, reachesAt: x.late.newTime, reason: x.late.reason, note: null, at: x.late.at }] : [];
      });
    const stateOf = (s: SessionRow): TodayLive["state"] => (now >= instant(s.date, s.end_time) || (s as { tracking_ended_at?: string | null }).tracking_ended_at ? "over" : now >= instant(s.date, s.start_time) || (s as { tracking_started_at?: string | null }).tracking_started_at ? "now" : "next");
    const order = { now: 0, next: 1, over: 2 };
    const sorted = [...rows.values()].map((s) => ({ s, state: stateOf(s) })).sort((a, b) => order[a.state] - order[b.state] || a.s.date.localeCompare(b.s.date) || a.s.start_time.localeCompare(b.s.start_time) || a.s.id.localeCompare(b.s.id));
    const ahead = sorted.filter((x) => x.state !== "over");
    // Everything of today, and enough of the days after it to fill the row.
    const pick = [...ahead.filter((x, i) => x.s.date === today || i < LIVE_AHEAD), ...sorted.filter((x) => x.state === "over")];
    const made = await Promise.all(
      pick.map(({ s, state }) =>
        part(["live"], null, async (): Promise<TodayLive | null> => {
          const l = await liveAttendance(db, s.id, now, { backs: false });
          const opd = l.session.batch !== null;
          if (opd && !l.counts.expected && !l.rows.length) return null;
          const ids = new Set(l.rows.map((r) => r.userId));
          // Beside the attendance, never inside it.
          const life = l.session.batch && s.date === today ? (await orNull(opdPeople(db, l.session.cohortIds, s.date, l.session.batch)))?.people : undefined;
          return {
            id: s.id,
            type: opd ? "opd" : "session",
            state,
            title: l.session.title,
            date: l.session.date,
            start: l.session.start,
            end: l.session.end,
            place: l.session.place,
            onlineLink: l.session.onlineLink,
            opdBatch: l.session.batch,
            batches: running.filter((c) => l.session.cohortIds.includes(c.id)),
            tracking: opd ? null : (l.tracking ?? null),
            counts: l.counts,
            people: l.rows.map((r) => ({ userId: r.userId, name: r.name, roll: r.roll, state: r.inAt ? (r.outAt ? "out" : "in") : r.status === "on_leave" ? "leave" : r.status === "not_required" ? "off" : r.status === "absent" ? "absent" : "wait", inAt: r.inAt, outAt: r.outAt, late: r.late, reachedAt: life?.[r.userId]?.day?.reached?.at ?? null, leftAt: life?.[r.userId]?.day?.left?.at ?? null })),
            heldUp: s.date === today ? [...lateOf(l.rows, life), ...l.session.cohortIds.flatMap((c) => held.get(c) ?? [])].filter((h, i, all) => ids.has(h.userId) && all.findIndex((x) => x.userId === h.userId) === i) : [],
            papers: opd ? (papers.get(s.id) ?? null) : null,
          };
        }),
      ),
    );
    const live = made.filter((x) => x !== null);
    for (const s of live) if (s.tracking && notTrackedByClock({ date: s.date, start: s.start, end: s.end, status: "scheduled" }, s.tracking, now)) cards.push(C.sessionStartCard({ now, batch: s.batches.length === 1 ? s.batches[0]! : null, act: canWrite }, s));
    return live;
  }

  /* ------------------------------------------------------ kinds of everyone */

  // People in batches he unticked are not in his queue, and people whose batches have all ended only with
  // what comes after a course: calls, letters and deletion requests (owner, 26 Dec 2026).
  const AFTER: readonly TodayKind[] = ["call", "callAfter", "letter", "deletion"];
  const sightP = adminSight();
  const batchOf = (u: string): TodayBatch | null => read.find((c) => peopleOf.get(c.id)?.some((p) => p.userId === u)) ?? null;
  /** The filter and the batch of a kind that is not kept by batch. */
  async function ofEveryone<T>(kind: TodayKind, load: () => Promise<T[]>, userOf: (x: T) => string | null, make: (ctx: { now: number; batch: TodayBatch | null; act: boolean }, x: T, all: T[]) => TodayCard | null): Promise<void> {
    const list = await part([kind], null, async () => {
      const [got] = await Promise.all([load(), batchPeople]);
      if (cohort && !peopleOf.has(cohort)) throw new Error("the students of this batch could not be read");
      return got;
    });
    if (!list) return;
    const sight = await sightP;
    const kept = list.filter((x) => {
      const u = userOf(x);
      // A private concern always stands here, whatever batch is picked or unticked (loadInbox left out removed people).
      if (kind === "concern") return true;
      if (u && sight.noSendPeople.has(u) && AFTER.includes(kind)) return !cohort;
      if (u && sight.noSendPeople.has(u)) return void (endedHidden[kind] = (endedHidden[kind] ?? 0) + 1);
      if (u && sight.hiddenPeople.has(u)) return false;
      return !cohort || (u !== null && batchOf(u) !== null);
    });
    for (const x of kept) {
      const u = userOf(x);
      const made = make({ now, batch: u ? batchOf(u) : null, act: canWrite }, x, kept);
      if (made) cards.push(made);
    }
  }

  const emails = async () => {
    await ofEveryone(
      "emails",
      async () => (await failedEmails(admin, { strict: true })).map((x) => ({ x })),
      ({ x }) => x.studentId,
      // One card for all: made with the first one.
      (ctx, first, all) => (first === all[0] ? C.emailsCard({ ...ctx, batch: cohort ? ctx.batch : null }, all.map((y) => y.x)) : null),
    );
  };

  const [live, , , later, done, enquiries, colleges] = await Promise.all([
    liveCards(),
    Promise.all([...read.flatMap((c) => [requestCards(c), paperCards(c), opdDayCards(c), batchPeople.then(() => leavingCards(c)), seatCards(c)]), oldPapers()]),
    Promise.all([
      ofEveryone(
        "concern",
        async () => {
          const r = await loadInbox({ withEmails: false });
          if (!r.ready) throw new Error("doubts could not be read");
          return r.threads.filter((t) => t.kind === "complaint");
        },
        (t) => t.authorId,
        (ctx, t) => C.concernCard(ctx, t),
      ),
      ofEveryone("callAfter", async () => (await adminCalls(db, canWrite, now)).toMark, (x) => x.userId, C.callCard),
      ofEveryone("call", async () => (await adminCalls(db, canWrite, now)).upcoming.filter((x) => Date.parse(x.startsAt) - now <= CALL_SOON_MS), (x) => x.userId, C.callCard),
      ofEveryone("doubtReport", () => wallReports(admin, { strict: true }), (x) => x.authorId, C.reportCard),
      ofEveryone("letter", async () => (await courseRequests(db, { canWrite }, now)).waiting, (x) => x.userId, C.letterCard),
      ofEveryone("task", async () => (await loadSubmissionReview({ statusFilter: "pending" }, { onlyWaiting: true })).enriched as unknown as C.WaitingTask[], (x) => x.user_id, (ctx, x, all) => C.taskCard(ctx, x, all.filter((y) => y.lessonId === x.lessonId).length)),
      ofEveryone("written", reviewsToMark, (x) => x.userId, C.writtenCard),
      emails(),
      ofEveryone("deletion", () => openDeletionRequests(db as unknown as RemovalDb), (x) => x.userId, C.deletionCard),
    ]),
    part(["later"], null, () => readLater(db, me.id)),
    part(["done"], null, async () => {
      await batchPeople;
      return doneToday(db, me.id, now, (u) => !cohort || batchOf(u) !== null);
    }),
    part(["enquiries"], null, async () => {
      // New ones and those whose day has come (until the end of today in India): a person in both is one.
      const r = await loadWaitingEnquiries(admin, Date.parse(`${today}T23:59:59+05:30`));
      return new Set([...r.fresh, ...r.due]).size;
    }),
    part(["enquiries"], null, () => collegesDue(admin, today)),
  ]);
  if (done?.failed.length) missing.push({ part: "done", batch: null, slow: false });

  /* --------------------------------------------------------- Later, order */

  const waiting: TodayCard[] = [];
  const away: TodayCard[] = [];
  for (const c of cards) {
    const until = later?.get(c.key);
    if (until && isLeft(until, now)) continue;
    const s = until ? laterState(until, c.by, now) : null;
    if (s?.away) away.push({ ...c, until: s.until });
    else waiting.push(s?.back ? { ...c, back: true } : c);
  }
  const ordered = inOrder(waiting);
  away.sort((a, b) => a.until!.localeCompare(b.until!) || a.key.localeCompare(b.key));
  const byKind: Partial<Record<TodayKind, number>> = {};
  for (const c of ordered) byKind[c.kind] = (byKind[c.kind] ?? 0) + 1;
  const laterToday = away.filter((c) => localDate(Date.parse(c.until!)) === today).length;
  const named = missing.filter((m, i) => missing.findIndex((x) => x.part === m.part && x.batch?.id === m.batch?.id) === i);
  return {
    v: 1,
    now: new Date(now).toISOString(),
    today,
    canWrite,
    laterReady: later !== null,
    batches: running,
    cohortId: cohort,
    notRead: cohort ? [] : running.slice(MAX_BATCHES),
    live,
    cards: ordered.slice(0, MAX_CARDS),
    cut: Math.max(0, ordered.length - MAX_CARDS),
    later: away,
    done: { count: done?.count ?? 0, items: done?.items ?? [] },
    counts: { waiting: ordered.length, byKind, dueToday: dueToday(ordered, now), laterToday, laterTomorrow: away.length - laterToday, enquiries, colleges },
    missing: named,
    closed: [...closed],
    notYet: [],
    endedHidden,
  };
}
