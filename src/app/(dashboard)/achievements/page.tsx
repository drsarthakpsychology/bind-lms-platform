import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/guards";
import { redirect } from "next/navigation";
import { achievementsEnabledFor } from "@/lib/achievements/access";
import { loadMyAchievements } from "./actions";
import { AchievementsClient } from "./achievements-client";

export const metadata: Metadata = { title: "My Achievements" };

/** My Achievements — the student's badges, certificates and progress. */
export default async function AchievementsPage() {
  const me = await requireSession();
  if (!me) redirect("/login");
  // Server-side gate: only the whitelisted student reaches this page during the
  // controlled demo; everyone else is redirected before any data is read.
  if (!achievementsEnabledFor(me.id)) redirect("/dashboard");
  const { earned, progress, cohort } = await loadMyAchievements();
  return <AchievementsClient earned={earned} progress={progress} cohort={cohort} />;
}
