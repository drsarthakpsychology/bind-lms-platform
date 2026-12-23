import { useSegments } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

import type { Me } from "@/api/contract";
import { groupFor } from "@/nav/targets";
import { LecturesOnlyGate, outsideLectures } from "@/screens/auth/scope";
import { markTourSeen, TabTour, tourSeen } from "@/screens/auth/tour";

/** The browser build (screenshots, development) shows the tour only when the address asks for it: ?tour=1. */
function webAsksTour(): boolean {
  try {
    return typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tour") === "1";
  } catch {
    return false;
  }
}

/**
 * What happens once after the first sign-in: students see the tab tour, with
 * Jyo saying hello (src/screens/auth/tour.tsx). No permission is asked for
 * here: each is asked for when it is first needed (src/screens/permission-ask.tsx).
 * Also holds the "lectures only" screen for a lectures-only account that
 * opened a link to something outside its lectures.
 */
export function FirstRun({ active, me }: { active: boolean; me: Me | null }) {
  const [tourState, setTour] = React.useState<"unknown" | "show" | "done">("unknown");
  const toured = React.useRef(false);
  const group = groupFor(me);
  const top = useSegments()[0] as string | undefined;
  // Decided at once, with nothing to read: staff never get the tour; the browser build shows it only with ?tour=1.
  const quick: "show" | "done" | null = group !== "(student)" ? "done" : Platform.OS === "web" ? (webAsksTour() ? "show" : "done") : null;
  const tour = tourState === "unknown" && active && quick ? quick : tourState;

  React.useEffect(() => {
    if (!active || toured.current || quick) return;
    toured.current = true;
    let live = true;
    void tourSeen()
      .then((seen) => {
        if (!live) return;
        // Remembered as soon as it appears: closing the app half way never brings it back.
        if (!seen) markTourSeen();
        setTour(seen ? "done" : "show");
      })
      .catch(() => live && setTour("done"));
    return () => {
      live = false;
    };
  }, [active, group, quick]);

  if (!active) return null;
  if (tour === "show") return <TabTour name={typeof me?.name === "string" ? me.name.split(" ")[0] : undefined} onDone={() => setTour("done")} />;
  return outsideLectures(group, top) ? <LecturesOnlyGate /> : null;
}
