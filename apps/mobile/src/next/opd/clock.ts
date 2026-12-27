import * as React from "react";
import { AppState } from "react-native";

import { api } from "@/auth";

/** The time by the server's clock, so a phone set wrong still says the truth. It moves on every 20 seconds while the page is open. */
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const nowMs: () => number = process.env.EXPO_PUBLIC_API_MODE === "mock" ? (require("@/next/mock/now") as typeof import("@/next/mock/now")).mockNow : () => api.serverNow();
export const todayOf = (ms: number): string => new Date(ms + 330 * 60_000).toISOString().slice(0, 10);
export function useClock(every = 20_000): number {
  const [now, setNow] = React.useState(nowMs);
  React.useEffect(() => {
    const t = setInterval(() => setNow(nowMs()), every);
    const s = AppState.addEventListener("change", (x) => x === "active" && setNow(nowMs()));
    return () => {
      clearInterval(t);
      s.remove();
    };
  }, [every]);
  return now;
}
export const useToday = (): string => todayOf(useClock());
