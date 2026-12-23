import { useSegments } from "expo-router";
import * as React from "react";

import type { Me } from "@/api/contract";
import { groupFor } from "@/nav/targets";
import { LecturesOnlyGate, outsideLectures } from "@/screens/auth/scope";

/**
 * After sign-in: the "lectures only" screen for a lectures-only account that
 * opened a link to something outside its lectures. There is no tour (owner's
 * review, 23 Dec 2026): five tabs with plain names need no lesson at the most
 * tired moment, and Today says one line the first time (screens/home/home.tsx).
 * No permission is asked for here: each is asked for when it is first needed
 * (src/screens/permission-ask.tsx).
 */
export function FirstRun({ active, me }: { active: boolean; me: Me | null }) {
  const top = useSegments()[0] as string | undefined;
  if (!active) return null;
  return outsideLectures(groupFor(me), top) ? <LecturesOnlyGate /> : null;
}
