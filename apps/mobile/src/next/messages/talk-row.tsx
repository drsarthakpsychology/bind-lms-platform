import * as React from "react";

import { View } from "react-native";

import { Avatar, Icon, open, Quiet, Row, Stack, T } from "@/next/kit";
import { KIND_ICON, Small } from "./parts";
import { backWords } from "./put-off";
import { forOneAnswer, kindWord, since, type Talk } from "./talks";
import { clockOf, dayIn, dayWords, midDay } from "./when";

/** `one`: chosen from a list, so the answer leads back to that list. Else the next one comes by itself. */
export const talkPage = (t: Pick<Talk, "key">, one = false) => `/admin/conversation/${encodeURIComponent(t.key)}${one ? "?one=1" : ""}`;
/** The same page with the other doubts of that student ticked: one answer goes to all. */
export const allPage = (t: Pick<Talk, "key">) => `${talkPage(t, true)}&all=1`;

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
      sub={concern ? undefined : <T v="small" style={room} numberOfLines={2}>{t.kind === "team" ? `${t.title}: ${t.line}` : t.title}</T>}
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
/** Several questions of one student: the name and how many. Open, each stands below, and one answer can go to all. */
export function StudentRow({ list, open: on, onPress, row }: { list: Talk[]; open: boolean; onPress: () => void; row: (t: Talk) => React.ReactNode }) {
  const t = list[0]!;
  const concerns = list.filter((x) => x.kind === "concern").length;
  const oldest = list.reduce((a, x) => (x.at < a ? x.at : a), t.at);
  const newest = [...list].sort((a, b) => b.at.localeCompare(a.at))[0]!;
  const all = forOneAnswer(list);
  const waits = list.filter((x) => x.state === "waiting").length;
  return (
    <Stack gap={8}>
      <Row
        lead={<Avatar name={t.who} size={44} />}
        title={t.who}
        sub={newest.kind === "concern" ? undefined : newest.title}
        more={
          <>
            <Small icon="message" tone="soft">{waits ? `${list.length} questions, the first waits ${since(oldest)}` : `${list.length} questions`}</Small>
            {concerns ? <Small icon={KIND_ICON.concern} tone="problem">{concerns === 1 ? "One is a private concern" : `${concerns} are private concerns`}</Small> : null}
          </>
        }
        end={<Icon name={on ? "up" : "down"} tone="soft" size="small" />}
        onPress={onPress}
        label={`${t.who}, ${list.length} questions. ${on ? "Close" : "Open"}`}
        testID={`student-${t.whoId ?? t.key}`}
      />
      {on ? (
        <View style={{ paddingLeft: 16, gap: 8 }}>
          {list.map((x) => (
            <React.Fragment key={x.key}>{row(x)}</React.Fragment>
          ))}
          {all.length > 1 ? (
            <Quiet icon="send" onPress={() => open(allPage(all[0]!))} testID={`answer-all-${t.whoId ?? t.key}`}>
              {all.length === list.length ? `One answer to all ${all.length}` : `One answer to ${all.length} doubts`}
            </Quiet>
          ) : null}
        </View>
      ) : null}
    </Stack>
  );
}
/** "Today" and "Tomorrow" stay words, other days are short. */
const callDay = (iso: string) => dayWords(dayIn(iso), true);
const callWord = (t: Talk) => (t.call?.status === "missed" ? "did not pick up" : t.call?.status === "cancelled" ? "cancelled" : "done");
