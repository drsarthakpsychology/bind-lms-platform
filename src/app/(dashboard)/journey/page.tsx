import type { Metadata } from "next";
import { RefreshOnSave } from "@/components/save/refresh-on-save";
import { getSession } from "@/lib/auth/session";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { loadJourney } from "@/lib/journey/model";
import { JourneyV2 } from "./journey-v2";

export const metadata: Metadata = { title: "My journey" };
export const dynamic = "force-dynamic";

/**
 * My journey: the student's own numbers in one place: points, days in a row,
 * hours on VIBHA, time in lectures, lectures finished and practice done. All
 * real, blank when there's nothing yet.
 */
export default async function JourneyPage() {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const j = await loadJourney(session.profile.id);
  return (
    <>
      <RefreshOnSave kinds={["learn", "complete", "progress"]} />
      <JourneyV2 week={j.week} points={j.points} streak={j.streak} stats={j.stats.filter((s) => s.key !== "streak")} />
    </>
  );
}
