import * as React from "react";

import { Avatar, Row, T } from "@/next/kit";
import { KIND_ICON, Small } from "./parts";
import { kindWord, names, since, type Talk } from "./talks";
import { clockOf, dayIn, dayWords, midDay } from "./when";

export const talkPage = (t: Talk) => `/admin/conversation/${encodeURIComponent(t.key)}`;

/** One conversation in a list. Of a private concern only the name and the word, never what it says. */
export function TalkRow({ t, dots }: { t: Talk; dots?: boolean }) {
  const state = t.state === "answered" ? (t.kind === "call" ? callWord(t) : "Answered") : t.state === "hidden" ? "Hidden" : t.kind === "call" ? `${midDay(callDay(t.at))}, ${clockOf(t.at)}` : since(t.at);
  const concern = t.kind === "concern";
  // The three dots of the row stand at its right: the words leave them room, at every text size.
  const room = dots ? { paddingRight: 32 } : undefined;
  const who = t.same.length ? names([t.who, ...t.same.map((s) => s.who)]) : t.who;
  return (
    <Row
      lead={<Avatar name={t.who} size={44} />}
      title={<T v="bold" style={room}>{who}</T>}
      sub={concern ? undefined : <T v="small" style={room}>{t.kind === "team" ? `${t.title}: ${t.line}` : t.title}</T>}
      more={<Small icon={KIND_ICON[t.kind]} tone={concern || t.kind === "report" ? "problem" : t.wrong ? "careful" : "soft"}>{`${kindWord(t)}, ${state}`}</Small>}
      to={talkPage(t)}
      label={`${who}. ${kindWord(t)}. ${concern ? "" : t.title}. ${state}`}
      testID={`open-${t.key}`}
    />
  );
}
/** "Today" and "Tomorrow" stay words, other days are short. */
const callDay = (iso: string) => dayWords(dayIn(iso), true);
const callWord = (t: Talk) => (t.call?.status === "missed" ? "did not pick up" : t.call?.status === "cancelled" ? "cancelled" : "done");
