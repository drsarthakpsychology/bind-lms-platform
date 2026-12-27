import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View, type ScrollView } from "react-native";

import { ApiFailure } from "@/api/errors";
import { haptic } from "@/lib/haptics";
import { createStore } from "@/lib/store";
import { Beside, Button, Card, DoseSteps, Empty, Field, goBack, Lines, Load, open, Panel, Quiet, Round, Row, say, Screen, Search, Segmented, Stack, T, Tabs, useLook } from "@/next/kit";
import { openTarget } from "@/next/nav/target";
import type { MedicinePage } from "@/practise/contract";
import { searchMeds } from "@/library/meds";
import { AskHere } from "@/next/learn/ask-here";
import { NOTE_MAX, readLast, setNote, setSaved, useMark, useMedicine, useMedicines, type MedRow } from "./data";
import { Drawings } from "./drawings";
import { BigLines, DrugName, Part, Serious, Tablets, TimeSteps } from "./parts";
import { medicineParts, splitLine, type Page, type PartId } from "./plan";

/** Simple or clinical words: chosen once, the same on the next medicine. */
const wordsStore = createStore<{ clinical: boolean }>({ clinical: false });
/** Addresses of today's links name the server's sections. */
const SECTION: Record<string, PartId> = { uses: "for", warnings: "serious", notice: "session", timeline: "time", tell: "family", different: "for", monitoring: "checks", interactions: "mix", groups: "groups", stopping: "stop", "how-it-works": "how", doses: "dose" };

/** One medicine: /medicine/[id]. */
export function MedicineScreen() {
  const { id = "", section } = useLocalSearchParams<{ id: string; section?: string }>();
  const q = useMedicine(String(id));
  if (q.data) return <Read key={`${q.data.id}-${section ?? ""}`} page={q.data} start={section ? SECTION[section] : undefined} />;
  const none = q.error instanceof ApiFailure && q.error.code === "not_found";
  return (
    <Screen title="Medicine" back="/medicines" testID="medicine-wait">
      {none ? (
        <Empty title="Not in the library yet" button="See all medicines" onPress={() => goBack("/medicines")}>
          New medicines come here as they are added.
        </Empty>
      ) : (
        <Load q={q} skeleton="text" what="this medicine">
          {() => null}
        </Load>
      )}
    </Screen>
  );
}

/** Follows which part is on screen, and goes to one. */
function useJump(parts: { id: PartId }[], bar: number, start?: PartId) {
  const { calm } = useLook();
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const nodes = React.useRef(new Map<PartId, React.ComponentRef<typeof View>>());
  const tops = React.useRef<Partial<Record<PartId, number>>>({});
  const y = React.useRef(0);
  const old = React.useRef(true);
  const hold = React.useRef(0);
  const [on, setOn] = React.useState<PartId>(start ?? parts[0]?.id ?? "for");
  const measure = React.useCallback((then?: () => void) => {
    old.current = false;
    let left = nodes.current.size;
    nodes.current.forEach((n, id) =>
      n.measureInWindow((_x, top) => {
        if (Number.isFinite(top)) tops.current[id] = top + y.current;
        if (--left === 0) then?.();
      }),
    );
  }, []);
  const ref = (id: PartId) => (n: React.ComponentRef<typeof View> | null) => {
    if (n) nodes.current.set(id, n);
    else nodes.current.delete(id);
  };
  const go = (id: PartId) => {
    haptic.select();
    setOn(id);
    hold.current = Date.now() + 700;
    measure(() => {
      const t = tops.current[id];
      if (t !== undefined) scroll.current?.scrollTo({ y: Math.max(0, t - bar - (id === "serious" ? 8 : -14)), animated: !calm });
    });
  };
  const moved = (now: number) => {
    y.current = now;
    if (old.current) return measure();
    if (Date.now() < hold.current) return;
    let here = parts[0]?.id;
    for (const p of parts) if ((tops.current[p.id] ?? Infinity) - now < bar + 120) here = p.id;
    if (here && here !== on) setOn(here);
  };
  return { scroll, ref, on, go, moved, laid: () => (old.current = true) };
}

function Read({ page, start }: { page: MedicinePage; start?: PartId }) {
  const l = useLook();
  const x = React.useMemo(() => medicineParts(page), [page]);
  const jump = useJump(x.parts, 60, start);
  const [comparing, setComparing] = React.useState(false);
  // The long part is built a moment later, so the page opens smoothly.
  const [full, setFull] = React.useState(!!start || l.calm);
  React.useEffect(() => {
    readLast.add(page.id);
    const t = setTimeout(() => setFull(true), 340);
    return () => clearTimeout(t);
  }, [page.id]);
  const first = React.useRef(start);
  React.useEffect(() => {
    if (!full || !first.current) return;
    const id = first.current;
    first.current = undefined;
    // Once when the page stands, and once more after its drawings have taken their place.
    const t = [260, 1100].map((ms) => setTimeout(() => jump.go(id), ms));
    return () => t.forEach(clearTimeout);
    // Once, when the page was opened at a part.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);
  const go = (id: PartId) => {
    if (full) return jump.go(id);
    setFull(true);
    setTimeout(() => jump.go(id), 60);
  };
  return (
    <Screen
      bare
      title={x.name}
      testID="medicine"
      scrollRef={jump.scroll}
      onScroll={jump.moved}
      top={
        <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 5 }}>
          <View style={{ marginLeft: -12 }}>
            <Round icon="back" label="Back" onPress={() => goBack("/medicines")} testID="back" />
          </View>
          <View style={{ flex: 1, minWidth: 0, overflow: "hidden", paddingLeft: 10, marginRight: -16, paddingRight: 16 }}>
            <Tabs items={x.parts.map((p) => ({ id: p.id, title: p.jump, tone: p.id === "serious" ? "problem" : undefined }))} on={jump.on} onChange={(id) => go(id as PartId)} testID="jump" />
          </View>
        </View>
      }
      aside={full ? <Rest x={x} page={page} part={jump.ref} laid={jump.laid} onCompare={() => setComparing(true)} /> : <View style={{ height: l.height }} />}
    >
      <Head x={x} />
      {comparing ? <ComparePanel from={x} onClose={() => setComparing(false)} /> : null}
    </Screen>
  );
}

/** The name, its class, the tablets, and what it is in two kinds of words. */
function Head({ x }: { x: Page }) {
  const { fit } = useLook();
  const clinical = wordsStore.use((s) => s.clinical);
  const mark = useMark(x.id);
  const facts = (
    <View style={{ gap: 2 }}>
      <T v="h3">{x.cls}</T>
      <T>{x.group}</T>
      {x.brands.length ? <T tone="soft">{x.brands.join(", ")}</T> : null}
    </View>
  );
  const side = x.tablets.length > 0 && x.tablets.length <= 4 && fit !== "tight" && x.cls.length <= 24 && x.forms.length <= 36 && Math.max(...x.cls.split(/\s+/).map((w) => w.length)) <= 12;
  const forms = x.forms ? <T v="bold" style={side ? { textAlign: "right" } : null}>{x.forms}</T> : null;
  return (
    <View style={{ gap: 18 }}>
      <View style={{ gap: 14 }}>
        <DrugName>{x.name}</DrugName>
        {side ? (
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
            <View style={{ flex: 1, minWidth: 0 }}>{facts}</View>
            <View style={{ flexShrink: 1, maxWidth: "62%", alignItems: "flex-end", gap: 6 }}>
              <Tablets list={x.tablets} />
              {forms}
            </View>
          </View>
        ) : (
          <>
            {facts}
            <View style={{ gap: 6 }}>
              <Tablets list={x.tablets} />
              {forms}
            </View>
          </>
        )}
      </View>
      <Segmented items={["Simple words", "Clinical words"]} on={clinical ? 1 : 0} onChange={(i) => (haptic.select(), wordsStore.set({ clinical: i === 1 }))} label="Words" testID="words" />
      <View style={{ gap: 6 }}>
        <T v="read" accessibilityLiveRegion="polite" testID="summary">
          {clinical ? x.clinical : x.simple}
        </T>
        {x.standout.length ? <Lines items={x.standout} icon="star" /> : null}
      </View>
      {mark.note ? (
        <Card gap={4}>
          <T v="label">My note</T>
          <T v="read">{mark.note}</T>
        </Card>
      ) : null}
    </View>
  );
}

/** Save it, and my own words about it. */
function MyNote({ id, name, note, saved }: { id: string; name: string; note: string; saved: boolean }) {
  const [on, setOn] = React.useState(false);
  const [text, setText] = React.useState(note);
  const start = () => {
    setText(note);
    setOn(true);
  };
  return (
    <>
      <Beside min={9}>
        <Quiet icon={saved ? "check" : "star"} label={saved ? "Saved. Press to take it out" : "Save"} onPress={() => (setSaved(id, !saved), say(saved ? "Taken out of Saved" : "Saved. You find it in Me"))} testID="save">
          {saved ? "Saved" : "Save"}
        </Quiet>
        <Quiet icon="pen" onPress={start} testID="note">
          {note ? "Change my note" : "Write a note"}
        </Quiet>
      </Beside>
      <Panel
        open={on}
        onClose={() => setOn(false)}
        title={`My note on ${name}`}
        foot={
          <Button
            icon="check"
            onPress={() => {
              setNote(id, text.trim());
              setOn(false);
              say(text.trim() ? "Note kept" : "Note taken out");
            }}
            testID="note-keep"
          >
            Keep
          </Button>
        }
      >
        <Field label="Only you see this" value={text} onChange={setText} lines={5} max={NOTE_MAX} testID="note-text" />
      </Panel>
    </>
  );
}

type RestProps = { x: Page; page: MedicinePage; part: (id: PartId) => (n: React.ComponentRef<typeof View> | null) => void; laid: () => void; onCompare: () => void };
function Rest({ x, page, part, laid, onCompare }: RestProps) {
  const mark = useMark(x.id);
  const has = new Set(x.parts.map((p) => p.id));
  const at = (id: PartId, node: React.ReactNode) =>
    has.has(id) ? (
      <View key={id} ref={part(id)} collapsable={false} onLayout={laid} testID={`part-${id}`}>
        {node}
      </View>
    ) : null;
  return (
    <View>
      {at(
        "for",
        <Part title="Who it is for">
          <BigLines items={x.uses} />
        </Part>,
      )}
      {at(
        "dose",
        <Part title="Dose">
          <Doses x={x} />
        </Part>,
      )}
      {at(
        "serious",
        <View style={{ paddingTop: 40 }}>
          <Serious title="Serious effects" effects={x.serious} danger={x.danger} plain={x.dangerPlain} />
        </View>,
      )}
      {at(
        "common",
        <Part title="Common effects">
          <Lines items={x.common} />
        </Part>,
      )}
      {at(
        "session",
        <Part title={x.session?.title ?? ""}>
          <Lines items={x.session?.points ?? []} icon="eye" />
        </Part>,
      )}
      {at("time", <Part title={x.time?.title ?? ""}>{x.time?.steps?.length ? <TimeSteps steps={x.time.steps} /> : <Lines items={x.time?.points ?? []} />}</Part>)}
      {at(
        "family",
        <Part title={x.family?.title ?? ""}>
          <Lines items={x.family?.points ?? []} icon="people" />
        </Part>,
      )}
      {at(
        "checks",
        <Part title="Checks">
          <Lines items={x.checks} icon="check" />
          <Drawings list={x.checkDrawings} />
        </Part>,
      )}
      {at(
        "mix",
        <Part title="With other medicines">
          <Lines items={x.mix.map((line) => <Mix key={line} line={line} />)} />
        </Part>,
      )}
      {at(
        "groups",
        <Part title="Pregnancy, age, heart" gap={18}>
          {x.groups.map((g) => (
            <View key={g.label} style={{ gap: 4 }}>
              <T v="h3">{g.label}</T>
              <T v="read">{g.text}</T>
            </View>
          ))}
        </Part>,
      )}
      {at(
        "stop",
        <Part title={x.stop?.title ?? ""}>
          <Lines items={x.stop?.points ?? []} />
        </Part>,
      )}
      {at(
        "how",
        <Part title="How it works" gap={16}>
          {x.how ? <T v="read">{x.how}</T> : null}
          <Drawings list={x.howDrawings} />
        </Part>,
      )}
      <View style={{ paddingTop: 48, gap: 10 }}>
        <Button icon="game" onPress={() => open("/game/quiz?topic=medicines")} testID="quiz">
          Quiz me on medicines
        </Button>
        {mark.ready ? <MyNote id={x.id} name={x.name} note={mark.note} saved={mark.saved} /> : null}
        <AskHere word="Ask about this medicine" place={{ at: "medicine", page: x.name, path: `/practice/medicines/${x.id}` }} />
        <Row icon="copy" title="Compare with another" onPress={onCompare} testID="compare" />
        {page.family ? <Row icon="pill" title={page.family.name} sub="What they share and how they differ" to={`/medicine/class/${encodeURIComponent(page.family.id)}`} testID="family" /> : null}
        {page.study ? <Row icon="book" title={page.study.title} sub="Learn it in Subjects" onPress={() => openTarget(page.study!.target)} testID="study" /> : null}
      </View>
      {page.related.length ? (
        <Part title="Read next" gap={8}>
          {page.related.map((r) => (
            <Row key={r.id} title={r.name} sub={r.cls} to={`/medicine/${encodeURIComponent(r.id)}`} testID={`related-${r.id}`} />
          ))}
        </Part>
      ) : null}
    </View>
  );
}

function Mix({ line }: { line: string }) {
  const [who, what] = splitLine(line);
  return (
    <T>
      {who ? <T v="bold">{who}</T> : null}
      {what}
    </T>
  );
}

function Doses({ x }: { x: Page }) {
  const clinical = wordsStore.use((s) => s.clinical);
  const [on, setOn] = React.useState(Math.min(x.defaultDose, x.doses.length - 1));
  const d = x.doses[on] ?? x.doses[0]!;
  const pick = (i: number) => {
    haptic.select();
    setOn(i);
  };
  return (
    <Stack gap={16}>
      {x.doses.length < 2 ? (
        <T v="num" tone="word">
          {d.amount}
        </T>
      ) : x.doseParts ? (
        <DoseSteps items={x.doses.map((s, i) => ({ label: s.amount, part: x.doseParts![i]! }))} on={on} onChange={pick} testID="doses" />
      ) : (
        <Stack gap={8}>
          {x.doses.map((s, i) => (
            <Row key={s.amount + s.label} title={s.amount} sub={s.label} picked={i === on} onPress={() => pick(i)} testID={`dose-${i}`} />
          ))}
        </Stack>
      )}
      <View style={{ gap: 6 }} accessibilityLiveRegion="polite" testID="dose-words">
        <T v="h3">{d.label}</T>
        <T v="bold" tone="word">
          {d.use}
        </T>
        <T v="read">{clinical ? d.clinician : d.student}</T>
        {d.watch?.length ? (
          <View style={{ marginTop: 8 }}>
            <T v="bold">Watch for</T>
            <Lines items={d.watch} icon="eye" />
          </View>
        ) : null}
      </View>
      {x.doseNote ? <T v="small">{x.doseNote}</T> : null}
    </Stack>
  );
}

/** The second medicine: the ones like it first, or any by its name. */
function ComparePanel({ from, onClose }: { from: Page; onClose: () => void }) {
  const [shown, setShown] = React.useState(true);
  const close = () => {
    setShown(false);
    setTimeout(onClose, 250);
  };
  return (
    <Panel open={shown} onClose={close} title={`Compare ${from.name} with`} testID="compare-panel">
      <MedPick
        not={from.id}
        near={from.cls}
        onPick={(id) => {
          close();
          open(`/medicine/compare?a=${encodeURIComponent(from.id)}&b=${encodeURIComponent(id)}`);
        }}
      />
    </Panel>
  );
}

/** Choose one medicine by name, brand or illness. */
export function MedPick({ not, near, onPick }: { not?: string; near?: string; onPick: (id: string) => void }) {
  const q = useMedicines();
  const [text, setText] = React.useState("");
  return (
    <Stack gap={8}>
      <Search value={text} onChange={setText} hint="Name or brand" testID="pick-search" />
      <Load q={q} n={4} what="the medicines">
        {(list) => {
          const all: MedRow[] = list.rows.filter((r) => r.id !== not);
          const found = text.trim() ? searchMeds(all, text).slice(0, 12) : [...all.filter((r) => r.cls === near), ...all.filter((r) => r.cls !== near)].slice(0, 8);
          return found.length ? found.map((r) => <Row key={r.id} title={r.name} sub={r.cls} onPress={() => onPick(r.id)} testID={`pick-${r.id}`} />) : <T tone="soft">No medicine by that name.</T>;
        }}
      </Load>
    </Stack>
  );
}
