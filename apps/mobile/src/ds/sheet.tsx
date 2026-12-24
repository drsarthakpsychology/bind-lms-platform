import * as React from "react";
import { FlatList, Modal, Pressable, ScrollView, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { curves, dur, springs } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { useKeyboardPad } from "./keyboard-pad";
import type { ScreenList } from "./screen";
import { T } from "./text";
import { WindowToast } from "./toast";
import { useWindow } from "./windows";

/** Close when pulled past this share of the sheet's height... */
const CLOSE_AT = 0.25;
/** ...or flicked down faster than 0.4px/ms (Vaul's numbers). */
const FLICK = 400;

/**
 * A bottom sheet for detail that would crowd the screen (today's quests, the
 * section list). Springs up from its own measured height (about 450ms, no
 * bounce) and slides away in 200ms; the scrim and the sheet move from one
 * value, so they always agree. Drag down on the grabber, or anywhere once the
 * content is scrolled to the top: the sheet follows the finger 1:1 on the UI
 * thread (rubber band upward), closes past 25% of its height or on a quick
 * flick, else springs back. Tapping outside or the back gesture closes it too.
 * Sized to its content, up to 85% of the screen, then it scrolls. With the
 * keyboard up, the sheet sits on top of it (useKeyboardPad). It is a window over
 * the app: the PIN screen goes above it (./windows.tsx) and it draws the toast.
 */
export function Sheet({ open, onClose, title, children, list, footer, testID }: { open: boolean; onClose: () => void; title?: string; children?: React.ReactNode; /** A long list under `children`, drawn a screen at a time. Build it with `screenList`. */ list?: ScreenList; /** Stays at the bottom while the rest scrolls: the Done of a long list. */ footer?: React.ReactNode; testID?: string }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [shown, setShown] = React.useState(false);
  // Mount as soon as it opens (state adjusted while rendering, not in an effect).
  // Not while the PIN screen is up: it waits, and opens after the PIN.
  const win = useWindow(open && shown);
  if (open && !shown && !win.hold) setShown(true);
  /** 0 = closed, 1 = open; the sheet's place and the scrim both come from it. */
  const p = useSharedValue(reduce && open ? 1 : 0);
  /** The sheet's measured height (0 until it has laid out). */
  const h = useSharedValue(0);
  // Plain state, changed only when it flips (not per scroll frame).
  const [atTop, setAtTop] = React.useState(true);
  const want = useSharedValue(open);
  // Edge to edge, the window may not shrink for the keyboard: lift the sheet above it.
  const { ref: kbRef, pad: kbPad, onLayout: kbLayout } = useKeyboardPad();

  const rise = React.useCallback(() => {
    p.set(reduce ? 1 : withSpring(1, springs.sheet));
  }, [p, reduce]);
  React.useEffect(() => {
    want.set(open);
    if (open) {
      // Rise now if the height is known; otherwise onLayout starts it.
      if (h.get() > 0 || reduce) rise();
      return;
    }
    if (reduce) {
      p.set(0);
      setTimeout(() => setShown(false), 0);
      return;
    }
    p.set(
      withTiming(0, { duration: dur.sheetOut, easing: curves.inOut }, (done) => {
        if (done) scheduleOnRN(setShown, false);
      }),
    );
    // The sheet is a window over the whole app: if its slide-away is cut short and never reports
    // the end, an invisible sheet would take every tap. It goes away just after the slide regardless.
    const t = setTimeout(() => setShown(false), dur.sheetOut + 80);
    return () => clearTimeout(t);
  }, [open, reduce, p, h, want, rise]);
  const onLayout = React.useCallback(
    (e: LayoutChangeEvent) => {
      const first = h.get() === 0;
      h.set(e.nativeEvent.layout.height);
      if (first && want.get()) rise();
    },
    [h, want, rise],
  );

  const panel = useAnimatedStyle(() => {
    const H = h.value || 2000;
    const v = p.value;
    // Above fully open, the sheet only gives a little (rubber band).
    return { opacity: h.value > 0 || reduce ? 1 : 0, transform: [{ translateY: v > 1 ? -(v - 1) * H * 0.2 : (1 - v) * H }] };
  });
  const scrim = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, p.value)) }));

  const close = React.useCallback(() => {
    onClose();
  }, [onClose]);
  const config = (enabled: boolean) => ({
    enabled,
    activeOffsetY: 8,
    failOffsetY: -8,
    onUpdate: (e: { translationY: number }) => {
      "worklet";
      const H = h.value || 1;
      p.value = 1 - e.translationY / H;
    },
    onDeactivate: (e: { translationY: number; velocityY: number }) => {
      "worklet";
      const H = h.value || 1;
      if (e.translationY > H * CLOSE_AT || (e.translationY > 0 && e.velocityY > FLICK)) scheduleOnRN(close);
      else p.value = withSpring(1, springs.snappy);
    },
  });
  // Closed (sliding away): no drag, so a touch cannot catch it mid-slide and leave it half open.
  const grabPan = usePanGesture(config(open));
  const bodyPan = usePanGesture(config(open && atTop));
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const top = e.nativeEvent.contentOffset.y <= 0;
    if (top !== atTop) setAtTop(top);
  };

  if (!shown) return null;
  const scrolling = { bounces: false, onScroll, scrollEventThrottle: 32 } as const;
  const foot = footer ? space[4] : insets.bottom + space[5];
  const head = (
    <>
      {title ? <T v="h2">{title}</T> : null}
      <View>{children}</View>
    </>
  );
  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View ref={kbRef} onLayout={kbLayout} pointerEvents={open ? "auto" : "none"} style={{ flex: 1, justifyContent: "flex-end", paddingBottom: kbPad }}>
        <Animated.View style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.scrim }, scrim]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={{ flex: 1 }} />
        </Animated.View>
        <GestureDetector gesture={bodyPan}>
          <Animated.View testID={testID} onLayout={onLayout} accessibilityViewIsModal accessibilityLabel={title} onAccessibilityEscape={onClose} style={[{ maxHeight: "85%", width: "100%", maxWidth: 640, alignSelf: "center", backgroundColor: c.raised, borderTopLeftRadius: 12, borderTopRightRadius: 12 }, panel]}>
            <GestureDetector gesture={grabPan}>
              {/* For a screen reader the grabber is a Close button (the scrim behind is hidden from it while the sheet is modal). */}
              <View testID={testID ? `${testID}-close` : undefined} accessible accessibilityRole="button" accessibilityLabel={title ? `Close ${title}` : "Close"} accessibilityActions={[{ name: "activate" }]} onAccessibilityAction={(e) => (e.nativeEvent.actionName === "activate" ? onClose() : undefined)} onAccessibilityTap={onClose} style={{ alignItems: "center", paddingTop: space[2], paddingBottom: space[3] }}>
                <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: c.fieldLine }} />
              </View>
            </GestureDetector>
            {list ? (
              <FlatList
                data={list.data as unknown[]}
                keyExtractor={list.keyOf}
                renderItem={({ item, index }) => list.render(item, index)}
                ListHeaderComponent={<View style={{ gap: space[3], paddingBottom: space[3] }}>{head}</View>}
                ListFooterComponent={list.after ? <>{list.after}</> : undefined}
                initialNumToRender={12}
                windowSize={7}
                {...scrolling}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingBottom: foot }}
              />
            ) : (
              <ScrollView {...scrolling} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingBottom: foot, gap: space[3] }}>
                {head}
              </ScrollView>
            )}
            {footer ? <View style={{ borderTopWidth: 1, borderColor: c.hairline, paddingHorizontal: layout.gutter, paddingTop: space[3], paddingBottom: insets.bottom + space[3] }}>{footer}</View> : null}
          </Animated.View>
        </GestureDetector>
        </View>
        <WindowToast id={win.id} />
      </GestureHandlerRootView>
    </Modal>
  );
}
