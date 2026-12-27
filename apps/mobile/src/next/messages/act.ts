/**
 * What a tap in Messages does. Everything goes through `later`: ten seconds of Undo, and nobody hears of it before.
 */
import * as React from "react";

import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { messagesQo, sendMessage, talkCalls, type Inbox, type NewMessage, type SendReport } from "@/next/api/messages";
import { goneToo } from "@/next/api/today";
import type { Action } from "@/next/connections";
import { forgetField, later, open, say } from "@/next/kit";
import type { Talk } from "./talks";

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
export function settle(t: Talk, word: string, run: () => Promise<unknown>, o: { note?: string; /** Others that get the same answer. */ also?: Pick<Talk, "key" | "at">[]; changes?: Action; typed?: boolean; /** Kept on the phone and sent by itself later. Only what the server can not count twice. */ waits?: boolean } = {}): void {
  const keys = [t, ...(o.also ?? [])].map((x) => x.key);
  // The same thing is a card on Today: it goes there in the same moment, so both pages count the same.
  const card = t.kind === "concern" || t.kind === "report" || t.kind === "call" ? `${t.kind}:${t.ref}` : null;
  later({
    word,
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
    run: async () => {
      await run();
      const sentAt = Date.now();
      if (o.typed) forgetField(typedKey(t));
      await queryClient.refetchQueries({ queryKey: messagesQo.inbox().queryKey }).catch(() => undefined);
      const st = queryClient.getQueryState(messagesQo.inbox().queryKey);
      if (st && st.dataUpdatedAt >= sentAt && st.status === "success") keys.forEach(show);
      if (card) void goneToo.settle(card);
    },
    changes: o.changes ?? "message.answer",
  });
}

export function answer(t: Talk, refs: string[], text: string, memberId?: string, /** Other doubts of the same student that get this answer too. */ own: Pick<Talk, "key" | "at">[] = []): void {
  const words = text.trim();
  const many = refs.length > 1;
  const run =
    t.kind === "email" ? () => talkCalls.replyEmail(t.ref, words) : t.kind === "team" ? () => talkCalls.replyTeam(t.ref, words, memberId) : () => talkCalls.answer(refs, words);
  settle(t, many ? `Sent to ${refs.length}` : "Sent", run, { typed: true, also: [...t.same.filter((s) => refs.includes(s.ref)).map((s) => ({ key: `doubt.${s.ref}`, at: s.at })), ...own], waits: t.kind === "doubt" || t.kind === "concern" });
}
export const hideTalk = (t: Talk, ref: string, reason?: string): void =>
  settle(t, "Hidden", async () => {
    await talkCalls.hide(ref, true, reason);
    if (t.kind === "report") await talkCalls.closeReport(t.ref);
  }, { note: reason ? "The writer is told kindly" : undefined, changes: "doubt.hide" });
export const showTalk = (t: Talk): void => settle(t, "Shown again", () => talkCalls.hide(t.ref, false), { changes: "doubt.hide" });
export const leaveReport = (t: Talk): void => settle(t, "It stays", () => talkCalls.closeReport(t.ref));
export const archive = (t: Talk): void => settle(t, "Put away", () => talkCalls.archive(t.ref), { note: "Without an answer" });
export const removeUpdate = (t: Talk): void => settle(t, "Removed", () => talkCalls.removeTeam(t.ref), { note: "The team does not see it any more" });
export const callDone = (t: Talk): void => settle(t, "Call done", () => talkCalls.call({ id: t.ref, action: "done" }), { changes: "call.done" });
export const callMissed = (t: Talk): void => settle(t, "Did not pick up", () => talkCalls.call({ id: t.ref, action: "missed" }), { changes: "call.done" });
export const callCancel = (t: Talk, text: string): void => settle(t, "Call cancelled", () => talkCalls.call({ id: t.ref, action: "cancel", text }), { note: `${t.who.split(" ")[0]} reads your reason`, changes: "call.done" });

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
export const draftKept = {
  /** The message he began, else one that may not have gone out. */
  read: async (): Promise<Partial<NewMessage> | null> => {
    try {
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
  clear: () => void prefs.remove(DRAFT).catch(() => undefined),
};

let n = 0;
/** Send with ten seconds of Undo. Undo opens the same message again with every word in it. */
export function send(m: NewMessage, back: () => void): void {
  const id = ++n;
  const out = () => wayStore.set((s) => ({ ...s, sending: s.sending.filter((x) => x.id !== id) }));
  draftKept.clear();
  later({
    word: m.tomorrow ? "Goes tomorrow at 9" : `Sending to ${m.toWords}`,
    note: netStore.get().offline ? "Goes when you are back online" : undefined,
    show: () => wayStore.set((s) => ({ ...s, sending: [{ id, title: m.design?.subject ?? m.title, to: m.toWords, tomorrow: m.tomorrow }, ...s.sending] })),
    back: () => {
      out();
      draftKept.write(m);
    },
    reopen: back,
    run: () => sendMessage(m),
    changes: ["message.send", "email.fix", ...(m.to.kind === "form" ? (["form.change"] as const) : [])],
    then: (r) => {
      setTimeout(out, 400);
      const x = r as SendReport;
      if (x.told) say(x.told, 6000);
      else if (x.failed) say(`${x.failed} did not get it. They are under emails that did not go.`, 6000);
      else if (x.tomorrow) say(`${x.tomorrow} emails go tomorrow morning.`, 5000);
    },
  });
}

export const withoutGone = (box: Inbox | undefined, gone: Gone): Talk[] => (box ? box.talks.filter((t) => !isAway(gone, t)) : []);
