import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { nowMs } from "@/lib/crm/stages";
import { loadNudge } from "@/lib/people/nudge";
import { AdminPage } from "../_v2/kit";
import { nudge } from "./actions";
import { NudgeDesk } from "./nudge-desk";

export const metadata: Metadata = { title: "Nudge students" };
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** One place to nudge: pick what it is about, pick the students, send. */
export default async function NudgePage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  return (
    <AdminPage title="Nudge students" width="default">
      <NudgeDesk data={await loadNudge(isSuperAdmin(me), nowMs())} send={nudge} />
    </AdminPage>
  );
}
