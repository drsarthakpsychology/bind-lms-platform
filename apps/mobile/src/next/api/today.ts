import { useQuery } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";

import { ApiFailure } from "@/api/errors";
import type { AdminTodayData, TodayAction, TodayCard, TodayDay, TodayDecideResult, TodayKind, TodayLaterChoice, TodayLive } from "@/api/contract-today";
import { keys, queryClient } from "@/api/queries";
import { api } from "@/auth";
import { cohortStore } from "@/clinic/api";
import { liveWorks, useLive } from "@/lib/live";
import { createStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { changed, type Action as Happened } from "@/next/connections";
import { keepField } from "@/next/kit/form";
import { cannotUndo, confirmed, holdQuery, later, undoStore } from "@/next/undo";

// eslint-disable-next-line @typescript-eslint/no-require-imports
if (process.env.EXPO_PUBLIC_API_MODE === "mock") require("@/next/mock/today");

/**
 * Kavya's Today: one answer for everything that waits (GET /admin/today, src/api/contract-today.ts), and the one
 * way to act on a card. The server names the buttons of each card; what the phone does with them is here.
 *
 * What the server does not send yet is optional here (`lines`): the part for it appears by itself when it does.
 */
export type CardAction = TodayAction;
export type ActionKey = TodayAction["key"];
export type Card = TodayCard;
export type CardOf<K extends TodayKind> = Extract<Card, { kind: K }>;
export type Live = TodayLive;
/** One quiet line: "Tomorrow 6 come. All have read it." */
export type Line = { id: string; text: string; to: string | null };
export type TodayData = AdminTodayData & { lines?: Line[] };

const KINDS = new Set<TodayKind>(["sessionStart", "concern", "leave", "dayChange", "online", "call", "callAfter", "freeSeat", "paper", "opdDay", "cancelledOpd", "needsDay", "doubtReport", "leftEarly", "letter", "task", "written", "emails", "deletion"]);
const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v.filter(Boolean) as T[]) : []);
/** A newer or older server never breaks the page: unknown kinds are left out, missing lists are empty. */
export function readToday(v: unknown): TodayData {
  const d = (v ?? {}) as Partial<TodayData>;
  const cards = (x: unknown) => list<Card>(x).filter((c) => KINDS.has(c.kind) && !!c.key && !!c.about).map((c) => ({ ...c, actions: list(c.actions), later: list(c.later), readFirst: list(c.readFirst) }) as Card);
  const now = d.now ?? new Date().toISOString();
  return {
    v: 1,
    now,
    today: d.today ?? now.slice(0, 10),
    canWrite: d.canWrite === true,
    laterReady: d.laterReady === true,
    batches: list(d.batches),
    cohortId: d.cohortId ?? null,
    notRead: list(d.notRead),
    live: list<Live>(d.live).map((l) => ({ ...l, people: list(l.people), heldUp: list(l.heldUp), batches: list(l.batches) })),
    cards: cards(d.cards),
    cut: d.cut ?? 0,
    later: cards(d.later),
    done: { count: d.done?.count ?? 0, items: list(d.done?.items) },
    counts: { waiting: d.counts?.waiting ?? 0, byKind: d.counts?.byKind ?? {}, dueToday: d.counts?.dueToday ?? null, laterToday: d.counts?.laterToday ?? 0, laterTomorrow: d.counts?.laterTomorrow ?? 0, enquiries: d.counts?.enquiries ?? null, colleges: d.counts?.colleges ?? null },
    missing: list(d.missing),
    closed: list(d.closed),
    notYet: list(d.notYet),
    endedHidden: d.endedHidden ?? {},
    lines: list(d.lines),
  };
}

const ROOT = ["next", "today"] as const;
export const todayQuery = (cohort: string | null) => ({ queryKey: [...ROOT, cohort ?? ""], queryFn: async () => readToday(await api.get<unknown>("/admin/today", { query: { cohort } })), staleTime: 20_000 });

/** The batch is picked once and every page of Kavya's side follows. Null is every running batch. */
export function useToday() {
  const cohort = cohortStore.use((s) => s.id);
  const front = useIsFocused();
  // One small number says when something changed; this answer is about 110 reads of the database, so not more than every 20 seconds.
  useLive([ROOT], cohort, { gapMs: 20_000 });
  return useQuery({
    ...todayQuery(cohort),
    // What moves by the clock alone (a session that should have started) comes with the slow look. A server that can not say
    // "something changed" yet is asked often while the clinic runs.
    refetchInterval: (q) => (!front ? false : !liveWorks() && q.state.data?.live.some((l) => l.state === "now") ? 30_000 : 120_000),
  });
}

/* ------------------------------------------------- what he just decided */

type Gone = { how: "done" | "later"; no?: boolean; until?: string };
/** Cards he has answered on this phone, until the server's own list says the same. */
const goneStore = createStore<{ keys: Record<string, Gone> }>({ keys: {} });
const hide = (key: string, g: Gone) => goneStore.set((s) => ({ keys: { ...s.keys, [key]: g } }));
const show = (key: string) =>
  goneStore.set((s) => {
    const { [key]: _gone, ...keys } = s.keys;
    return { keys };
  });
export const isGone = (key: string): boolean => key in goneStore.get().keys;
/** The same, and the screen follows. */
export const useGone = (key: string): boolean => goneStore.use((s) => key in s.keys);
/** How he answered it, for the way the card leaves the queue. */
export function wayOf(key: string): "yes" | "no" | "later" {
  const g = goneStore.get().keys[key];
  return g?.how === "later" ? "later" : g?.no ? "no" : "yes";
}
const NO = new Set<ActionKey>(["decline", "sendBack", "redo", "refuse"]);

/** The answer of the server with what he did in the last seconds already in it. */
export function withGone(d: TodayData, gone: Record<string, Gone>): TodayData {
  const mine = d.cards.filter((c) => gone[c.key]);
  if (!mine.length) return d;
  const byKind = { ...d.counts.byKind };
  for (const c of mine) byKind[c.kind] = Math.max(0, (byKind[c.kind] ?? 0) - 1);
  const put = mine.filter((c) => gone[c.key]!.how === "later");
  const today = (t: string | undefined) => !!t && new Date(Date.parse(t) + 330 * 60_000).toISOString().slice(0, 10) === d.today;
  const here = put.filter((c) => today(gone[c.key]!.until)).length;
  const due = mine.filter((c) => c.by && c.by > d.now && today(c.by)).length;
  const left = (d.counts.dueToday?.count ?? 0) - due;
  return {
    ...d,
    cards: d.cards.filter((c) => !gone[c.key]),
    later: [...d.later, ...put.map((c) => ({ ...c, until: gone[c.key]!.until }) as Card)],
    done: { ...d.done, count: d.done.count + mine.length - put.length },
    counts: { ...d.counts, waiting: Math.max(0, d.counts.waiting - mine.length), byKind, dueToday: d.counts.dueToday && left > 0 ? { ...d.counts.dueToday, count: left } : null, laterToday: d.counts.laterToday + here, laterTomorrow: d.counts.laterTomorrow + put.length - here },
  };
}
/** Today with his last answers in it. `data` is what the screens draw. */
export function useTodayNow() {
  const q = useToday();
  const gone = goneStore.use((s) => s.keys);
  return { ...q, data: q.data ? withGone(q.data, gone) : undefined } as typeof q;
}

/** Something was answered on another page (Messages): the card for it goes here at once too, and comes back with Undo. */
export const goneToo = { away: (key: string) => hide(key, { how: "done" }), back: (key: string) => show(key), settle: (key: string) => settle(key) };

async function settle(key: string): Promise<void> {
  try {
    // The list of notices says how each thing stands, so it follows too.
    await Promise.all([queryClient.refetchQueries({ queryKey: ROOT, type: "active" }), queryClient.refetchQueries({ queryKey: keys.notifications, type: "active" })]);
  } catch {
    /* the page says so itself */
  }
  show(key);
}

/* ------------------------------------------------------------ one answer */

/** What a panel or a card fills in for `asks`. */
export type Fill = { note?: string; /** Send back: only these PDFs are wrong. */ wrong?: string[]; day?: TodayDay; ticks?: number[]; comment?: string; confirmName?: string; email?: string; userId?: string; days?: number; picks?: { userId: string; date: string; batch: TodayDay["batch"] }[]; ok?: string[] };

export function bodyOf(a: CardAction, f: Fill = {}): Record<string, unknown> {
  const b: Record<string, unknown> = { ...(a.body ?? {}) };
  if (f.note) b[a.asks?.includes("text") ? "text" : "note"] = f.note;
  if (f.wrong?.length) b.wrong = f.wrong;
  if (f.day) {
    if (b.door === "request") b.day = f.day;
    else Object.assign(b, f.day);
  }
  if (f.ticks) Object.assign(b, { ticks: f.ticks, comment: f.comment ?? "" });
  if (f.confirmName) b.confirmName = f.confirmName;
  if (f.email) b.email = f.email;
  if (f.userId) b.userId = f.userId;
  if (f.days) b.days = f.days;
  if (f.picks) b.picks = f.picks;
  if (f.ok) b.ok = f.ok;
  return b;
}

/** Which places an answer touches: the one list in connections.ts. */
export function happened(c: Card, a: CardAction): Happened {
  const no = a.key === "decline";
  switch (c.kind) {
    case "sessionStart":
      return "session.start";
    case "concern":
      return "message.answer";
    case "leave":
      return no ? "leave.decline" : "leave.approve";
    case "dayChange":
      return no ? "leave.decline" : "opd.move";
    case "online":
      return no ? "online.decline" : "online.approve";
    case "call":
    case "callAfter":
      return "call.done";
    case "freeSeat":
    case "needsDay":
    case "cancelledOpd":
      return "opd.giveSeat";
    case "paper":
      return a.key === "accept" ? "papers.accept" : "papers.sendBack";
    case "opdDay":
      return a.key === "absent" ? "opd.markAbsent" : a.key === "noPatient" ? "papers.zeroCases" : "message.send";
    case "doubtReport":
      return "doubt.hide";
    case "leftEarly":
      return a.key === "fine" ? "early.fine" : "early.refuse";
    case "letter":
      return "letter.answer";
    case "task":
    case "written":
      return "work.answer";
    case "emails":
      return "email.fix";
    case "deletion":
      return a.key === "keep" ? "account.keep" : "student.delete";
  }
}

const noteOf = (id: number, note: string) => undoStore.set((s) => ({ list: s.list.map((w) => (w.id === id ? { ...w, note } : w)) }));

/** Small, and nobody is told: no Undo bar. */
const SMALL: ReadonlySet<Card["kind"]> = new Set<Card["kind"]>(["call", "callAfter"]);
/**
 * Do what a button says, take the card away and offer Undo for ten seconds.
 *  hold    sent at once, the student hears after the ten seconds, Undo takes everything back
 *  silent  sent at once, the opposite is sent on Undo, nobody is told
 *  none    the phone waits the ten seconds itself and only then sends
 */
export function answer(c: Card, a: CardAction, o: { word: string; note?: string; fill?: Fill; /** The card stays: one name of many was answered. */ stays?: { show: () => void; back: () => void }; heard?: (r: TodayDecideResult) => string | null }): void {
  const body = bodyOf(a, o.fill);
  let held: string | null = null;
  let over = false;
  const run = async (name?: string) => {
    try {
      const r = await send(a, body, name);
      held = r?.undo?.id ?? null;
      // Told at once (its database step is not in, or there is no exact way back): no Undo that would only fail.
      if (a.undo === "hold" && !held) cannotUndo(id);
      const more = r && "newDays" in r ? o.heard?.(r as TodayDecideResult) : null;
      if (more) noteOf(id, more);
      return r;
    } catch (e) {
      if (e instanceof ApiFailure && e.code === "conflict") {
        const warnings = e.details.warnings;
        // He may do it all the same: the server names what does not fit, and asks for his yes.
        if (Array.isArray(warnings) && warnings.length) setTimeout(() => toast.show(e.message, { action: { label: "Do it anyway", onPress: () => answer(c, a, { ...o, fill: { ...o.fill, ok: warnings.map(String) } }) } }), 0);
        else {
          // Somebody was faster, or the student took it back: the card stays away, the server's words say why.
          over = true;
          void settle(c.key);
        }
      }
      throw e;
    }
  };
  // The student hears of it at once, so the phone waits first.
  const waits = a.key === "callMissed";
  const undo = waits
    ? undefined
    : a.undo === "hold"
      ? async () => {
          if (!held) throw new ApiFailure("conflict", "The student was told already. You find it under Done.", 409);
          await api.post("/admin/today/undo", { id: held });
        }
      : a.undo === "silent"
        ? () => send(a, a.undoBody ?? {})
        : undefined;
  const small = SMALL.has(c.kind) && !waits;
  const id = later({
    policy: small ? "today.small" : "today.answer",
    word: o.word,
    note: o.note,
    run,
    undo: small ? undefined : undo,
    // The phone waits itself: as a plain request the next open can finish it too.
    ...(!small && !undo ? { keep: [{ method: a.method === "PATCH" ? ("PATCH" as const) : ("POST" as const), path: a.path, body }] } : {}),
    show: o.stays?.show ?? (() => hide(c.key, { how: "done", no: NO.has(a.key) })),
    back: () => {
      if (over) return;
      // His own words stand in the panel again when he opens it (today/decide.tsx gives the field this name).
      if (o.fill?.note) void keepField(`today:${c.key}:${a.key}`, o.fill.note);
      (o.stays?.back ?? (() => show(c.key)))();
    },
    changes: happened(c, a),
    // Not taken back: the server's list says what is left. Without this the same card could never come again.
    stands: () => (o.stays ? undefined : void settle(c.key)),
    then: async () => {
      // Hiding a reported doubt also closes the report.
      const close = a.key === "hide" ? c.actions.find((x) => x.key === "leaveIt") : undefined;
      if (close) await send(close, close.body ?? {}).catch(() => undefined);
      if (!o.stays) await settle(c.key);
    },
  });
}
const send = (a: CardAction, body: unknown, key?: string) => {
  const o = key ? { key } : undefined;
  return a.method === "PATCH" ? api.patch<Partial<TodayDecideResult> | null>(a.path, body, o) : api.post<Partial<TodayDecideResult> | null>(a.path, body, a.undo === "hold" ? { ...holdQuery(), ...o } : o);
};

/** Not in ten seconds but now: starting a session, deleting for good. Rejects with the reason. */
export async function answerNow(c: Card, a: CardAction, fill?: Fill): Promise<void> {
  await api.post(a.path, bodyOf(a, fill));
  hide(c.key, { how: "done" });
  changed(happened(c, a));
  void settle(c.key);
}

export function putOff(c: Card, choice: { choice: TodayLaterChoice; at: string }, word: string): void {
  later({
    policy: "today.later",
    word,
    note: "The student sees no change",
    run: () => api.post("/admin/today/later", { key: c.key, choice: choice.choice }),
    show: () => hide(c.key, { how: "later", until: choice.at }),
    back: () => show(c.key),
    changes: "queue.later",
    then: () => void settle(c.key),
  });
}
/** Out of Later, back into the queue. */
export async function bringBack(c: Card): Promise<void> {
  await api.post("/admin/today/later", { key: c.key, choice: null });
  show(c.key);
  await queryClient.refetchQueries({ queryKey: ROOT, type: "active" });
}
/** A private link to one PDF. It works for minutes only, so it is asked for when the file is opened. */
export const paperFile = (path: string) => api.get<{ url: string }>(path);

/* --------------------------------------------------- sessions, from Today */

const tracking = (id: string, action: "start" | "end" | "reopen") => api.post(`/clinic/admin/sessions/${encodeURIComponent(id)}/tracking`, { action });
export async function startSession(id: string): Promise<void> {
  await tracking(id, "start");
  changed("session.start");
}
/** Asks, then ends it. */
export function endSession(l: Live): Promise<boolean> {
  return confirmed({ policy: "session.end", word: "Session ended", note: "Everybody inside is signed out", ask: { title: `End ${l.title}?`, body: "Everybody inside is signed out.", yes: "End it" }, run: () => tracking(l.id, "end"), changes: "session.end" });
}
