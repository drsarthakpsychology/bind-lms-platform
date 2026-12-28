import type { QueryKey } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import * as React from "react";
import { AppState } from "react-native";

import type { LiveNumber } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { frontKeys } from "@/api/lifecycle";
import { netStore } from "@/api/online";
import { keys as K, qo, queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { onRealSignOut } from "@/lib/real-sign-out";

/**
 * "At once", for a screen that shows what other people change (Today, an OPD
 * day, a session, the queue):
 *
 *   useLive([clinicKeys.today()]);                      // a student's screen
 *   useLive([["admin"], ["clinic", "admin"]], cohort);  // an admin's screen
 *
 * While that screen is in front, the server is asked every 10 seconds for one
 * small number (GET /live). Only when it moved are the named queries fetched
 * again. Another screen on top, the app away or no internet: nothing is asked.
 * However many screens use it, one question goes out at a time. No look, and
 * the screen keeps what it shows while the new answer comes.
 */
const FIRST_MS = 400;
const SLOW_MS = 60_000;

type Watcher = { keys: readonly QueryKey[]; cohort: string | null; seen: string | null; /** Never fetch again sooner than this after the last time. */ gap: number; at: number };
const watchers = new Set<Watcher>();
/** The last number of each batch asked for, so coming back to a screen notices what changed meanwhile. */
const last = new Map<string | null, string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let asking = false;
let soon = false;
let works = false;
/** The server tells what changed, so a page may ask for the whole answer much less often. */
export const liveWorks = (): boolean => works;

/**
 * The number also says whether the app is closed for repairs. When that is not what the phone knows, the settings (GET
 * /config: his words, when it opens again) are asked for at once, and again with the next numbers until both say the
 * same. So nobody asks for the settings twice a minute only to learn of it (src/next/api/settings.ts, useClosed).
 * It is always compared with the settings the phone has now, also when those were read by somebody else meanwhile.
 * Never for long: for an admin the number says open while the settings say closed for the students.
 */
const CLOSED_TRIES = 6;
/** What the number says against what the phone knows, and how often it was asked about just that. */
let closedAsked = { what: "", times: 0 };
function noteClosed(closed: boolean): void {
  const known = Boolean((queryClient.getQueryData(K.config) as { closed?: unknown } | undefined)?.closed);
  if (closed === known) {
    closedAsked = { what: "", times: 0 };
    return;
  }
  const what = `${closed}|${known}`;
  if (closedAsked.what !== what) closedAsked = { what, times: 0 };
  if (closedAsked.times >= CLOSED_TRIES) return;
  const mine = closedAsked;
  // Only an answer counts: without internet it is asked again.
  void queryClient.fetchQuery({ ...qo.config(), staleTime: 0 }).then(() => void (mine.times += 1)).catch(() => undefined);
}

function plan(ms: number): void {
  if (timer) clearTimeout(timer);
  timer = watchers.size && AppState.currentState === "active" ? setTimeout(() => void ask(), ms) : null;
}

const refresh = (keys: readonly QueryKey[]) => {
  for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey, refetchType: "active" }).catch(() => undefined);
};

async function ask(): Promise<void> {
  timer = null;
  if (asking) {
    soon = true;
    return;
  }
  if (!watchers.size || AppState.currentState !== "active") return;
  if (netStore.get().offline || !session.hasTokens()) return plan(10_000);
  asking = true;
  let wait = 10_000;
  try {
    for (const cohort of new Set([...watchers].map((w) => w.cohort))) {
      const a = await api.get<LiveNumber>("/live", cohort ? { query: { cohort } } : undefined);
      wait = Math.max(5, Number(a.every) || 10) * 1000;
      works = a.ready === true;
      noteClosed(a.closed === true);
      // Two parts of one page may watch the same thing: it is fetched once.
      const moved = new Map<string, QueryKey>();
      const now = `${a.n}${a.closed ? "c" : ""}`;
      for (const w of watchers) {
        if (w.cohort !== cohort) continue;
        // The very first answer is only the starting point: the screen has just loaded.
        if (w.seen !== null && w.seen !== now) {
          // Too soon for a heavy page: not marked as seen, so the next question brings it.
          if (Date.now() - w.at < w.gap) continue;
          w.at = Date.now();
          for (const k of w.keys) moved.set(JSON.stringify(k), k);
        }
        w.seen = now;
      }
      refresh([...moved.values()]);
      last.set(cohort, now);
    }
  } catch (e) {
    // An older server has no such route: ask no more than once a minute.
    wait = e instanceof ApiFailure && e.code === "network" ? 15_000 : SLOW_MS;
    works = false;
  } finally {
    asking = false;
    plan(soon ? FIRST_MS : wait);
    soon = false;
  }
}

// Another person on this phone starts from nothing.
export function forgetLive(): void {
  last.clear();
  closedAsked = { what: "", times: 0 };
}
onRealSignOut(forgetLive);

AppState.addEventListener("change", (s) => {
  if (s === "active") plan(FIRST_MS);
  else if (timer) {
    clearTimeout(timer);
    timer = null;
  }
});

/** Keep these queries fresh while this screen is in front. `cohort`: an admin's batch, so only its changes count. `gapMs`: a heavy answer is fetched again at most this often. */
export function useLive(keys: readonly QueryKey[], cohort: string | null = null, { on = true, gapMs = 0 }: { on?: boolean; gapMs?: number } = {}): void {
  const sig = JSON.stringify(keys);
  useFocusEffect(
    React.useCallback(() => {
      if (!on) return;
      const w: Watcher = { keys: JSON.parse(sig) as QueryKey[], cohort, seen: last.get(cohort) ?? null, gap: gapMs, at: 0 };
      watchers.add(w);
      plan(FIRST_MS);
      return () => {
        watchers.delete(w);
        if (!watchers.size && timer) {
          clearTimeout(timer);
          timer = null;
        }
      };
    }, [sig, cohort, on, gapMs]),
  );
}

/** A notice arrived while the app is open: fetch again the place it belongs to, the bell and Today, whatever shows them now. */
export function noticeArrived(href: string): void {
  try {
    refresh([K.notifications, K.home, ["clinic"], ...(href.startsWith("/admin") ? [["admin"]] : []), ...frontKeys(href)]);
    if (watchers.size) plan(FIRST_MS);
  } catch {
    /* the notice itself is already shown */
  }
}
