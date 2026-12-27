import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useRead } from "@/practise/api";
import type { PractiseHubData, PrepHome, PrepStats, PrepSubject, PrepSubjectDetail } from "@/practise/contract";
import { hrefFor } from "@/nav/targets";
import { Beside, Blocks, BlueCard, Button, Card, Empty, Group, Icon, Load, open, Row, Screen, Search, Stack, T, useLook, useRoom, type IconName } from "../kit";

const enc = encodeURIComponent;
export const statLine = (s: PrepStats): string | null => (s.answered ? `${Math.round((s.right / Math.max(1, s.answered)) * 100)} of 100 right` : null);
const full = (s: PrepStats) => !!s.total && s.answered >= s.total;

/** One door to everything for an exam. Going on where you stopped comes first. */
export function ExamHome() {
  const q = useRead<PrepHome>("/prep");
  const hub = useRead<PractiseHubData>("/practise");
  const [find, setFind] = React.useState("");
  const d = q.data;
  const best = d ? nextSubject(d.subjects) : null;
  const go = d?.resume ? (hrefFor(d.resume.target) ?? `/prep/set?subject=${enc(d.resume.subject)}&topic=${enc(d.resume.topic)}&set=${d.resume.set}`) : best ? `/prep/${enc(best.id)}` : null;
  const practical = (hub.data?.practical ?? []).filter((r) => hrefFor(r.target)?.startsWith("/testing"));
  return (
    <Screen title="Exam practice" back="/practise" testID="exam" onRefresh={q.refetch}>
      <Load q={q} what="exam practice" skeleton="blue">
        {(x) => {
          const list = x.subjects.filter((s) => s.title.toLowerCase().includes(find.trim().toLowerCase()));
          return (
            <Stack>
              {go ? (
                <BlueCard title={x.resume?.topicTitle ?? best!.title} lead={x.resume ? `${x.resume.subjectTitle}. Set ${x.resume.set} of ${x.resume.sets}` : "Begin here. One question at a time"} testID="go-on">
                  <Button icon="play" onPress={() => open(go)} testID="start">
                    {x.resume ? "Go on" : "Start"}
                  </Button>
                </BlueCard>
              ) : null}
              <Beside min={8.4}>
                <Door icon="clock" title="Mock tests" sub="A paper on time" to="/prep/mock" />
                <Door icon="message" title="Mock interview" sub="Five questions" to="/interview" />
              </Beside>
              <Beside min={8.4}>
                <Door icon="pen" title="Long answers" sub="Plan, write, check" to="/prep/long" />
                <Door icon="paper" title="Short answers" sub="Three minutes" to="/prep/short" />
              </Beside>
              {x.canSave && x.saved ? <Row icon="star" title="Saved questions" sub="The ones you kept" to="/prep/set?list=saved" testID="saved" /> : null}
              {x.wrong ? <Row icon="refresh" title="Questions you missed" sub="Again, mixed" to="/prep/set?list=wrong" testID="missed" /> : null}
              {practical.map((r) => <Row key={r.id} icon="brain" title={r.title} sub={r.line} to={hrefFor(r.target)!} />)}
              <Group title="Questions by subject">
                {x.subjects.length > 9 ? <Search value={find} onChange={setFind} hint="Subject" /> : null}
                {list.map((s) => (
                  <Subject key={s.id} s={s} />
                ))}
                {list.length ? null : <T tone="soft">{`No subject is called ${find}`}</T>}
              </Group>
            </Stack>
          );
        }}
      </Load>
    </Screen>
  );
}
/** The one begun and not finished, else the first new one. */
const nextSubject = (l: PrepSubject[]) => l.find((s) => s.stats.answered && !full(s.stats)) ?? l.find((s) => !s.stats.answered) ?? l[0] ?? null;

function Door({ icon, title, sub, to }: { icon: IconName; title: string; sub: string; to: string }) {
  const l = useLook();
  const room = useRoom();
  const wide = room > 15 * l.rem;
  return (
    <Card to={to} label={`${title}. ${sub}`} testID={`door-${to.split("/").pop()}`} style={{ flexGrow: 1 }}>
      <View style={{ flexDirection: wide ? "row" : "column", gap: wide ? 14 : 8, alignItems: wide ? "center" : "flex-start" }}>
        <Icon name={icon} tone="word" size="large" />
        <View style={{ flex: wide ? 1 : undefined }}>
          <T v="bold">{title}</T>
          <T v="small">{sub}</T>
        </View>
      </View>
    </Card>
  );
}

function Subject({ s }: { s: PrepSubject }) {
  return (
    <Row
      icon={full(s.stats) ? "check" : "book"}
      title={s.title}
      sub={statLine(s.stats) ?? "Not started"}
      more={s.stats.answered ? <View style={{ flexDirection: "row", alignSelf: "stretch" }}><Blocks kind="points" of={10} done={Math.max(1, Math.floor((s.stats.answered / Math.max(1, s.stats.total)) * 10))} label={`${Math.round((s.stats.answered / Math.max(1, s.stats.total)) * 100)} percent answered`} /></View> : undefined}
      to={`/prep/${enc(s.id)}`}
      testID={`subject-${s.id}`}
    />
  );
}

/** One subject: its topics. A topic opens its first set that is not done. */
export function ExamSubject() {
  const { subject = "" } = useLocalSearchParams<{ subject: string }>();
  const q = useRead<PrepSubjectDetail>(`/prep/subjects/${enc(subject)}`);
  const [find, setFind] = React.useState("");
  const d = q.data;
  const next = d ? (d.topics.find((t) => t.stats.answered && !full(t.stats)) ?? d.topics.find((t) => !t.stats.answered)) : undefined;
  const to = (t: string) => `/prep/set?subject=${enc(subject)}&topic=${enc(t)}`;
  return (
    <Screen title={d?.title ?? "Subject"} under={d ? (statLine(d.stats) ?? undefined) : undefined} back="/prep" testID="exam-subject" onRefresh={q.refetch}>
      <Load q={q} what="this subject" n={7} isEmpty={(x) => !x.topics.length} empty={<Empty title="No questions here yet">Take another subject for now.</Empty>}>
        {(x) => (
          <Stack>
            {next ? (
              <BlueCard title={next.title} lead={next.stats.answered ? "You began this one" : "Your next topic"}>
                <Button icon="play" onPress={() => open(to(next.id))} testID="start">
                  {next.stats.answered ? "Go on" : "Start"}
                </Button>
              </BlueCard>
            ) : null}
            {x.long ? (
              <Beside min={8.4}>
                <Door icon="pen" title="Long answers" sub="On this subject" to={`/prep/long?subject=${enc(subject)}`} />
                <Door icon="paper" title="Short answers" sub="On this subject" to={`/prep/short?subject=${enc(subject)}`} />
              </Beside>
            ) : null}
            <Group title="All topics">
              {x.topics.length > 9 ? <Search value={find} onChange={setFind} hint="Topic" /> : null}
              {x.topics.filter((t) => t.title.toLowerCase().includes(find.trim().toLowerCase())).map((t) => (
                <Row key={t.id} icon={full(t.stats) ? "check" : "paper"} title={t.title} sub={statLine(t.stats) ?? "Not started"} to={to(t.id)} testID={`topic-${t.id}`} />
              ))}
            </Group>
          </Stack>
        )}
      </Load>
    </Screen>
  );
}
