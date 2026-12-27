import { router, useGlobalSearchParams, usePathname, useSegments } from "expo-router";
import * as React from "react";
import { AppState } from "react-native";

import { useViewingAsStudent } from "@/admin/viewing";
import { installAppLifecycle, onOpened } from "@/api/lifecycle";
import { installPrefetch } from "@/api/prefetch";
import { session, useSession } from "@/auth";
import { handoff } from "@/auth/handoff";
import { crumb } from "@/lib/breadcrumb";
import { applyDevSession } from "@/lib/dev";
import { holdPortrait } from "@/lib/orientation";
import { loadSettings, settingsStore } from "@/lib/settings";
import { forgetLink, guardTarget, linkOf, rememberLink, takeLink } from "@/nav/guard";

/**
 * What the root of the app does before and around its screens, without a look: read the settings and the
 * sign-in, lock after a while away, send what was waiting, and keep every account inside its own screens.
 * Used by today's app (app/_layout.tsx) and the new one (app-next/_layout.tsx).
 */

/**
 * True once the sign-in and the settings are read. `once`: a root that is drawn a second time (a page's code that
 * arrives late on the web, "Try again" after a fault) goes on with the open account and does not ask for the PIN again.
 */
export function useSessionBoot(once = false): boolean {
  const phase = useSession((s) => s.phase);
  const settingsReady = settingsStore.use((s) => s.loaded);

  React.useEffect(() => {
    void loadSettings().catch(() => undefined);
    if (once && session.store.get().phase !== "loading") return;
    // boot() reads the keystore; if that fails the phone starts signed out instead of hanging on the splash.
    void session
      .boot()
      .catch(() => session.store.set({ phase: "visitor" }))
      .then(() => applyDevSession(session))
      .catch(() => undefined);
    void holdPortrait();
  }, [once]);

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

  return phase !== "loading" && settingsReady;
}

/** Keeps every account inside its own screens: visitors out of the app, students out of the visitor tabs. */
export function useGuard(ready: boolean): void {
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
export function useOpening(phase: string, top: string | undefined): boolean {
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
