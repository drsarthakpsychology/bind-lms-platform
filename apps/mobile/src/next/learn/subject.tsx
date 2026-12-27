import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { bulletText } from "@/api/adapt-learn";
import type { ModuleDetail, SectionToc } from "@/api/contract";
import { learnQo } from "@/api/learn";
import { useDoubts, useLibraryMedicines, useModule } from "@/api/queries";
import { quickForModule, useQuickLibrary } from "@/library/quick-notes";
import { openTarget } from "@/next/nav/target";
import { Badge, BlueCard, Button, Card, Empty, Group, Icon, Lines, Load, open, Quiet, Row, Screen, Stack, T, Tabs } from "@/next/kit";
import { plainText } from "@/study/inline";
import { saveLearn, withActivity, withWritten } from "@/study/state";
import { AskHere } from "./ask-here";
import { DoubtLine } from "./doubts";
import { familyOf, medicinesOf } from "./families";
import { Fold } from "./blocks";
import { Num } from "./num";
import { howFar } from "./subjects";
import { Read, Reader } from "./reading";
import { enc } from "./words";

/**
 * One subject, everything about it together: one minute to start, its sections, its notes and medicines, practice
 * and doubts. It never begins with a lecture.
 */
type Side = "start" | "read" | "notes" | "practice" | "doubts";

export function Subject() {
  const params = useLocalSearchParams<{ moduleId: string; side?: string }>();
  const id = String(params.moduleId ?? "");
  const q = useModule(id);
  const m = q.data;
  const asks: Side = (["read", "notes", "practice", "doubts"] as const).find((x) => x === params.side) ?? "start";
  const [side, setSide] = React.useState<Side>(asks);
  // The same page opened again on another side (a link, a notice).
  const [was, setWas] = React.useState(asks);
  if (was !== asks) {
    setWas(asks);
    setSide(asks);
  }
  const lib = useQuickLibrary();
  const notes = quickForModule(lib.data, id);
  const meds = medicinesOf(id, useLibraryMedicines().data?.rows ?? []);
  const doubts = useDoubts(false);
  const asked = m ? (doubts.data?.items ?? []).filter((d) => d.topic === m.title || d.place?.path.startsWith(`/study/${id}/`) || d.place?.path === `/study/${id}`) : [];
  return (
    <Screen title={m?.title ?? "Subject"} over={familyOf(id)?.title} back="/subjects" testID="subject" onRefresh={q.refetch}>
      <Tabs
        items={[
          { id: "start", title: "Start" },
          { id: "read", title: "Read" },
          { id: "notes", title: meds.length ? "Notes and medicines" : "Notes" },
          { id: "practice", title: "Practice" },
          { id: "doubts", title: "Doubts", count: asked.length || undefined },
        ]}
        on={side}
        onChange={(x) => setSide(x as Side)}
      />
      <Load q={q} skeleton="card" what="this subject">
        {(d) =>
          side === "start" ? (
            <Start m={d} onRead={() => setSide("read")} />
          ) : side === "read" ? (
            <Sections m={d} />
          ) : side === "notes" ? (
            <Stack gap={14}>
              {d.noteId ? <Row icon="paper" title="The summary" sub="One page about the whole subject" to={`/notes/${enc(d.noteId)}`} testID="subject-summary" /> : null}
              {notes.length ? (
                <Group title="Quick notes">
                  {notes.map((n) => (
                    <Row key={n.key} icon="list" title={n.title} sub={n.line} to={n.app} />
                  ))}
                </Group>
              ) : null}
              {meds.length ? (
                <Group title="Medicines">
                  {meds.map((x) => (
                    <Row key={x.id} icon="pill" title={x.name} sub={x.cls} to={`/medicine/${enc(x.id)}`} />
                  ))}
                </Group>
              ) : null}
              {!d.noteId && !notes.length && !meds.length ? (
                lib.isLoading ? null : (
                  <Empty title="No notes for this subject yet" button="Open all notes" onPress={() => open("/notes")}>
                    The sections have everything for now.
                  </Empty>
                )
              ) : null}
            </Stack>
          ) : side === "practice" ? (
            <Practice m={d} />
          ) : (
            <Stack gap={10}>
              <AskHere place={{ at: "notes", page: d.title, path: `/study/${d.id}` }} />
              {asked.map((x) => (
                <DoubtLine key={x.id} d={x} />
              ))}
              {asked.length ? null : (
                <Empty title="Nobody asked about this yet" pose="think">
                  Your question can help the whole batch.
                </Empty>
              )}
            </Stack>
          )
        }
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

function Start({ m, onRead }: { m: ModuleDetail; onRead: () => void }) {
  const note = useQuery({ ...learnQo.note(m.noteId ?? ""), enabled: !!m.noteId });
  const short = note.data ? lines(bulletText(note.data.tldr, "student")) : [];
  const n = m.next;
  const first = m.sections.find((s) => !s.isTest);
  const to = n.kind === "read" ? `/study/${enc(m.id)}/${enc(n.sectionId)}` : n.kind === "test" || n.kind === "retest" ? `/study/${enc(m.id)}/test` : n.kind === "checkpoint" ? `/study/${enc(m.id)}/checkpoint/${m.checkpoints.find((c) => c.status === "ready")?.n ?? 1}` : null;
  const s = m.status;
  return (
    <Stack gap={16}>
      <Reader path={`/study/${m.id}`} title={m.title}>
        <Card gap={12} testID="one-minute">
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <Icon name="clock" tone="word" size="small" />
            <T v="label" tone="word">
              In one minute
            </T>
          </View>
          {(short.length ? short : [m.tagline]).map((x, i) => (
            <Read key={i} text={x} />
          ))}
        </Card>
      </Reader>
      {to ? (
        <BlueCard icon={n.kind === "read" ? "book" : "check"} kind={n.kind === "read" ? (s.readDone ? "Go on reading" : "Begin reading") : "Test yourself"} lead={n.label} to={to} testID="subject-next">
          <Button icon="next" onPress={() => open(to)}>
            {n.kind === "read" ? (s.readDone ? "Carry on" : "Start") : "Begin"}
          </Button>
        </BlueCard>
      ) : (
        <BlueCard icon="check" kind="You have read it all" lead={s.best !== null && s.total ? `Best test: ${s.best} of ${s.total}` : undefined}>
          <Button icon="refresh" onPress={() => open(first ? `/study/${enc(m.id)}/test` : "/subjects")}>
            Take the test again
          </Button>
        </BlueCard>
      )}
      {m.outcomes.length ? (
        <Fold title="What you can do after it">
          <Lines items={m.outcomes.map((o) => plainText(o))} icon="check" />
        </Fold>
      ) : null}
      <Quiet icon="list" onPress={onRead}>{`All sections. ${howFar(m)}`}</Quiet>
      <AskHere place={{ at: "notes", page: m.title, path: `/study/${m.id}` }} />
    </Stack>
  );
}

/** The sections by part, with the short tests where they belong. */
function Sections({ m }: { m: ModuleDetail }) {
  const parts: { title: string | null; list: SectionToc[] }[] = [];
  for (const s of m.sections) {
    const p = parts[parts.length - 1];
    if (p && p.title === s.part) p.list.push(s);
    else parts.push({ title: s.part, list: [s] });
  }
  const next = m.next.kind === "read" ? m.next.sectionId : null;
  const after = (s: SectionToc) => m.checkpoints.find((c) => c.sectionIds[c.sectionIds.length - 1] === s.id);
  const nameOf = (p: string) => p.replace(/^Part\s+\S+\s*·\s*/, "");
  return (
    <Stack gap={16}>
      {parts.map((p, i) => (
        <Group key={i} title={p.title ? nameOf(p.title) : "Sections"}>
          {p.list.map((s) => {
            const c = after(s);
            const to = s.isTest ? `/study/${enc(m.id)}/test` : `/study/${enc(m.id)}/${enc(s.id)}`;
            return (
              <React.Fragment key={s.id}>
                <Row
                  lead={s.isTest ? <Icon name="check" tone="word" /> : <Num tone={s.doneOn ? "full" : s.id === next ? "next" : "empty"}>{s.num}</Num>}
                  title={s.title}
                  sub={s.isTest ? (m.status.best !== null ? `Best: ${m.status.best} of ${m.status.total}` : "The whole subject") : [`${Math.max(1, Math.round(s.words / 180))} min`, s.doneOn ? "read" : s.id === next ? "next" : null, s.tag === "extra" ? "extra" : null].filter(Boolean).join(", ")}
                  to={to}
                  testID={`section-${s.id}`}
                />
                {c ? <Row icon="star" title="Quick check" sub={c.status === "done" ? (c.best !== null && c.total ? `${c.best} of ${c.total} right` : "Done") : c.status === "ready" ? "Ready for you" : c.status === "waiting" ? "Comes back in a few days" : `After ${c.title}`} to={`/study/${enc(m.id)}/checkpoint/${c.n}`} testID={`check-${c.n}`} /> : null}
              </React.Fragment>
            );
          })}
        </Group>
      ))}
      {m.nextModule ? <Row icon="next" title={m.nextModule.title} sub="The subject after this" to={`/study/${enc(m.nextModule.id)}`} /> : null}
    </Stack>
  );
}

function Practice({ m }: { m: ModuleDetail }) {
  const qc = useQueryClient();
  const ready = m.checkpoints.filter((c) => c.status === "ready");
  const written = m.status.written;
  const [all, setAll] = React.useState(false);
  return (
    <Stack gap={14}>
      <Group title="Test yourself">
        {(all ? ready : ready.slice(0, 2)).map((c) => (
          <Row key={c.n} icon="star" title="Quick check" sub={c.title} more={<Badge tone="word">Ready for you</Badge>} to={`/study/${enc(m.id)}/checkpoint/${c.n}`} />
        ))}
        {!all && ready.length > 2 ? (
          <Quiet icon="down" onPress={() => setAll(true)}>
            Show every check
          </Quiet>
        ) : null}
        <Row icon="check" title="The subject test" sub={m.status.best !== null ? `Best: ${m.status.best} of ${m.status.total}` : "Questions from every section"} more={m.retestDue ? <Badge tone="careful" icon="clock">Time to test it again</Badge> : undefined} to={`/study/${enc(m.id)}/test`} testID="subject-test" />
      </Group>
      {m.activities.length ? (
        <Group title="Practise it">
          {m.activities.map((a) => (
            <Row
              key={a.id}
              icon="game"
              title={a.title}
              sub={a.why}
              more={a.doneOn ? <Badge tone="good">Done</Badge> : undefined}
              onPress={() => {
                void saveLearn(qc, (s, today) => withActivity(s, m.id, a.id, today));
                openTarget(a.target);
              }}
            />
          ))}
        </Group>
      ) : null}
      {m.writeTask ? (
        <Card gap={12}>
          <T v="h3">Write it on paper</T>
          <Read text={m.writeTask} v="body" />
          {written ? (
            <Badge tone="good">Done</Badge>
          ) : (
            <Quiet icon="check" onPress={() => void saveLearn(qc, (s, today) => withWritten(s, m.id, today)).then(() => qc.invalidateQueries({ queryKey: ["module", m.id] }))}>
              I have done it
            </Quiet>
          )}
        </Card>
      ) : null}
    </Stack>
  );
}
