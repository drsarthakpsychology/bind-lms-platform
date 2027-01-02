import "server-only";
import type { NoticeAbout, TodayKind, TodayPerson, TodayRecord, TodayRecordState } from "@/lib/app-api/contract-today";
import { TOPICS } from "@/lib/calls/words";
import { chunk, namesOf, type Db } from "@/lib/clinic/data";
import { asPaperRow, noCasesOf, noCasesOn, type NoCase } from "@/lib/clinic/no-case-read";
import { localDate } from "@/lib/clinic/time";
import { nextState } from "@/lib/course-end/rules";
import { momentWords, timeWords } from "@/lib/times";
import { DECIDE } from "./cards";

/**
 * One thing a student asked or sent, as it stands now: who, what, when, and the decision with the admin's name and
 * note. Read from the record itself, so it is there as long as the record is, also long after it left Today.
 * Nothing is decided here. Call only after the admin check.
 */
type Row = Record<string, unknown>;
type Source = "leave" | "range" | "change" | "online" | "paper" | "course" | "call" | "task" | "written" | "deletion" | "leaving" | "doubt";
/** What the admin did, for the sentence: "You accepted this." */
type How = [state: TodayRecordState, word: string, did?: string];
type Spec = { kind: TodayKind | "doubt"; table: string; asked: string; by: string | null; at: string | null; note: string | null; words: string | null; how: Record<string, How> };

const YES: How = ["yes", "Accepted", "accepted this"];
const NO: How = ["no", "Declined", "declined this"];
const BACK: How = ["no", "Sent back", "sent this back"];
const OPEN: How = ["waiting", "Waiting"];
const TAKEN: How = ["gone", "Taken back"];

const SPEC: Record<Source, Spec> = {
  leave: { kind: "leave", table: "clinic_leave_requests", asked: "created_at", by: "decided_by", at: "decided_at", note: "decision_note", words: "reason", how: { pending: OPEN, approved: YES, rejected: NO, cancelled: TAKEN } },
  range: { kind: "leave", table: "clinic_opd_away_ranges", asked: "created_at", by: "decided_by", at: "decided_at", note: null, words: "reason", how: { pending: OPEN, approved: YES, declined: NO, removed: TAKEN } },
  change: { kind: "dayChange", table: "clinic_day_requests", asked: "created_at", by: "decided_by", at: "decided_at", note: "decision_note", words: "reason", how: { pending: OPEN, approved: YES, rejected: NO, withdrawn: TAKEN } },
  online: { kind: "online", table: "clinic_online_requests", asked: "created_at", by: "decided_by", at: "decided_at", note: "decision_note", words: "reason", how: { pending: OPEN, approved: YES, declined: NO, withdrawn: TAKEN } },
  paper: { kind: "paper", table: "clinic_case_papers", asked: "uploaded_at", by: "reviewer_id", at: "reviewed_at", note: "review_note", words: null, how: { submitted: OPEN, under_review: OPEN, approved: YES, changes_requested: BACK, rejected: BACK, superseded: ["gone", "Sent again"], abandoned: ["gone", "Removed"], withdrawn: TAKEN } },
  course: { kind: "letter", table: "course_requests", asked: "created_at", by: "decided_by", at: "decided_at", note: "decision_note", words: "about", how: { waiting: OPEN, preparing: YES, ready: ["yes", "Ready", "accepted this"], declined: NO, withdrawn: TAKEN } },
  // A call keeps no name of who wrote it down.
  call: { kind: "call", table: "call_bookings", asked: "created_at", by: null, at: "updated_at", note: "cancel_reason", words: "reason", how: { booked: ["waiting", "Booked"], over: OPEN, done: ["yes", "Done", "The call is done."], missed: ["no", "No answer", "Nobody picked up."], cancelled: ["no", "Cancelled", "The call was cancelled."] } },
  task: { kind: "task", table: "submissions", asked: "submitted_at", by: "reviewed_by", at: "reviewed_at", note: "feedback", words: "text_content", how: { pending_review: OPEN, approved: YES, returned: YES, redo: BACK, rejected: ["no", "Not accepted", "did not accept this"] } },
  written: { kind: "written", table: "answer_reviews", asked: "sent_at", by: "marked_by", at: "marked_at", note: "comment", words: "body", how: { sent: OPEN, marked: ["yes", "Marked", "marked this"] } },
  deletion: { kind: "deletion", table: "app_deletion_requests", asked: "created_at", by: "handled_by", at: "handled_at", note: null, words: "reason", how: { open: OPEN, declined: ["no", "Account kept", "kept the account"], done: ["yes", "Deleted", "deleted the account"] } },
  leaving: { kind: "leftEarly", table: "clinic_session_leaves", asked: "left_at", by: "decided_by", at: "decided_at", note: null, words: "reason", how: { "": OPEN, fine: ["yes", "Fine", "said this is fine"], left_early: ["yes", "Noted", "marked this as left early"], absent: ["no", "Absent", "marked this as absent"] } },
  doubt: { kind: "doubt", table: "doubts", asked: "created_at", by: null, at: null, note: null, words: null, how: { open: OPEN, solved: ["yes", "Solved"], hidden: ["no", "Hidden"] } },
};
const TEXT = 1500;
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const KEY = new RegExp(`^(${Object.keys(SPEC).join("|")}|concern):(${UUID})(?::(${UUID}))?$`, "i");
export const isRecordKey = (k: string): boolean => {
  const m = KEY.exec(k);
  return !!m && (m[1] === "leaving") === !!m[3];
};

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const cut = (s: string | null) => (s && s.length > TEXT ? `${s.slice(0, TEXT - 3)}...` : s);
const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const list = (all: string[]) => (all.length < 2 ? (all[0] ?? "") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`);

async function rowsOf(db: Db, table: string, col: string, ids: readonly string[]): Promise<Row[]> {
  const out: Row[] = [];
  for (const part of chunk([...new Set(ids)])) {
    const r = (await db.from(table).select("*").in(col, part)) as { data: Row[] | null; error: { message?: string } | null };
    // A table whose database step has not run has no records.
    if (!r.error) out.push(...(r.data ?? []));
  }
  return out;
}

type Me = { id: string; role: string };

/** In the order of `keys`, each once. A record that is deleted is left out. */
export async function readRecords(db: Db, me: Me, keys: readonly string[], now = Date.now()): Promise<TodayRecord[]> {
  return once([...(await readPairs(db, me, keys, now)).values()]);
}
/** Several PDFs of one OPD day are one thing, with one key: they were sent and answered together. */
const once = (records: readonly TodayRecord[]) => [...new Map(records.map((r) => [r.key, r])).values()];

/** By the key that was asked for. The record itself has the key of the card on Today. */
async function readPairs(db: Db, me: Me, keys: readonly string[], now: number): Promise<Map<string, TodayRecord>> {
  const asked = [...new Set(keys)].filter(isRecordKey).map((key) => {
    const [, src, id, second] = KEY.exec(key)!;
    return { key, src: (src === "concern" ? "doubt" : src) as Source, id: id!, second: second ?? null };
  });
  const idsOf = (s: Source) => asked.filter((a) => a.src === s).map((a) => a.id);
  const sources = [...new Set(asked.map((a) => a.src))];
  const got = new Map(await Promise.all(sources.map(async (s) => [s, await rowsOf(db, SPEC[s].table, s === "leaving" ? "session_id" : "id", idsOf(s))] as const)));
  // "I got no case" has no PDF: its key carries the OPD day, read as a paper row (clinic/no-case-read.ts).
  const papers = new Set((got.get("paper") ?? []).map((r) => r.id));
  const rest = idsOf("paper").filter((x) => !papers.has(x));
  if (rest.length) got.set("paper", [...(got.get("paper") ?? []), ...[...(await noCasesOn(db, rest).catch(() => new Map<string, NoCase>())).values()].map(asPaperRow)]);
  const found = asked.flatMap((a) => {
    const row = got.get(a.src)?.find((r) => (a.src === "leaving" ? r.session_id === a.id && r.user_id === a.second : r.id === a.id));
    return row ? [{ ...a, row }] : [];
  });
  const of = (s: Source) => found.filter((f) => f.src === s).map((f) => f.row);

  /* What the sentences need besides the rows. */
  const sessionIds = [...of("leave").flatMap((r) => (r.session_ids as string[] | null) ?? []), ...of("online").map((r) => String(r.session_id)), ...of("leaving").map((r) => String(r.session_id))];
  const [sessions, cases, tasks, replies] = await Promise.all([rowsOf(db, "clinic_sessions", "id", sessionIds), rowsOf(db, "clinic_case_records", "id", of("paper").map((r) => String(r.case_id))), rowsOf(db, "assignments", "id", of("task").map((r) => String(r.assignment_id))), rowsOf(db, "doubt_replies", "doubt_id", of("doubt").map((r) => String(r.id)))]);
  const sessionOf = new Map(sessions.map((s) => [String(s.id), s]));
  const caseOf = new Map(cases.map((c) => [String(c.id), c]));
  const taskOf = new Map(tasks.map((t) => [String(t.id), String(t.title ?? "")]));
  const days = cases.map((c) => str(c.assignment_id)).filter((x) => x !== null);
  const dayCases = new Map((await rowsOf(db, "clinic_case_records", "assignment_id", days)).map((c) => [String(c.id), c]));
  const dayPapers = (await rowsOf(db, "clinic_case_papers", "case_id", [...dayCases.keys(), ...cases.map((c) => String(c.id))])).filter((p) => p.kind === "case");
  const people = await namesOf(db, [...found.flatMap((f) => [String(f.row.user_id), ...(SPEC[f.src].by ? [str(f.row[SPEC[f.src].by!])] : [])]), ...replies.map((r) => str(r.user_id))].filter((x) => x !== null)).catch(() => new Map<string, { name: string | null; roll: string | null }>());
  const nameOf = (id: string | null) => (id ? (people.get(id)?.name?.trim() || null) : null);
  const today = localDate(now);
  const byName = (id: string | null) => (id === me.id ? "You" : (nameOf(id) ?? null));

  const out = new Map<string, TodayRecord>();
  for (const { key, src, id, row } of found) {
    const s = SPEC[src];
    const userId = String(row.user_id);
    const who: TodayPerson = { userId, name: nameOf(userId), roll: people.get(userId)?.roll ?? null };
    const name = who.name ?? "A student";
    const status = String((src === "leaving" ? row.decision : row.status) ?? "");
    // A file that was never sent is nothing to show.
    const how = s.how[status];
    if (!how) continue;
    let [state, word] = how;
    const did = how[2];
    let at = s.at ? str(row[s.at]) : null;
    let note = s.note ? str(row[s.note]) : null;
    const by = s.by ? str(row[s.by]) : null;
    let line: string | null = did ? (/^[A-Z]/.test(did) ? did : byName(by) ? `${byName(by)} ${did}.` : `An admin ${did}.`) : null;
    let title = name;
    let what: string | null = null;
    let words = s.words ? cut(str(row[s.words])) : null;
    let files: TodayRecord["files"] = [];
    let change: TodayRecord["change"] = null;
    let web: string | null = null;
    /** The last day it is about: after it there is nothing left to change. */
    let last: string | null = null;
    let own = key;
    const back = (body: Record<string, unknown>, tells: boolean) => ({ path: DECIDE, body: { ...body, decision: "take_back" }, tells });

    switch (src) {
      case "leave": {
        const list1 = ((row.session_ids as string[] | null) ?? []).map((x) => sessionOf.get(x)).filter((x) => x !== undefined).sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`));
        const opd = row.kind === "leave" && list1.some((x) => /^opd/.test(String(x.kind)));
        title = row.kind === "early" ? `${name} asked to leave early` : `${name} asked for ${opd ? "OPD leave" : "leave"}`;
        what = list1.map((x) => `${x.kind === "opd_morning" ? "Morning OPD" : x.kind === "opd_evening" ? "Evening OPD" : String(x.title)}, ${fmtDay(String(x.date))}, ${timeWords(String(x.start_time))}`).join("; ") || "A session that was removed";
        if (row.kind === "early" && row.leave_at) what = `At ${timeWords(String(row.leave_at))}. ${what}`;
        last = (list1.at(-1)?.date as string | undefined) ?? null;
        change = back({ door: "request", source: src, id }, true);
        break;
      }
      case "range":
        title = `${name} asked for OPD leave`;
        what = row.from_date === row.to_date ? fmtDay(String(row.from_date)) : `${fmtDay(String(row.from_date))} to ${fmtDay(String(row.to_date))}`;
        last = String(row.to_date);
        change = back({ door: "request", source: src, id }, true);
        break;
      case "change":
        title = row.kind === "batch" ? `${name} asked for the other OPD time` : `${name} asked for another OPD day`;
        what = row.kind === "batch" ? `Move to the ${String(row.to_batch)} OPD` : row.from_date ? `Cannot come on ${fmtDay(String(row.from_date))}` : null;
        last = str(row.from_date);
        change = back({ door: "request", source: src, id }, true);
        break;
      case "online": {
        const x = sessionOf.get(String(row.session_id));
        title = `${name} asked to join online`;
        what = x ? `${String(x.title)}, ${fmtDay(String(x.date))}, ${timeWords(String(x.start_time))}` : "A session that was removed";
        last = str(x?.date);
        change = back({ door: "request", source: src, id }, true);
        break;
      }
      case "paper": {
        const empty = row.no_case as { note: string | null; date: string } | undefined;
        if (empty) {
          title = `${name} went to the OPD and got no case`;
          what = `OPD, ${fmtDay(empty.date)}`;
          words = cut(empty.note);
          change = back({ door: "paper", paperId: id }, true);
          web = `/admin/clinic/opd-board/papers?cohort=${String(row.cohort_id)}`;
          break;
        }
        const rec = caseOf.get(String(row.case_id));
        const day = str(rec?.assignment_id);
        // The files of one OPD day that were answered, or wait, together.
        const sent = dayPapers.filter((p) => (day ? dayCases.get(String(p.case_id))?.assignment_id === day : p.case_id === row.case_id));
        const open = (p: Row) => p.status === "submitted" || p.status === "under_review";
        const mine = sent.filter((p) => p.id === row.id || (state === "waiting" ? open(p) : at !== null && p.reviewed_at === row.reviewed_at));
        const slot = (p: Row) => (dayCases.get(String(p.case_id))?.slot as number | null | undefined) ?? null;
        mine.sort((a, b) => (slot(a) ?? 99) - (slot(b) ?? 99));
        // The newest leads the day; sent together, that is case 1 (as in clinic/visit-cases.ts).
        const lead = [...mine].sort((a, b) => String(b.uploaded_at ?? "").localeCompare(String(a.uploaded_at ?? "")))[0];
        note ??= mine.map((p) => str(p.review_note)).find((x) => x !== null) ?? null;
        if (lead) own = `paper:${String(lead.id)}`;
        title = `${name} sent ${mine.length > 1 ? plural(mine.length, "case paper") : "a case paper"}`;
        what = rec ? `${rec.source === "opd" ? "OPD" : "Case outside the OPD"}, ${fmtDay(String(rec.case_date))}` : null;
        if (status !== "abandoned") files = mine.map((p) => ({ path: `/clinic/admin/opd/papers/${String(p.id)}/file`, name: str(p.original_name), caseNo: slot(p) }));
        if (status === "superseded") {
          // Sent back first, and then the student sent it again: the decision stays readable.
          if (at) [state, word, line] = ["no", "Sent back", `${byName(by) ?? "An admin"} sent this back. ${name} has sent it again since.`];
          else line = `${name} sent a newer one after this.`;
        } else if (status === "abandoned") {
          at = str(row.updated_at);
          line = by ? `${byName(by)} removed this and asked for a new one.` : "This was removed.";
        } else if (rec?.source === "opd") change = back({ door: "paper", paperId: own.slice(6) }, true);
        web = `/admin/clinic/opd-board/papers?cohort=${String(row.cohort_id)}`;
        break;
      }
      case "course": {
        const kind = row.kind as "letter" | "certificate" | "data";
        title = `${name} asked for ${kind === "letter" ? "a letter" : kind === "certificate" ? "a printed certificate" : "a copy of the data"}`;
        what = [str(row.purpose), str(row.addressed_to), row.needed_by ? `needed by ${fmtDay(String(row.needed_by))}` : null].filter(Boolean).join(", ") || null;
        if (row.step) word = { printed: "Printed", posted: "Posted", collected: "Collected" }[String(row.step)] ?? word;
        if (nextState(row as never, "take_back")) change = back({ door: "course", id }, false);
        web = "/admin/credentials/requests";
        break;
      }
      case "call": {
        const start = String(row.starts_at);
        title = `${name} booked a call`;
        what = `${fmtDay(localDate(Date.parse(start)))}, ${momentWords(start)}. ${TOPICS[row.topic as keyof typeof TOPICS] ?? "Something else"}`;
        if (status === "booked" && Date.parse(String(row.ends_at)) <= now) word = "Waiting";
        if (status === "cancelled" && row.cancelled_by === "student") [state, line] = ["gone", `${name} cancelled the call.`];
        if (status === "done" || status === "missed") change = { path: "/admin/calls/decide", body: { id, action: "undo" }, tells: false };
        web = "/admin/calls";
        break;
      }
      case "task":
        title = `${name} sent a task`;
        what = taskOf.get(String(row.assignment_id)) || null;
        web = "/admin/submissions";
        break;
      case "written":
        title = `${name} sent a written answer`;
        what = str(row.question);
        web = "/admin/submissions/written";
        break;
      case "deletion":
        title = `${name} asked to delete the account`;
        web = "/admin/remove";
        break;
      case "leaving": {
        const x = sessionOf.get(String(row.session_id));
        title = `${name} left early`;
        what = x ? `${String(x.title)}, ${fmtDay(String(x.date))}. Left at ${momentWords(String(row.left_at))}` : null;
        web = `/admin/clinic/session/${String(row.session_id)}`;
        break;
      }
      case "doubt": {
        const concern = row.kind === "complaint";
        title = concern ? "A private concern" : `${name} asked a doubt`;
        what = concern ? null : str(row.title);
        const answers = replies.filter((r) => r.doubt_id === row.id && !r.deleted_at).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
        const newest = answers.at(-1);
        if (status === "open" && newest && newest.user_id !== row.user_id) [state, word, at, line] = ["yes", "Answered", str(newest.created_at), `${byName(str(newest.user_id)) ?? "An admin"} answered this.`];
        web = `/admin/doubts/${id}`;
        words = null;
        break;
      }
    }
    if (state === "waiting") [line, at, note] = [null, null, null];
    if (state === "gone" && !line) line = `${name} took this back.`;
    if (["leave", "range", "change", "online"].includes(src)) web = `/admin/clinic/requests?cohort=${String(row.cohort_id)}`;
    const canChange = me.role === "admin" && (state === "yes" || state === "no") && status !== "superseded" && !(last && last < today);
    out.set(key, { key: own, kind: src === "call" && (status === "over" || status === "done" || status === "missed") ? "callAfter" : s.kind === "doubt" && row.kind === "complaint" ? "concern" : s.kind, who: src === "doubt" && row.kind === "complaint" ? null : who, title, what, words, askedAt: str(row[s.asked]), state, word, line, at, note, files, change: canChange ? change : null, web });
  }
  return out;
}

/* ------------------------------------------------- what a notice is about */

export type NoticeRow = { id: string; title: string | null; created_at: string; read_at: string | null };
/** Older than this a request that still waits is not looked for. */
const LOOK_BACK_DAYS = 60;
/** A notice is written in the same moment as the record it tells of. */
const SAME_MS = 2 * 60_000;
const MOST = 30;

type Place = { src: Source[]; cohort: string | null; /** Grouped: all that waited then. Else the one of that moment. */ many: boolean; id?: string; who?: string | null };
function placeOf(html: string, title: string, sentBy: string | null): Place | null {
  const href = /href="(?:https?:\/\/[^/"]+)?(\/(?:admin|doubts)[^"]*)"/.exec(html)?.[1]?.replace(/&amp;/g, "&") ?? "";
  if (title === "Account deletion request") return { src: ["deletion"], cohort: null, many: false, who: sentBy };
  const [path = "", query = ""] = href.split("?") as [string, string?];
  const q = new URLSearchParams(query);
  const doubt = new RegExp(`^/(?:admin/)?doubts/(${UUID})$`, "i").exec(path)?.[1];
  if (doubt) return { src: ["doubt"], cohort: null, many: false, id: doubt };
  const cohort = q.get("cohort");
  if (path === "/admin/clinic/requests") return cohort ? { src: ["leave", "range", "change", "online"], cohort, many: true } : null;
  if (/^\/admin\/clinic\/(opd-board\/)?papers$/.test(path)) return cohort ? { src: ["paper"], cohort, many: true } : null;
  if (/^\/admin\/(clinic\/)?calls$/.test(path)) return { src: ["call"], cohort: null, many: false, ...(q.get("call") ? { id: q.get("call")! } : {}) };
  if (path === "/admin/credentials/requests") return { src: ["course"], cohort: null, many: false };
  if (path === "/admin/submissions/written" || path === "/admin/written") return { src: ["written"], cohort: null, many: true };
  if (path === "/admin/submissions" || path === "/admin/review") return { src: ["task"], cohort: null, many: true };
  return null;
}

/**
 * The records each notice is about, by notice id. A notice that leads to no record is not in it; one whose records are
 * all deleted has an empty list. A grouped notice ("3 requests waiting") is about what waited between the moment it
 * rang and the moment it was opened: the next request after that makes a notice of its own (notify/admin-waiting.ts).
 */
export async function noticeRecords(db: Db, me: Me, notices: readonly NoticeRow[], now = Date.now()): Promise<Map<string, TodayRecord[]>> {
  const out = new Map<string, TodayRecord[]>();
  if (!notices.length) return out;
  const more = await rowsOf(db, "notifications", "id", notices.map((n) => n.id));
  const places = notices.flatMap((n) => {
    const x = more.find((m) => m.id === n.id);
    const p = placeOf(String(x?.body_html ?? ""), String(n.title ?? ""), str(x?.sent_by));
    return p ? [{ n, p }] : [];
  });
  if (!places.length) return out;
  const wanted = [...new Set(places.filter((x) => !x.p.id).flatMap((x) => x.p.src))];
  const first = Math.min(...places.map((x) => Date.parse(x.n.created_at)));
  const from = new Date(first - LOOK_BACK_DAYS * 86_400_000).toISOString();
  const seen = new Map<Source, Row[]>();
  await Promise.all(
    wanted.map(async (src) => {
      const s = SPEC[src];
      const cohorts = [...new Set(places.filter((x) => x.p.src.includes(src)).flatMap((x) => (x.p.cohort ? [x.p.cohort] : [])))];
      const q = db.from(s.table).select("*").gte(s.asked, from);
      const r = (await (cohorts.length ? q.in("cohort_id", cohorts) : q).order(s.asked, { ascending: false }).limit(1000)) as { data: Row[] | null; error: unknown };
      if (r.error) return;
      const empty = src === "paper" ? [...(await noCasesOf(db, cohorts).catch(() => new Map<string, NoCase>())).values()].filter((c) => c.sentAt >= from).map(asPaperRow) : [];
      seen.set(src, [...(r.data ?? []), ...empty]);
    }),
  );

  const keys = new Map<string, string[]>();
  for (const { n, p } of places) {
    if (p.id) {
      keys.set(n.id, [`${p.src[0]}:${p.id}`]);
      continue;
    }
    const rang = Date.parse(n.created_at);
    const until = (n.read_at ? Date.parse(n.read_at) : now) + 1000;
    const mine = p.src.flatMap((src) => {
      const s = SPEC[src];
      const rows = (seen.get(src) ?? []).filter((r) => {
        const asked = Date.parse(String(r[s.asked]));
        if (p.cohort && r.cohort_id !== p.cohort) return false;
        if (src === "paper" && r.kind !== "case") return false;
        // What nobody asked him: a missed day, and days off a student set in time.
        if (r.kind === "missed" || (src === "range" && (r.created_by !== r.user_id || (r.status === "approved" && !r.decided_at)))) return false;
        if (!p.many) {
          if (p.who && r.user_id !== p.who) return false;
          return Math.abs(asked - rang) <= SAME_MS || (src === "call" && Math.abs(Date.parse(String(r.updated_at)) - rang) <= SAME_MS);
        }
        if (!(asked <= until)) return false;
        const state = s.how[String(r.status)]?.[0];
        if (state === "waiting") return true;
        const answered = s.at ? str(r[s.at]) : null;
        // Taken back or sent again before an answer: only what this notice itself told of.
        return answered ? Date.parse(answered) >= rang : state === "gone" && asked >= rang - SAME_MS;
      });
      const near = p.many ? rows : rows.sort((a, b) => Math.abs(Date.parse(String(a[s.asked])) - rang) - Math.abs(Date.parse(String(b[s.asked])) - rang)).slice(0, 1);
      return near.map((r) => ({ key: `${src}:${String(r.id)}`, asked: String(r[s.asked]) }));
    });
    // It names no record and none lies near it: nothing is claimed about it, its own words and link stand.
    if (!p.many && !mine.length) continue;
    keys.set(n.id, mine.sort((a, b) => b.asked.localeCompare(a.asked)).slice(0, MOST * 3).map((x) => x.key));
  }
  const all = await readPairs(db, me, [...keys.values()].flat(), now);
  for (const [id, ks] of keys) out.set(id, once(ks.map((k) => all.get(k)).filter((r) => r !== undefined)).slice(0, MOST));
  return out;
}

/** A row of the bell: who and what, and how it stands. */
export function aboutOf(records: readonly TodayRecord[]): NoticeAbout {
  const items = records.map(({ key, kind, state, word }) => ({ key, kind, state, word }));
  const [one] = records;
  if (!one) return { title: null, sub: null, items };
  // The notice of a call, a doubt or a letter says itself what happened. A count of things that waited is old by now.
  const counted = ["leave", "dayChange", "online", "paper", "task", "written"].includes(one.kind);
  if (!counted) return { title: null, sub: null, items };
  if (records.length === 1) return { title: one.title, sub: one.what, items };
  const names = [...new Set(records.map((r) => r.who?.name?.trim().split(/\s+/)[0] ?? "A student"))];
  const who = names.length > 3 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : list(names);
  const verb = one.kind === "paper" ? `sent ${records.length} case papers` : one.kind === "task" ? `sent ${records.length} tasks` : one.kind === "written" ? `sent ${records.length} written answers` : `asked for ${records.length} things`;
  const open = records.filter((r) => r.state === "waiting").length;
  return { title: `${who} ${verb}`, sub: open === records.length ? `All ${open} wait for you` : open ? `${open} of ${records.length} still ${open === 1 ? "waits" : "wait"}` : `All ${records.length} are answered`, items };
}

