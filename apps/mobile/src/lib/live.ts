import type { QueryKey } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import * as React from "react";
import { AppState } from "react-native";

import type { LiveNumber } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { frontKeys } from "@/api/lifecycle";
import { netStore } from "@/api/online";
import { keys as K, queryClient } from "@/api/queries";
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

type Watcher = { keys: readonly QueryKey[]; cohort: string | null; seen: string | null };
const watchers = new Set<Watcher>();
/** The last number of each batch asked for, so coming back to a screen notices what changed meanwhile. */
const last = new Map<string | null, string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let asking = false;
let soon = false;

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
      const now = `${a.n}${a.closed ? "c" : ""}`;
      for (const w of watchers) {
        if (w.cohort !== cohort) continue;
        // The very first answer is only the starting point: the screen has just loaded.
        if (w.seen !== null && w.seen !== now) refresh(w.keys);
        w.seen = now;
      }
      last.set(cohort, now);
    }
  } catch (e) {
    // An older server has no such route: ask no more than once a minute.
    wait = e instanceof ApiFailure && e.code === "network" ? 15_000 : SLOW_MS;
  } finally {
    asking = false;
    plan(soon ? FIRST_MS : wait);
    soon = false;
  }
}

// Another person on this phone starts from nothing.
onRealSignOut(() => last.clear());

AppState.addEventListener("change", (s) => {
  if (s === "active") plan(FIRST_MS);
  else if (timer) {
    clearTimeout(timer);
    timer = null;
  }
});

/** Keep these queries fresh while this screen is in front. `cohort`: an admin's batch, so only its changes count. */
export function useLive(keys: readonly QueryKey[], cohort: string | null = null): void {
  const sig = JSON.stringify(keys);
  useFocusEffect(
    React.useCallback(() => {
      const w: Watcher = { keys: JSON.parse(sig) as QueryKey[], cohort, seen: last.get(cohort) ?? null };
      watchers.add(w);
      plan(FIRST_MS);
      return () => {
        watchers.delete(w);
        if (!watchers.size && timer) {
          clearTimeout(timer);
          timer = null;
        }
      };
    }, [sig, cohort]),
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
