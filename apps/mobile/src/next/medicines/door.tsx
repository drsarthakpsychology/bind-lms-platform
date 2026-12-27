import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useOffline } from "@/api/online";
import { searchMeds } from "@/library/meds";
import { Beside, Card, Empty, Facts, Group, Load, open, Row, Rows, Screen, Search, Stack, T, useLook, useRoom } from "@/next/kit";
import type { MedicineList } from "@/practise/contract";
import { readLast, targetsOf, useHow, useKept, useMedicines, type MedRow } from "./data";

const count = (n: number) => `${n} ${n === 1 ? "medicine" : "medicines"}`;
const to = (m: MedRow) => `/medicine/${encodeURIComponent(m.id)}`;
/** What it is for, never a dose. */
const About = ({ m, note }: { m: MedRow; note?: string | null }) => <Row title={m.name} sub={note ? `${m.cls}. ${note}` : [m.cls, m.line].filter(Boolean).join(". ")} to={to(m)} testID={`med-${m.id}`} />;

/** Medicines: /medicines, one group: ?group=, by what they act on: ?by=how, all from A to Z: ?by=name. */
export function MedicinesScreen() {
  const { group, by } = useLocalSearchParams<{ group?: string; by?: string }>();
  if (by === "how") return <ByHow />;
  if (group || by === "name") return <OneGroup group={group ?? null} />;
  return <Door />;
}

function Door() {
  const q = useMedicines();
  const [text, setText] = React.useState("");
  const rows = React.useMemo(() => q.data?.rows ?? [], [q.data]);
  const found = React.useMemo(() => (text.trim() ? searchMeds(rows, text) : []), [rows, text]);
  const offline = useOffline();
  const kept = useKept(React.useMemo(() => rows.map((r) => r.id), [rows]));
  const search = <Search value={text} onChange={setText} hint="Name, brand or illness" testID="med-search" />;
  if (text.trim() && q.data)
    return (
      <Screen
        title="Medicines"
        back="/learn"
        testID="medicines"
        list={
          <Rows
            data={found}
            keyOf={(m) => m.id}
            row={(m) => <Row title={m.name} sub={[m.cls, m.brands.join(", ")].filter(Boolean).join(". ")} to={to(m)} testID={`med-${m.id}`} />}
            head={
              <>
                {search}
                {found.length ? <T v="label">{count(found.length)}</T> : null}
              </>
            }
            empty={
              <Empty title="No medicine by that name" button="Clear the search" onPress={() => setText("")} pose={null}>
                Check the spelling, or try the brand or the illness.
              </Empty>
            }
          />
        }
      />
    );
  return (
    <Screen title="Medicines" back="/learn" onRefresh={() => q.refetch()} testID="medicines">
      {search}
      <Load q={q} skeleton="grid" n={6} what="the medicines" isEmpty={(d) => !d.rows.length} empty={<Empty title="The medicine library opens soon">Medicines show here as they are added.</Empty>}>
        {(d) => (
          <Stack gap={20}>
            <Last rows={d.rows} />
            <Groups list={d} />
            <Stack gap={8}>
              <Row icon="list" title={`All ${d.rows.length}, A to Z`} onPress={() => open("/medicines?by=name")} testID="all" />
              <Row icon="brain" title="By what they act on" sub="Serotonin, dopamine, GABA and more" onPress={() => open("/medicines?by=how")} testID="how" />
              <Row icon="copy" title="Compare two medicines" to="/medicine/compare" testID="compare" />
              <Row icon="game" title="Quiz me on medicines" onPress={() => open("/game/quiz?topic=medicines")} testID="quiz" />
            </Stack>
            <Facts items={[kept.have >= kept.of ? { icon: "check", text: `All ${kept.of} are on this phone. They open without internet.`, tone: "good" } : { icon: "download", text: offline ? `${kept.have} of ${kept.of} open without internet` : `Saving them for when you have no internet: ${kept.have} of ${kept.of}` }]} />
          </Stack>
        )}
      </Load>
    </Screen>
  );
}

function Last({ rows }: { rows: MedRow[] }) {
  const ids = readLast.use();
  const list = ids.flatMap((id) => rows.find((r) => r.id === id) ?? []).slice(0, 3);
  if (!list.length) return null;
  return (
    <Group title="Read last">
      {list.map((m) => (
        <About key={m.id} m={m} />
      ))}
    </Group>
  );
}

/** Six index cards. The name is what he looks for, so it stands first; the number is below it. */
function Groups({ list }: { list: MedicineList }) {
  const names = [...list.groups, ...new Set(list.rows.map((r) => r.group).filter((g) => !list.groups.includes(g)))].filter((g) => list.rows.some((r) => r.group === g));
  const pairs = Array.from({ length: Math.ceil(names.length / 2) }, (_, i) => names.slice(i * 2, i * 2 + 2));
  return (
    <Group title="By group">
      <Stack gap={8}>
        {pairs.map((p) => (
          <Beside key={p[0]} min={8.6}>
            {p.map((g) => (
              <GroupCard key={g} name={g} n={list.rows.filter((r) => r.group === g).length} />
            ))}
          </Beside>
        ))}
      </Stack>
    </Group>
  );
}
function GroupCard({ name, n }: { name: string; n: number }) {
  const l = useLook();
  const tall = l.fit === "wide";
  // The longest name alone fills the card when the words are very large: the number goes above it.
  const under = useRoom() < 13 * l.rem;
  return (
    <Card to={`/medicines?group=${encodeURIComponent(name)}`} label={`${name}, ${count(n)}`} testID={`group-${name}`} style={{ flexGrow: 1 }}>
      <View style={tall ? { minHeight: 84, justifyContent: "space-between", gap: 8 } : under ? { gap: 4 } : { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <T v="bold" style={{ flexShrink: 1 }}>
          {name}
        </T>
        <T v="num" tone="word">
          {String(n)}
        </T>
      </View>
    </Card>
  );
}

type Line = { k: "family"; id: string; title: string; sub: string } | { k: "med"; m: MedRow };
/** One group, its class page on top. Without a group: all of them from A to Z. */
function OneGroup({ group }: { group: string | null }) {
  const q = useMedicines();
  const d = q.data;
  const lines = React.useMemo((): Line[] => {
    if (!d) return [];
    const rows = group ? d.rows.filter((r) => r.group === group) : [...d.rows].sort((a, b) => a.name.localeCompare(b.name));
    const families = group ? (d.families ?? []).filter((f) => f.group === group) : [];
    return [...families.map((f): Line => ({ k: "family", id: f.id, title: f.name, sub: f.line })), ...rows.map((m): Line => ({ k: "med", m }))];
  }, [d, group]);
  const n = lines.filter((x) => x.k === "med").length;
  if (!d)
    return (
      <Screen title={group ?? "A to Z"} back="/medicines">
        <Load q={q} n={8} what="the medicines">
          {() => null}
        </Load>
      </Screen>
    );
  return (
    <Screen
      title={group ?? `All ${n}, A to Z`}
      under={group ? count(n) : undefined}
      back="/medicines"
      onRefresh={() => q.refetch()}
      testID="medicine-group"
      list={
        <Rows
          data={lines}
          keyOf={(x) => (x.k === "family" ? `f-${x.id}` : x.m.id)}
          group={(x) => (group ? (x.k === "family" ? "What they share, how they differ" : "One by one") : x.k === "med" ? x.m.name[0]!.toUpperCase() : "")}
          row={(x) => (x.k === "family" ? <Row icon="book" title={x.title} sub={x.sub} to={`/medicine/class/${encodeURIComponent(x.id)}`} testID={`family-${x.id}`} /> : <About m={x.m} />)}
          empty={<Empty title="Nothing in this group yet">Medicines show here as they are added.</Empty>}
        />
      }
    />
  );
}

/** What each medicine acts on. One with two targets stands under both. */
function ByHow() {
  const q = useMedicines();
  const how = useHow();
  const [text, setText] = React.useState("");
  const all = React.useMemo(() => (q.data && how.data ? targetsOf(how.data, q.data.rows) : null), [q.data, how.data]);
  const find = text.trim().toLowerCase();
  const lines = React.useMemo(() => (all ?? []).flatMap((g) => (!find || g.tag.toLowerCase().includes(find) || g.items.some((x) => x.m.name.toLowerCase().includes(find)) ? g.items.map((x) => ({ ...x, tag: g.tag })) : [])), [all, find]);
  if (!all)
    return (
      <Screen title="By what they act on" back="/medicines">
        <Load q={how} n={8} what="the groups">
          {() => <Load q={q} n={8} what="the medicines">{() => null}</Load>}
        </Load>
      </Screen>
    );
  return (
    <Screen
      title="By what they act on"
      under="One with more than one target stands under each."
      back="/medicines"
      testID="medicine-how"
      list={
        <Rows
          data={lines}
          keyOf={(x) => `${x.tag}-${x.m.id}`}
          group={(x) => x.tag}
          head={<Search value={text} onChange={setText} hint="Serotonin, dopamine, GABA" />}
          row={(x) => <About m={x.m} note={x.note} />}
          empty={<Empty title={find ? `Nothing acts on “${text.trim()}” here` : "Not sorted yet"} pose={null}>{find ? "Try serotonin, dopamine or GABA." : "Look by group for now."}</Empty>}
        />
      }
    />
  );
}
