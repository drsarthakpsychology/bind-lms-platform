import { Check, SlidersHorizontal } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { pushOnce } from "@/api/prefetch";
import { Field, Label, Row, RowList, Sheet, T } from "@/ds";
import { Press } from "@/motion";
import { openTarget } from "@/nav/targets";
import { fonts, layout, space, useTheme } from "@/theme";
import { useRead } from "./api";
import type { PractiseHubData, PractisePlace } from "./contract";
import type { StudyChoice } from "./types";

/** One of the five games as the server lists it: its name, topics and other ways to play. */
export function usePlace(id: string): PractisePlace | undefined {
  const q = useRead<PractiseHubData>("/practise");
  return q.data?.places?.find((p) => p.id === id);
}

/** A way to play that opens inside the same game (a full case file). */
export type Extra = { id: string; label: string; line: string; onPress: () => void };

/**
 * The one small button that changes what a game asks. Every game opens on its
 * first question; this is for the student who wants something else. The list
 * sits in a sheet, so nothing has to be chosen before play. The topics come
 * from the server with the Practise tab, so the phone and the website offer
 * the same ones; with nothing to offer the button is not there.
 */
export function ChangeTopic({ place, at = "all", onPick, extra, extraTitle = "Longer cases" }: { place: PractisePlace | undefined; /** The topic being asked now. */ at?: string; onPick?: (id: string) => void; extra?: Extra[]; extraTitle?: string }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(false);
  const topics = (onPick && place?.topics) || [];
  const more = place?.more;
  if (!topics.length && !more && !extra?.length) return null;
  const after = (run: () => void) => () => {
    setOpen(false);
    run();
  };
  return (
    <>
      <Press accessibilityRole="button" accessibilityLabel={topics.length ? `Change topic. Now: ${topics.find((t) => t.id === at)?.label ?? "Everything"}` : "Other ways to play"} onPress={() => setOpen(true)} hitSlop={6} scale={0.96} testID="change-topic" innerStyle={{ minHeight: 40, flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[3], borderRadius: layout.radius, backgroundColor: c.fieldTint }}>
        <SlidersHorizontal size={16} color={c.onField} />
        <T v="small" tone="onField" style={{ fontFamily: fonts.bold }}>
          {topics.length ? "Change topic" : "More ways"}
        </T>
      </Press>
      <Sheet open={open} onClose={() => setOpen(false)} title={topics.length ? "Change topic" : "More ways to play"} testID="topic-sheet">
        <View style={{ gap: space[4] }}>
          {topics.length ? (
            <RowList>
              {topics.map((t) => (
                <Row key={t.id} testID={`topic-${t.id}`} title={t.label} meta={t.line} current={t.id === at} chevron={false} trailing={t.id === at ? <Check size={18} color={c.ink} strokeWidth={2.5} /> : undefined} onPress={after(() => onPick?.(t.id))} />
              ))}
            </RowList>
          ) : null}
          {extra?.length ? (
            <View style={{ gap: space[2] }}>
              <Label>{extraTitle}</Label>
              <RowList>
                {extra.map((x) => (
                  <Row key={x.id} testID={`more-${x.id}`} title={x.label} meta={x.line} onPress={after(x.onPress)} />
                ))}
              </RowList>
            </View>
          ) : null}
          {more ? (
            <View style={{ gap: space[2] }}>
              <Label>{more.title}</Label>
              <RowList>
                {more.choices.map((x) => (
                  <Row key={x.id} testID={`more-${x.id}`} title={x.label} meta={x.line} onPress={after(() => openTarget(x.target))} />
                ))}
              </RowList>
            </View>
          ) : null}
        </View>
      </Sheet>
    </>
  );
}

/** Revise today, the night before a test: ten questions on one Study topic, missed ones first. Nothing to offer (older server): no button. */
export function OneTopic({ choices, at, onPick }: { choices: readonly StudyChoice[]; at: string; onPick: (id: string) => void }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  if (!choices.length) return null;
  const want = q.trim().toLowerCase();
  const list = [{ id: "all", label: "What is due" }, ...choices].filter((x) => x.label.toLowerCase().includes(want));
  const now = choices.find((x) => x.id === at)?.label ?? "What is due";
  return (
    <>
      <Press accessibilityRole="button" accessibilityLabel={`One topic. Now: ${now}`} onPress={() => (setQ(""), setOpen(true))} hitSlop={6} scale={0.96} testID="one-topic" innerStyle={{ minHeight: 40, flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[3], borderRadius: layout.radius, backgroundColor: c.fieldTint }}>
        <SlidersHorizontal size={16} color={c.onField} />
        <T v="small" tone="onField" style={{ fontFamily: fonts.bold }}>
          One topic
        </T>
      </Press>
      <Sheet open={open} onClose={() => setOpen(false)} title="One topic" testID="one-topic-sheet">
        <View style={{ gap: space[3] }}>
          <Field label="Find a topic" value={q} onChangeText={setQ} autoCorrect={false} testID="one-topic-find" />
          {list.length ? (
            <RowList>
              {list.map((t) => {
                const on = t.id === at || (t.id === "all" && !choices.some((x) => x.id === at));
                return <Row key={t.id} testID={`one-topic-${t.id}`} title={t.label} current={on} chevron={false} trailing={on ? <Check size={18} color={c.ink} strokeWidth={2.5} /> : undefined} onPress={() => (setOpen(false), onPick(t.id))} />;
              })}
            </RowList>
          ) : (
            <T tone="muted">No topic has that name.</T>
          )}
        </View>
      </Sheet>
    </>
  );
}

/** Open a game on one topic ("/game/quiz?topic=medicines"). */
export const openQuiz = (topic?: string) => pushOnce(topic && topic !== "all" ? `/game/quiz?topic=${encodeURIComponent(topic)}` : "/game/quiz");
