/**
 * What a tap in Messages does. What is sent to somebody has ten seconds of Undo, and nobody hears of it before. What
 * only tidies the list goes at once. What cannot be taken back asks first (src/next/action-policy.ts).
 */
import * as React from "react";

import { adminCalls } from "@/admin/api";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { messagesQo, sendMessage, talkCalls, type Inbox, type NewMessage, type SendReport } from "@/next/api/messages";
import { goneToo } from "@/next/api/today";
import type { AtOnce, Confirmed } from "@/next/action-policy";
import type { Action } from "@/next/connections";
import { confirmed, forgetField, later, open, say } from "@/next/kit";
import type { Question } from "@/next/undo";
import type { Write } from "@/next/unsent";
import type { Talk } from "./talks";
import { titleOr } from "./to";

/** Each with since when it waited. The same talk with something newer in it is never hidden: they wrote again. */
type Gone = Record<string, string>;
export const isAway = (gone: Gone, t: Talk): boolean => gone[t.key] !== undefined && t.at <= gone[t.key]!;
/** What is on its way: gone from the list at once, back with Undo or when it failed. */
export const wayStore = createStore<{ gone: Gone; sending: { id: number; title: string; to: string; tomorrow: boolean }[] }>({ gone: {}, sending: [] });
const hide = (t: Pick<Talk, "key" | "at">) => wayStore.set((s) => ({ ...s, gone: { ...s.gone, [t.key]: t.at } }));
const show = (key: string) =>
  wayStore.set((s) => {
    const { [key]: _back, ...gone } = s.gone;
    return { ...s, gone };
  });

/** The page that shows a conversation goes back to it on Undo. */
let reopen: ((key: string) => void) | null = null;
export function useReopen(fn: (key: string) => void): void {
  React.useEffect(() => {
    reopen = fn;
    return () => {
      if (reopen === fn) reopen = null;
    };
  }, [fn]);
}

export const typedKey = (t: Talk) => `answer:${t.key}`;

/**
 * Do something with a talk and take it out of the list. It is shown again only when a list that was fetched after it
 * says so, so an answered doubt never comes back for a second, slower than the server.
 */
export function settle(t: Talk, policy: AtOnce, word: string, run: (name?: string) => Promise<unknown>, o: { note?: string; /** For the next open, if the app is closed before it goes. */ keep?: Write[]; /** Others that get the same answer. */ also?: Pick<Talk, "key" | "at">[]; changes?: Action; typed?: boolean; /** Kept on the phone and sent by itself later. Only what the server can not count twice. */ waits?: boolean } = {}): void {
  const keys = [t, ...(o.also ?? [])].map((x) => x.key);
  // The same thing is a card on Today: it goes there in the same moment, so both pages count the same.
  const card = cardOf(t);
  later({
    policy,
    word,
    keep: o.keep,
    queued: o.waits,
    note: o.waits && netStore.get().offline ? "Goes when you are back online" : o.note,
    show: () => {
      [t, ...(o.also ?? [])].forEach(hide);
      if (card) goneToo.away(card);
    },
    back: () => {
      keys.forEach(show);
      if (card) goneToo.back(card);
    },
    reopen: (failed) => (failed ? open(`/admin/conversation/${encodeURIComponent(t.key)}`) : reopen?.(t.key)),
    run: async (name) => {
      await run(name);
      if (o.typed) forgetField(typedKey(t));
      await readAgain(keys, card);
    },
    changes: o.changes ?? "message.answer",
  });
}
const cardOf = (t: Talk) => (t.kind === "concern" || t.kind === "report" || t.kind === "call" ? `${t.kind}:${t.ref}` : null);
async function readAgain(keys: string[], card: string | null): Promise<void> {
  const sentAt = Date.now();
  await queryClient.refetchQueries({ queryKey: messagesQo.inbox().queryKey }).catch(() => undefined);
  const st = queryClient.getQueryState(messagesQo.inbox().queryKey);
  if (st && st.dataUpdatedAt >= sentAt && st.status === "success") keys.forEach(show);
  if (card) void goneToo.settle(card);
}
/** The same for what asks first: the talk leaves the list when the server has it. True when it worked. */
export function settleSure(t: Talk, policy: Confirmed, word: string, run: () => Promise<unknown>, o: { note?: string; ask?: Question; asked?: boolean; changes?: Action }): Promise<boolean> {
  const card = cardOf(t);
  return confirmed({
    policy,
    word,
    ...o,
    button: o.asked,
    run: async () => {
      await run();
      hide(t);
      if (card) goneToo.away(card);
      void readAgain([t.key], card);
    },
    changes: o.changes ?? "message.answer",
    reopen: () => open(`/admin/conversation/${encodeURIComponent(t.key)}`),
  });
}

export function answer(t: Talk, refs: string[], text: string, memberId?: string, /** Other doubts of the same student that get this answer too. */ own: Pick<Talk, "key" | "at">[] = []): void {
  const words = text.trim();
  const many = refs.length > 1;
  const run =
    t.kind === "email" ? (name?: string) => talkCalls.replyEmail(t.ref, words, name) : t.kind === "team" ? (name?: string) => talkCalls.replyTeam(t.ref, words, memberId, name) : () => talkCalls.answer(refs, words);
  const keep: Write[] =
    t.kind === "email"
      ? [{ method: "POST", path: `/admin/inbox/emails/${encodeURIComponent(t.ref)}/reply`, body: { text: words } }]
      : t.kind === "team"
        ? [{ method: "POST", path: `/clinic/admin/team-updates/${encodeURIComponent(t.ref)}/replies`, body: { text: words, ...(memberId ? { memberId } : {}) } }]
        : refs.map((ref) => ({ method: "POST" as const, path: `/admin/doubts/${encodeURIComponent(ref)}/reply`, body: { text: words } }));
  settle(t, "message.answer", many ? `Answer to ${refs.length}` : `Answer to ${t.who.split(" ")[0]}`, run, { keep, typed: true, also: [...t.same.filter((s) => refs.includes(s.ref)).map((s) => ({ key: `doubt.${s.ref}`, at: s.at })), ...own], waits: t.kind === "doubt" || t.kind === "concern" });
}
export const hideTalk = (t: Talk, ref: string, reason?: string): void =>
  settle(t, "message.tidy", "Hidden", async () => {
    await talkCalls.hide(ref, true, reason);
    if (t.kind === "report") await talkCalls.closeReport(t.ref);
  }, { note: reason ? "The writer is told kindly" : undefined, changes: "doubt.hide" });
export const showTalk = (t: Talk): void => settle(t, "message.tidy", "Shown again", () => talkCalls.hide(t.ref, false), { changes: "doubt.hide" });
export const leaveReport = (t: Talk): void => settle(t, "message.tidy", "It stays", () => talkCalls.closeReport(t.ref));
export const archive = (t: Talk): void => settle(t, "message.tidy", "Put away", () => talkCalls.archive(t.ref), { note: "Without an answer" });
export const removeUpdate = (t: Talk): Promise<boolean> => settleSure(t, "message.removeUpdate", "Removed", () => talkCalls.removeTeam(t.ref), { note: "The team does not see it any more", ask: { title: "Remove it for the team?", body: "The team does not see it any more.", yes: "Remove it", tone: "problem" } });
export const callDone = (t: Talk): void => settle(t, "call.done", "Call done", () => talkCalls.call({ id: t.ref, action: "done" }), { changes: "call.done" });
export const callMissed = (t: Talk): void => settle(t, "call.missed", "Did not pick up", (name) => talkCalls.call({ id: t.ref, action: "missed" }, name), { note: `${t.who.split(" ")[0]} is told`, keep: [{ method: "POST", path: "/admin/calls/decide", body: { id: t.ref, action: "missed" } }], changes: "call.done" });
export const callCancel = (t: Talk, text: string): Promise<boolean> => settleSure(t, "call.cancel", "Call cancelled", () => talkCalls.call({ id: t.ref, action: "cancel", text }), { note: `${t.who.split(" ")[0]} reads your reason`, asked: true, changes: "call.done" });
/** The phone number stays hidden, or the student sees the page about it. */
export const decideNumber = (t: Talk, keep: boolean): Promise<boolean> => {
  const who = t.who.split(" ")[0];
  return settleSure(t, "number.decide", keep ? "It stays hidden" : `${who} sees the page about it first`, () => adminCalls.decideNumber(t.ref, keep), { ask: keep ? { title: `Keep the number of ${who} hidden?`, yes: "Keep it hidden" } : { title: `Show the number of ${who} again?`, body: `${who} sees the page about it first.`, yes: "Show it" } });
};
/** A private concern without an answer. Writing again brings it back. */
export const closeConcern = (t: Talk, reason: string): void => settle(t, "concern.close", "Closed", () => talkCalls.closeConcern(t.ref, reason), { note: `${t.who.split(" ")[0]} is told kindly`, typed: true });

/* ------------------------------------------------------- a new message */

/** The words of a message that is being written, kept on the phone until it is sent. */
const DRAFT = "vibha.next.message";
/** Messages that may not have gone out, beside the one he is writing: neither takes the place of the other. */
const TOO = "vibha.next.message.too";
const readToo = async (): Promise<Partial<NewMessage>[]> => {
  try {
    const v: unknown = JSON.parse((await prefs.get(TOO)) ?? "[]");
    return Array.isArray(v) ? (v as Partial<NewMessage>[]) : [];
  } catch {
    return [];
  }
};
const sameWords = (a: Partial<NewMessage>, b: Partial<NewMessage>) => a.title === b.title && a.text === b.text;
/** The draft this message was written from. A title he left empty got its words only on the way out. */
const isFrom = (draft: Partial<NewMessage>, m: NewMessage) => draft.text === m.text && (draft.title === m.title || titleOr(draft.title ?? "") === m.title);
export const draftKept = {
  /** The message he began, else one that may not have gone out. */
  read: async (): Promise<Partial<NewMessage> | null> => {
    try {
      await leftOver();
      const own = JSON.parse((await prefs.get(DRAFT)) ?? "null") as Partial<NewMessage> | null;
      return own?.text || own?.title ? own : ((await readToo())[0] ?? null);
    } catch {
      return null;
    }
  },
  keepToo: async (m: Partial<NewMessage>): Promise<void> => {
    const list = await readToo();
    if (!list.some((x) => sameWords(x, m))) await prefs.set(TOO, JSON.stringify([...list, m])).catch(() => undefined);
  },
  /** He took it up again: from now on it is the one he is writing. */
  took: async (m: Partial<NewMessage>): Promise<void> => {
    const list = await readToo();
    await prefs.set(TOO, JSON.stringify(list.filter((x) => !sameWords(x, m)))).catch(() => undefined);
  },
  write: (m: Partial<NewMessage>) => void prefs.set(DRAFT, JSON.stringify(m)).catch(() => undefined),
};

/** Messages on their way. Each stays on the phone until the server has it. */
const OUT = "vibha.next.message.out";
const sendingNow: NewMessage[] = [];
let outWriting: Promise<unknown> = Promise.resolve();
const readOut = async (): Promise<Partial<NewMessage>[]> => {
  try {
    const v: unknown = JSON.parse((await prefs.get(OUT)) ?? "[]");
    return Array.isArray(v) ? (v as Partial<NewMessage>[]) : [];
  } catch {
    return [];
  }
};
const writeOut = (to: (l: Partial<NewMessage>[]) => Partial<NewMessage>[]) => (outWriting = outWriting.then(async () => prefs.set(OUT, JSON.stringify(to(await readOut())))).catch(() => undefined));
/** The app was closed before the answer came: the words are offered again, never lost. */
async function leftOver(): Promise<void> {
  await outWriting;
  const left = (await readOut()).filter((x) => !sendingNow.some((m) => sameWords(x, m)));
  for (const m of left) await draftKept.keepToo(m);
  if (left.length) await writeOut((l) => l.filter((x) => !left.some((m) => sameWords(x, m))));
}
/** It left the page he wrote it on: a new message starts empty, and this one is kept beside it. */
function toOut(m: NewMessage): void {
  sendingNow.push(m);
  void writeOut((l) => [...l, m]).then(async () => {
    const own = JSON.parse((await prefs.get(DRAFT)) ?? "null") as Partial<NewMessage> | null;
    if (own && isFrom(own, m)) await prefs.remove(DRAFT);
  }).catch(() => undefined);
}
/** It comes back as the one he is writing. Another one he began meanwhile is kept beside it. */
function backIn(m: NewMessage): void {
  outWriting = outWriting.then(async () => {
    const own = JSON.parse((await prefs.get(DRAFT)) ?? "null") as Partial<NewMessage> | null;
    if ((own?.text || own?.title) && !isFrom(own, m)) await draftKept.keepToo(own);
  }).catch(() => undefined).then(() => prefs.set(DRAFT, JSON.stringify(m))).catch(() => undefined);
}
function outOver(m: NewMessage): void {
  const at = sendingNow.indexOf(m);
  if (at >= 0) sendingNow.splice(at, 1);
  void writeOut((l) => l.filter((x) => !sameWords(x, m)));
}

let n = 0;
/** Send with ten seconds of Undo. Undo opens the same message again with every word in it. */
export function send(m: NewMessage, back: () => void): void {
  const id = ++n;
  const out = () => wayStore.set((s) => ({ ...s, sending: s.sending.filter((x) => x.id !== id) }));
  // The words stay on the phone until the server has them.
  toOut(m);
  later({
    policy: "message.new",
    word: m.tomorrow ? "Goes tomorrow at 9" : `Sending to ${m.toWords}`,
    note: netStore.get().offline ? "Goes when you are back online" : undefined,
    show: () => wayStore.set((s) => ({ ...s, sending: [{ id, title: m.design?.subject ?? m.title, to: m.toWords, tomorrow: m.tomorrow }, ...s.sending] })),
    back: () => {
      out();
      outOver(m);
      backIn(m);
    },
    reopen: back,
    run: () => sendMessage(m),
    changes: ["message.send", "email.fix", ...(m.to.kind === "form" ? (["form.change"] as const) : [])],
    then: (r) => {
      setTimeout(out, 400);
      outOver(m);
      const x = r as SendReport;
      if (x.told) say(x.told, 6000);
      else if (x.failed) say(`${x.failed} did not get it. They are under emails that did not go.`, 6000);
      else if (x.tomorrow) say(`${x.tomorrow} emails go tomorrow morning.`, 5000);
    },
  });
}

export const withoutGone = (box: Inbox | undefined, gone: Gone): Talk[] => (box ? box.talks.filter((t) => !isAway(gone, t)) : []);
