import { router } from "expo-router";
import * as React from "react";

import { useTestMode } from "@/admin/test-side";
import { useViewingAsStudent } from "@/admin/viewing";
import { session, useSession } from "@/auth";
import { useDetailsStep, useNumberStep, usePhotoStep } from "@/lib/first-steps";
import { useClosed } from "@/next/api/settings";
import { NoticeAsk, useNoticeAsk } from "./ask";
import { ClosedPage } from "./closed";
import { DetailsStep } from "./details";
import { FingerprintOffer, useFingerprintOffer } from "./fingerprint";
import { NumberStep } from "./number";
import { PhotoStep } from "./photo";
import { Lock, SetPin } from "./pin";
import { NoInternet, OtherPhone, PausedGate, UpdateGate, useNothingSaved } from "./stops";

/**
 * Which page stands over the whole app now, in one place and one order. Null: the app is open.
 *
 * Closed for repairs never holds an admin: it is asked only of a student's own account, so an admin always gets in,
 * also when he looks at the student side or is the test student.
 */
export type GateKind = "update" | "paused" | "setPin" | "locked" | "other" | "fingerprint" | "closed" | "offline" | "details" | "number" | "photo" | "notices";
/** These have pickers and panels of their own, which are drawn above the pages: they stand under them. */
const LOW: GateKind[] = ["details", "number", "photo"];
export function useGates(opening: boolean): { on: GateKind | null; low: boolean; node: React.ReactNode } {
  const g = useGate(opening);
  return { ...g, low: !!g.on && LOW.includes(g.on) };
}
function useGate(opening: boolean): { on: GateKind | null; node: React.ReactNode } {
  const { phase, gate, notice, me } = useSession((s) => s);
  const viewing = useViewingAsStudent();
  const test = useTestMode();
  const { closed, again } = useClosed(phase === "ready");
  const student = me?.role === "student" && !viewing && test !== "student";
  const ready = phase === "ready" && !opening;
  const shut = ready && student && !!closed;
  const free = ready && !shut && !!me;
  const empty = useNothingSaved(free);
  const details = useDetailsStep(free && !empty, me);
  const number = useNumberStep(free && !empty && !details, me);
  const photo = usePhotoStep(free && !empty && !details && !number, me);
  const asking = useNoticeAsk();
  const finger = useFingerprintOffer();

  if (gate?.kind === "update") return { on: "update", node: <UpdateGate storeUrl={gate.storeUrl} /> };
  if (gate?.kind === "paused") return { on: "paused", node: <PausedGate message={gate.message} /> };
  if (phase === "setPin" || opening) return { on: "setPin", node: <SetPin /> };
  if (phase === "locked") return { on: "locked", node: <Lock /> };
  if (phase === "visitor" && notice === "device_replaced")
    return {
      on: "other",
      node: (
        <OtherPhone
          onContinue={() => {
            session.clearNotice();
            router.replace("/sign-in");
          }}
        />
      ),
    };
  if (ready && finger) return { on: "fingerprint", node: <FingerprintOffer kind={finger} /> };
  if (shut) return { on: "closed", node: <ClosedPage closed={closed} onAgain={again} /> };
  if (empty) return { on: "offline", node: <NoInternet /> };
  if (details && me) return { on: "details", node: <DetailsStep me={me} /> };
  if (number && me) return { on: "number", node: <NumberStep me={me} /> };
  if (photo.show && me) return { on: "photo", node: <PhotoStep me={me} onLater={photo.later} /> };
  if (free && asking) return { on: "notices", node: <NoticeAsk /> };
  return { on: null, node: null };
}
