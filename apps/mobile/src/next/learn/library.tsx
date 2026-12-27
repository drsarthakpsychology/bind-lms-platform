import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useNotes } from "@/api/learn";
import { normQuery, nameScore, recentQuick, useQuickLibrary, useQuickSearch } from "@/library/quick-notes";
import type { QuickItem, QuickType } from "@/library/quick-notes-types";
import { Button, Empty, ErrorBox, FilterButton, Group, open, Panel, Picker, Row, Rows, Screen, Search, Showing, Skeleton, type IconName } from "@/next/kit";
import { enc } from "./words";

/** The one library: quick notes, summaries, medicines, disorders and words, found by name or by what stands inside. */
const ICON: Record<QuickType, IconName> = { criteria: "list", summary: "paper", differential: "eye", distinction: "eye", theory: "brain", therapy: "cup", pharm: "pill", assessment: "check", methods: "map", term: "book", exam: "certificate" };
/** Plain words for the kinds the server names. */
const KIND: Partial<Record<QuickType, string>> = { criteria: "Signs and rules of a disorder", distinction: "Two things compared", differential: "What else could it be", assessment: "Testing", methods: "Research", term: "Words", pharm: "Medicines", therapy: "Therapies", theory: "Theories", summary: "Summaries of a subject", exam: "Exams" };

export const pageOf = (i: QuickItem): string => i.app;

export function LibraryRow({ i, snippet }: { i: QuickItem; snippet?: string | null }) {
  return <Row icon={ICON[i.type] ?? "paper"} title={i.title} sub={snippet || i.line} to={pageOf(i)} testID={`note-${i.key}`} />;
}

export function Library({ only }: { only?: QuickType }) {
  const params = useLocalSearchParams<{ q?: string }>();
  const lib = useQuickLibrary();
  const notes = useNotes();
  const [text, setText] = React.useState(typeof params.q === "string" ? params.q : "");
  const [type, setType] = React.useState<string>(only ?? "");
  const [topic, setTopic] = React.useState<string>("");
  const [panel, setPanel] = React.useState(false);
  const recent = recentQuick.use();
  const q = normQuery(text);
  const deep = useQuickSearch(q);
  const items = lib.data?.items ?? [];
  const inside = items.filter((i) => (!type || i.type === type) && (!topic || i.topic === topic));
  let rows: { i: QuickItem; snippet: string | null }[];
  if (!q) rows = [...inside].sort((a, b) => (a.topic === b.topic ? 0 : (lib.data?.topics ?? []).findIndex((t) => t.id === a.topic) - (lib.data?.topics ?? []).findIndex((t) => t.id === b.topic))).map((i) => ({ i, snippet: null }));
  else {
    // Names at once from the phone, then what the server found inside the notes.
    const byKey = new Map(inside.map((i) => [i.key, i]));
    const names = inside
      .map((i) => ({ i, s: nameScore(i, q) }))
      .filter((x) => x.s)
      .sort((a, b) => b.s - a.s)
      .map((x) => ({ i: x.i, snippet: null as string | null }));
    const seen = new Set(names.map((x) => x.i.key));
    const more = (deep.data?.hits ?? []).flatMap((h) => (seen.has(h.key) || !byKey.get(h.key) ? [] : [{ i: byKey.get(h.key)!, snippet: h.snippet }]));
    rows = [...names, ...more].slice(0, 60);
  }
  const last = recent.flatMap((k) => items.find((i) => i.key === k) ?? []).slice(0, 3);
  const unread = notes.data?.notes.find((n) => !n.readOn);
  const typeName = (id: string) => KIND[id as QuickType] ?? lib.data?.types.find((t) => t.id === id)?.label ?? "";
  const on = Number(!!type) + Number(!!topic);
  const showing = [type ? typeName(type) : "", topic ? lib.data?.topics.find((t) => t.id === topic)?.label : ""].filter(Boolean).join(", ");
  return (
    <>
      <Screen
        title={only === "term" ? "Words" : "All notes"}
        back="/subjects"
        testID="library"
        onRefresh={lib.refetch}
        list={
          <Rows
            data={rows}
            keyOf={(x: { i: QuickItem }) => x.i.key}
            group={q ? undefined : (x: { i: QuickItem }) => x.i.topicLabel || "More"}
            row={(x: { i: QuickItem; snippet: string | null }) => <LibraryRow i={x.i} snippet={x.snippet} />}
            head={
              <View style={{ gap: 12 }}>
                <Search value={text} onChange={setText} hint="A word, a disorder, a medicine" side={<FilterButton on={on} onPress={() => setPanel(true)} />} />
                {on ? <Showing onClear={() => { setType(""); setTopic(""); }}>{`Showing ${showing}`}</Showing> : null}
                {!q && !on && (last.length || unread) ? (
                  <Group title={last.length ? "Opened last" : "Begin here"}>
                    {last.map((i) => (
                      <LibraryRow key={i.key} i={i} />
                    ))}
                    {!last.length && unread ? <Row icon="paper" title={unread.title} sub={unread.tagline} to={`/notes/${enc(unread.id)}`} /> : null}
                  </Group>
                ) : null}
              </View>
            }
            empty={
              lib.isError ? (
                <ErrorBox what="the notes" onRetry={() => lib.refetch()} error={lib.error} />
              ) : !lib.data || (q && deep.isFetching) ? (
                <Skeleton kind="rows" n={6} />
              ) : (
                <Empty title="Nothing by that name" button="Ask a doubt" icon="message" onPress={() => open("/doubts/ask")} pose="think">
                  Try a shorter word, or ask. Kavya answers.
                </Empty>
              )
            }
          />
        }
      />
      <Panel
        open={panel}
        onClose={() => setPanel(false)}
        title="Show only"
        foot={
          <Button icon="check" onPress={() => setPanel(false)}>
            Show them
          </Button>
        }
      >
        <Picker label="Kind" value={type} options={[{ id: "", title: "Every kind" }, ...(lib.data?.types ?? []).map((t) => ({ id: t.id, title: typeName(t.id) }))]} onChange={setType} />
        <Picker label="About" value={topic} options={[{ id: "", title: "Everything" }, ...(lib.data?.topics ?? []).map((t) => ({ id: t.id, title: t.label }))]} onChange={setTopic} />
      </Panel>
    </>
  );
}
