import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { queryClient, useMe } from "@/api/queries";
import { api } from "@/auth";
import { haptic } from "@/lib/haptics";
import { allEntries, journal, JOURNAL_MAX, journalOpen, MOODS, newEntry, type JournalEntry } from "@/journal/store";
import { can, meCalls } from "@/next/api/me";
import { Button, Card, Empty, ErrorBox, Field, forgetField, Icon, later, Press, Rows, say, Screen, Skeleton, T, Waiting } from "@/next/kit";
import { Words } from "./parts";
import { Cap, whenWas } from "./words";

const KEY = ["journal"] as const;
type Mood = (typeof MOODS)[number];
type Entry = JournalEntry & { waiting: boolean };
const clock = (iso: string) => {
  const t = new Date(Date.parse(iso) + 330 * 60_000);
  return `${t.getUTCHours() % 12 || 12}:${String(t.getUTCMinutes()).padStart(2, "0")} ${t.getUTCHours() < 12 ? "am" : "pm"}`;
};
// One question for each day of the week, so the page does not ask the same thing every evening.
const ASK = ["What do you want to remember from this week?", "What stayed with you today?", "Who made you think today?", "What was hard today, and what helped?", "What would you tell a friend about today?", "What are you proud of?", "What was quiet today?"];

/**
 * The journal: a sheet to write on, and what you wrote before. Only for the student. It works without internet,
 * its words never stand in a notice, a log or a label, and no picture is ever taken of this page.
 */
export function JournalPage() {
  const me = useMe();
  const allowed = journalOpen(me.data?.access);
  const q = useQuery({ queryKey: KEY, queryFn: () => api.get<{ entries: JournalEntry[] }>("/journal"), enabled: allowed });
  const local = journal.state.use((s) => s);
  const [text, setText] = React.useState("");
  const [mood, setMood] = React.useState<Mood | null>(null);
  const [gone, setGone] = React.useState<string[]>([]);
  const [question] = React.useState(() => ASK[new Date(Date.now() + 330 * 60_000).getUTCDay()]!);
  const refetch = q.refetch;
  React.useEffect(() => {
    if (allowed) void journal.flush();
  }, [allowed]);
  // Entries just reached the account: read the list again.
  const seen = React.useRef(local.sent);
  React.useEffect(() => {
    if (seen.current === local.sent) return;
    seen.current = local.sent;
    void refetch();
  }, [local.sent, refetch]);

  const save = async () => {
    try {
      await journal.add(newEntry(text, mood));
    } catch {
      say("This phone could not keep it. Your words are still here.");
      return false;
    }
    forgetField("journal");
    setText("");
    setMood(null);
    haptic.success();
    return true;
  };
  const remove = (e: Entry) =>
    later({
      word: "Entry removed",
      show: () => setGone((g) => [...g, e.id]),
      back: () => setGone((g) => g.filter((x) => x !== e.id)),
      run: async () => {
        await meCalls.removeEntry(e.id);
        queryClient.setQueryData<{ entries: JournalEntry[] }>(KEY, (d) => (d ? { entries: d.entries.filter((x) => x.id !== e.id) } : d));
      },
    });
  const mine = local.owner === me.data?.id ? local.entries : [];
  const list = allEntries(mine, q.data?.entries ?? []).filter((e) => !gone.includes(e.id));

  if (me.data && !allowed)
    return (
      <Screen title="Journal" back="/me" testID="journal">
        <Empty title="The journal is not open for you">Write to Kavya if you would like to have it.</Empty>
      </Screen>
    );
  const head = (
    <View style={{ gap: 14 }}>
      <Field label={question} value={text} onChange={setText} lines={5} max={JOURNAL_MAX} keep="journal" testID="journal-text" />
      {text.trim() ? (
        <>
          <View style={{ gap: 8 }}>
            <T v="small">How do you feel? You can leave this out.</T>
            <Words label="How do you feel" items={MOODS.map((m) => ({ id: m, title: Cap(m) }))} on={mood} onChange={(m) => setMood(mood === m ? null : m)} testID="mood" />
          </View>
          <Button onPress={save} done="Kept" testID="journal-save">
            Keep it
          </Button>
        </>
      ) : null}
      {list.length ? <T v="label" style={{ marginTop: 6 }}>What you wrote</T> : null}
    </View>
  );
  const none = q.isError ? <ErrorBox what="your journal" error={q.error} onRetry={() => q.refetch()} /> : q.isPending && q.fetchStatus !== "paused" ? <Skeleton kind="card" /> : <Empty title="Your first page is empty">Two lines are enough. Only you can read them.</Empty>;
  return (
    <Screen
      title="Only for you"
      over="Journal"
      back="/me"
      onRefresh={() => q.refetch()}
      testID="journal"
      list={<Rows data={list} keyOf={(e) => e.id} row={(e) => <Page e={e} onRemove={can.journalDelete && !e.waiting ? () => remove(e) : undefined} />} head={head} empty={none} gap={10} />}
    />
  );
}

const LONG = 260;
function Page({ e, onRemove }: { e: Entry; onRemove?: () => void }) {
  const [all, setAll] = React.useState(false);
  const long = e.content.length > LONG && !all;
  const shown = long ? `${e.content.slice(0, LONG).replace(/\s+\S*$/, "")} ...` : e.content;
  return (
    <Card testID={`entry-${e.id}`} gap={2}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, marginTop: -12, marginBottom: -8 }}>
        <T v="small" flex>
          {[`${Cap(whenWas(e.createdAt).replace(/^on /, ""))}, ${clock(e.createdAt)}`, e.moodTag ? Cap(e.moodTag) : null].filter(Boolean).join(". ")}
        </T>
        {onRemove ? (
          <Press onPress={onRemove} label="Remove this entry" testID={`entry-${e.id}-remove`} style={{ alignItems: "center", justifyContent: "center", marginRight: -12 }}>
            <Icon name="trash" tone="soft" size="small" />
          </Press>
        ) : null}
      </View>
      <T v="read">{shown}</T>
      {long ? (
        <Press onPress={() => setAll(true)} label="Read all of it" style={{ alignSelf: "flex-start", justifyContent: "center" }}>
          <T v="bold" tone="word">
            Read all of it
          </T>
        </Press>
      ) : null}
      {e.waiting ? <Waiting>On this phone, sent when there is internet</Waiting> : null}
    </Card>
  );
}
