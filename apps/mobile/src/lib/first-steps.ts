import { usePathname } from "expo-router";
import * as React from "react";

import type { Me } from "@/api/contract";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { prefs } from "@/lib/storage";

/**
 * When the first steps after joining stand over the app (the details, the profile photo), without a look: today's
 * screens (src/details/step.tsx, src/screens/photo/step.tsx) and the new ones (src/next/gates) both ask here.
 */
const LATER_KEY = "vibha.photo.later.v1";
/** Today's date in India. */
export const indiaDay = (now = Date.now()) => new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10);

/** Marking attendance and a timed exam: the photo always waits. */
const FREE = [/^\/clinic\/scan$/, /^\/prep\/mock\/(?!result(\/|$))[^/]+$/];
/** Work already on screen when the ask arrives: it waits until the student leaves. */
const WORK = [/^\/lecture\//, /^\/assignment\//, /^\/clinic\//, /^\/prep\//, /^\/study\//, /^\/interview/, /^\/lab\//, /^\/testing\//, /^\/casebook\//, /^\/case\//, /^\/game\//, /^\/doubts\/ask/];
export function photoWaits(path: string, askedOn: string | null): boolean {
  return FREE.some((r) => r.test(path)) || (path === askedOn && WORK.some((r) => r.test(path)));
}

/** Are the first details still to be given? Like the photo step, never over a scan, an exam or work already open. */
export function useDetailsStep(active: boolean, me: Me | null): boolean {
  const path = usePathname();
  const ask = active && me?.detailsAsk === true;
  const [had, setHad] = React.useState(ask);
  const [askedOn, setAskedOn] = React.useState<string | null>(null);
  if (ask !== had) {
    setHad(ask);
    setAskedOn(ask ? path : null);
  }
  return ask && !photoWaits(path, askedOn);
}

/** The first pages after opening: the page about the number may stand over these at once. */
const HOME = /^\/(home|lo\/home)?$/;
/**
 * Must the page about the number stand over the app? It never cuts in: where it is asked for while a page is open, that
 * page stays until the student leaves it. Without internet nobody is kept out, because Continue could not work either.
 */
export function useNumberStep(active: boolean, me: Me | null): boolean {
  const path = usePathname();
  const offline = netStore.use((s) => s.offline);
  const ask = active && me?.role === "student" && !!me.numberAsk;
  const [had, setHad] = React.useState(ask);
  const [askedOn, setAskedOn] = React.useState<string | null>(null);
  if (ask !== had) {
    setHad(ask);
    setAskedOn(ask && !HOME.test(path) ? path : null);
  }
  return ask && !offline && path !== askedOn && !FREE.some((r) => r.test(path));
}

/** Is the photo step on screen? (Nothing else is asked over it.) */
export function usePhotoStep(active: boolean, me: Me | null): { show: boolean; later: () => Promise<void> } {
  const path = usePathname();
  const ask = active ? (me?.photoAsk ?? null) : null;
  const [askedOn, setAskedOn] = React.useState<string | null>(null);
  const [had, setHad] = React.useState(ask);
  // `null` until this phone has been read: the step never flashes up for someone who carried on today.
  const [day, setDay] = React.useState<string | null>(null);
  if (ask !== had) {
    setHad(ask);
    setAskedOn(ask ? path : null);
  }
  React.useEffect(() => {
    void prefs.get(LATER_KEY).then((d) => setDay((now) => now ?? d ?? ""), () => setDay(""));
  }, []);
  const mine = me ? `${me.id}:${indiaDay()}` : "";
  const carriedOn = day === mine;
  // Carried on without internet: tell the server as soon as it answers, or it keeps asking.
  const tell = React.useCallback(async () => {
    await api.post("/me/photo/later", {});
    await session.refreshMe();
    void queryClient.invalidateQueries();
  }, []);
  React.useEffect(() => {
    if (ask && carriedOn) void tell().catch(() => undefined);
  }, [ask, carriedOn, tell]);
  const later = React.useCallback(async () => {
    setDay(mine);
    await prefs.set(LATER_KEY, mine).catch(() => undefined);
  }, [mine]);
  return { show: !!ask && day !== null && !carriedOn && !photoWaits(path, askedOn), later };
}
