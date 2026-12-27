import { FlashList } from "@shopify/flash-list";
import { useIsFocused } from "expo-router";
import * as React from "react";
import { Platform, Pressable, RefreshControl, ScrollView, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSession } from "@/auth";
import { haptic } from "@/lib/haptics";
import { createStore } from "@/lib/store";
import { useViewingAsStudent } from "@/admin/viewing";
import { homeHref } from "@/nav/targets";
import { leaveGuard } from "@/next/nav/leave";
import { goBack, open, openTab } from "@/next/nav/open";
import { useBottomTold, useCovered, useKeyboardHeight } from "./host";
import { rowsTogether } from "./card";
import { Icon, type IconName } from "./icon";
import { Fade } from "./layout";
import { Room, useGround, useLook } from "./look";
import { Arrive } from "./motion";
import { Avatar } from "./steps";
import { T } from "./text";
import { barEdge, barHeight, font, gutter, OUT, radius, target } from "./tokens";
import { Press } from "./touch";
import { UndoBar } from "./undo-bar";
import { undoStore } from "@/next/undo";

/** Scrolling puts the keyboard away: under the finger on iPhone, at once on Android. */
export const CLOSE_KEYS = Platform.OS === "ios" ? "interactive" : "on-drag";
/** True inside one of the five first screens: the floating bar stands below. */
export const InTabs = React.createContext(false);

export type Reveal = (node: { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null) => void;
type PageInfo = { head: React.ReactNode; bottom: number; refresh?: React.ReactElement<React.ComponentProps<typeof RefreshControl>>; reveal: Reveal };
const PageContext = React.createContext<PageInfo | null>(null);
/** A panel lies above the page and scrolls its own fields. */
export const RevealContext = React.createContext<Reveal | null>(null);
/** For a field: bring me above the keyboard. */
export const useReveal = (): Reveal => {
  const page = React.useContext(PageContext);
  return React.useContext(RevealContext) ?? page?.reveal ?? nothing;
};
const nothing: Reveal = () => undefined;

/** A round 48 button with only a drawing on it. */
export function Round({ icon, label, onPress, dot, turn, testID, off, solid }: { icon: IconName; label: string; onPress?: () => void; dot?: boolean; turn?: number; testID?: string; off?: boolean; /** On its own white block. */ solid?: boolean }) {
  const { c } = useLook();
  const ground = useGround();
  return (
    <Press onPress={onPress} label={label} off={off} testID={testID} style={{ width: target, height: target, alignItems: "center", justifyContent: "center", borderRadius: radius, opacity: off ? 0.4 : 1, ...(solid ? { backgroundColor: c.card, boxShadow: c.shadow } : null) }}>
      <Icon name={icon} size="top" turn={turn} />
      {dot ? <View style={{ position: "absolute", right: 7, top: 7, width: 13, height: 13, borderRadius: 7, borderWidth: 2, borderColor: ground === "blue" ? c.blue : c.page, backgroundColor: ground === "blue" ? c.lime : dotColour(c.dark, c.blue, c.word) }} /> : null}
    </Press>
  );
}
const dotColour = (dark: boolean, blue: string, word: string) => (dark ? word : blue);

/** On every first page, at the top right: search, the bell, and for Kavya his photo, which opens More. */
export function FirstActions() {
  const me = useSession((s) => s.me);
  // While he looks around as a student his own places are not on the student's pages.
  const looking = useViewingAsStudent();
  const admin = !looking && (me?.role === "admin" || me?.role === "view_admin");
  const n = me?.unreadNotifications ?? 0;
  return (
    <>
      <Round icon="search" label="Search" onPress={() => open("/search")} testID="find" />
      <Round icon="bell" label={n ? `Notices, ${n} new` : "Notices"} dot={n > 0} onPress={() => open("/notifications")} testID="bell" />
      {admin ? (
        <Press onPress={() => open("/admin/more")} label="More" testID="more" style={{ width: target, alignItems: "center", justifyContent: "center" }}>
          <Avatar name={me?.name ?? "VIBHA"} photo={(me as { photoUrl?: string | null } | null)?.photoUrl} size={32} />
        </Press>
      ) : null}
    </>
  );
}

export type TitleBarProps = {
  title: string;
  over?: string;
  onOver?: () => void;
  under?: React.ReactNode;
  back?: boolean | string;
  side?: React.ReactNode;
  /** The words of the title are not a way to Today (a page of its own, such as Read a paper). */
  still?: boolean;
};
/** The title is in view, so Undo may take its place. A page that was scrolled down shows it above its foot instead. */
const TitleSlot = React.createContext(false);
/** Unseen, and never in the way of the Undo button that stands in its place. */
const HIDDEN = { position: "absolute", opacity: 0, pointerEvents: "none" } as const;
/** The title says what matters. A quick double tap on it goes to Today. */
export function TitleBar({ title, over, onOver, under, back, side, still }: TitleBarProps) {
  const me = useSession((s) => s.me);
  const useSlot = React.useContext(TitleSlot);
  const last = React.useRef(0);
  const looking = useViewingAsStudent();
  const home = looking ? "/home" : homeHref(me);
  const undo = undoStore.use((s) => s.list.length > 0) && useSlot;
  const tap = () => {
    const now = Date.now();
    if (now - last.current < 320) openTab(home);
    last.current = now;
  };
  return (
    <View style={{ gap: 2, marginBottom: under ? 12 : 6 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, minHeight: target }}>
        {back ? (
          <View style={{ marginLeft: -12, alignSelf: "flex-start" }}>
            <Round icon="back" label="Back" onPress={() => leaveGuard.ask() || goBack(typeof back === "string" ? back : home)} testID="back" />
          </View>
        ) : null}
        {/* 8 above and below: a title of two lines begins beside the arrow and never stands on the first card. */}
        <View style={{ flex: 1, minWidth: 0, paddingTop: undo || over ? 0 : 8, paddingBottom: undo ? 0 : 8 }}>
          {undo ? <UndoBar /> : null}
          {over && !undo ? (
            onOver ? (
              <Press onPress={onOver} label={`${over}. Change`} testID="title-over" style={{ flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", minHeight: target, marginTop: -4, marginBottom: -8, zIndex: 1 }}>
                <T v="lead" tone="word">
                  {over}
                </T>
                <Icon name="down" size="small" tone="word" />
              </Press>
            ) : (
              <T v="lead" tone="soft">
                {over}
              </T>
            )
          ) : null}
          <Pressable accessible={false} onPress={still ? undefined : tap} style={[undo ? HIDDEN : null, Platform.OS === "web" ? ({ cursor: "default" } as object) : null]}>
            <T v="h1" testID="title" accessibilityRole="header" accessibilityActions={still ? undefined : [{ name: "magicTap", label: "Go to Today" }]} onAccessibilityAction={() => openTab(home)}>
              {title}
            </T>
          </Pressable>
        </View>
        {side ? <View style={{ flexDirection: "row", marginRight: -10, alignSelf: "flex-start" }}>{side}</View> : null}
      </View>
      {under ? typeof under === "string" ? <T tone="soft">{under}</T> : under : null}
    </View>
  );
}

/** Pull down: the highlighter draws its stroke under the title until the new list is here. */
function Stroke({ on }: { on: boolean }) {
  const { c, calm } = useLook();
  const v = useSharedValue(0);
  React.useEffect(() => {
    v.set(on ? (calm ? 1 : withRepeat(withTiming(1, { duration: 700, easing: OUT }), -1, false)) : withTiming(0, { duration: 160 }));
  }, [on, calm, v]);
  const s = useAnimatedStyle(() => ({ opacity: on ? 1 : 0, transform: [{ scaleX: v.value }] }));
  return (
    <View style={{ height: on ? 14 : 0, justifyContent: "center" }}>
      <Animated.View style={[{ height: 8, borderRadius: 3, backgroundColor: c.hi, transformOrigin: "left" }, s]} />
    </View>
  );
}

/** One thing that is not finished and stands above the bar on all five first pages: "4 left". Null takes it away. */
export const stripStore = createStore<{ on: { text: string; to: string; icon?: IconName } | null }>({ on: null });
function Strip() {
  const on = stripStore.use((s) => s.on);
  const l = useLook();
  if (!on) return null;
  return (
    <View style={{ borderRadius: radius, backgroundColor: l.c.tint }}>
      <Press onPress={() => open(on.to)} label={`${on.text}. Go on`} testID="strip" style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14 }}>
        <Icon name={on.icon ?? "list"} tone="word" size="small" />
        <T v="bold" tone="word" flex>
          {on.text}
        </T>
        <Icon name="next" tone="word" size="small" />
      </Press>
    </View>
  );
}

export type ScreenProps = TitleBarProps & {
  children?: React.ReactNode;
  dock?: React.ReactNode;
  strip?: React.ReactNode;
  onRefresh?: () => unknown;
  aside?: React.ReactNode;
  list?: React.ReactElement;
  scroll?: boolean;
  gap?: number;
  /** Parts that stay at the top while the page scrolls (jump words of a long page). */
  top?: React.ReactNode;
  /** No title row: the page draws its own (a medicine, a round). */
  bare?: boolean;
  testID?: string;
  onScroll?: (y: number) => void;
  scrollRef?: React.Ref<React.ComponentRef<typeof ScrollView>>;
};

/** Every page of the app. */
export function Screen({ children, dock, strip, onRefresh, aside, list, scroll = true, gap = 12, top, bare, testID, onScroll, scrollRef, ...bar }: ScreenProps) {
  const l = useLook();
  const { c, tablet, width } = l;
  const insets = useSafeAreaInsets();
  const inTabs = React.useContext(InTabs);
  const front = useIsFocused();
  const covered = useCovered();
  const [busy, setBusy] = React.useState(false);
  const [foot, setFoot] = React.useState(0);
  const inner = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  React.useImperativeHandle(scrollRef, () => inner.current as React.ComponentRef<typeof ScrollView>, []);
  const y = React.useRef(0);
  const [down, setDown] = React.useState(false);
  const undoing = undoStore.use((s) => s.list.length > 0) && front;
  const inTitle = !bare && !down && !list;
  const moved = (now: number) => {
    y.current = now;
    // Only when the title goes out of sight or comes back, never for every step of the scroll.
    const is = now > 36;
    if (is !== down) setDown(is);
    onScroll?.(now);
  };
  const kb = useKeyboardHeight();

  const under = inTabs ? barHeight + barEdge + Math.max(0, insets.bottom - 4) : 0;
  const undoFoot = undoing && !inTitle;
  const left = stripStore.use((s) => !!s.on) && inTabs;
  const hasFoot = !!dock || !!strip || undoFoot || left;
  const bottom = under + (hasFoot ? foot : 0);
  useBottomTold(bottom || insets.bottom, front);

  const refresh = onRefresh
    ? async () => {
        setBusy(true);
        const quick = new Promise((r) => setTimeout(r, 500));
        try {
          await Promise.all([Promise.resolve(onRefresh()), quick]);
        } catch {
          /* the part that failed says so itself */
        }
        setBusy(false);
      }
    : undefined;
  const control = refresh ? <RefreshControl refreshing={busy && Platform.OS !== "web"} onRefresh={() => void refresh()} colors={[c.word]} tintColor={c.word} progressBackgroundColor={c.card} /> : undefined;

  const reveal = React.useCallback<Reveal>(
    (node) => {
      node?.measureInWindow((_x, top0, _w, h) => {
        // The fixed button stands on the keyboard: the field must come above it too. Its first line stays in view.
        const free = l.height - Math.max(kb.get(), Platform.OS === "web" ? 0 : 260) - (hasFoot ? foot : 0) - 24;
        const over = Math.min(top0 + h - free, top0 - insets.top - 40);
        if (over > 0) inner.current?.scrollTo({ y: y.current + over, animated: true });
      });
    },
    [kb, l.height, hasFoot, foot, insets.top],
  );

  const pad = tablet ? 32 : gutter;
  const head = bare ? null : (
    <>
      <TitleSlot.Provider value={inTitle}>
        <TitleBar {...bar} side={inTabs && !bar.back ? <>{bar.side}<FirstActions /></> : bar.side} />
      </TitleSlot.Provider>
      <Stroke on={busy} />
    </>
  );
  const info: PageInfo = { head, bottom: bottom + 24 + (inTabs || dock ? 0 : insets.bottom), refresh: control, reveal };
  const parts = gap === 12 ? rowsTogether(children) : React.Children.toArray(children).filter(Boolean);
  const body = parts.map((p, i) => (
    <Arrive key={(p as { key?: string }).key ?? i} i={i}>
      {p}
    </Arrive>
  ));
  const spacer = useAnimatedStyle(() => ({ height: Math.max(0, kb.value - (inTabs ? under : 0)) }));
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(0, kb.value - (kb.value > 0 ? under + insets.bottom : 0)) }] }));
  const paneGap = 32;
  const half = aside && tablet ? ((width - 2 * pad - paneGap) * 1.15) / 2.15 : width - 2 * pad;

  return (
    <View testID={testID} style={{ flex: 1, backgroundColor: c.page }} accessibilityElementsHidden={covered} importantForAccessibility={covered ? "no-hide-descendants" : "auto"}>
      <PageContext.Provider value={info}>
        <Room width={half}>
          <View style={{ height: insets.top, backgroundColor: c.page, zIndex: 2 }} />
          {top ? <View style={{ paddingHorizontal: pad, backgroundColor: c.page, zIndex: 2 }}>{top}</View> : null}
          {list ? (
            <View style={{ flex: 1 }}>{list}</View>
          ) : scroll ? (
            <ScrollView
              ref={inner}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingTop: top ? 4 : tablet ? 22 : 10, paddingHorizontal: pad, paddingBottom: info.bottom, gap: 0 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={CLOSE_KEYS}
              refreshControl={control}
              scrollEventThrottle={64}
              onScroll={(e) => moved(e.nativeEvent.contentOffset.y)}
            >
              {head}
              {aside && tablet ? (
                <View style={{ flexDirection: "row", gap: paneGap, alignItems: "flex-start" }}>
                  <View style={{ flex: 1.15, gap }}>{body}</View>
                  <View style={{ flex: 1, gap }}>
                    <Room width={width - 2 * pad - paneGap - half}>{aside}</Room>
                  </View>
                </View>
              ) : (
                <View style={{ gap }}>
                  {body}
                  {aside ? <Arrive i={parts.length}>{aside}</Arrive> : null}
                </View>
              )}
              <Animated.View style={spacer} />
            </ScrollView>
          ) : (
            <View style={{ flex: 1, paddingTop: 10, paddingHorizontal: pad, paddingBottom: info.bottom }}>
              {head}
              <View style={{ flex: 1, gap }}>{children}</View>
            </View>
          )}
          {hasFoot ? (
            <Animated.View pointerEvents="box-none" style={[{ position: "absolute", left: 0, right: 0, bottom: under }, lift]} onLayout={(e) => setFoot((was) => footHeight(e.nativeEvent.layout.height, was))}>
              <Fade height={14} colour={c.page} />
              <View style={{ backgroundColor: c.page, paddingHorizontal: pad, paddingBottom: inTabs ? 8 : 16 + insets.bottom, gap: 8 }}>
                {undoFoot ? <UndoBar /> : null}
                {strip ?? (left ? <Strip /> : null)}
                {dock ? <View style={tablet ? { width: 420, alignSelf: "flex-end" } : null}>{dock}</View> : null}
              </View>
            </Animated.View>
          ) : null}
        </Room>
      </PageContext.Provider>
    </View>
  );
}

/** A page under another one measures 0. Taken as its height, the page became shorter and Back came to a higher place. */
export const footHeight = (now: number, was: number): number => Math.round(now) || was;

/**
 * A long list that lay under another page measures its rows anew, and stood higher than before for that. It goes back
 * to where he left it.
 */
function usePlace(to: (offset: number) => void) {
  const front = useIsFocused();
  const now = React.useRef(0);
  const kept = React.useRef<number | null>(null);
  const move = React.useRef(to);
  React.useEffect(() => {
    move.current = to;
  });
  React.useEffect(() => {
    if (!front) return;
    const back = kept.current;
    kept.current = null;
    const go = () => {
      if (back !== null && Math.abs(now.current - back) > 4) move.current(back);
    };
    const wait = back === null ? undefined : setTimeout(go, 60);
    return () => {
      if (wait) clearTimeout(wait);
      kept.current = now.current;
    };
  }, [front]);
  return (offset: number) => void (now.current = offset);
}

export type RowsProps<I> = {
  data: readonly I[];
  keyOf: (item: I) => string;
  row: (item: I, i: number) => React.ReactElement;
  head?: React.ReactNode;
  empty?: React.ReactNode;
  /** A last thing below the list. */
  foot?: React.ReactNode;
  /** A small title above each group of rows that follow each other. */
  group?: (item: I) => string;
  onEnd?: () => void;
  gap?: number;
  /** The first letter of a row. With it a rail of letters stands at the right side of a long list (40 or more). */
  letter?: (item: I) => string;
};
/** A list that can hold 200 people. Give it to `Screen` as `list`. Rows do not arrive one by one: a list only scrolls. */
export function Rows<I>({ data, keyOf, row, head, empty, foot, group, onEnd, gap = 8, letter }: RowsProps<I>) {
  const page = React.useContext(PageContext);
  const { tablet, height } = useLook();
  const pad = tablet ? 32 : gutter;
  const ref = React.useRef<React.ComponentRef<typeof FlashList<I>>>(null);
  const scrolled = usePlace((offset) => ref.current?.scrollToOffset({ offset, animated: false }));
  const letters = React.useMemo(() => {
    if (!letter || data.length < 40) return null;
    const seen = new Map<string, number>();
    data.forEach((d, i) => {
      const l = letter(d).charAt(0).toUpperCase();
      if (l && !seen.has(l)) seen.set(l, i);
    });
    return seen.size > 3 ? [...seen] : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the way to the letter does not change with a new drawing
  }, [data]);
  const list = (
    <FlashList
      ref={ref}
      data={data as I[]}
      keyExtractor={keyOf}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={CLOSE_KEYS}
      refreshControl={page?.refresh}
      onEndReached={onEnd}
      onScroll={(e) => scrolled(e.nativeEvent.contentOffset.y)}
      scrollEventThrottle={64}
      contentContainerStyle={{ paddingTop: tablet ? 22 : 10, paddingHorizontal: pad, paddingBottom: page?.bottom ?? 24 }}
      ListHeaderComponent={
        <View style={{ gap: 12, paddingBottom: 12 }}>
          {/* The first thing of a list stands where the first card of any other page stands. */}
          <View style={{ marginBottom: -12 }}>{page?.head}</View>
          {head}
        </View>
      }
      ListFooterComponent={foot ? <View style={{ gap: 12, paddingTop: 12 }}>{foot}</View> : null}
      ListEmptyComponent={empty ? <>{empty}</> : null}
      renderItem={({ item, index }) => {
        // A list that just became shorter (a search) can ask once more for a place that is gone.
        if (item === undefined || item === null) return null;
        const before = data[index - 1];
        const g = group?.(item);
        const first = g !== undefined && (index === 0 || before === undefined || group?.(before) !== g);
        return (
          <View style={{ paddingBottom: gap }}>
            {first ? (
              <T v="label" style={{ marginTop: index ? 12 : 0, marginBottom: 6 }}>
                {g}
              </T>
            ) : null}
            {row(item, index)}
          </View>
        );
      }}
    />
  );
  if (!letters) return list;
  return (
    <View style={{ flex: 1 }}>
      {list}
      <LetterRail letters={letters} height={height - (page?.bottom ?? 0) - 230} bottom={page?.bottom ?? 0} onLetter={(i) => ref.current?.scrollToIndex({ index: i, animated: false, viewOffset: 8 })} />
    </View>
  );
}

/** A to Z at the side of a long list: press a letter or slide along it. */
function LetterRail({ letters, height, bottom, onLetter }: { letters: [string, number][]; height: number; bottom: number; onLetter: (i: number) => void }) {
  const { c } = useLook();
  const [on, setOn] = React.useState<string | null>(null);
  const step = Math.min(22, Math.max(12, height / letters.length));
  const at = (y: number) => {
    const l = letters[Math.max(0, Math.min(letters.length - 1, Math.floor(y / step)))];
    if (!l || l[0] === on) return;
    setOn(l[0]);
    haptic.select();
    onLetter(l[1]);
  };
  return (
    <View
      // The same people can be found with the search and by scrolling: a screen reader does not need 26 more stops.
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      aria-hidden
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => at(e.nativeEvent.locationY)}
      onResponderMove={(e) => at(e.nativeEvent.locationY)}
      onResponderRelease={() => setOn(null)}
      style={{ position: "absolute", right: 0, bottom: bottom + 8, width: 26, height: step * letters.length }}
    >
      {letters.map(([l]) => (
        <View key={l} pointerEvents="none" style={{ height: step, alignItems: "center", justifyContent: "center" }}>
          <T style={{ fontFamily: font.narrowBold, fontSize: 12, lineHeight: 14, color: l === on ? c.ink : c.word }}>{l}</T>
        </View>
      ))}
      {on ? (
        <View pointerEvents="none" style={{ position: "absolute", right: 34, top: Math.max(0, letters.findIndex((x) => x[0] === on) * step - 20), width: 52, height: 52, borderRadius: radius, backgroundColor: c.blue, alignItems: "center", justifyContent: "center" }}>
          <T v="num" tone="white">
            {on}
          </T>
        </View>
      ) : null}
    </View>
  );
}
