import "server-only";
import type { TodayDone, TodayKind, TodayRecord } from "@/lib/app-api/contract-today";
import { tableMissing } from "@/lib/app-api/devices";
import { namesOf, type Db } from "@/lib/clinic/data";
import { asPaperRow, noCasesOf } from "@/lib/clinic/no-case-read";
import { instant, localDate } from "@/lib/clinic/time";
import { DECIDE } from "./cards";
import { readRecords } from "./record";

/**
 * What this admin decided today (India), read from the decisions themselves: whether it was done on
 * the phone or the website it counts once, and one taken back is not in it. Nothing is stored for it.
 */
type Row = Record<string, unknown> & { id: string; user_id: string };
type Res = { data: Row[] | null; error: { code?: string; message?: string } | null };
type Source = { kind: TodayKind; table: string; cols: string; by: string | null; at: string; no: readonly string[]; only: readonly string[]; key: (r: Row) => string; back: (r: Row) => TodayDone["takeBack"] };

const request = (source: string) => (r: Row): TodayDone["takeBack"] => ({ path: DECIDE, body: { door: "request", source, id: r.id, decision: "take_back" }, tells: true });
const none = () => null;

const SOURCES: Source[] = [
  { kind: "leave", table: "clinic_leave_requests", cols: "id, user_id, kind, status, decided_at", by: "decided_by", at: "decided_at", only: ["approved", "rejected"], no: ["rejected"], key: (r) => `leave:${r.id}`, back: request("leave") },
  { kind: "leave", table: "clinic_opd_away_ranges", cols: "id, user_id, status, decided_at", by: "decided_by", at: "decided_at", only: ["approved", "declined"], no: ["declined"], key: (r) => `range:${r.id}`, back: request("range") },
  { kind: "dayChange", table: "clinic_day_requests", cols: "id, user_id, status, decided_at", by: "decided_by", at: "decided_at", only: ["approved", "rejected"], no: ["rejected"], key: (r) => `change:${r.id}`, back: request("change") },
  { kind: "online", table: "clinic_online_requests", cols: "id, user_id, status, decided_at", by: "decided_by", at: "decided_at", only: ["approved", "declined"], no: ["declined"], key: (r) => `online:${r.id}`, back: request("online") },
  { kind: "paper", table: "clinic_case_papers", cols: "id, user_id, case_id, status, reviewed_at", by: "reviewer_id", at: "reviewed_at", only: ["approved", "changes_requested", "rejected"], no: ["changes_requested", "rejected"], key: (r) => `paper:${r.id}`, back: none },
  { kind: "letter", table: "course_requests", cols: "id, user_id, status, decided_at", by: "decided_by", at: "decided_at", only: ["preparing", "ready", "declined"], no: ["declined"], key: (r) => `course:${r.id}`, back: (r) => ({ path: DECIDE, body: { door: "course", id: r.id, decision: "take_back" }, tells: false }) },
  // A call keeps no name of who wrote it down.
  { kind: "callAfter", table: "call_bookings", cols: "id, user_id, status, updated_at", by: null, at: "updated_at", only: ["done", "missed"], no: ["missed"], key: (r) => `call:${r.id}`, back: (r) => ({ path: "/admin/calls/decide", body: { id: r.id, action: "undo" }, tells: false }) },
  { kind: "task", table: "submissions", cols: "id, user_id, status, reviewed_at", by: "reviewed_by", at: "reviewed_at", only: ["approved", "redo", "rejected", "returned"], no: ["redo", "rejected"], key: (r) => `task:${r.id}`, back: none },
  { kind: "written", table: "answer_reviews", cols: "id, user_id, status, marked_at", by: "marked_by", at: "marked_at", only: ["marked"], no: [], key: (r) => `written:${r.id}`, back: none },
  { kind: "deletion", table: "app_deletion_requests", cols: "id, user_id, status, handled_at", by: "handled_by", at: "handled_at", only: ["done", "declined"], no: ["declined"], key: (r) => `deletion:${r.id}`, back: none },
];
/** "I got no case" that was answered since `from`, as paper rows. Never costs the list. */
async function emptyDays(db: Db, from: string): Promise<Row[]> {
  try {
    const r = (await db.from("clinic_opd_events").select("cohort_id").in("action", ["no_case_accepted", "no_case_back"]).gte("created_at", from).limit(500)) as { data: { cohort_id: string }[] | null };
    const cohorts = [...new Set((r.data ?? []).map((x) => x.cohort_id))];
    return [...(await noCasesOf(db, cohorts)).values()].filter((c) => (c.state === "accepted" || c.state === "back") && c.at! >= from).map(asPaperRow);
  } catch {
    return [];
  }
}
const SHOWN = 100;
/** How far back "Done" goes, and how many it shows. */
const DONE_DAYS = 30;
const DONE_SHOWN = 300;

/** Done: what any admin decided in the last 30 days, newest first. Each with who decided it and how it stands now. */
export async function doneRecords(db: Db, me: { id: string; role: string }, keep: (userId: string) => boolean, now = Date.now()): Promise<TodayRecord[]> {
  const from = new Date(now - DONE_DAYS * 86_400_000).toISOString();
  const [lists, leaving, empty] = await Promise.all([
    Promise.all(SOURCES.map((s) => quiet(db.from(s.table).select(`id, user_id, status, ${s.at}`).gte(s.at, from).in("status", [...s.only]).order(s.at, { ascending: false }).limit(DONE_SHOWN)).then((rows) => rows.filter((r) => keep(r.user_id)).map((r) => ({ key: s.key(r), at: String(r[s.at]) }))))),
    quiet(db.from("clinic_session_leaves").select("session_id, user_id, decision, decided_at").gte("decided_at", from).not("decision", "is", null).order("decided_at", { ascending: false }).limit(DONE_SHOWN)).then((rows) => rows.filter((r) => keep(r.user_id)).map((r) => ({ key: `leaving:${String(r.session_id)}:${r.user_id}`, at: String(r.decided_at) }))),
    emptyDays(db, from).then((rows) => rows.filter((r) => keep(r.user_id)).map((r) => ({ key: `paper:${r.id}`, at: String(r.reviewed_at) }))),
  ]);
  const keys = [...lists.flat(), ...leaving, ...empty].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, DONE_SHOWN).map((x) => x.key);
  return (await readRecords(db, me, keys, now)).filter((r) => r.state === "yes" || r.state === "no");
}
/** A part that cannot be read leaves the others standing. */
const quiet = async (q: PromiseLike<Res>): Promise<Row[]> => {
  const r = await Promise.resolve(q).catch(() => null);
  return r && !r.error ? (r.data ?? []) : [];
};

/** `failed`: the kinds that could not be read, so the closing line never says too few without saying so. */
export async function doneToday(db: Db, adminId: string, now: number, keep: (userId: string) => boolean): Promise<{ count: number; items: TodayDone[]; failed: TodayKind[] }> {
  const from = new Date(instant(localDate(now), "00:00")).toISOString();
  const failed = new Set<TodayKind>();
  const all = await Promise.all(
    SOURCES.map(async (s) => {
      try {
        const q = db.from(s.table).select(s.cols);
        const r = (await (s.by ? q.eq(s.by, adminId) : q).gte(s.at, from).in("status", [...s.only]).order(s.at, { ascending: false }).limit(500)) as Res;
        if (r.error) throw r.error;
        const empty = s.kind === "paper" ? (await emptyDays(db, from)).filter((x) => x.reviewer_id === adminId) : [];
        return [...(r.data ?? []), ...empty].filter((x) => x.kind !== "missed" && keep(x.user_id)).map((r) => ({ s, r }));
      } catch (e) {
        // Not in the database yet: nobody can have decided it.
        if (!tableMissing(e as never)) failed.add(s.kind);
        return [];
      }
    }),
  );
  // Several PDFs of one OPD day are decided in one tap.
  const seen = new Set<string>();
  const rows = all.flat().filter(({ s, r }) => {
    if (s.kind !== "paper") return true;
    const k = `${r.user_id}|${String(r.reviewed_at)}`;
    return !seen.has(k) && Boolean(seen.add(k));
  });
  rows.sort((a, b) => Date.parse(String(b.r[b.s.at])) - Date.parse(String(a.r[a.s.at])));
  const shown = rows.slice(0, SHOWN);
  const cases = shown.filter((x) => x.s.kind === "paper").map((x) => String(x.r.case_id));
  const [names, visits] = await Promise.all([
    namesOf(db, shown.map((x) => x.r.user_id)).catch(() => new Map<string, { name: string | null; roll: string | null }>()),
    cases.length ? (db.from("clinic_case_records").select("id, source").in("id", cases) as Promise<{ data: { id: string; source: string }[] | null }>).then((r) => new Set((r.data ?? []).filter((x) => x.source === "opd").map((x) => x.id)), () => new Set<string>()) : new Set<string>(),
  ]);
  const items = shown.map(({ s, r }): TodayDone => ({
    key: s.key(r),
    kind: s.kind,
    who: { userId: r.user_id, name: names.get(r.user_id)?.name ?? null, roll: names.get(r.user_id)?.roll ?? null },
    at: String(r[s.at]),
    yes: !s.no.includes(String(r.status)),
    // Only the papers of an OPD day can be taken back; an offline case is decided again on its page.
    takeBack: s.kind === "paper" ? (r.no_case || visits.has(String(r.case_id)) ? { path: DECIDE, body: { door: "paper", paperId: r.id, decision: "take_back" }, tells: true } : null) : s.back(r),
  }));
  return { count: rows.length, items, failed: [...failed] };
}
