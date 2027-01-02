import "server-only";
import { cache } from "react";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { adminSight } from "@/lib/people/sight";
import { createAdminClient } from "@/lib/supabase/server";
import { displayName } from "@/lib/learn/leaderboard";
import { lastReplyBy, type LastReplyBy } from "./last-reply";
import { isDoubtWaiting } from "./waiting";
import { loadStudentHiddenIds } from "@/lib/people/hidden-ids";
import { currentTestScope } from "@/lib/test-mode/server";
import { canSeeAuthor } from "@/lib/test-mode/rules";
import { publicPlace, readTopic, type DoubtPlace } from "./place";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Test mode: a test student's posts show only to itself and its own admin in test mode. */
async function authorFilter(viewerId: string): Promise<(authorId: string) => boolean> {
  const [hidden, scope] = await Promise.all([loadStudentHiddenIds(), currentTestScope()]);
  return (authorId) => canSeeAuthor(authorId, viewerId, scope, hidden);
}

export type DoubtListItem = {
  id: string;
  title: string;
  topic: string | null;
  kind: "doubt" | "complaint";
  status: "open" | "solved" | "hidden";
  cohortId: string | null;
  author: string;
  mine: boolean;
  replies: number;
  /** Who answered last: the VIBHA team ("faculty") or a student. Null with no answers. */
  lastReplyBy?: LastReplyBy;
  createdAt: string;
  /** Admin lists only: whose it is, and since when it waits (their last words). */
  authorId?: string;
  waitingSince?: string;
  /** Where it was asked from. Others see only the page; the asker and admins see the question and pick too. */
  place?: DoubtPlace;
  /** The answer, for the asker at the place they asked (loadMySpots only). */
  answer?: { body: string; by: LastReplyBy };
};

export type DoubtReply = {
  id: string;
  author: string;
  mine: boolean;
  body: string;
  votes: number;
  youVoted: boolean;
  isSolution: boolean;
  createdAt: string;
};

export type DoubtThread = {
  id: string;
  title: string;
  body: string;
  topic: string | null;
  kind: "doubt" | "complaint";
  status: "open" | "solved" | "hidden";
  cohortId: string | null;
  author: string;
  mine: boolean;
  createdAt: string;
  place?: DoubtPlace;
  replies: DoubtReply[];
  /** A private concern closed without a reply, with the line for the student. */
  closed?: { reason: string | null; at: string };
};

const nameOf = (p: { name?: string | null; email?: string | null } | undefined) => (p ? displayName(p.name ?? null, String(p.email ?? "")) : "A student");

/** The stored topic column as a topic line and, when asked from a page, the place. */
function topicFields(stored: string | null, full: boolean): { topic: string | null; place?: DoubtPlace } {
  const { topic, place } = readTopic(stored);
  return place ? { topic, place: full ? place : publicPlace(place) } : { topic };
}

/** One student's own doubts asked from a page or a question, newest first, each with its answer. */
export async function loadMySpots(userId: string): Promise<DoubtListItem[]> {
  const admin = createAdminClient();
  const { data: rows, error } = await admin.from("doubts").select("id, title, topic, kind, status, cohort_id, user_id, solved_reply_id, created_at").eq("user_id", userId).like("topic", "at:%").order("created_at", { ascending: false }).limit(100);
  if (error || !rows?.length) return [];
  const { data: replies } = await admin.from("doubt_replies").select("id, doubt_id, user_id, body, hidden, created_at").in("doubt_id", rows.map((d) => d.id as string)).order("created_at", { ascending: true });
  const shown = (replies ?? []).filter((r) => !r.hidden);
  const ids = [...new Set(shown.map((r) => r.user_id as string))];
  const { data: roles } = ids.length ? await admin.from("profiles").select("id, role").in("id", ids) : { data: [] as { id: string; role: string | null }[] };
  const team = new Set((roles ?? []).filter((p) => p.role === "admin").map((p) => p.id as string));
  return rows
    .filter((d) => d.status !== "hidden")
    .map((d) => {
      const mine = shown.filter((r) => r.doubt_id === d.id && r.user_id !== userId);
      // The one marked as solving it, else the team's latest, else the latest.
      const best = mine.find((r) => r.id === d.solved_reply_id) ?? [...mine].reverse().find((r) => team.has(r.user_id as string)) ?? mine.at(-1);
      const by: LastReplyBy = best ? (team.has(best.user_id as string) ? "faculty" : "student") : null;
      return {
        id: d.id as string,
        title: d.title as string,
        ...topicFields(d.topic as string | null, true),
        kind: (d.kind as "doubt" | "complaint") ?? "doubt",
        status: (d.status as "open" | "solved" | "hidden") ?? "open",
        cohortId: (d.cohort_id as string | null) ?? null,
        author: "You",
        mine: true,
        replies: mine.length,
        lastReplyBy: by,
        createdAt: d.created_at as string,
        ...(best ? { answer: { body: best.body as string, by } } : {}),
      };
    });
}

/** True when the doubts tables exist yet. */
export async function doubtsReady(): Promise<boolean> {
  const { error } = await createAdminClient().from("doubts").select("id").limit(1);
  return !error;
}

/** The first words of these messages, only of the person's own. Unreadable: none, and the list shows without them. */
export async function firstWordsOf(userId: string, ids: readonly string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const { data } = await createAdminClient().from("doubts").select("id, body").eq("user_id", userId).in("id", [...ids]);
  return new Map(((data ?? []) as { id: string; body: string | null }[]).flatMap((d) => {
    const words = (d.body ?? "").replace(/\s+/g, " ").trim();
    return words ? [[d.id, words.length > 90 ? `${words.slice(0, words.lastIndexOf(" ", 88) > 40 ? words.lastIndexOf(" ", 88) : 88)}...` : words] as [string, string]] : [];
  }));
}

/**
 * The board a student sees: open doubts from their cohort(s) (and the shared
 * ones with no cohort), plus their own complaints. Complaints from other
 * people are never shown. Admins see everything for the chosen cohort.
 */
export async function loadDoubts(opts: { userId: string; isAdmin: boolean; cohortIds: string[]; cohortFilter?: string | null; authorFilter?: string | null }): Promise<DoubtListItem[]> {
  const admin = createAdminClient();
  const read = () => {
    let q = admin.from("doubts").select("id, title, topic, kind, status, cohort_id, user_id, created_at").order("created_at", { ascending: false }).order("id");
    // A private concern belongs to no batch: it stays in the list whatever batch is picked.
    if (opts.isAdmin && opts.cohortFilter) q = UUID.test(opts.cohortFilter) ? q.or(`cohort_id.eq.${opts.cohortFilter},kind.eq.complaint`) : q.eq("cohort_id", opts.cohortFilter);
    // One student's doubts and concerns (the admin student page).
    if (opts.isAdmin && opts.authorFilter) q = q.eq("user_id", opts.authorFilter);
    return q;
  };
  // The newest 300, and whatever is older but must never fall off the end: for an admin all that is
  // still open (the one who waits longest), for a student their own.
  const [newest, kept] = await Promise.all([read().limit(300), allRows(() => (opts.isAdmin ? read().eq("status", "open") : read().eq("user_id", opts.userId)))]);
  if (newest.error) return [];
  const had = new Set((newest.data ?? []).map((d) => d.id as string));
  const doubts = [...(newest.data ?? []), ...(kept.data ?? []).filter((d) => !had.has(d.id as string))];
  const visible = await authorFilter(opts.userId);
  // The admin list follows Batches I see; one student's own page shows theirs whatever batch they are in.
  // A private concern is never left out for its batch, only when the person is removed or a test account.
  const [sight, gone] = opts.isAdmin && !opts.authorFilter ? await Promise.all([adminSight(), loadStudentHiddenIds()]) : [null, null];
  const rows = doubts.filter((d) => {
    if (!visible(d.user_id as string)) return false;
    if (opts.isAdmin) return d.kind === "complaint" ? !gone?.has(d.user_id as string) : !sight?.hiddenPeople.has(d.user_id as string);
    if (d.status === "hidden") return false;
    const mine = d.user_id === opts.userId;
    if (d.kind === "complaint") return mine; // complaints stay private
    const inCohort = d.cohort_id === null || opts.cohortIds.includes(d.cohort_id as string);
    return mine || inCohort;
  });
  const ids = rows.map((d) => d.id as string);
  const authorIds = [...new Set(rows.map((d) => d.user_id as string))];
  const [{ data: profiles }, { data: replies }] = await Promise.all([
    authorIds.length ? admin.from("profiles").select("id, name, email").in("id", authorIds) : Promise.resolve({ data: [] as { id: string; name: string | null; email: string | null }[] }),
    ids.length ? allRowsIn(ids, (c) => admin.from("doubt_replies").select("doubt_id, user_id, hidden, created_at").in("doubt_id", c).order("created_at").order("id")) : Promise.resolve({ data: [] as { doubt_id: string; user_id: string; hidden: boolean | null; created_at: string }[] }),
  ]);
  const prof = new Map((profiles ?? []).map((p) => [p.id, p]));
  const replyCount = new Map<string, number>();
  for (const r of replies ?? []) replyCount.set(r.doubt_id as string, (replyCount.get(r.doubt_id as string) ?? 0) + 1);
  // Who answered last (the admin Waiting view leaves out doubts the team already answered).
  const replierIds = [...new Set((replies ?? []).map((r) => r.user_id as string).filter(Boolean))];
  const { data: roles } = replierIds.length ? await admin.from("profiles").select("id, role").in("id", replierIds) : { data: [] as { id: string; role: string | null }[] };
  const roleById = new Map((roles ?? []).map((p) => [p.id as string, (p.role as string | null) ?? null]));
  const last = lastReplyBy((replies ?? []) as { doubt_id: string; user_id: string; created_at: string; hidden?: boolean | null }[], (id) => roleById.get(id));
  // The asker's last words, when they wrote back: it waits since then.
  const asker = new Map(rows.map((d) => [d.id as string, d.user_id as string]));
  const wrote = new Map<string, string>();
  for (const r of replies ?? []) if (!r.hidden && asker.get(r.doubt_id as string) === r.user_id && (r.created_at as string) > (wrote.get(r.doubt_id as string) ?? "")) wrote.set(r.doubt_id as string, r.created_at as string);
  return rows.map((d) => ({
    id: d.id as string,
    title: d.title as string,
    ...topicFields(d.topic as string | null, opts.isAdmin || d.user_id === opts.userId),
    kind: (d.kind as "doubt" | "complaint") ?? "doubt",
    status: (d.status as "open" | "solved" | "hidden") ?? "open",
    cohortId: (d.cohort_id as string | null) ?? null,
    author: nameOf(prof.get(d.user_id as string)),
    mine: d.user_id === opts.userId,
    replies: replyCount.get(d.id as string) ?? 0,
    lastReplyBy: last.get(d.id as string) ?? null,
    createdAt: d.created_at as string,
    ...(opts.isAdmin ? { authorId: d.user_id as string, waitingSince: wrote.get(d.id as string) ?? (d.created_at as string) } : {}),
  }));
}

/** One thread, with its answers. Returns null if the viewer may not see it. */
export async function loadDoubt(id: string, opts: { userId: string; isAdmin: boolean; cohortIds: string[] }): Promise<DoubtThread | null> {
  const admin = createAdminClient();
  const { data: d } = await admin.from("doubts").select("id, title, body, topic, kind, status, cohort_id, user_id, solved_reply_id, created_at").eq("id", id).maybeSingle();
  if (!d) return null;
  const visible = await authorFilter(opts.userId);
  if (!visible(d.user_id as string)) return null;
  const mine = d.user_id === opts.userId;
  if (!opts.isAdmin) {
    if (d.status === "hidden" && !mine) return null;
    if (d.kind === "complaint" && !mine) return null;
    if (d.kind === "doubt" && !mine && d.cohort_id !== null && !opts.cohortIds.includes(d.cohort_id as string)) return null;
  }
  const { data: replies } = await admin.from("doubt_replies").select("id, user_id, body, hidden, created_at").eq("doubt_id", id).order("created_at", { ascending: true });
  const replyIds = (replies ?? []).map((r) => r.id as string);
  const authorIds = [...new Set([d.user_id as string, ...(replies ?? []).map((r) => r.user_id as string)])];
  const [{ data: profiles }, { data: votes }] = await Promise.all([
    admin.from("profiles").select("id, name, email").in("id", authorIds),
    replyIds.length ? admin.from("doubt_votes").select("reply_id, user_id").in("reply_id", replyIds) : Promise.resolve({ data: [] as { reply_id: string; user_id: string }[] }),
  ]);
  const prof = new Map((profiles ?? []).map((p) => [p.id, p]));
  const voteCount = new Map<string, number>();
  const mineVote = new Set<string>();
  for (const v of votes ?? []) {
    voteCount.set(v.reply_id as string, (voteCount.get(v.reply_id as string) ?? 0) + 1);
    if (v.user_id === opts.userId) mineVote.add(v.reply_id as string);
  }
  const shown = (replies ?? []).filter((r) => !r.hidden);
  const closed = d.kind === "complaint" && d.status === "solved" ? await (await import("./notes")).closingOf(id, (shown.at(-1)?.created_at as string | undefined) ?? null).catch(() => null) : null;
  return {
    ...(closed ? { closed } : {}),
    id: d.id as string,
    title: d.title as string,
    body: (d.body as string) ?? "",
    ...topicFields(d.topic as string | null, opts.isAdmin || mine),
    kind: (d.kind as "doubt" | "complaint") ?? "doubt",
    status: (d.status as "open" | "solved" | "hidden") ?? "open",
    cohortId: (d.cohort_id as string | null) ?? null,
    author: nameOf(prof.get(d.user_id as string)),
    mine,
    createdAt: d.created_at as string,
    replies: (replies ?? [])
      .filter((r) => !r.hidden || opts.isAdmin)
      .map((r) => ({
        id: r.id as string,
        author: nameOf(prof.get(r.user_id as string)),
        mine: r.user_id === opts.userId,
        body: r.body as string,
        votes: voteCount.get(r.id as string) ?? 0,
        youVoted: mineVote.has(r.id as string),
        isSolution: d.solved_reply_id === r.id,
        createdAt: r.created_at as string,
      })),
  };
}

/**
 * How many doubts and private concerns wait for the team (./waiting.ts), counted once for every
 * place that shows the number, and the same ones as the admin's list (loadDoubts): an ordinary doubt follows
 * Batches I see, a private concern never does. Test and hidden accounts are left out. 0 when the board is not switched on.
 */
export const waitingDoubtCounts = cache(async (): Promise<{ doubts: number; concerns: number }> => {
  const admin = createAdminClient();
  const { data: open, error } = await allRows<{ id: string; user_id: string; kind: string }>(() => admin.from("doubts").select("id, user_id, kind").eq("status", "open").order("id"));
  if (error || !open?.length) return { doubts: 0, concerns: 0 };
  const [hidden, sight] = await Promise.all([loadStudentHiddenIds(), adminSight()]);
  const rows = open.filter((d) => !hidden.has(d.user_id) && (d.kind === "complaint" || !sight.hiddenPeople.has(d.user_id)));
  const { data: replies, error: replyErr } = await allRowsIn(rows.map((d) => d.id), (c) => admin.from("doubt_replies").select("doubt_id, user_id, created_at, hidden").in("doubt_id", c).order("id"));
  if (replyErr) return { doubts: 0, concerns: 0 };
  const said = (replies ?? []) as { doubt_id: string; user_id: string; created_at: string; hidden?: boolean | null }[];
  const { data: people } = await allRowsIn([...new Set(said.map((r) => r.user_id))], (c) => admin.from("profiles").select("id, role").in("id", c).order("id"));
  const role = new Map(((people ?? []) as { id: string; role: string }[]).map((p) => [p.id, p.role]));
  const last = lastReplyBy(said, (id) => role.get(id));
  const waiting = rows.filter((d) => isDoubtWaiting({ status: "open", lastReplyBy: last.get(d.id) ?? null }));
  const concerns = waiting.filter((d) => d.kind === "complaint").length;
  return { doubts: waiting.length - concerns, concerns };
});

/** Private concerns waiting for the team. */
export const openComplaintCount = async (): Promise<number> => (await waitingDoubtCounts()).concerns;
/** Doubts (not private concerns) waiting for the team. */
export const unansweredDoubtCount = async (): Promise<number> => (await waitingDoubtCounts()).doubts;
