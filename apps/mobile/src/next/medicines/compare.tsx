import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { Beside, Card, Empty, ErrorBox, open, Panel, Quiet, Screen, Skeleton, Stack, T, useLook, useRoom } from "@/next/kit";
import { font, radius } from "@/next/kit/tokens";
import { useMedicine } from "./data";
import { MedPick } from "./medicine";
import { medicineParts, type Page } from "./plan";

/** The facts that matter when choosing between two, in the order of a medicine's page. */
function factsOf(x: Page): [string, string[]][] {
  return [
    ["Who it is for", x.uses],
    ["Serious effects", x.serious],
    ["Common effects", x.common],
    ["Checks", x.checks],
    ["With other medicines", x.mix],
    ["How it works", x.how ? [x.how] : []],
    ["Half-life", x.half ? [x.half.hl] : []],
    // Every step with its own name: the dose a page opens on can be a start or a low dose, so it is never called the usual one.
    ["Doses", x.doses.map((d) => `${d.amount}: ${d.label}`)],
  ];
}

/** Two medicines beside each other: /medicine/compare?a=&b= */
export function CompareScreen() {
  const p = useLocalSearchParams<{ a?: string; b?: string }>();
  const a = typeof p.a === "string" ? p.a : "";
  const b = typeof p.b === "string" ? p.b : "";
  const qa = useMedicine(a);
  const qb = useMedicine(b);
  const [picking, setPicking] = React.useState<"a" | "b" | null>(null);
  const xa = React.useMemo(() => (qa.data ? medicineParts(qa.data) : null), [qa.data]);
  const xb = React.useMemo(() => (qb.data ? medicineParts(qb.data) : null), [qb.data]);
  const set = (next: { a?: string; b?: string }) => router.setParams({ a: next.a ?? a, b: next.b ?? b });
  const failed = (a && qa.isError && !xa) || (b && qb.isError && !xb);
  return (
    <Screen title={xa && xb ? "Beside each other" : "Compare two medicines"} back="/medicines" testID="compare">
      <Beside min={9.5}>
        <Side x={xa} word="First" onPress={() => setPicking("a")} testID="side-a" />
        <Side x={xb} word="Second" onPress={() => setPicking("b")} testID="side-b" />
      </Beside>
      {a && b ? (
        <Quiet icon="refresh" onPress={() => set({ a: b, b: a })} testID="swap">
          Change sides
        </Quiet>
      ) : null}
      {failed ? (
        <ErrorBox
          what="these medicines"
          error={qa.error ?? qb.error}
          onRetry={() => {
            void qa.refetch();
            void qb.refetch();
          }}
        />
      ) : !a || !b ? (
        <Empty title={a || b ? "Now choose the other one" : "Choose two medicines"} button={a ? "Choose the second" : "Choose the first"} onPress={() => setPicking(a ? "b" : "a")}>
          You see who they are for, risks, checks and doses next to each other.
        </Empty>
      ) : xa && xb ? (
        <Facts a={xa} b={xb} />
      ) : (
        <Skeleton kind="card" />
      )}
      <Panel open={!!picking} onClose={() => setPicking(null)} title={picking === "b" ? "The second medicine" : "The first medicine"} testID="compare-panel">
        <MedPick
          not={picking === "a" ? b : a}
          near={(picking === "a" ? xb : xa)?.cls}
          onPick={(id) => {
            if (picking) set({ [picking]: id });
            setPicking(null);
          }}
        />
      </Panel>
    </Screen>
  );
}

function Side({ x, word, onPress, testID }: { x: Page | null; word: string; onPress: () => void; testID: string }) {
  const room = useRoom();
  const l = useLook();
  // A long name keeps in one piece: it gets smaller, never broken.
  const long = Math.max(4, ...(x?.name ?? "").split(/[\s-]+/).map((w) => w.length));
  const size = Math.min(l.grow(10, 0.85), (room - 32) / (long * 0.56));
  return (
    <Card onPress={onPress} grow={false} gap={4} label={x ? `${x.name}. Change it` : `Choose the ${word.toLowerCase()} medicine`} testID={testID} style={{ flexGrow: 1 }}>
      {x ? (
        <>
          <T v="h2" style={{ fontSize: size, lineHeight: Math.round(size * 1.1) }}>
            {x.name}
          </T>
          <T v="small">{x.cls}</T>
          <T v="bold" tone="word">
            Change
          </T>
        </>
      ) : (
        <>
          <T v="h3">{word}</T>
          <T v="bold" tone="word">
            Choose
          </T>
        </>
      )}
    </Card>
  );
}

function Facts({ a, b }: { a: Page; b: Page }) {
  const { c } = useLook();
  const fa = factsOf(a);
  const fb = factsOf(b);
  return (
    <Stack gap={28} style={{ paddingTop: 16 }}>
      {fa.map(([title, one], i) => {
        const danger = title === "Serious effects";
        const column = (x: Page, items: string[]) => (
          <View style={{ gap: 6 }}>
            <T v="small" tone={danger ? "problem" : "word"} style={{ fontFamily: font.bold }}>
              {x.name}
            </T>
            {items.length ? (
              items.map((t) => (
                <T key={t}>{t}</T>
              ))
            ) : (
              <T tone="soft">Not listed</T>
            )}
          </View>
        );
        return (
          <View key={title} style={{ gap: 10 }}>
            <T v="h2" tone={danger ? "problem" : "ink"}>
              {title}
            </T>
            <View style={{ backgroundColor: danger ? c.brickbg : c.card, borderRadius: radius, padding: 14 }}>
              <Beside min={9} gap={18}>
                {column(a, one)}
                {column(b, fb[i]![1])}
              </Beside>
            </View>
          </View>
        );
      })}
      <Stack gap={8}>
        {[a, b].map((x) => (
          <Quiet key={x.id} icon="pill" onPress={() => open(`/medicine/${encodeURIComponent(x.id)}`)}>
            {`Read ${x.name}`}
          </Quiet>
        ))}
      </Stack>
    </Stack>
  );
}
