import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useFonts } from "expo-font";
import { Stack, router, useGlobalSearchParams, usePathname, useSegments, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { AppState, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import type { Me } from "@/api/contract";
import { useViewingAsStudent, ViewAsBar } from "@/admin/view-as";
import { TestModeBar, useTestMode } from "@/admin/test-mode";
import { installAppLifecycle, onOpened, onRestored } from "@/api/lifecycle";
import { installPrefetch, noteRouteChange } from "@/api/prefetch";
import { dropCachedAnswers, persistOptions, queryClient, useConfig } from "@/api/queries";
import { session, useSession } from "@/auth";
import { handoff } from "@/auth/handoff";
import { LOCK_WINDOW, LockLayer, ToastHost, toast, WindowToast } from "@/ds";
import { crumb, describeCrumb } from "@/lib/breadcrumb";
import { CrashBoundary, CrashScreen, describe, installCrashHandlers } from "@/lib/crash";
import { applyDevSession, applyMockFromUrl } from "@/lib/dev";
import { holdPortrait } from "@/lib/orientation";
import "@/lib/sign-out-clean";
import { setCaptureBlock, useScreenshotRule } from "@/lib/screenshots";
import { loadSettings, settingsStore } from "@/lib/settings";
import { useReducedMotion } from "react-native-reanimated";

import { soundPlace } from "@/lib/sound";
import { edgeSwipe, growOr, PressRoot, useStackMotion } from "@/motion";
import { forgetLink, guardTarget, linkOf, rememberLink, takeLink } from "@/nav/guard";
import { usePushRouting } from "@/push";
import { LockScreen, OtherDeviceScreen, PausedScreen, SetPinScreen, UpdateScreen } from "@/screens/auth/gates";
import { BootVeil, BootWait, hideSplash, useSplashHandoff } from "@/screens/auth/boot";
import { FirstRun } from "@/screens/auth/first-run";
import { NoticeAsk } from "@/screens/notice-ask";
import { DetailsStep, useDetailsStep } from "@/details/step";
import { PhotoStep, usePhotoStep } from "@/screens/photo/step";
import { ThemeProvider, fixed, fonts, useTheme } from "@/theme";

installCrashHandlers();
// Blocked before anything is drawn; a full admin is let through once the account is known (src/lib/screenshots.ts).
setCaptureBlock("app", true);
// Read last run's breadcrumb before this run writes its own.
const lastRun = crumb.load();
void SplashScreen.preventAutoHideAsync().catch(() => undefined);
applyMockFromUrl();


function useBoot(): boolean {
  const [fontsReady, fontError] = useFonts({
    "Archivo-420": require("../assets/fonts/Archivo-420.ttf"),
    "Archivo-500": require("../assets/fonts/Archivo-500.ttf"),
    "Archivo-600": require("../assets/fonts/Archivo-600.ttf"),
    "Archivo-650": require("../assets/fonts/Archivo-650.ttf"),
    "Archivo-700": require("../assets/fonts/Archivo-700.ttf"),
    "Archivo-750": require("../assets/fonts/Archivo-750.ttf"),
    "Archivo-800": require("../assets/fonts/Archivo-800.ttf"),
    "Archivo-Wordmark": require("../assets/fonts/Archivo-Wordmark.ttf"),
    Silkscreen: require("../assets/fonts/Silkscreen.ttf"),
    PixDigits: require("../assets/fonts/PixDigits.ttf"),
    "Kalam-Regular": require("../assets/fonts/Kalam-Regular.ttf"),
    "Kalam-Bold": require("../assets/fonts/Kalam-Bold.ttf"),
  });
  const phase = useSession((s) => s.phase);
  const settingsReady = settingsStore.use((s) => s.loaded);

  React.useEffect(() => {
    void loadSettings().catch(() => undefined);
    // boot() reads the keystore; if that fails the phone starts signed out instead of hanging on the splash.
    void session
      .boot()
      .catch(() => session.store.set({ phase: "visitor" }))
      .then(() => applyDevSession(session))
      .catch(() => undefined);
    void holdPortrait();
  }, []);

  // Lock after five minutes in the background.
  React.useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      // A trip to the background is a normal stop; dying in the foreground is not (see lib/breadcrumb).
      crumb.foreground(s === "active");
      if (s === "active") session.onForeground();
      else session.onBackground();
    });
    const off = installAppLifecycle(() => session.hasTokens());
    // Every tab's data starts loading the moment an account opens (under the PIN screen too).
    const offPrefetch = installPrefetch();
    return () => {
      sub.remove();
      off();
      offPrefetch();
    };
  }, []);

  // Open: send the saves kept on the phone (from an earlier day, or from before a crash).
  React.useEffect(() => {
    if (phase === "ready") onOpened();
  }, [phase]);

  const ready = (fontsReady || !!fontError) && phase !== "loading" && settingsReady;
  return ready;
}

/** Keeps every account inside its own screens: visitors out of the app, students out of the visitor tabs. */
function useGuard(ready: boolean): void {
  const segments = useSegments();
  const phase = useSession((s) => s.phase);
  const me = useSession((s) => s.me);
  const notice = useSession((s) => s.notice);
  const top = segments[0] as string | undefined;
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  // The whole link (with its ?query), so it opens exactly as sent.
  const path = linkOf(pathname, params, segments);
  const prev = React.useRef<typeof phase | null>(null);
  // An admin looking at the student side (More > View as student).
  const viewing = useViewingAsStudent();
  React.useEffect(() => {
    if (!ready || top === undefined) return;
    const was = prev.current;
    prev.current = phase;
    // A link opened while signed out: kept, and opened after sign-in (src/nav/guard.ts).
    if (phase === "visitor") {
      if (was === "ready" || was === "locked" || was === "setPin") forgetLink();
      rememberLink({ prev: was, phase, top, path, segments });
    }
    // A redirect must never throw out of an effect (that closes a release build).
    const go = (href: string) => {
      try {
        router.replace(href);
      } catch (e) {
        console.warn("Redirect failed:", e);
      }
    };
    const href = guardTarget({ phase, top, me, notice, viewingAsStudent: viewing });
    if (href && phase === "ready" && top === "(visitor)") {
      // Signed in: the link that was opened before, else Home. The guard checks it again once it opens.
      go(takeLink() ?? href);
      return;
    }
    if (href) go(href);
  }, [ready, phase, me, top, viewing, notice, path]);
}

/**
 * Right after a new PIN is chosen the session is open but the navigator still
 * shows the sign-in screen. The PIN screen stays up while the guard routes to
 * Home underneath; once Home has mounted and painted (two frames), the gate
 * lifts away and reveals it. The old form never shows again, and the two tab
 * bars are never on screen together.
 */
function useOpening(phase: string, top: string | undefined): boolean {
  const opening = handoff.use((s) => s.opening);
  const inApp = top === "(student)" || top === "(lecture)" || top === "(admin)";
  React.useEffect(() => {
    if (!opening) return;
    const done = () => handoff.set({ opening: false });
    // Never keep the gate up for long: if routing is slow, open anyway.
    const safety = setTimeout(done, 1500);
    let raf = 0;
    if (phase !== "ready") {
      // Signed out meanwhile (keystore refused, server said no): nothing to reveal.
      if (phase === "visitor") done();
    } else if (inApp) {
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(done);
      });
    }
    return () => {
      clearTimeout(safety);
      cancelAnimationFrame(raf);
    };
  }, [opening, phase, inApp]);
  return opening && phase !== "visitor";
}

/** The guard as a leaf: it follows every navigation without re-rendering the shell. */
function Guard({ ready }: { ready: boolean }): null {
  useGuard(ready);
  return null;
}

/** Breadcrumb: the screen on every navigation, so a native crash can be located next time. A leaf, so the shell does not re-render. */
function Crumb(): null {
  const segments = useSegments();
  const pathname = usePathname();
  React.useEffect(() => {
    crumb.screen(pathname || `/${segments.join("/")}`);
    soundPlace(pathname);
    // The screen in front changed: a repeat tap on the row that opened it is a double tap (pushOnce).
    noteRouteChange();
  }, [pathname, segments]);
  return null;
}

/** Tells the shell the top route group, only when it changes (not on every push inside it). */
function TopGroup({ onTop }: { onTop: (top: string | undefined) => void }): null {
  const top = useSegments()[0] as string | undefined;
  React.useEffect(() => onTop(top), [top, onTop]);
  return null;
}

/**
 * The navigator and its 80 screen options, apart from the shell: it re-renders
 * only when the theme, Reduce Motion or the motion tier change, never on a
 * navigation, a session change or a toast.
 */
const Navigator = React.memo(function Navigator() {
  const c = useTheme();
  const m = useStackMotion();
  const reduce = !!useReducedMotion();
  const header = {
    // The header is part of the page.
    headerStyle: { backgroundColor: c.bg },
    headerTintColor: c.ink,
    headerTitleStyle: { fontFamily: fonts.h3, fontSize: 18, color: c.ink },
    headerShadowVisible: false,
    headerBackButtonDisplayMode: "minimal" as const,
    headerTitleAlign: "left" as const,
    contentStyle: { backgroundColor: c.bg },
  };

  return (
    <Stack screenOptions={{ ...header, ...m.push }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* The groups change only when the account changes: signed out fades to Welcome; the app itself
          appears under the PIN screen with no slide, so the gate lifting away is the only move. */}
      <Stack.Screen name="(visitor)" options={{ headerShown: false, ...m.overlay }} />
      <Stack.Screen name="(student)" options={{ headerShown: false, animation: "none" }} />
      <Stack.Screen name="(lecture)" options={{ headerShown: false, animation: "none" }} />
      <Stack.Screen name="(admin)" options={{ headerShown: false, animation: "none" }} />
      <Stack.Screen name="setup" options={{ headerShown: false }} />
      <Stack.Screen name="forgot-password" options={{ title: "" }} />
      <Stack.Screen name="lectures" options={{ title: "Lectures" }} />
      <Stack.Screen name="course/[courseId]" options={({ route }) => ({ title: "", ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="lecture/[lessonId]" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce), ...edgeSwipe })} />
      <Stack.Screen name="material/[id]" options={{ title: "" }} />
      <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
      <Stack.Screen name="notification/[id]" options={{ title: "" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
      <Stack.Screen name="help" options={{ title: "Help" }} />
      <Stack.Screen name="doubts/index" options={({ route }) => ({ title: "Doubts", ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="doubts/ask" options={{ title: "Ask a doubt", ...m.sheet }} />
      <Stack.Screen name="doubt/[id]" options={{ title: "" }} />
      <Stack.Screen name="library" options={{ headerShown: false }} />
      <Stack.Screen name="study/index" options={{ title: "Modules" }} />
      <Stack.Screen name="study/[moduleId]/index" options={{ title: "" }} />
      <Stack.Screen name="study/[moduleId]/[sectionId]" options={{ headerShown: false, ...edgeSwipe }} />
      <Stack.Screen name="study/[moduleId]/checkpoint/[n]" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      <Stack.Screen name="study/[moduleId]/test" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      <Stack.Screen name="progress" options={{ title: "Progress" }} />
      <Stack.Screen name="map/index" options={{ title: "Your map" }} />
      <Stack.Screen name="map/practice" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      <Stack.Screen name="certificates" options={({ route }) => ({ title: "Certificates", ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="record" options={{ title: "My record" }} />
      <Stack.Screen name="requests" options={{ title: "My requests" }} />
      <Stack.Screen name="calls" options={{ title: "Get help" }} />
      <Stack.Screen name="certificate/[id]" options={{ title: "" }} />
      <Stack.Screen name="verify/[certificateId]" options={{ title: "Verify a certificate" }} />
      <Stack.Screen name="search" options={{ headerShown: false, ...m.overlay }} />
      <Stack.Screen name="game/[id]" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      <Stack.Screen name="game/leaderboard" options={{ title: "" }} />
      <Stack.Screen name="case/[id]" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      <Stack.Screen name="prep/index" options={{ title: "" }} />
      <Stack.Screen name="prep/[subject]" options={{ title: "" }} />
      <Stack.Screen name="prep/set" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      <Stack.Screen name="prep/long" options={{ title: "" }} />
      <Stack.Screen name="prep/short" options={{ title: "" }} />
      <Stack.Screen name="prep/written" options={{ title: "" }} />
      <Stack.Screen name="prep/mock/index" options={{ title: "" }} />
      <Stack.Screen name="prep/mock/[spec]" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      <Stack.Screen name="prep/mock/result/[id]" options={{ title: "" }} />
      <Stack.Screen name="prep/smart/play" options={{ headerShown: false, ...m.play, gestureEnabled: false }} />
      {/* Opened from the Notes hub's shelves: the shelf grows into the screen. */}
      <Stack.Screen name="medicines" options={({ route }) => ({ title: "", ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="notes/index" options={({ route }) => ({ title: "", ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="reference/index" options={({ route }) => ({ title: "", ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="medicine/[id]" options={{ title: "" }} />
      <Stack.Screen name="medicine/class/[id]" options={{ title: "" }} />
      <Stack.Screen name="kit" options={{ title: "Kit" }} />
      <Stack.Screen name="medicine/compare" options={{ title: "Compare" }} />
      <Stack.Screen name="student/[id]" options={{ title: "" }} />
      {/* The clinic screens draw their own back bar on the field (no empty header band above the title). */}
      <Stack.Screen name="clinic/schedule" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce), ...edgeSwipe })} />
      <Stack.Screen name="clinic/scan" options={{ headerShown: false }} />
      <Stack.Screen name="clinic/leave" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce), ...edgeSwipe })} />
      <Stack.Screen name="clinic/opd" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce), ...edgeSwipe })} />
      <Stack.Screen name="clinic/availability" options={{ headerShown: false, ...edgeSwipe }} />
      <Stack.Screen name="clinic/travel" options={edgeSwipe} />
      <Stack.Screen name="clinic/papers" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="clinic/attendance" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="notification-settings" options={{ title: "" }} />
      <Stack.Screen name="assignments" options={{ title: "" }} />
      <Stack.Screen name="assignment/[lessonId]" options={({ route }) => ({ title: "", ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="journey" options={{ title: "" }} />
      <Stack.Screen name="saved" options={{ title: "" }} />
      <Stack.Screen name="notes/[id]" options={{ title: "" }} />
      <Stack.Screen name="reference/[slug]" options={{ title: "" }} />
      {/* Read and reason, and wellbeing: each screen draws its own bar on the field. */}
      <Stack.Screen name="lab/index" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="lab/[id]" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce), ...edgeSwipe })} />
      <Stack.Screen name="casebook/index" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="casebook/saved" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="casebook/[id]" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="interview/index" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="selfcheck/index" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="selfcheck/[id]" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="calm/index" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="calm/[id]" options={({ route }) => ({ headerShown: false, ...growOr(route.key ?? route.name, m.push, reduce) })} />
      <Stack.Screen name="compose" options={{ title: "New message", ...m.sheet }} />
    </Stack>
  );
});

/** Over the open app, one at a time: the first details, the profile photo, then the tab tour. Notices are asked for later, after something useful. */
function AfterSignIn({ active, me }: { active: boolean; me: Me | null }) {
  const details = useDetailsStep(active, me);
  const photo = usePhotoStep(active && !details, me);
  return (
    <>
      {details && me ? <DetailsStep me={me} /> : null}
      {photo.show && me ? <PhotoStep me={me} onLater={photo.later} /> : null}
      <FirstRun active={active && !details && !photo.show} me={me} />
      <NoticeAsk active={active && !details && !photo.show} />
    </>
  );
}

function Shell() {
  const c = useTheme();
  const ready = useBoot();
  // The splash fades into the app; a boot over a second shows the brand wait on blue instead of an empty frame.
  const boot = useSplashHandoff(ready);
  usePushRouting();
  const phase = useSession((s) => s.phase);
  const gate = useSession((s) => s.gate);
  const notice = useSession((s) => s.notice);
  const cfg = useConfig();
  // The top route group, kept here only when it changes: a push inside a group does not re-render the shell.
  const [top, setTop] = React.useState<string | undefined>(undefined);
  const viewAs = useViewingAsStudent();
  const viewing = viewAs && top === "(student)";
  const testSide = useTestMode();
  const opening = useOpening(phase, top);
  const holdPin = handoff.use((s) => s.holdPin);
  const me = useSession((s) => s.me);
  useScreenshotRule({ phase, me, viewingAsStudent: viewAs, testStudent: testSide === "student" });

  // Last run closed itself (a native crash the error page could not catch): say where, once.
  const [closedOn, setClosedOn] = React.useState("");
  React.useEffect(() => {
    void lastRun.then((p) => setClosedOn(describeCrumb(p)));
  }, []);
  React.useEffect(() => {
    // Only admins see where it closed: a student cannot act on it.
    const admin = me?.role === "admin" || me?.role === "view_admin";
    if (ready && closedOn && admin) toast.show(`The app closed last time on: ${closedOn}`, 8000);
  }, [ready, closedOn, me?.role]);

  // The server may change the lock time without an app release.
  React.useEffect(() => {
    const secs = cfg.data?.security?.lockAfterBackgroundSeconds;
    if (secs) session.setLockAfter(secs * 1000);
  }, [cfg.data]);

  // The guard does nothing before boot is done; it mounts with the navigator.
  if (!ready) return boot.slow ? <BootWait /> : <View style={{ flex: 1, backgroundColor: fixed.blue }} />;

  const overlay =
    gate?.kind === "update" ? (
      <UpdateScreen storeUrl={gate.storeUrl} />
    ) : gate?.kind === "paused" ? (
      <PausedScreen message={gate.message} />
    ) : (phase === "setPin" && !holdPin) || opening ? (
      <SetPinScreen />
    ) : phase === "locked" ? (
      <LockScreen />
    ) : phase === "visitor" && notice === "device_replaced" ? (
      <OtherDeviceScreen
        onContinue={() => {
          session.clearNotice();
          router.replace("/sign-in");
        }}
      />
    ) : null;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.dark ? "light" : "dark"} />
      <View style={{ flex: 1 }} accessibilityElementsHidden={!!overlay} importantForAccessibility={overlay ? "no-hide-descendants" : "auto"}>
        {/* The navigator always stays mounted (Expo Router needs it); the lock covers it completely. */}
        <Navigator />
      </View>
      <Guard ready />
      <Crumb />
      <TopGroup onTop={setTop} />
      <ViewAsBar visible={viewing && !overlay} />
      {overlay || phase !== "ready" ? null : <TestModeBar side={testSide} lift={viewing ? 56 : 0} />}
      {/* Above every open sheet too: what was typed in one is still there after the PIN. */}
      <LockLayer toast={<WindowToast id={LOCK_WINDOW} place="bottom" />}>{overlay}</LockLayer>
      <AfterSignIn active={phase === "ready" && !overlay && !!me} me={me} />
      {boot.veil ? <BootVeil /> : null}
      <ToastHost />
    </View>
  );
}

/** Try again on the error page: drop the saved server answers (one of them may be what broke), keep the writes still waiting to be sent, and start from the front door. */
function resetAfterCrash(): void {
  void dropCachedAnswers();
  hideSplash();
  setTimeout(() => {
    try {
      router.replace("/");
    } catch {
      /* the navigator is not ready yet; it opens on the front door anyway */
    }
  }, 0);
}

/** Expo Router's own net for an error in this layout itself: the same calm page. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <CrashScreen
      crash={describe(error, "render")}
      onRetry={() => {
        resetAfterCrash();
        void retry();
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PressRoot>
      <SafeAreaProvider>
        <CrashBoundary onReset={resetAfterCrash}>
          <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions} onSuccess={onRestored}>
            <ThemeProvider>
              <Shell />
            </ThemeProvider>
          </PersistQueryClientProvider>
        </CrashBoundary>
      </SafeAreaProvider>
      </PressRoot>
    </GestureHandlerRootView>
  );
}
