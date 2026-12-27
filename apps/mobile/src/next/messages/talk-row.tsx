import * as React from "react";

import { Avatar, Row, T } from "@/next/kit";
import { KIND_ICON, Small } from "./parts";
import { backWords } from "./put-off";
import { kindWord, since, type Talk } from "./talks";
import { clockOf, dayIn, dayWords, midDay } from "./when";

/** `one`: chosen from a list, so the answer leads back to that list. Else the next one comes by itself. */
export const talkPage = (t: Pick<Talk, "key">, one = false) => `/admin/conversation/${encodeURIComponent(t.key)}${one ? "?one=1" : ""}`;

/** One conversation in a list. Of a private concern only the name and the word, never what it says. */
export function TalkRow({ t, dots, one }: { t: Talk; dots?: boolean; one?: boolean }) {
  const state = t.state === "answered" ? (t.kind === "call" ? callWord(t) : "Answered") : t.state === "hidden" ? "Hidden" : t.state === "later" ? (t.until ? backWords(t.until) : "Put off") : t.kind === "call" ? `${midDay(callDay(t.at))}, ${clockOf(t.at)}` : since(t.at);
  const concern = t.kind === "concern";
  // The three dots of the row stand at its right: the words leave them room, at every text size.
  const room = dots ? { paddingRight: 32 } : undefined;
  const who = t.who;
  const same = t.same.length ? `${t.same.length === 1 ? "1 other" : `${t.same.length} others`} asked the same` : null;
  return (
    <Row
      lead={<Avatar name={t.who} size={44} />}
      title={<T v="bold" style={room}>{who}</T>}
      sub={concern ? undefined : <T v="small" style={room}>{t.kind === "team" ? `${t.title}: ${t.line}` : t.title}</T>}
      more={
        <>
          <Small icon={KIND_ICON[t.kind]} tone={concern || t.kind === "report" ? "problem" : t.wrong ? "careful" : "soft"}>{`${kindWord(t)}, ${state}`}</Small>
          {same ? <T v="small">{same}</T> : null}
        </>
      }
      to={talkPage(t, one)}
      label={`${who}. ${kindWord(t)}. ${concern ? "" : t.title}. ${state}${same ? `. ${same}` : ""}`}
      testID={`open-${t.key}`}
    />
  );
}
/** "Today" and "Tomorrow" stay words, other days are short. */
const callDay = (iso: string) => dayWords(dayIn(iso), true);
const callWord = (t: Talk) => (t.call?.status === "missed" ? "did not pick up" : t.call?.status === "cancelled" ? "cancelled" : "done");
