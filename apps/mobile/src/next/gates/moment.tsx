import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { ScrollView, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Arrive, Card, Facts, Grain, OnGround, Room, Round, Soch, Stack, T, type Pose, useGround, useLook, type Fact, type Look } from "@/next/kit";
import { SPRING } from "@/next/kit/tokens";

/**
 * The pages before the app, and over it. Two kinds: `Moment` is the whole page in blue with one huge line (the start,
 * the PIN, a pause, closed for repairs); `FormPage` is the warm page with fields, because typing needs calm.
 */

/** The five letters come up one by one from behind an edge. Once at the start; with less movement they are simply there. */
export function Letters({ size, rise }: { size: number; rise?: boolean }) {
  const { c } = useLook();
  const blue = useGround() === "blue";
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="VIBHA School of Psychology" style={{ flexDirection: "row", overflow: "hidden", height: Math.ceil(size * 0.74) }}>
      {[..."VIBHA"].map((ch, i) => (
        <Letter key={i} i={i} size={size} colour={blue ? "#ffffff" : c.ink} rise={!!rise}>
          {ch}
        </Letter>
      ))}
    </View>
  );
}
function Letter({ children, i, size, colour, rise }: { children: string; i: number; size: number; colour: string; rise: boolean }) {
  const { calm } = useLook();
  const [still] = React.useState(!rise || calm);
  const v = useSharedValue(still ? 1 : 0);
  React.useEffect(() => {
    if (!still) v.set(withDelay(60 + i * 75, withTiming(1, { duration: 380, easing: SPRING })));
  }, [still, i, v]);
  const s = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - v.value) * size }] }));
  return <Animated.Text allowFontScaling={false} style={[{ fontFamily: "Archivo-Wordmark", fontSize: size, lineHeight: size, marginTop: -size * 0.13, color: colour, includeFontPadding: false }, s]}>{children}</Animated.Text>;
}

/** One huge line: as large as the page can carry, never more than about four lines. */
export function bigSize(text: string, l: Look, room: number): number {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  const byWord = room / Math.max(1, longest * 0.56);
  const base = l.grow(24, text.length > 34 ? 1.1 : text.length > 22 ? 1.5 : 2);
  return Math.round(Math.min(base, byWord, l.height * 0.095));
}
export function Big({ children, testID }: { children: string; testID?: string }) {
  const l = useLook();
  const size = bigSize(children, l, Math.min(l.width, 480) - 40);
  return (
    <T v="display" testID={testID} accessibilityRole="header" style={{ fontSize: size, lineHeight: Math.round(size * 1.02), letterSpacing: -0.03 * size }}>
      {children}
    </T>
  );
}

export type MomentProps = { title: string; lead?: string; facts?: (Fact | null | false | undefined)[]; children?: React.ReactNode; foot?: React.ReactNode; /** The letters rise: the first page of a fresh start. */ rise?: boolean; /** At the right of the letters. */ side?: React.ReactNode; art?: React.ReactNode; /** Soch, where the page has room for him. */ pose?: Pose; /** Everything stands close together (the PIN on a short phone). */ close?: boolean; testID: string };
export function Moment({ title, lead, facts, children, foot, rise, side, art, pose, close, testID }: MomentProps) {
  const l = useLook();
  const insets = useSafeAreaInsets();
  const wide = Math.min(l.width, 480) - 40;
  return (
    <View testID={testID} accessibilityViewIsModal style={{ flex: 1, backgroundColor: l.c.blue }}>
      <StatusBar style="light" />
      <Grain />
      <OnGround value="blue">
        <Room width={wide}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={{ flexGrow: 1, alignItems: "center", paddingTop: insets.top + (close ? 14 : 22), paddingBottom: insets.bottom + 16 }}>
            <View style={{ flexGrow: 1, width: wide, gap: close ? 16 : 22 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 34 }}>
                <Letters size={30} rise={rise} />
                {side}
              </View>
              <Arrive i={rise ? 3 : 0} style={{ gap: 12, marginTop: close ? 0 : 10 }}>
                <Big>{title}</Big>
                {lead ? (
                  <T v="lead" style={{ fontSize: l.rem * 1.12, lineHeight: l.rem * 1.5 }}>
                    {lead}
                  </T>
                ) : null}
              </Arrive>
              {facts ? (
                <Arrive i={2}>
                  <Facts items={facts} />
                </Arrive>
              ) : null}
              {art}
              <View style={{ flexGrow: 1, justifyContent: "flex-end", alignItems: "flex-end" }}>
                {pose && l.fit === "wide" ? (
                  <Arrive i={4} from={44} style={{ marginBottom: -14 }}>
                    <Soch pose={pose} width={Math.min(210, l.height * 0.22)} />
                  </Arrive>
                ) : null}
              </View>
              {children}
              {foot ? <Stack gap={8}>{foot}</Stack> : null}
            </View>
          </ScrollView>
        </Room>
      </OnGround>
    </View>
  );
}

/** The warm page with fields. The button stands at the end of the fields, above the keyboard. */
export function FormPage({ title, lead, step, onBack, children, foot, side, testID }: { title: string; lead?: string; /** Where you are in a few steps. */ step?: { on: number; of: number; word: string }; onBack?: () => void; children?: React.ReactNode; foot?: React.ReactNode; side?: React.ReactNode; testID: string }) {
  const l = useLook();
  const { c } = l;
  const insets = useSafeAreaInsets();
  const wide = Math.min(l.width, 520) - 32;
  return (
    <View testID={testID} style={{ flex: 1, backgroundColor: c.page }}>
      <StatusBar style={c.dark ? "light" : "dark"} />
      <Room width={wide}>
        <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, alignItems: "center", paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16 }}>
          <View style={{ flexGrow: 1, width: wide, gap: 18 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                {onBack ? (
                  <View style={{ marginLeft: -12 }}>
                    <Round icon="back" label="Back" onPress={onBack} testID="gate-back" />
                  </View>
                ) : null}
                <Letters size={24} />
              </View>
              {side}
            </View>
            {step ? (
              <View accessible accessibilityLabel={`Step ${step.on} of ${step.of}: ${step.word}`} style={{ gap: 8 }}>
                <View style={{ flexDirection: "row", gap: 5 }}>
                  {Array.from({ length: step.of }, (_, i) => (
                    <View key={i} style={{ flex: 1, height: 10, borderRadius: 3, backgroundColor: i < step.on ? c.blue : c.rest }} />
                  ))}
                </View>
                <T v="small">{`Step ${step.on} of ${step.of}`}</T>
              </View>
            ) : null}
            <Arrive style={{ gap: 8 }}>
              <T v="h1" style={{ fontSize: Math.min(l.grow(18, 1.15), wide * 0.115), lineHeight: Math.min(l.grow(18, 1.15), wide * 0.115) * 1.05 }}>
                {title}
              </T>
              {lead ? <T tone="soft">{lead}</T> : null}
            </Arrive>
            <Arrive i={1} style={{ gap: 14 }}>
              {children}
            </Arrive>
            <View style={{ flexGrow: 1 }} />
            {foot ? <Stack gap={8}>{foot}</Stack> : null}
          </View>
        </ScrollView>
      </Room>
    </View>
  );
}

/** A white card on blue: what is inside stands on the page's own ground again. */
export function White({ children }: { children?: React.ReactNode }) {
  return (
    <OnGround value="page">
      <Card>{children}</Card>
    </OnGround>
  );
}
