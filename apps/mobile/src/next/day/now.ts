import * as React from "react";
import { AppState } from "react-native";

import { api } from "@/auth";
import { istParts, minutesOf, todayIST } from "@/clinic/logic";
import { shiftOf } from "./shift";

/** What time it is in the clinic: the server's clock, in India (a preview scene may play at another hour, ./shift.ts). */
export const dayNow = (): number => api.serverNow() + shiftOf();
/** The moment of a tap, as it is sent. */
export const tapTime = (): string => new Date(dayNow()).toISOString();

export type Now = { ms: number; today: string; /** Minutes after midnight in India. */ minute: number };
export const nowIs = (ms = dayNow()): Now => ({ ms, today: todayIST(ms), minute: minutesOf(istParts(ms).time) });

/** Ticks twice a minute and when the app comes back, so a day moves on by itself while it is open. */
export function useNow(/** A moment that must not wait for the next tick. */ at?: string | null): Now {
  const [now, set] = React.useState(() => nowIs());
  React.useEffect(() => {
    const t = setInterval(() => set(nowIs()), 30_000);
    const s = AppState.addEventListener("change", (x) => (x === "active" ? set(nowIs()) : undefined));
    return () => {
      clearInterval(t);
      s.remove();
    };
  }, []);
  React.useEffect(() => {
    const ms = at ? Date.parse(at) - dayNow() : -1;
    if (!(ms > 0 && ms < 3_600_000)) return;
    const t = setTimeout(() => set(nowIs()), ms + 50);
    return () => clearTimeout(t);
  }, [at]);
  return now;
}
