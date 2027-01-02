import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { TodayRecord } from "@/api/contract-today";
import { messageOf } from "@/api/errors";
import { useSession } from "@/auth";
import { changeIt, recordHref, useRecords, type About } from "@/next/api/records";
import { Card, Confirm, Empty, Facts, goBack, Icon, leaveTo, Load, open, Options, Panel, Quiet, Round, Row, say, Screen, Skeleton, Stack, T, type IconName } from "@/next/kit";
import { timeWords } from "@/next/kit/date";
import { Quote } from "./face";
import { cap, clockOf, dayOf, firstName, KIND, near } from "./words";

const LIST = "/admin/waiting?tab=done";
export const iconOfKind = (k: TodayRecord["kind"]): IconName => (k === "doubt" ? "message" : KIND[k].icon);
/** "Today 10:12 am", "Fri 1 January, 4:10 pm". */
export const whenOf = (iso: string, today: string): string => {
  const day = near(dayOf(iso), today, "");
  return `${cap(day)}${day === "today" || day === "yesterday" ? " " : ", "}${timeWords(clockOf(iso))}`;
};
const nowDay = () => dayOf(new Date().toISOString());

/** The page `/admin/record`: with `key` one thing, with `notice` all that a notice is about. */
export function RecordPage() {
  const p = useLocalSearchParams<{ key?: string; notice?: string }>();
  return <RecordScreen of={p.key ? { key: String(p.key) } : { notice: String(p.notice ?? "") }} back={p.notice ? "/notifications" : LIST} />;
}

/** One thing as it stands now: who asked, what, when, and what was decided. Never empty: a deleted one says so. */
export function RecordScreen({ of, back }: { of: About; back: string }) {
  const q = useRecords(of);
  const [r, second] = q.data ?? [];
  if (r && !second) return <One r={r} back={back} refetch={() => q.refetch()} />;
  const n = q.data?.length ?? 0;
  const open1 = q.data?.filter((x) => x.state === "waiting").length ?? 0;
  return (
    <Screen title={n ? (open1 ? `${open1} of ${n} still ${open1 === 1 ? "waits" : "wait"}` : `All ${n} are answered`) : q.data ? "Not here any more" : "One thing"} back={back} onRefresh={() => q.refetch()} testID="records">
      <Load q={q} what="this" skeleton={<Skeleton kind="card" />}>
        {(all) =>
          all.length ? (
            <Stack gap={8}>
              {all.map((x) => (
                <RecordRow key={x.key} r={x} />
              ))}
            </Stack>
          ) : (
            <Empty title="This was deleted" button="Back" onPress={() => goBack(back)}>
              Nothing is left to do here.
            </Empty>
          )
        }
      </Load>
    </Screen>
  );
}

/** One line of a list: who and what, when, and the decision in a word at the right. */
export function RecordRow({ r, by }: { r: TodayRecord; /** Also says who decided it. */ by?: boolean }) {
  const today = nowDay();
  const when = r.at ?? r.askedAt;
  return (
    <Row
      icon={iconOfKind(r.kind)}
      tone="soft"
      title={r.title}
      sub={r.what ?? undefined}
      more={<T v="small">{[by ? r.line : null, when ? whenOf(when, today) : null].filter(Boolean).join(" ")}</T>}
      end={<Word state={r.state}>{r.word}</Word>}
      label={[r.title, r.what, r.word, by ? r.line : null, when ? whenOf(when, today) : null].filter(Boolean).join(". ")}
      to={recordHref(r)}
      testID={`record-${r.key}`}
    />
  );
}
/** The small word at the right of a line. */
export function Word({ state, children }: { state: TodayRecord["state"]; children: string }) {
  return (
    <T v="small" tone={state === "yes" ? "good" : state === "waiting" ? "word" : "soft"}>
      {children}
    </T>
  );
}

function One({ r, back, refetch }: { r: TodayRecord; back: string; refetch: () => unknown }) {
  const write = useSession((s) => s.me?.role === "admin");
  const [sure, setSure] = React.useState(false);
  const [more, setMore] = React.useState(false);
  const today = nowDay();
  const who = r.who;
  const first = firstName(who?.name);
  const id = who ? encodeURIComponent(who.userId) : "";
  const change = write ? r.change : null;
  const paper = (path: string) => /\/papers\/([^/]+)\/file/.exec(path)?.[1] ?? "";
  return (
    <>
      <Screen
        title={r.kind === "doubt" ? "Doubt" : cap(KIND[r.kind].one.replace(" to write down", ""))}
        back={back}
        onRefresh={refetch}
        testID="record"
        side={who ? <Round icon="more" label="More" onPress={() => setMore(true)} testID="record-more" /> : undefined}
        dock={
          change ? (
            <Quiet onPress={() => setSure(true)} needsNet testID="record-change">
              Change
            </Quiet>
          ) : undefined
        }
      >
        <Card gap={8} testID="record-asked">
          <View style={{ gap: 3 }}>
            <T v="h2">{r.title}</T>
            {r.what ? <T v="lead">{r.what}</T> : null}
          </View>
          {r.words ? <Quote>{r.words}</Quote> : null}
          {r.askedAt ? <T v="small">{whenOf(r.askedAt, today)}</T> : null}
        </Card>
        <Card gap={8} testID="record-decision">
          <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
            <Icon name={r.state === "yes" ? "check" : r.state === "waiting" ? "clock" : r.state === "no" ? "undo" : "info"} tone={r.state === "yes" ? "good" : undefined} />
            <T v="bold" flex>
              {r.state === "waiting" ? "This still waits for an answer." : [r.line, r.at ? whenOf(r.at, today) : null].filter(Boolean).join(" ")}
            </T>
          </View>
          {r.note ? <Facts items={[{ icon: "message", text: r.note }]} /> : null}
        </Card>
        {r.files.map((f, i) => (
          <Row key={f.path} icon="paper" title={r.files.length > 1 ? `Read case ${f.caseNo ?? i + 1}` : "Read the paper"} to={`/admin/paper/${paper(f.path)}?one=1&name=${encodeURIComponent(who?.name ?? "")}`} testID={`record-file-${i}`} />
        ))}
      </Screen>
      <Panel open={more} onClose={() => setMore(false)} title={who?.name ?? "More"} testID="record-panel">
        <Options
          items={[
            { icon: "me", title: `Open ${first}’s page`, onPress: () => (setMore(false), open(`/admin/student/${id}`)) },
            { icon: "message", title: `Message ${first}`, onPress: () => (setMore(false), open(`/admin/message/new?to=${id}`)) },
          ]}
        />
      </Panel>
      <Confirm
        open={sure}
        onClose={() => setSure(false)}
        title="Change your answer?"
        yes="Yes, change it"
        onYes={() =>
          changeIt(r).then(
            () => {
              say("It waits for you again.");
              leaveTo(recordHref({ ...r, state: "waiting" }));
            },
            (e: unknown) => {
              say(messageOf(e));
              throw e;
            },
          )
        }
      >
        {change?.tells ? `It waits for you again, and ${first} is told that.` : "It waits for you again. Nobody is told."}
      </Confirm>
    </>
  );
}
