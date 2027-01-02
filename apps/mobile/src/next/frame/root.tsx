import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useFonts } from "expo-font";
import { Stack, router, useNavigationContainerRef, usePathname, useSegments, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useTestMode } from "@/admin/test-side";
import { useViewingAsStudent, viewAsStore } from "@/admin/viewing";
import { onRestored } from "@/api/lifecycle";
import { noteRouteChange } from "@/api/prefetch";
import { dropCachedAnswers, persistOptions, queryClient, useConfig } from "@/api/queries";
import { session, useSession } from "@/auth";
import { useGuard, useOpening, useSessionBoot } from "@/lib/boot";
import { crumb } from "@/lib/breadcrumb";
import { crashStore, describe, installCrashHandlers, type Crash } from "@/lib/crash-net";
import { applyMockFromUrl } from "@/lib/dev";
import { setCaptureBlock, useScreenshotRule } from "@/lib/screenshots";
import "@/lib/sign-out-clean";
import { soundPlace } from "@/lib/sound";
import { sweepFiles } from "@/lecture/held-files";
import { AboveHost, AskHost, GrowHost, KeyboardRoot, LookProvider, SayHost, useLook } from "@/next/kit";
import { useShown } from "@/next/kit/motion";
import { homeHref } from "@/nav/targets";
import { noticeHref } from "@/next/nav/links";
import { backFromLink, giveNav } from "@/next/nav/open";
import { useLookEnds } from "@/next/nav/side";
import { useGates } from "@/next/gates";
import { loadLookChoice } from "@/next/settings/look-choice";
import { usePreview } from "@/next/preview";
import { installUndo } from "@/next/undo";
import { usePushRouting } from "@/push";
import "./ahead";
import "./late-no";
import { coverStore } from "./covered";
import { CrashPage } from "./crash-page";
import { PageStack } from "./stack";
import { mustStore } from "./must";
import { MustChoose } from "./must-choose";
import { useNoticeRefresh } from "./notices";
import { TopLines } from "./top-lines";

installCrashHandlers();
setCaptureBlock("app", true);
void crumb.load();
void SplashScreen.preventAutoHideAsync().catch(() => undefined);
applyMockFromUrl();
installUndo();
void loadLookChoice();
sweepFiles();
// A constant at build time: a live build leaves the invented people out.
// eslint-disable-next-line @typescript-eslint/no-require-imports
if (process.env.EXPO_PUBLIC_API_MODE === "mock") require("@/next/mock/all");

const FONTS = {
  "VArchivo-Text": require("../../../assets/fonts/next/VArchivo-Text.ttf"),
  "VArchivo-Medium": require("../../../assets/fonts/next/VArchivo-Medium.ttf"),
  "VArchivo-Bold": require("../../../assets/fonts/next/VArchivo-Bold.ttf"),
  "VArchivo-Narrow": require("../../../assets/fonts/next/VArchivo-Narrow.ttf"),
  "VArchivo-NarrowBold": require("../../../assets/fonts/next/VArchivo-NarrowBold.ttf"),
  "VArchivo-Number": require("../../../assets/fonts/next/VArchivo-Number.ttf"),
  "VArchivo-Stamp": require("../../../assets/fonts/next/VArchivo-Stamp.ttf"),
  "VBricolage-Title": require("../../../assets/fonts/next/VBricolage-Title.ttf"),
  "VBricolage-Display": require("../../../assets/fonts/next/VBricolage-Display.ttf"),
  "VLiterata-Text": require("../../../assets/fonts/next/VLiterata-Text.ttf"),
  "VLiterata-Bold": require("../../../assets/fonts/next/VLiterata-Bold.ttf"),
  "VLiterata-Italic": require("../../../assets/fonts/next/VLiterata-Italic.ttf"),
  "Archivo-Wordmark": require("../../../assets/fonts/Archivo-Wordmark.ttf"),
};

/** Follows every navigation without drawing anything again. */
function Watch({ onTop }: { onTop: (top: string | undefined) => void }): null {
  useGuard(true);
  const segments = useSegments();
  const path = usePathname();
  const top = segments[0] as string | undefined;
  React.useEffect(() => {
    crumb.screen(path || `/${segments.join("/")}`);
    soundPlace(path);
    noteRouteChange();
  }, [path, segments]);
  React.useEffect(() => onTop(top), [top, onTop]);
  const nav = useNavigationContainerRef();
  React.useEffect(() => {
    giveNav(nav as unknown as Parameters<typeof giveNav>[0]);
    return () => giveNav(null);
  }, [nav]);
  useLookEnds(top);
  // Android's Back on a page that a notice or a link opened alone: to the page it belongs to, not out of the app.
  const at = React.useRef(path);
  React.useEffect(() => {
    at.current = path;
  }, [path]);
  React.useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      const s = session.store.get();
      return s.phase === "ready" && backFromLink(at.current, viewAsStore.get().on ? "/home" : homeHref(s.me));
    });
    return () => sub.remove();
  }, []);
  const must = mustStore.use((s) => s);
  const open = useSession((s) => s.phase) === "ready";
  React.useEffect(() => {
    if (open && must.to && path !== must.to && top !== "(admin)" && top !== "(visitor)" && !must.free.includes(path)) router.replace(must.to);
  }, [must, path, top, open]);
  return null;
}

const Pages = React.memo(function Pages() {
  return (
    <PageStack>
      <Stack.Screen name="index" options={{ animation: "none" }} />
      <Stack.Screen name="(visitor)" options={{ animation: "fade" }} />
      <Stack.Screen name="(student)" options={{ animation: "none" }} />
      <Stack.Screen name="(lecture)" options={{ animation: "none" }} />
      <Stack.Screen name="(admin)" options={{ animation: "none" }} />
      <Stack.Screen name="search" options={{ animation: "fade" }} />
    </PageStack>
  );
});

/** What stands over the whole app: the PIN, an update, a pause. It is there at once, and fades away. */
function Over({ on, children }: { on: string | null; children: React.ReactNode }) {
  const [last, setLast] = React.useState<{ on: string; node: React.ReactNode } | null>(null);
  if (on && last?.on !== on) setLast({ on, node: children });
  const { shown, v } = useShown(!!on, 1, 220);
  // Always the same style: taken away while it stood at 0, a second page that comes during the fade stayed invisible.
  const up = !!on;
  const s = useAnimatedStyle(() => ({ opacity: up ? 1 : v.value }), [up]);
  if (!shown) return null;
  return (
    <Animated.View pointerEvents={on ? "auto" : "none"} style={[StyleSheet.absoluteFill, { zIndex: 80 }, s]}>
      {on ? children : last?.node}
    </Animated.View>
  );
}

function Shell() {
  const { c, dark } = useLook();
  const booted = useSessionBoot(true);
  const [fonts, fontFault] = useFonts(FONTS);
  const ready = booted && (fonts || !!fontFault);
  usePushRouting(noticeHref);
  useNoticeRefresh();
  usePreview();
  const { phase, me } = useSession((s) => s);
  const cfg = useConfig();
  const [top, setTop] = React.useState<string | undefined>(undefined);
  const viewAs = useViewingAsStudent();
  const test = useTestMode();
  const opening = useOpening(phase, top);
  const gate = useGates(opening);
  const on = gate.low ? null : gate.on;
  React.useEffect(() => coverStore.set({ on: !!on }), [on]);
  useScreenshotRule({ phase, me, viewingAsStudent: viewAs, testStudent: test === "student" });
  const lock = cfg.data?.security?.lockAfterBackgroundSeconds;
  React.useEffect(() => {
    if (lock) session.setLockAfter(lock * 1000);
  }, [lock]);
  React.useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  if (!ready) return <View style={{ flex: 1, backgroundColor: c.blue }} />;
  return (
    <View style={{ flex: 1, backgroundColor: c.page }}>
      <StatusBar style={dark ? "light" : "dark"} />
      <View style={{ flex: 1 }} accessibilityElementsHidden={!!on} importantForAccessibility={on ? "no-hide-descendants" : "auto"}>
        <TopLines viewing={viewAs && phase === "ready"} test={phase === "ready" ? test : null}>
          <Pages />
          {gate.low ? <View style={StyleSheet.absoluteFill}>{gate.node}</View> : null}
        </TopLines>
        <GrowHost />
        <AskHost />
        <AboveHost />
      </View>
      <Watch onTop={setTop} />
      <MustChoose />
      <Over on={on}>{on ? gate.node : null}</Over>
      <SayHost />
    </View>
  );
}

function again(): void {
  void dropCachedAnswers();
  setTimeout(() => {
    try {
      router.replace("/");
    } catch {
      /* the pages are not ready yet; they open on the first one anyway */
    }
  }, 0);
}
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const onRetry = () => {
    again();
    void retry();
  };
  return <CrashPage crash={describe(error, "render")} onRetry={onRetry} />;
}

/** A fault anywhere shows one calm page instead of closing the app. */
class Net extends React.Component<{ children: React.ReactNode }, { crash: Crash | null; round: number }> {
  override state = { crash: crashStore.get().crash as Crash | null, round: 0 };
  private off: (() => void) | null = null;
  static getDerivedStateFromError(e: unknown) {
    return { crash: describe(e, "render") };
  }
  override componentDidMount() {
    this.off = crashStore.subscribe(() => {
      const crash = crashStore.get().crash;
      if (crash) this.setState({ crash });
    });
  }
  override componentWillUnmount() {
    this.off?.();
  }
  override componentDidCatch(e: unknown) {
    console.error("Caught by the app's error page:", e);
  }
  private retry = () => {
    crashStore.set({ crash: null });
    again();
    this.setState((s) => ({ crash: null, round: s.round + 1 }));
  };
  override render() {
    const { crash, round } = this.state;
    if (crash) return <CrashPage crash={crash} onRetry={this.retry} />;
    return <React.Fragment key={round}>{this.props.children}</React.Fragment>;
  }
}

export default function Root() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Net>
          <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions} onSuccess={onRestored}>
            <KeyboardRoot>
              <LookProvider>
                <Shell />
              </LookProvider>
            </KeyboardRoot>
          </PersistQueryClientProvider>
        </Net>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
