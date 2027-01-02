import { momentWords } from "@/lib/times";
import type { UseQueryResult } from "@tanstack/react-query";
import * as React from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ApiFailure, isClosed, messageOf } from "@/api/errors";
import { tryNow, useOffline, waitsForInternet } from "@/api/online";
import { toast, toastStore } from "@/lib/toast";
import { Button, Quiet } from "./button";
import { Card, Facts, lifted, rowsTogether, type Fact } from "./card";
import { Grain } from "./grain";
import { Above, useBottom, useKeyboardHeight } from "./host";
import { Icon, Soch, type IconName, type Pose } from "./icon";
import { OnGround, Room, useLook, useRoom } from "./look";
import { Arrive, Burst, useShown } from "./motion";
import { useBack } from "./back";
import { T, type Tone } from "./text";
import { font, gutter, OUT, radius } from "./tokens";
import { Press } from "./touch";

/** One short line that goes away by itself. For what can be taken back use `later` (src/next/undo.ts). */
export const say = (text: string, ms?: number): void => toast.show(text, ms);

/** The short lines of `say`, above whatever stands at the bottom. Mounted once in the frame. */
export function SayHost() {
  const l = useLook();
  const { c } = l;
  const { id, text, action } = toastStore.use((s) => s);
  const bottom = useBottom();
  const [last, setLast] = React.useState({ id, text: "" as string });
  if (text && (last.id !== id || last.text !== text)) setLast({ id, text });
  const { shown, v } = useShown(!!text, 200, 160);
  const kb = useKeyboardHeight();
  // While typing it stands above the keyboard, not behind it.
  const s = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: (1 - v.value) * 12 - kb.value }] }));
  // Android reads a live region by itself; an iPhone has to be told.
  React.useEffect(() => {
    if (text && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(text);
  }, [id, text]);
  if (!shown) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: gutter, right: gutter, bottom: bottom + 10, zIndex: 60, alignItems: "center" }}>
      <Animated.View testID="say" accessibilityLiveRegion="polite" accessibilityRole="alert" pointerEvents={action ? "auto" : "none"} style={[{ maxWidth: 480, width: "100%", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.strip, borderRadius: radius, paddingVertical: action ? 2 : 12, paddingLeft: 16, paddingRight: action ? 2 : 16, boxShadow: "0px 8px 30px rgba(0,0,0,0.3)" }, s]}>
        <T v="lead" flex style={{ color: c.onStrip }}>
          {last.text}
        </T>
        {action ? (
          <Press
            onPress={() => {
              toast.hide();
              action.onPress();
            }}
            label={action.label}
            testID="say-action"
            style={{ paddingHorizontal: 14, justifyContent: "center" }}
          >
            <T v="bold" style={{ color: c.onStrip, textDecorationLine: "underline" }}>
              {action.label}
            </T>
          </Press>
        ) : null}
      </Animated.View>
    </View>
  );
}

export type NoticeTone = "good" | "careful" | "problem" | "word";
const SIGN: Record<NoticeTone, IconName> = { good: "check", careful: "late", problem: "warn", word: "info" };
/** A line that stays in the page until its reason is gone. */
export function Notice({ children, tone = "word", icon, onPress, word, testID }: { children: string; tone?: NoticeTone; icon?: IconName; onPress?: () => void; /** The button's word. */ word?: string; testID?: string }) {
  const l = useLook();
  const { c } = l;
  const back = { good: c.leafbg, careful: c.amberbg, problem: c.brickbg, word: c.tint }[tone];
  const t: Tone = tone;
  const room = useRoom();
  // Large words: the button's word goes below the sentence, or it would leave the page at the side.
  const under = !!onPress && !!word && room < (word.length * 0.6 + 10) * l.rem;
  const button = word ? (
    <T v="bold" tone={t} style={{ textDecorationLine: "underline" }}>
      {word}
    </T>
  ) : null;
  const body = (
    <View style={{ flexDirection: "row", alignItems: under ? "flex-start" : "center", gap: 10, minHeight: 48, paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius, backgroundColor: back }}>
      <Icon name={icon ?? SIGN[tone]} tone={t} />
      {under ? (
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <T v="lead" tone="ink">
            {children}
          </T>
          {button}
        </View>
      ) : (
        <T v="lead" flex tone="ink">
          {children}
        </T>
      )}
      {onPress && !under ? (button ?? <Icon name="next" tone={t} size="small" />) : null}
    </View>
  );
  return onPress ? (
    <Press onPress={onPress} label={word ? `${children} ${word}` : children} testID={testID}>
      {body}
    </Press>
  ) : (
    <View testID={testID} accessibilityLiveRegion="polite">
      {body}
    </View>
  );
}

/** On a thing that has not left the phone yet. */
export function Waiting({ children = "Not sent yet" }: { children?: string }) {
  const { c } = useLook();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 3, paddingHorizontal: 7, borderRadius: 5, borderWidth: 1.5, borderStyle: "dashed", borderColor: c.amber }}>
      <Icon name="offline" tone="careful" size="small" />
      <T v="small" tone="careful" style={{ fontFamily: font.bold }}>
        {children}
      </T>
    </View>
  );
}

const clock = momentWords;
/** How old saved content is. Says so only when it matters: without internet, or after some minutes. */
export function Updated({ at, always }: { at: number; always?: boolean }) {
  const offline = useOffline();
  const [now] = React.useState(() => Date.now());
  if (!at) return null;
  if (offline) return <T v="small">{`No internet. You see what was there at ${clock(at)}.`}</T>;
  return always || now - at > 5 * 60_000 ? <T v="small">{`Updated ${clock(at)}`}</T> : null;
}

/** Nothing here yet: what will come, and one step. */
export function Empty({ title, children, button, icon, onPress, pose = "rest", testID = "empty" }: { title: string; children?: string; button?: string; icon?: IconName; onPress?: () => unknown; pose?: Pose | null; testID?: string }) {
  const { fit } = useLook();
  return (
    <Card testID={testID} gap={10}>
      {pose ? <Soch pose={pose} width={fit === "tight" ? 96 : 130} /> : null}
      <T v="h2">{title}</T>
      {children ? <T tone="soft">{children}</T> : null}
      {button ? (
        <View style={{ marginTop: 4 }}>
          <Button icon={icon} onPress={onPress} soft testID={`${testID}-button`}>
            {button}
          </Button>
        </View>
      ) : null}
    </Card>
  );
}

/** Could not load. Nothing is lost. Try again. */
export function ErrorBox({ what = "this", onRetry, error, testID = "error" }: { what?: string; onRetry?: () => unknown; error?: unknown; testID?: string }) {
  const closed = isClosed(error);
  // Deleted or gone: trying again brings nothing.
  const gone = error instanceof ApiFailure && error.code === "not_found";
  const own = error instanceof ApiFailure && error.code !== "network" && error.code !== "server_error" ? messageOf(error) : null;
  return (
    <Card testID={testID} gap={10}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <Icon name={closed ? "lock" : gone ? "info" : "warn"} tone={closed || gone ? "soft" : "problem"} />
        <View style={{ flex: 1, gap: 3 }} accessibilityLiveRegion="polite">
          <T v="bold">{closed ? "Not open for you" : gone ? "This is not here any more" : `Could not load ${what}`}</T>
          <T tone="soft">{gone && (!own || /^not found\.?$/i.test(own)) ? "It was deleted, or it is finished." : (own ?? "Nothing is lost.")}</T>
        </View>
      </View>
      {onRetry && !closed && !gone ? (
        <Quiet icon="refresh" onPress={() => void onRetry()} testID="retry">
          Try again
        </Quiet>
      ) : null}
    </Card>
  );
}

export type Bone = "rows" | "card" | "blue" | "text" | "grid";
/** The shapes of what is coming, in its own size, so nothing jumps when it is here. */
export function Skeleton({ kind = "rows", n = 4 }: { kind?: Bone; n?: number }) {
  const l = useLook();
  const { c, calm } = l;
  const v = useSharedValue(1);
  React.useEffect(() => {
    if (calm) return;
    v.set(withRepeat(withTiming(0.55, { duration: 800, easing: OUT }), -1, true));
    return () => cancelAnimation(v);
  }, [calm, v]);
  const s = useAnimatedStyle(() => ({ opacity: v.value }));
  const bar = (w: `${number}%`, h = l.rem * 0.8) => <View style={{ width: w, height: h, borderRadius: 4, backgroundColor: c.rest }} />;
  const row = (i: number) => (
    <View key={i} style={[{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: l.grow(44, 1), paddingHorizontal: gutter, paddingVertical: 8, borderRadius: radius, backgroundColor: c.card }, lifted(l)]}>
      <View style={{ width: 26, height: 26, borderRadius: 5, backgroundColor: c.rest }} />
      <View style={{ flex: 1, gap: l.rem * 0.45 }}>
        {bar(`${46 + ((i * 17) % 30)}%`)}
        {bar(`${62 + ((i * 11) % 26)}%`, l.rem * 0.7)}
      </View>
    </View>
  );
  const body = {
    rows: () => Array.from({ length: n }, (_, i) => row(i)),
    card: () => (
      <View style={[{ padding: gutter, gap: 12, borderRadius: radius, backgroundColor: c.card }, lifted(l)]}>
        {bar("48%", l.rem)}
        {bar("92%")}
        {bar("76%")}
      </View>
    ),
    blue: () => <View style={{ height: Math.min(400, l.height * 0.5), borderRadius: radius, backgroundColor: l.dark ? "#1a2358" : "#dfe3fb" }} />,
    text: () => <View style={{ gap: l.rem * 0.8 }}>{["96%", "88%", "93%", "61%", "95%", "84%"].map((w, i) => <React.Fragment key={i}>{bar(w as `${number}%`, l.rem * 0.9)}</React.Fragment>)}</View>,
    grid: () => (
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {Array.from({ length: n }, (_, i) => (
          <View key={i} style={[{ width: "48%", height: 76, borderRadius: radius, backgroundColor: c.card }, lifted(l)]} />
        ))}
      </View>
    ),
  }[kind]();
  return (
    <Animated.View testID="skeleton" accessible accessibilityRole="progressbar" accessibilityLabel="Loading" style={[{ gap: 8 }, s]}>
      {body}
    </Animated.View>
  );
}

/** The seconds something has been loading, in three steps: nothing said, "Still loading.", "Try again". */
function useLate(on: boolean): 0 | 3 | 10 {
  const [late, setLate] = React.useState<0 | 3 | 10>(0);
  React.useEffect(() => {
    if (!on) return;
    const a = setTimeout(() => setLate(3), 3000);
    const b = setTimeout(() => setLate(10), 10_000);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
      setLate(0);
    };
  }, [on]);
  return late;
}

export type LoadProps<D> = { q: UseQueryResult<D>; skeleton?: Bone | React.ReactElement; what?: string; n?: number; /** Shown when `isEmpty` says so, or the list is empty. */ empty?: React.ReactNode; isEmpty?: (d: D) => boolean; children: (data: D) => React.ReactNode };
/**
 * Anything that comes from the server, in the right order: what was saved first, with its age; else shapes, then
 * "Still loading.", then "Try again"; the fault in words; and without internet that it opens by itself later.
 */
export function Load<D>({ q, skeleton = "rows", what = "this", n, empty, isEmpty, children }: LoadProps<D>) {
  const waits = waitsForInternet(q);
  const loading = q.data === undefined && !q.isError && !waits;
  const late = useLate(loading);
  // Saved content is simply there; only what came after a wait arrives.
  const [waited] = React.useState(() => q.data === undefined);
  if (q.data !== undefined) {
    const none = empty !== undefined && (isEmpty ? isEmpty(q.data) : Array.isArray(q.data) && q.data.length === 0);
    return (
      <Arrive off={!waited} style={{ gap: 12 }}>
        {q.isError ? <Notice tone="careful" onPress={() => void q.refetch()} word="Try again">{`This is from ${clock(q.dataUpdatedAt)}. The newest did not load.`}</Notice> : <Updated at={q.dataUpdatedAt} />}
        {none ? empty : rowsTogether(children(q.data))}
      </Arrive>
    );
  }
  if (waits)
    return (
      <Empty title="This opens when you are back online" button="Try now" onPress={() => tryNow(q.refetch)} testID="offline-empty">
        What you opened before is saved on this phone.
      </Empty>
    );
  if (q.isError) return <ErrorBox what={what} error={q.error} onRetry={() => q.refetch()} />;
  return (
    <View style={{ gap: 12 }}>
      {typeof skeleton === "string" ? <Skeleton kind={skeleton as Bone} n={n} /> : skeleton}
      {late === 3 ? (
        <T tone="soft" accessibilityLiveRegion="polite">
          Still loading.
        </T>
      ) : late === 10 ? (
        <Notice tone="careful" onPress={() => void q.refetch()} word="Try again">
          This is slow today.
        </Notice>
      ) : null}
    </View>
  );
}

/** The full page after a big step: no doubt is left. */
export function Won({ open, title, facts, children, button = "Done", onClose, burst = true }: { open: boolean; title: string; facts?: (Fact | null | false)[]; children?: React.ReactNode; button?: string; onClose: () => void; burst?: boolean }) {
  const { shown, v } = useShown(open, 320, 180);
  useBack(open, onClose);
  if (!shown) return null;
  return (
    <Above>
      <WonPage {...{ title, facts, children, button, onClose, burst, v }} />
    </Above>
  );
}
function WonPage({ title, facts, children, button, onClose, burst, v }: { title: string; facts?: (Fact | null | false)[]; children?: React.ReactNode; button: string; onClose: () => void; burst: boolean; v: ReturnType<typeof useShown>["v"] }) {
  const l = useLook();
  const insets = useSafeAreaInsets();
  const [fire, setFire] = React.useState(0);
  React.useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setFire(1), 420);
    return () => clearTimeout(t);
  }, [burst]);
  const s = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 1.6), transform: l.calm ? [] : [{ translateY: (1 - v.value) * 90 }] }));
  const wide = Math.min(560, l.width - 40);
  const size = Math.min(l.grow(20, 2), l.width * 0.134);
  return (
    <Animated.View testID="won" accessibilityViewIsModal style={[{ flex: 1, backgroundColor: l.c.blue }, s]}>
      <Grain />
      <OnGround value="blue">
        <Room width={wide}>
          <View style={{ flex: 1, paddingTop: insets.top + 28, paddingBottom: insets.bottom + 16, width: wide, alignSelf: "center", justifyContent: "space-between", gap: 20 }}>
            <View style={{ gap: 22, flexShrink: 1 }}>
              <T v="display" style={{ fontSize: size, lineHeight: size * 0.98 }}>
                {title}
              </T>
              <View>
                {children}
                <Burst fire={fire} />
              </View>
              {facts ? <Facts items={facts} /> : null}
            </View>
            <Button onPress={onClose} testID="won-done">
              {button}
            </Button>
          </View>
        </Room>
      </OnGround>
    </Animated.View>
  );
}
