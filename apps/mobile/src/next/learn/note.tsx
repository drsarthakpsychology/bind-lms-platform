import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { bulletText } from "@/api/adapt-learn";
import type { RevisionNoteBullet } from "@/api/contract";
import { useNote, useNotes, useTerm } from "@/api/learn";
import { haptic } from "@/lib/haptics";
import { useQuietFeel } from "@/lib/quiet";
import { isQuickId, recentQuick, useQuickLibrary, useQuickNote } from "@/library/quick-notes";
import type { QuickSection } from "@/library/quick-notes-types";
import { openTarget } from "@/next/nav/target";
import { has } from "@/next/api/learn";
import { Beside, Button, Card, Dots, Empty, Group, Icon, KeyValue, Load, open, Press, Row, Screen, Segmented, Stack, T, useLook } from "@/next/kit";
import { plainText } from "@/study/inline";
import { saveLearn, withNoteRead } from "@/study/state";
import { AskHere } from "./ask-here";
import { Aside, Items, TableOf } from "./blocks";
import { LibraryRow } from "./library";
import { Figure } from "./pieces";
import { Marking, Read, Reader, SizePanel } from "./reading";
import { enc } from "./words";

/** Behind the three dots of every note: the highlighter and the size of the words. */
function Tools({ marking, onMark }: { marking: boolean; onMark: () => void }) {
  const [size, setSize] = React.useState(false);
  return (
    <>
      <Dots testID="note-more" items={[has("lines") ? { icon: "pen", title: marking ? "Stop the highlighter" : "Highlighter", onPress: onMark, testID: "note-marker" } : null, { icon: "settings", title: "Text size", onPress: () => setSize(true), testID: "note-size" }]} />
      <SizePanel open={size} onClose={() => setSize(false)} />
    </>
  );
}

/** A note, typed (criteria, a comparison, medicines) or the one page summary of a subject. */
export function Note() {
  useQuietFeel();
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const key = String(id);
  return isQuickId(key) ? <Quick key={key} id={key} /> : <Summary key={key} id={key} />;
}

const Points = ({ items, steps }: { items: string[]; steps?: boolean }) => <Items items={items.map((text) => ({ text }))} ordered={steps} />;

function QuickPart({ s }: { s: QuickSection }) {
  return (
    <View style={{ gap: 14 }}>
      <T v="h2">{s.title}</T>
      {s.bullets?.length ? <Points items={s.bullets} /> : null}
      {s.steps?.length ? <Points items={s.steps} steps /> : null}
      {s.table ? <TableOf head={s.table.head} rows={s.table.rows} /> : null}
      {s.pairs?.length ? s.pairs.map((p, i) => (p.noteId ? <Row key={i} icon="paper" title={p.label} sub={p.value} to={`/notes/${enc(p.noteId)}`} /> : <KeyValue key={i} items={[[p.label, p.value]]} />)) : null}
    </View>
  );
}

function Quick({ id }: { id: string }) {
  const q = useQuickNote(id);
  const [marking, setMarking] = React.useState(false);
  const tools = <Tools marking={marking} onMark={() => setMarking((m) => !m)} />;
  const v = q.data;
  React.useEffect(() => {
    if (v?.id) recentQuick.add(v.id);
  }, [v?.id]);
  return (
    <Screen still title={v?.title ?? " "} over={v ? v.topicLabel : undefined} side={v ? tools : undefined} strip={marking ? <Marking onDone={() => setMarking(false)} /> : undefined} back="/notes" testID="note" onRefresh={q.refetch}>
      <Load q={q} skeleton="text" what="this note">
        {(n) => (
          <Reader path={`/notes/${n.id}`} title={n.title} marking={marking}>
            <Stack gap={26}>
              <Read text={n.oneLine} />
              {n.facts.length ? (
                <Card>
                  <KeyValue items={n.facts.map((f) => [f.label, f.value])} />
                </Card>
              ) : null}
              {n.sections.map((s) => (
                <QuickPart key={s.id} s={s} />
              ))}
              {n.alert ? (
                <Aside label={n.alert.title} icon="warn" look="alert">
                  <Points items={n.alert.points} />
                </Aside>
              ) : null}
              {n.practise.length ? (
                <Group title="Practise this">
                  {n.practise.map((l, i) => (
                    <Row key={i} icon="game" title={l.label} sub={l.meta} onPress={() => openTarget(l.target)} />
                  ))}
                </Group>
              ) : null}
              {n.deeper.length ? (
                <Group title="Read more">
                  {n.deeper.map((l, i) => (
                    <Row key={i} icon="book" title={l.label} sub={l.meta} onPress={() => openTarget(l.target)} />
                  ))}
                </Group>
              ) : null}
              <AskHere place={{ at: "notes", page: n.title, part: "Quick note", path: `/study/notes/${n.id}` }} />
              {n.careLine || n.sourceLine ? (
                <View style={{ gap: 6 }}>
                  {n.careLine ? <T v="small">{n.careLine}</T> : null}
                  {n.sourceLine ? <T v="small">{n.sourceLine}</T> : null}
                </View>
              ) : null}
            </Stack>
          </Reader>
        )}
      </Load>
    </Screen>
  );
}

const lines = (text: string): string[] =>
  text
    .replace(/([.!?])\s+(?=[A-Z0-9])/g, "$1\n")
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

/** What people say on one side, what you write on the other. */
function SayIt({ pairs }: { pairs: [string, string][] }) {
  const [on, setOn] = React.useState<number[]>([]);
  return (
    <Beside min={8.4}>
      {pairs.map(([lay, term], i) => {
        const open = on.includes(i);
        return <Side key={i} open={open} lay={plainText(lay)} term={plainText(term)} onPress={() => { haptic.select(); setOn((o) => (open ? o.filter((x) => x !== i) : [...o, i])); }} />;
      })}
    </Beside>
  );
}
function Side({ open: on, lay, term, onPress }: { open: boolean; lay: string; term: string; onPress: () => void }) {
  const { c } = useLook();
  return (
    <Press onPress={onPress} label={on ? `You write: ${term}` : `They say: ${lay}. Press for the clinical word`} style={{ borderRadius: 8, padding: 14, gap: 6, minHeight: 104, flexGrow: 1, backgroundColor: on ? c.blue : c.tint }}>
      <T v="small" tone={on ? "white" : "word"}>
        {on ? "You write" : "They say"}
      </T>
      <T v="bold" tone={on ? "white" : "ink"}>
        {on ? term : lay}
      </T>
    </Press>
  );
}

function Summary({ id }: { id: string }) {
  const qc = useQueryClient();
  const q = useNote(id);
  const all = useNotes().data?.notes ?? [];
  const lib = useQuickLibrary();
  const [marking, setMarking] = React.useState(false);
  const tools = <Tools marking={marking} onMark={() => setMarking((m) => !m)} />;
  const [view, setView] = React.useState(0);
  const n = q.data;
  React.useEffect(() => {
    if (!n?.id) return;
    recentQuick.add(`note:${n.id}`);
    void saveLearn(qc, (s, today) => withNoteRead(s, n.id, today)).then(() => qc.invalidateQueries({ queryKey: ["notes"] }));
  }, [n?.id, qc]);
  const at = all.findIndex((x) => x.id === id);
  const next = at >= 0 ? all[at + 1] : undefined;
  const more = (lib.data?.items ?? []).filter((i) => i.summaryId === id);
  const words = (b: RevisionNoteBullet) => bulletText(b, view ? "clinician" : "student");
  const both = n ? typeof n.tldr !== "string" || n.sections.some((s) => s.points.some((p) => typeof p !== "string")) : false;
  return (
    <Screen still title={n?.title ?? " "} over={n?.blockTitle || undefined} under={n?.tagline || undefined} side={n ? tools : undefined} strip={marking ? <Marking onDone={() => setMarking(false)} /> : undefined} back="/notes" testID="note" onRefresh={q.refetch}>
      <Load q={q} skeleton="text" what="this note">
        {(d) => (
          <Reader path={`/notes/${d.id}`} title={d.title} marking={marking}>
            <Stack gap={26}>
              {both ? <Segmented label="Words" items={["Simple words", "Clinical words"]} on={view} onChange={setView} /> : null}
              <Card gap={12}>
                <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                  <Icon name="clock" size="small" tone="word" />
                  <T v="label" tone="word">
                    In short
                  </T>
                </View>
                {lines(words(d.tldr)).map((x, i) => (
                  <Read key={i} text={x} />
                ))}
              </Card>
              {d.sections.map((s, i) => {
                const items = s.points.map(words);
                const body = s.style === "chips" ? <Points items={items} /> : <Points items={items} steps={s.style === "steps"} />;
                return s.style === "alert" ? (
                  <Aside key={i} label={s.title} icon="warn" look="alert">
                    {body}
                  </Aside>
                ) : (
                  <View key={i} style={{ gap: 14 }}>
                    <T v="h2">{s.title}</T>
                    {body}
                  </View>
                );
              })}
              {d.figures.map((f, i) => (
                <Figure key={`${f.id}${i}`} d={f} />
              ))}
              {d.terms.length ? (
                <Group title="Say it clinically" gap={10}>
                  <SayIt pairs={d.terms} />
                </Group>
              ) : null}
              {more.length ? (
                <Group title="Quick notes on this">
                  {more.map((i) => (
                    <LibraryRow key={i.key} i={i} />
                  ))}
                </Group>
              ) : null}
              <AskHere place={{ at: "notes", page: d.title, part: "Summary", path: `/study/notes/${d.id}` }} />
              {next ? (
                <Button soft icon="next" onPress={() => router.replace(`/notes/${enc(next.id)}`)}>
                  {`Next: ${next.title}`}
                </Button>
              ) : null}
            </Stack>
          </Reader>
        )}
      </Load>
    </Screen>
  );
}

/** One word, disorder or medicine of the quick reference, with every line it had. */
export function Reference() {
  useQuietFeel();
  const { slug = "" } = useLocalSearchParams<{ slug: string }>();
  const q = useTerm(String(slug));
  const [marking, setMarking] = React.useState(false);
  const tools = <Tools marking={marking} onMark={() => setMarking((m) => !m)} />;
  const e = q.data;
  const part = (title: string, body: string | null | undefined) =>
    body ? (
      <View style={{ gap: 8 }}>
        <T v="h3">{title}</T>
        <Read text={body} />
      </View>
    ) : null;
  const list = (title: string, items: string[] | undefined, steps?: boolean) =>
    items?.length ? (
      <View style={{ gap: 12 }}>
        <T v="h3">{title}</T>
        <Points items={items} steps={steps} />
      </View>
    ) : null;
  return (
    <Screen still title={e?.label ?? " "} over={e ? (e.kind === "disorder" ? e.chapter || "Disorder" : e.kind === "medicine" ? e.cls || "Medicine" : (e.area ?? "Word")) : undefined} side={e && e.kind !== "medicine" ? tools : undefined} strip={marking ? <Marking onDone={() => setMarking(false)} /> : undefined} back="/notes" testID="reference" onRefresh={q.refetch}>
      <Load q={q} skeleton="text" what="this page" isEmpty={(x) => !x} empty={<Empty title="This is not here any more" button="Open all notes" onPress={() => open("/notes")} pose="think" />}>
        {(x) =>
          !x ? null : (
            <Reader path={`/reference/${x.slug}`} title={x.label} marking={marking}>
              <Stack gap={24}>
                {x.kind === "disorder" ? (
                  <>
                    <Read text={x.core} />
                    {x.aka.length ? <T v="small">{`Also called ${x.aka.join(", ")}`}</T> : null}
                    {x.duration ? (
                      <Card>
                        <KeyValue items={[["How long", x.duration]]} />
                      </Card>
                    ) : null}
                    {list("What you see", x.features)}
                    {list("What it needs", x.criteria, true)}
                    {x.lookAlikes.length ? (
                      <Group title="Looks like it, but is not">
                        {x.lookAlikes.map((l) => (
                          <Row key={l.name} icon="eye" title={l.name} sub={l.tell} to={l.slug ? `/reference/${enc(l.slug)}` : undefined} />
                        ))}
                      </Group>
                    ) : null}
                    {list("What helps first", x.firstLine)}
                    {x.deep ? (
                      <>
                        {part("How it goes on", x.deep.course)}
                        {part("How common it is", x.deep.epidemiology)}
                        {list("How to assess it", x.deep.assessment)}
                        {list("What a psychologist does", x.deep.psychologist)}
                        {part("How it turns out", x.deep.prognosis)}
                        {x.deep.case ? (
                          <Aside label="Clinical example" icon="me" look="rule">
                            <Read text={x.deep.case} />
                          </Aside>
                        ) : null}
                      </>
                    ) : null}
                    {x.noteId ? <Row icon="paper" title="The summary" sub="One page about the whole subject" to={`/notes/${enc(x.noteId)}`} /> : null}
                  </>
                ) : x.kind === "medicine" ? (
                  <>
                    <Read text={x.plain ?? x.summary} />
                    <Button icon="pill" onPress={() => open(`/medicine/${enc(x.medId)}`)}>
                      Open the medicine
                    </Button>
                    {part("How it works", x.mechanism)}
                    {list("Used for", x.uses)}
                    {list("Side effects", x.sideEffects)}
                    {list("What to check", x.monitoring)}
                  </>
                ) : (
                  <>
                    <Read text={x.means} />
                    {part("In clinical words", x.clinical)}
                    {part("Why it matters", x.why)}
                    {x.mixup ? (
                      <Aside label="Easy to mix up" icon="eye" look="tint">
                        <Read text={x.mixup} />
                      </Aside>
                    ) : null}
                    {part("How to remember it", x.hook)}
                    {list("How people say it", x.sayings)}
                    {x.related.length ? (
                      <Group title="Goes with">
                        <Related words={x.related} />
                      </Group>
                    ) : null}
                  </>
                )}
                <AskHere place={{ at: "notes", page: x.label, part: "Reference", path: `/study/reference/${x.slug}` }} />
              </Stack>
            </Reader>
          )
        }
      </Load>
    </Screen>
  );
}
function Related({ words }: { words: string[] }) {
  const lib = useQuickLibrary().data?.items ?? [];
  return (
    <>
      {words.map((w) => {
        const hit = lib.find((i) => i.key === `ref:${w}` || i.title.toLowerCase() === w.toLowerCase());
        return hit ? <LibraryRow key={w} i={hit} /> : <T key={w}>{plainText(w)}</T>;
      })}
    </>
  );
}
