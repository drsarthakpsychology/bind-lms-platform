import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View, type ScrollView } from "react-native";

import { bothLines } from "@/api/adapt-learn";
import type { MapPractice, MapQuestion } from "@/api/contract";
import { answerMap, mapWallKeys, useMapRound } from "@/api/map-wall";
import { haptic } from "@/lib/haptics";
import { Blocks, Burst, Button, Card, Choices, Empty, ErrorBox, goBack, Huge, Quiet, Round, say, Screen, Skeleton, Soch, T } from "@/next/kit";
import { seededOrder } from "@/study/map-rules";
import { Verdict } from "./answers";
import { AskHere } from "./ask-here";

/** A round from my map: one question, checked at once, with why. Every answer moves the map. */
export function MapRound() {
  const p = useLocalSearchParams<{ topic?: string }>();
  const topic = typeof p.topic === "string" && p.topic ? p.topic : null;
  const [n, setN] = React.useState(0);
  const q = useMapRound(topic, n);
  if (q.data?.questions.length) return <Play key={`${q.data.round}:${n}`} r={q.data} onAgain={() => setN((x) => x + 1)} />;
  return (
    <Screen title="Practice" back="/map" still testID="map-round-wait">
      {q.isError ? (
        <ErrorBox what="this round" onRetry={() => q.refetch()} error={q.error} />
      ) : q.data ? (
        <Empty title="No questions for this yet" button="Back to the map" onPress={() => goBack("/map")} pose="think">
          Try the mixed practice.
        </Empty>
      ) : (
        <Skeleton kind="text" n={5} />
      )}
    </Screen>
  );
}

type Pick = number | boolean;
const said = (q: MapQuestion, p: Pick): string => (typeof p === "boolean" ? (p ? "True" : "False") : q.kind === "mcq" ? (q.options[p] ?? "") : "");

function Play({ r, onAgain }: { r: MapPractice; onAgain: () => void }) {
  const qc = useQueryClient();
  const [i, setI] = React.useState(0);
  const [pick, setPick] = React.useState<Pick | null>(null);
  const [right, setRight] = React.useState(0);
  const since = React.useRef(0);
  const lost = React.useRef(false);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  React.useEffect(() => {
    since.current = Date.now();
  }, [i]);
  const all = r.questions.length;
  const q = r.questions[i];
  if (!q) {
    const good = right / Math.max(1, all) >= 0.7;
    return (
      <Screen
        still
        title={right === all ? "Every one right" : good ? "A good round" : "Worth another round"}
        under={r.saving ? "Your map has moved" : "This is how a round looks to a student"}
        testID="map-round-done"
        dock={
          <Button icon="refresh" onPress={onAgain}>
            Another round
          </Button>
        }
      >
        <View style={{ flexDirection: "row", alignItems: "flex-end", marginVertical: 10 }}>
          <View style={{ flex: 1 }} accessible accessibilityLabel={`${right} of ${all} right`}>
            <Huge tone="word">{`${right}/${all}`}</Huge>
          </View>
          {good ? <Soch pose="win" width={110} /> : null}
          {right === all ? <Burst fire={1} /> : null}
        </View>
        <Quiet icon="map" onPress={() => goBack("/map")}>
          Back to the map
        </Quiet>
      </Screen>
    );
  }
  const places: Pick[] = q.kind === "mcq" ? seededOrder(q.options.length, q.id) : [true, false];
  const words = places.map((x) => said(q, x));
  const checked = pick !== null;
  const ok = pick === q.answer;
  const answer = (x: Pick) => {
    if (checked) return;
    setPick(x);
    const yes = x === q.answer;
    (yes ? haptic.success : haptic.select)();
    if (yes) setRight((n) => n + 1);
    // The server marks it again and moves the map. One quiet second try, then one line.
    const send = () => answerMap({ item: q.id, choice: x, ms: Math.max(0, Math.min(3_600_000, Date.now() - since.current)) });
    void send()
      .catch(() => send())
      .then(() => void qc.invalidateQueries({ queryKey: mapWallKeys.map }))
      .catch(() => {
        if (!lost.current) say("That answer could not be saved. The round goes on.");
        lost.current = true;
      });
  };
  return (
    <Screen
      still
      title={r.title}
      side={<Round icon="cross" label="Close" onPress={() => goBack("/map")} />}
      scrollRef={scroll}
      testID="map-round"
      dock={
        checked ? (
          <Button
            icon="next"
            onPress={() => {
              setPick(null);
              setI(i + 1);
              scroll.current?.scrollTo({ y: 0, animated: false });
            }}
            testID="map-next"
          >
            {i + 1 >= all ? "See how it went" : "Next"}
          </Button>
        ) : undefined
      }
    >
      <View style={{ gap: 6 }}>
        {all <= 30 ? <Blocks kind="points" of={all} done={i} label={`Question ${i + 1} of ${all}`} /> : null}
        <T v="small">{`Question ${i + 1} of ${all}, ${q.label}`}</T>
      </View>
      {q.kind === "mcq" && q.vignette ? (
        <Card>
          <T v="read">{q.vignette}</T>
        </Card>
      ) : null}
      <T v="h3">{q.kind === "tf" ? `True or false? ${q.text}` : q.text}</T>
      <Choices items={words} on={pick === null ? null : places.indexOf(pick)} right={checked ? places.indexOf(q.answer) : null} onChange={checked ? undefined : (at) => answer(places[at]!)} testID="map-option" />
      {checked ? <Verdict right={ok} why={bothLines(q.student, q.clinician)} /> : null}
      {checked ? <AskHere place={{ at: "quiz", page: q.label, path: "/study/map/practice", q: { key: q.id, text: q.text, right: said(q, q.answer), pick: said(q, pick) } }} /> : null}
    </Screen>
  );
}
