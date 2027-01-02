import type { AdminFailedEmail, AdminWallReport } from "@/lib/app-api/admin-r2b";
import type { AdminCall, AdminCourseRequest, ClinicAdminVisitCase, ClinicNeedsDay, ClinicOpdAdminPaper } from "@/lib/app-api/contract";
import type { CancelledOpds, FreeSeat } from "@/lib/app-api/contract-day";
import type { TodayAction, TodayBatch, TodayCard, TodayDay, TodayKind, TodayLive, TodayPerson } from "@/lib/app-api/contract-today";
import type { RequestWithDay } from "@/lib/clinic/requests";
import { instant } from "@/lib/clinic/time";
import type { RemovalRequest } from "@/lib/people/removal";
import type { Review } from "@/lib/prep/written-server";
import { laterChoices, placeOf } from "./order";

/**
 * One card per kind of waiting thing, from the answer of the reader that already serves its own
 * page. Pure: it only puts things in place, it never decides what waits.
 */

/** The longest text one card carries. The whole of it is one tap away. */
const TEXT = 1500;
const cut = (s: string | null | undefined): string | null => (s ? (s.length > TEXT ? `${s.slice(0, TEXT - 3)}...` : s) : null);

export const DECIDE = "/admin/today/decide";
const hold = (key: TodayAction["key"], body: Record<string, unknown>, more: Partial<TodayAction> = {}): TodayAction => ({ key, method: "POST", path: DECIDE, body, undo: "hold", ...more });
const post = (key: TodayAction["key"], path: string, body: Record<string, unknown>, more: Partial<TodayAction> = {}): TodayAction => ({ key, method: "POST", path, body, undo: "none", ...more });
const get = (key: TodayAction["key"], path: string, more: Partial<TodayAction> = {}): TodayAction => ({ key, method: "GET", path, undo: "none", ...more });
const main = { main: true } as const;

type Ctx = { now: number; batch: TodayBatch | null; /** May this admin act on this kind? */ act: boolean };
type Of<K extends TodayKind> = Extract<TodayCard, { kind: K }>;

/** The parts every card has. */
function card<K extends TodayKind>(c: Ctx, x: { key: string; kind: K; who: TodayPerson | null; since: string | null; by?: string | null; day?: string | null; readFirst?: TodayCard["readFirst"]; swipe?: boolean; actions: TodayAction[]; about: Of<K>["about"] }): Of<K> {
  const by = x.by ?? null;
  return { key: x.key, kind: x.kind, place: placeOf(x.kind, x.day ?? null, x.since, c.now), who: x.who, batch: c.batch, since: x.since, by, later: c.act ? laterChoices(by, c.now) : [], readFirst: x.readFirst ?? [], swipe: c.act && (x.swipe ?? false), actions: c.act ? x.actions : x.actions.filter((a) => a.method === "GET"), about: x.about } as unknown as Of<K>;
}

const person = (p: { userId: string; name: string | null; roll?: string | null }): TodayPerson => ({ userId: p.userId, name: p.name, roll: p.roll ?? null });
const at = (date: string, time: string) => new Date(instant(date, time)).toISOString();

export function sessionStartCard(c: Ctx, s: TodayLive): TodayCard {
  const by = at(s.date, s.start);
  return card(c, { key: `session:${s.id}`, kind: "sessionStart", who: null, since: by, by, swipe: false, actions: [post("start", `/clinic/admin/sessions/${s.id}/tracking`, { action: "start" }, main)], about: { sessionId: s.id, title: s.title, start: s.start, end: s.end, place: s.place, expected: s.counts.expected } });
}

/** Never a name and never the words: they appear only once it is opened. */
export function concernCard(c: Ctx, t: { id: string; need: { reason: string; lastAt: string } }): TodayCard {
  return card(c, { key: `concern:${t.id}`, kind: "concern", who: null, since: t.need.lastAt, actions: [get("read", `/doubts/${t.id}`, main)], about: { doubtId: t.id, again: t.need.reason === "student-replied" } });
}

export type RequestExtras = {
  /** The time of their OPD on that day, when the request names only the day. */
  start: string | null;
  leaves: Of<"leave">["about"]["leaves"];
  partners: string[] | null;
  free: (TodayDay & { seats: number })[] | null;
  from: TodayDay | null;
};

export function requestCard(c: Ctx, r: RequestWithDay, x: RequestExtras): TodayCard {
  const { date } = r.about;
  const start = r.about.start ?? x.start;
  const by = date ? at(date, start ?? "00:00") : null;
  const send = (decision: string, more: Record<string, unknown> = {}) => ({ door: "request", source: r.source, id: r.id, decision, ...more });
  const decline = hold("decline", send("decline"), { asks: ["note"] });
  const base = { key: `${r.source}:${r.id}`, who: person(r), since: r.createdAt, by, day: date };
  if (r.source === "online") return card(c, { ...base, kind: "online", swipe: true, actions: [hold("approve", send("approve"), main), decline], about: { what: r.what, reason: r.reason, date, start } });
  if (r.source === "change") {
    const mates = r.partners ? { partners: "together" } : {};
    const first = x.free?.[0];
    const kind = r.about.change?.kind;
    const day = first ? { day: { date: first.date, batch: first.batch } } : {};
    const actions = [hold(r.partners ? "together" : "approve", send("approve", { ...mates, ...day }), main), ...(kind === "date" ? [hold("otherDay", send("approve", mates), { asks: ["day"] })] : []), decline];
    // Moving a day is not a swipe while nobody has seen which day it is.
    return card(c, { ...base, kind: "dayChange", swipe: kind !== "date" || Boolean(first), actions, about: { what: r.what, reason: r.reason, from: x.from, toBatch: r.about.change?.toBatch ?? null, free: x.free, partners: r.partners ?? null } });
  }
  return card(c, { ...base, kind: "leave", swipe: !x.leaves?.over, actions: [hold("approve", send("approve"), main), decline], about: { source: r.source, what: r.what, reason: r.reason, date, early: Boolean(r.about.early), opd: r.section === "opd", leaves: x.leaves, partners: x.partners } });
}

export type Tapped = { reachedAt: string | null; leftAt: string | null } | null;
export function visitCard(c: Ctx, v: ClinicAdminVisitCase, progress: { done: number; total: number } | null, reached: Tapped): TodayCard | null {
  if (!v.paperId) return null;
  const files = v.files?.length ? v.files : [{ paperId: v.paperId, name: v.fileName, caseNo: null }];
  const send = (decision: string, more: Record<string, unknown> = {}) => ({ door: "paper", paperId: v.paperId, decision, ...more });
  return card(c, {
    key: `paper:${v.paperId}`,
    kind: "paper",
    who: person(v),
    since: v.sentAt,
    // With no case there is nothing to read. Older apps ask for a page all the same: that address answers one with the words.
    readFirst: files.map((f) => ({ path: `/clinic/admin/opd/papers/${f.paperId}/file`, name: f.name, caseNo: f.caseNo ?? null })),
    actions: [hold("accept", send("accept", { cases: v.cases ?? 0, ...(v.noCase ? {} : { papers: files.map((f) => f.paperId) }) }), main), hold("sendBack", send("send_back"), { asks: ["note"] }), ...(v.noCase ? [] : [hold("askAgain", send("ask_again"), { asks: ["note"] })])],
    about: { ...(v.noCase ? { noCase: { note: v.noCase.note } } : {}), source: "visit", date: v.date, batch: v.batch, sessionId: v.sessionId ?? null, sentAt: v.sentAt, cases: v.cases ?? 0, progress, check: v.check ?? null, reached },
  });
}

export function offlineCard(c: Ctx, p: ClinicOpdAdminPaper, progress: { done: number; total: number } | null): TodayCard {
  const send = (decision: string) => ({ door: "offline", paperId: p.id, decision });
  return card(c, {
    key: `paper:${p.id}`,
    kind: "paper",
    who: person(p),
    since: p.uploadedAt,
    readFirst: [{ path: `/clinic/admin/opd/papers/${p.id}/file`, name: null, caseNo: null }],
    actions: [hold("accept", send("approve"), main), hold("sendBack", send("changes"), { asks: ["note"] })],
    about: { source: "offline", date: p.caseDate, batch: null, sessionId: null, sentAt: p.uploadedAt, cases: 1, progress, check: p.check ?? null, reached: null },
  });
}

export function needsDayCard(c: Ctx & { batch: TodayBatch }, n: ClinicNeedsDay & { roll?: string | null }, x: { roundId: string | null; free: (TodayDay & { seats: number })[] | null; start: string | null }): TodayCard {
  const send = { door: "place", cohortId: c.batch.id, roundId: x.roundId, userId: n.userId };
  const first = x.free?.[0];
  const actions = x.roundId ? [...(first ? [hold("give", { ...send, date: first.date, batch: first.batch }, main)] : []), hold("otherDay", send, { asks: ["day"], ...(first ? {} : main) })] : [];
  return card(c, { key: `needsDay:${c.batch.id}:${n.userId}`, kind: "needsDay", who: person(n), since: null, swipe: Boolean(first), actions, about: { dates: n.dates, free: x.free } });
}

export function callCard(c: Ctx, x: AdminCall): TodayCard {
  const path = "/admin/calls/decide";
  const over = x.status === "over";
  const about = { callId: x.id, startsAt: x.startsAt, minutes: x.minutes, topic: x.topic, reason: x.reason, phone: x.phone, note: x.note };
  const back = { undo: "silent", undoBody: { id: x.id, action: "undo" } } as const;
  const note = post("callNote", path, { id: x.id, action: "note" }, { asks: ["text"] });
  if (over) return card(c, { key: `call:${x.id}`, kind: "callAfter", who: person(x), since: new Date(Date.parse(x.startsAt) + x.minutes * 60_000).toISOString(), swipe: true, actions: [post("callDone", path, { id: x.id, action: "done" }, { ...main, ...back }), post("callMissed", path, { id: x.id, action: "missed" }, back), note], about });
  return card(c, { key: `call:${x.id}`, kind: "call", who: person(x), since: null, by: x.startsAt, actions: [post("callCancel", path, { id: x.id, action: "cancel" }, { asks: ["text"] }), note], about });
}

export function letterCard(c: Ctx, r: AdminCourseRequest): TodayCard {
  const send = (decision: string) => ({ door: "course", id: r.id, decision });
  return card(c, {
    key: `course:${r.id}`,
    kind: "letter",
    who: person(r),
    since: r.createdAt,
    by: r.neededBy ? at(r.neededBy, "18:00") : null,
    actions: [hold("approve", send("approve"), main), hold("decline", send("decline"), { asks: ["note"] })],
    about: { requestId: r.id, type: r.kind, purpose: r.purpose, addressedTo: r.addressedTo, neededBy: r.neededBy, words: r.about, delivery: r.delivery, standing: r.standing ?? null },
  });
}

export function reportCard(c: Ctx, r: AdminWallReport): TodayCard {
  // Only a whole doubt can be hidden today, not one answer in it: that one is opened.
  const hide = r.doubtId && !r.replyId && r.about !== "person" ? [post("hide", `/admin/doubts/${r.doubtId}/hide`, { hidden: true }, { ...main, undo: "silent", undoBody: { hidden: false } })] : [];
  const read = r.doubtId ? [get("read", `/doubts/${r.doubtId}`, hide.length ? {} : main)] : [];
  return card(c, { key: `report:${r.id}`, kind: "doubtReport", who: r.authorId ? person({ userId: r.authorId, name: r.author }) : null, since: r.at, actions: [...hide, ...read, post("leaveIt", `/admin/wall-reports/${r.id}/close`, {})], about: { reportId: r.id, doubtId: r.doubtId ?? null, reason: r.reason, about: r.about ?? "content", isAnswer: r.kind === "reply", title: r.where ?? null, text: cut(r.text) ?? "" } });
}

export type WaitingTask = { id: string; user_id: string; studentName: string; submitted_at: string; is_late: boolean; text_content: string | null; note: string | null; linkUrl: string | null; audio_storage_path: string | null; files: { id: string; original_name: string; format?: string | null }[]; assignmentTitle: string; lessonTitle: string; lessonId: string | null; courseTitle: string; redoCount: number };
export function taskCard(c: Ctx, s: WaitingTask, sameLecture: number): TodayCard {
  const path = `/admin/submissions/${s.id}`;
  return card(c, {
    key: `task:${s.id}`,
    kind: "task",
    who: person({ userId: s.user_id, name: s.studentName }),
    since: s.submitted_at,
    swipe: true,
    actions: [hold("accept", { door: "task", id: s.id, decision: "accept" }, main), hold("redo", { door: "task", id: s.id, decision: "redo" }, { asks: ["note"] }), hold("refuse", { door: "task", id: s.id, decision: "reject" }, { asks: ["note"] })],
    about: { submissionId: s.id, task: s.assignmentTitle, lecture: s.lessonTitle, course: s.courseTitle, lessonId: s.lessonId, late: s.is_late, text: cut(s.text_content), note: cut(s.note), link: s.linkUrl, audio: s.audio_storage_path ? `${path}/audio` : null, files: s.files.map((f) => ({ path: `${path}/files/${f.id}`, name: f.original_name, format: f.format ?? null })), redoCount: s.redoCount, sameLecture },
  });
}

export function writtenCard(c: Ctx, r: Review & { student: string }): TodayCard {
  const path = `/admin/written/${r.id}`;
  return card(c, { key: `written:${r.id}`, kind: "written", who: person({ userId: r.userId, name: r.student }), since: r.sentAt, actions: [hold("mark", { door: "written", id: r.id, sentAt: r.sentAt }, { ...main, asks: ["ticks"] }), get("read", path)], about: { answerId: r.id, question: r.question, points: r.points, marks: r.marks, answer: cut(r.body) ?? "", ownTicks: r.ownTicks, photos: r.photos.length, sentAt: r.sentAt } });
}

/** One card for all of them. */
export function emailsCard(c: Ctx, list: readonly AdminFailedEmail[]): TodayCard | null {
  if (!list.length) return null;
  const ids = list.map((x) => x.id);
  const again = list.filter((x) => x.canResend).map((x) => x.id);
  return card(c, {
    key: "emails:all",
    kind: "emails",
    who: null,
    since: list.map((x) => x.at).sort()[0]!,
    actions: [...(again.length ? [post("sendAgain", "/admin/emails/failed/retry", { ids: again }, main)] : []), ...(list.some((x) => x.studentId) ? [post("correct", "/admin/emails/address", {}, { asks: ["email"] })] : []), post("clear", "/admin/emails/failed/clear", { ids })],
    about: { count: list.length, items: list.slice(0, 50).map((x) => ({ id: x.id, to: x.to, name: x.name, userId: x.studentId, subject: x.subject, why: x.why, canSendAgain: x.canResend })) },
  });
}

/** Never a swipe. Delete has no Undo, keeping the account has. */
export function deletionCard(c: Ctx, r: RemovalRequest): TodayCard {
  return card(c, { key: `deletion:${r.id}`, kind: "deletion", who: person(r), since: r.createdAt, actions: [post("delete", `/admin/removal/${r.userId}/delete`, { requestId: r.id }, { asks: ["name"] }), hold("keep", { door: "keep", requestId: r.id }, { asks: ["note"] })], about: { requestId: r.id, reason: r.reason, certificates: r.certificates, confirmWord: r.confirmWord } });
}

export type OpdPerson = TodayPerson & { assignmentId: string | null; reachedAt: string | null; leftAt: string | null; notThere: boolean; remindedAt: string | null };
/** An OPD that is over with students who sent nothing and are not marked. There is no "Present" here: without papers there is no attendance. */
export function opdDayCard(c: Ctx, s: { sessionId: string; date: string; batch: TodayDay["batch"]; end: string }, people: readonly OpdPerson[], moreDays: boolean): TodayCard {
  const absent = (ids: string[]) => hold("absent", { door: "absent", sessionId: s.sessionId, userIds: ids });
  const remind = (ids: string[], more: Partial<TodayAction> = {}) => hold("remind", { door: "remind", sessionId: s.sessionId, userIds: ids }, more);
  const own = (p: OpdPerson): TodayAction[] => [
    remind([p.userId]),
    ...(moreDays && p.assignmentId ? [hold("moreDays", { door: "moreDays", assignmentId: p.assignmentId }, { asks: ["days"] })] : []),
    absent([p.userId]),
    ...(p.assignmentId ? [{ key: "noPatient", method: "PATCH", path: `/clinic/admin/opd/case-logs/${p.assignmentId}`, body: { cases: 0, present: true, reason: "No patient that day" }, undo: "none" } satisfies TodayAction] : []),
  ];
  return card(c, {
    key: `opdDay:${s.sessionId}`,
    kind: "opdDay",
    who: null,
    since: at(s.date, s.end),
    actions: [remind(people.map((p) => p.userId), main)],
    about: { sessionId: s.sessionId, day: { date: s.date, batch: s.batch }, people: people.map((p) => ({ ...p, actions: c.act ? own(p) : [] })) },
  });
}

/** Already happened, so nothing is urgent. Absent is refused by the server while the session still runs. */
export function leftEarlyCard(c: Ctx, x: { sessionId: string; who: TodayPerson; title: string; end: string; inAt: string | null; leftAt: string; reason: string | null; over: boolean }): TodayCard {
  const send = (decision: string) => ({ door: "leaving", sessionId: x.sessionId, userId: x.who.userId, decision });
  const { who, ...about } = x;
  return card(c, { key: `leaving:${x.sessionId}:${who.userId}`, kind: "leftEarly", who, since: x.leftAt, swipe: true, actions: [hold("fine", send("fine"), main), hold("refuse", send("absent"), { asks: ["note"] })], about });
}

export function freeSeatCard(c: Ctx & { batch: TodayBatch }, s: FreeSeat): TodayCard | null {
  // Only a seat somebody left, and only while names are suggested (until the evening before).
  if (!s.freed || !s.suggestions.length || Date.parse(s.suggestUntil) <= c.now) return null;
  const key = `freeSeat:${c.batch.id}:${s.date}:${s.batch}`;
  const send = { door: "seat", cohortId: c.batch.id, date: s.date, batch: s.batch };
  return card(c, {
    key,
    kind: "freeSeat",
    who: null,
    since: null,
    by: s.suggestUntil,
    day: s.date,
    actions: [hold("give", { ...send, userId: s.suggestions[0]!.userId }, main), hold("give", send, { asks: ["person"] }), post("leaveEmpty", "/admin/today/later", { key, choice: "leave" }, { undo: "silent", undoBody: { key, choice: null } })],
    about: { day: { date: s.date, batch: s.batch }, seats: s.seats, free: s.free, coming: s.people, suggest: s.suggestions },
  });
}

/** One yes for all of them. Someone without a free day keeps waiting. */
export function cancelledCard(c: Ctx & { batch: TodayBatch }, x: CancelledOpds["items"][number], blocked: string | null): TodayCard {
  const picks = x.people.flatMap((p) => (p.suggest ? [{ userId: p.userId, date: p.suggest.date, batch: p.suggest.batch }] : []));
  return card(c, { key: `cancelled:${x.sessionId}`, kind: "cancelledOpd", who: null, since: null, day: x.date, actions: picks.length ? [hold("confirm", { door: "cancelled", cohortId: c.batch.id, sessionId: x.sessionId, picks }, { ...main, asks: ["picks"] })] : [], about: { sessionId: x.sessionId, title: x.title, day: { date: x.date, batch: x.batch }, blocked, people: x.people } });
}
