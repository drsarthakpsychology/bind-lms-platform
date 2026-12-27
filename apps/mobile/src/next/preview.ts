import { router } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

import { queryClient } from "@/api/queries";
import { session, useSession } from "@/auth";
import { lookStore } from "@/next/kit/look";
import { momentNames, runMoment } from "./preview-moments";

/**
 * Only in the web build with the invented people: the bar of the preview (scripts/preview-next.sh) changes the
 * side, day or night and the text size of the running app, without loading it again.
 */
type Wish = { side?: "student" | "admin" | "lectures"; theme?: "light" | "dark"; scale?: number; at?: string; moment?: string };
export function usePreview(): void {
  React.useEffect(() => {
    if (Platform.OS !== "web" || process.env.EXPO_PUBLIC_API_MODE !== "mock") return;
    const w = window as unknown as { vibhaPreview?: (o: Wish) => Promise<void>; vibhaMoments?: () => string[] };
    w.vibhaMoments = momentNames;
    w.vibhaPreview = async (o) => {
      if (o.theme) lookStore.set({ theme: o.theme });
      if (o.scale) lookStore.set({ scale: o.scale });
      if (o.side) {
        await session.signOut();
        await session.signIn(`${o.side}@example.com`, "mock-password");
        await session.choosePin("2580");
        if (!o.at) router.replace("/");
      }
      if (o.moment) {
        runMoment(o.moment);
        void queryClient.invalidateQueries();
      }
      if (o.at) router.navigate(o.at);
    };
  }, []);
  const read = useSession((s) => s.phase) !== "loading";
  React.useEffect(() => {
    if (read && Platform.OS === "web") window.dispatchEvent(new Event("vibha-ready"));
  }, [read]);
}
