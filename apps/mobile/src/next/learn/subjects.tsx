import * as React from "react";
import { View } from "react-native";

import type { ModuleSummary } from "@/api/contract";
import { useStudyHome } from "@/api/queries";
import { haptic } from "@/lib/haptics";
import { BlueCard, Button, Card, Empty, Icon, Load, open, Press, Row, Screen, Search, T, useLook } from "@/next/kit";
import { shelves, type Shelf } from "./families";
import { enc } from "./words";

/** How far a subject is, in a word. Only a tested subject is done. */
export function howFar(m: ModuleSummary): string {
  const s = m.status;
  if (s.complete) return "Done";
  if (s.readDone >= s.readTotal && s.readTotal) return s.tested ? "Read and tested" : "Read. The test is left";
  return s.readDone ? `${s.readDone} of ${s.readTotal} read` : "Not started";
}

export function SubjectRow({ m, flat }: { m: ModuleSummary; flat?: boolean }) {
  return <Row flat={flat} title={m.title} sub={howFar(m)} lead={<Share at={m.status.readTotal ? m.status.readDone / m.status.readTotal : 0} done={m.status.complete} />} to={`/study/${enc(m.id)}`} testID={`subject-${m.id}`} />;
}
/** A block that fills from below with what was read. */
function Share({ at, done }: { at: number; done: boolean }) {
  const { c } = useLook();
  return (
    <View style={{ width: 26, height: 34, borderRadius: 6, overflow: "hidden", backgroundColor: c.rest, justifyContent: "flex-end" }}>
      <View style={{ height: `${Math.round(Math.max(at ? 0.14 : 0, at) * 100)}%`, backgroundColor: done ? c.leaf : c.word }} />
    </View>
  );
}

/** A family: what is inside, opened in place. */
function FamilyCard({ f, on, onPress }: { f: Shelf; on: boolean; onPress: () => void }) {
  const { c, fit } = useLook();
  return (
    <Card pad={false} gap={0} testID={`family-${f.id}`}>
      <Press
        onPress={() => {
          haptic.select();
          onPress();
        }}
        label={`${f.title}. ${f.line}`}
        state={{ expanded: on }}
        style={{ flexDirection: "row", gap: 14, alignItems: "center", paddingHorizontal: 16, paddingVertical: 13 }}
      >
        <Icon name={f.icon} tone="word" size="large" />
        <View style={{ flex: 1, gap: 2 }}>
          {/* "Antidepressants" stays one word on the smallest phone. */}
          <T v="h3" style={fit === "tight" ? { fontSize: 15, lineHeight: 20 } : undefined}>{f.title}</T>
          <T v="small">{f.read ? `${f.read} of ${f.all} read` : f.line}</T>
        </View>
        <Icon name={on ? "up" : "down"} tone="word" size="small" />
      </Press>
      {on ? (
        <View style={{ paddingBottom: 6 }}>
          {f.subjects.map((m) => (
            <View key={m.id} style={{ borderTopWidth: 1, borderColor: c.line }}>
              <SubjectRow m={m} flat />
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Subjects: go on reading, then the ten families, then the library and the map. */
export function Subjects() {
  const q = useStudyHome();
  const [text, setText] = React.useState("");
  const [on, setOn] = React.useState<string | null>(null);
  const all = shelves(q.data?.modules ?? []);
  const next = q.data?.next;
  const reading = next?.kind === "read" ? q.data!.modules.find((m) => m.id === next.moduleId) : undefined;
  const w = plain(text);
  const found = w ? all.flatMap((f) => f.subjects.filter((m) => plain(`${m.title} ${m.tagline} ${f.title}`).includes(w)).map((m) => m)) : null;
  return (
    <Screen title="Subjects" back="/learn" testID="subjects" onRefresh={q.refetch}>
      <Load q={q} skeleton="rows" n={7} what="the subjects" isEmpty={(d) => !d.modules.length} empty={<Empty title="The subjects open soon">You get a notice when they do.</Empty>}>
        {() => (
          <View style={{ gap: 12 }}>
            {found ? null : reading && next?.kind === "read" ? (
              <BlueCard icon="book" kind={reading.title} lead={next.label} to={`/study/${enc(next.moduleId)}/${enc(next.sectionId)}`} testID="subjects-next">
                <Button icon="next" onPress={() => open(`/study/${enc(next.moduleId)}/${enc(next.sectionId)}`)}>
                  Go on reading
                </Button>
              </BlueCard>
            ) : null}
            <Search value={text} onChange={setText} hint="Find a subject" />
            {found ? (
              found.length ? (
                found.map((m) => <SubjectRow key={m.id} m={m} />)
              ) : (
                <Empty title="No subject by that name" button="Look in all notes" onPress={() => open(`/notes?q=${enc(text.trim())}`)} pose="think">
                  It may be a word or a disorder inside a subject.
                </Empty>
              )
            ) : (
              <>
                {all.map((f) => (
                  <FamilyCard key={f.id} f={f} on={on === f.id} onPress={() => setOn((o) => (o === f.id ? null : f.id))} />
                ))}
                <Row icon="paper" title="All notes" sub="Short notes, and what each word means" to="/notes" testID="subjects-notes" />
                <Row icon="map" title="Your map" sub="What you know, and what you mix up" to="/map" testID="subjects-map" />
              </>
            )}
          </View>
        )}
      </Load>
    </Screen>
  );
}
