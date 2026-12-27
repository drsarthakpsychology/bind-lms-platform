import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import * as React from "react";
import { View, type ScrollView } from "react-native";

import type { Card as Recall, Mcq, SectionContent } from "@/api/contract";
import { useMarks } from "@/api/learn";
import { keys, useModule, useSection } from "@/api/queries";
import { haptic } from "@/lib/haptics";
import { useQuietFeel } from "@/lib/quiet";
import { has, useLines } from "@/next/api/learn";
import { Badge, Beside, BlueCard, Button, Burst, Card, Field, forgetField, Group, leaveTo, Load, open, Panel, Press, Quiet, Round, Row, say, Screen, T, useLook } from "@/next/kit";
import { studyKey } from "@/screens/doubts/place";
import { plainText } from "@/study/inline";
import { saveMark } from "@/study/marks";
import { partHeading } from "@/study/parts";
import { saveLearn, withLastRead, withSectionDone } from "@/study/state";
import { Question } from "./answers";
import { AskHere } from "./ask-here";
import { Blocks } from "./blocks";
import { Num } from "./num";
import { Read, Reader, SizePanel } from "./reading";
import { enc } from "./words";

/** Questions to say aloud, then look. */
export function RecallCards({ cards }: { cards: Recall[] }) {
  const [on, setOn] = React.useState<number[]>([]);
  return (
    <View style={{ gap: 10 }}>
      {cards.map((x, i) => (
        <Card key={i} gap={10}>
          <Read text={x.q} v="bold" />
          {on.includes(i) ? (
            <View accessibilityLiveRegion="polite">
              <Read text={x.a} still />
            </View>
          ) : (
            <Quiet icon="eye" onPress={() => { haptic.select(); setOn((o) => [...o, i]); }}>
              Say it aloud, then look
            </Quiet>
          )}
        </Card>
      ))}
    </View>
  );
}

/** Questions at the end of a level, checked at once. Nothing is sent. */
function Check({ items, base, place }: { items: Mcq[]; base: string; place: { page: string; part: string; path: string } }) {
  const [picks, setPicks] = React.useState<Record<number, number>>({});
  return (
    <View style={{ gap: 26 }}>
      {items.map((m, i) => (
        <View key={i} style={{ gap: 10 }}>
          <Question q={m.q} options={m.options} answer={m.answer} why={m.why} pick={picks[i] ?? null} onPick={(p) => setPicks((x) => ({ ...x, [i]: p }))} seed={m.q} />
          {picks[i] !== undefined ? <AskHere place={{ at: "quiz", ...place, q: { key: studyKey(base, m.q), text: plainText(m.q), right: plainText(m.options[m.answer]!), pick: plainText(m.options[picks[i]!]!) } }} /> : null}
        </View>
      ))}
    </View>
  );
}

/** My own words about a section. */
export function MyNote({ markKey, title, open: on, onClose }: { markKey: string; title: string; open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const saved = useMarks().data?.marks.notes[markKey]?.text ?? "";
  const [text, setText] = React.useState(saved);
  const [was, setWas] = React.useState({ on, saved, markKey });
  if (was.on !== on || was.saved !== saved || was.markKey !== markKey) {
    setWas({ on, saved, markKey });
    if (on) setText(saved);
  }
  const keep = `note:${markKey}`;
  return (
    <Panel
      open={on}
      onClose={onClose}
      title="My note"
      testID="my-note"
      foot={
        <Button
          icon="check"
          done="Saved"
          onPress={async () => {
            const ok = await saveMark(qc, { v: 1, bookmarks: {}, notes: { [markKey]: { text: text.trim(), at: Date.now() } } });
            forgetField(keep);
            say(ok ? (text.trim() ? "Note saved" : "Note taken out") : "Saved on this phone. It goes when the internet is back.");
            onClose();
          }}
        >
          Save
        </Button>
      }
    >
      <T v="small">{title}</T>
      <Field label="What do you want to remember?" value={text} onChange={setText} lines={5} keep={keep} max={4000} testID="note-text" />
    </Panel>
  );
}

/** One section, read from top to bottom. The next step stands at its end. */
export function Section() {
  useQuietFeel();
  const p = useLocalSearchParams<{ moduleId: string; sectionId: string }>();
  const moduleId = String(p.moduleId ?? "");
  const sectionId = String(p.sectionId ?? "");
  // Another section on the same page starts new: nothing of the last one stays.
  return <Reading key={`${moduleId}/${sectionId}`} moduleId={moduleId} sectionId={sectionId} />;
}

function Reading({ moduleId, sectionId }: { moduleId: string; sectionId: string }) {
  const { c } = useLook();
  const qc = useQueryClient();
  const navigation = useNavigation();
  // Some pieces have a line to drag: on iPhone the page goes back only from its edge.
  React.useEffect(() => navigation.setOptions({ fullScreenGestureEnabled: false }), [navigation]);
  const q = useSection(moduleId, sectionId);
  const mod = useModule(moduleId);
  const marks = useMarks();
  const lines = useLines();
  const s = q.data;
  const path = `/study/${moduleId}/${sectionId}`;
  const markKey = `${moduleId}/${sectionId}`;
  const kept = !!marks.data?.marks.bookmarks[markKey]?.on;
  const mine = marks.data?.marks.notes[markKey]?.text;
  const saved = (lines.data?.lines ?? []).filter((l) => l.path === path).length;
  const [marking, setMarking] = React.useState(false);
  const [panel, setPanel] = React.useState<"size" | "list" | "note" | null>(null);
  const [finished, setFinished] = React.useState(false);
  const started = React.useRef(0);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  React.useEffect(() => {
    started.current = Date.now();
  }, []);
  // Carry on (Learn, Today) comes back to here.
  React.useEffect(() => {
    if (s && !s.section.isTest) void saveLearn(qc, (st) => withLastRead(st, moduleId, sectionId));
  }, [s, qc, moduleId, sectionId]);
  React.useEffect(() => {
    if (s?.section.isTest) router.replace(`/study/${enc(moduleId)}/test`);
  }, [s, moduleId]);
  const links = React.useMemo(() => new Map((s?.links ?? []).map((l) => [l.word, () => open(`/study/${enc(l.moduleId)}/${enc(l.sectionId)}`)] as const)), [s?.links]);
  const go = (to: string) => router.replace(to);

  const finish = async () => {
    await saveLearn(qc, (st, today) => withSectionDone(st, moduleId, sectionId, today, (Date.now() - started.current) / 1000));
    setFinished(true);
    void qc.invalidateQueries({ queryKey: keys.module(moduleId) });
    void qc.invalidateQueries({ queryKey: keys.study });
    void qc.invalidateQueries({ queryKey: keys.home });
  };
  const keep = async () => {
    haptic.select();
    const ok = await saveMark(qc, { v: 1, bookmarks: { [markKey]: { on: !kept, at: Date.now() } }, notes: {} });
    say(ok ? (kept ? "Taken out of Saved" : "Saved") : "Saved on this phone. It goes when the internet is back.");
  };
  const read = !!mod.data?.sections.find((x) => x.id === sectionId)?.doneOn || finished;
  const total = (mod.data?.sections ?? []).filter((x) => !x.isTest).length;
  const place = s ? { page: `Module ${s.moduleNum}`, part: `${s.section.num} ${s.section.title}`, path } : null;
  return (
    <>
      <Screen
        still
        title={s?.section.title ?? " "}
        over={s ? s.moduleTitle : undefined}
        under={s ? `${s.section.num}${total ? `, one of ${total}` : ""}. ${Math.max(1, Math.round(s.section.words / 180))} min` : undefined}
        back={`/study/${enc(moduleId)}`}
        side={<Round icon="star" label={kept ? "Take out of Saved" : "Save this section"} dot={kept} onPress={() => void keep()} testID="section-save" />}
        testID="section"
        scrollRef={scroll}
        strip={
          marking ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.hi, borderRadius: 8, paddingLeft: 14, minHeight: 52 }}>
              <T v="bold" flex>
                Press a line to keep it
              </T>
              <Press onPress={() => setMarking(false)} label="Done with the highlighter" style={{ minHeight: 52, justifyContent: "center", paddingHorizontal: 18 }}>
                <T v="bold">Done</T>
              </Press>
            </View>
          ) : undefined
        }
      >
        <Beside min={5} style={{ marginBottom: 6 }}>
          {has("lines") ? (
            <Quiet tall icon="pen" onPress={() => setMarking((m) => !m)} testID="section-marker">
              {marking ? "Highlighter is on" : saved ? `${saved} kept` : "Highlighter"}
            </Quiet>
          ) : null}
          <Quiet tall icon="settings" onPress={() => setPanel("size")}>
            Text size
          </Quiet>
          <Quiet tall icon="list" onPress={() => setPanel("list")}>
            Sections
          </Quiet>
        </Beside>
        <Load q={q} skeleton="text" what="this section">
          {(d) => (
            <Reader path={path} title={d.section.title} means={d.words} links={links} marking={marking}>
              <Body s={d} />
              <View style={{ gap: 14, marginTop: 30 }}>
                {mine ? (
                  <Card gap={8} onPress={() => setPanel("note")} label={`My note: ${mine}. Change it`}>
                    <T v="label">My note</T>
                    <T v="read">{mine}</T>
                  </Card>
                ) : null}
                {read ? (
                  <BlueCard icon="check" kind={finished ? "Section read" : "You have read this"} lead={nextLine(d, moduleId)} testID="section-next">
                    <NextStep d={d} moduleId={moduleId} go={go} />
                    {finished ? <Burst fire={1} /> : null}
                  </BlueCard>
                ) : (
                  <Button icon="check" onPress={finish} testID="section-finish">
                    I have read it
                  </Button>
                )}
                {mine ? null : (
                  <Quiet icon="pen" onPress={() => setPanel("note")}>
                    Write a note to myself
                  </Quiet>
                )}
                {place ? <AskHere place={{ at: "notes", ...place }} /> : null}
              </View>
            </Reader>
          )}
        </Load>
      </Screen>
      <SizePanel open={panel === "size"} onClose={() => setPanel(null)} />
      <MyNote markKey={markKey} title={s ? `${s.section.num} ${s.section.title}` : ""} open={panel === "note"} onClose={() => setPanel(null)} />
      <Panel open={panel === "list"} onClose={() => setPanel(null)} title={mod.data?.title ?? "Sections"} testID="section-list">
        {(mod.data?.sections ?? []).map((x) => (
          <Row
            key={x.id}
            lead={x.isTest ? undefined : <Num tone={x.id === sectionId ? "next" : x.doneOn ? "full" : "empty"}>{x.num}</Num>}
            icon={x.isTest ? "check" : undefined}
            title={x.title}
            sub={x.id === sectionId ? "You are here" : x.doneOn ? "Read" : undefined}
            onPress={() => {
              setPanel(null);
              if (x.id !== sectionId) go(x.isTest ? `/study/${enc(moduleId)}/test` : `/study/${enc(moduleId)}/${enc(x.id)}`);
            }}
          />
        ))}
      </Panel>
    </>
  );
}

const checkOf = (d: SectionContent) => d.checkpoints.find((c) => c.sectionIds[c.sectionIds.length - 1] === d.section.id);
const nextLine = (d: SectionContent, _m: string): string => (checkOf(d) ? "A quick check of what you just read" : d.next ? `Next: ${d.next.title}` : "This was the last one");
function NextStep({ d, moduleId, go }: { d: SectionContent; moduleId: string; go: (to: string) => void }) {
  const cp = checkOf(d);
  if (cp)
    return (
      <>
        <Button icon="star" onPress={() => go(`/study/${enc(moduleId)}/checkpoint/${cp.n}`)} testID="section-check">
          Quick check
        </Button>
        {d.next ? (
          <Quiet icon="next" onPress={() => go(`/study/${enc(moduleId)}/${enc(d.next!.sectionId)}`)}>
            Read on instead
          </Quiet>
        ) : null}
      </>
    );
  return d.next ? (
    <Button icon="next" onPress={() => go(`/study/${enc(moduleId)}/${enc(d.next!.sectionId)}`)} testID="section-on">
      Read on
    </Button>
  ) : (
    <Button icon="list" onPress={() => leaveTo(`/study/${enc(moduleId)}`)}>
      Back to the subject
    </Button>
  );
}

function Body({ s }: { s: SectionContent }) {
  const at = { moduleId: s.moduleId, sectionId: s.section.id };
  return (
    <View style={{ gap: 34 }}>
      {s.chunks.map((ch, i) => {
        const { heading, blocks } = partHeading(s, i);
        const over = ch.under && ch.under !== s.chunks.slice(0, i).reverse().find((x) => x.under)?.under ? ch.under : null;
        return (
          <View key={i} style={{ gap: 16 }} testID={`part-${i}`}>
            {over || heading ? (
              <View style={{ gap: 4 }}>
                {over ? <T v="lead" tone="soft">{over}</T> : null}
                {heading ? <T v="h2">{heading}</T> : null}
                {heading && ch.tag === "extra" ? <Badge>Extra</Badge> : null}
              </View>
            ) : null}
            <Blocks blocks={blocks} at={at} />
          </View>
        );
      })}
      {s.recall.length ? (
        <Group title="Say it from memory" gap={10}>
          <RecallCards cards={s.recall} />
        </Group>
      ) : null}
      {s.viva.length ? (
        <Group title="As in an oral exam" gap={10}>
          <RecallCards cards={s.viva} />
        </Group>
      ) : null}
      {s.section.levelCheck && s.mcq.length ? (
        <Group title="Check yourself" gap={14}>
          <Check items={s.mcq} base={`${s.moduleId}@${s.section.levelCheck}`} place={{ page: `Module ${s.moduleNum}`, part: `${s.section.num} ${s.section.title}`, path: `/study/${s.moduleId}/${s.section.id}` }} />
        </Group>
      ) : null}
    </View>
  );
}
