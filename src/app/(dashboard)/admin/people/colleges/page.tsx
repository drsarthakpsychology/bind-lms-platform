import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { crmDay, dueLine, isDueDay } from "@/lib/app-api/contract-crm";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { listColleges } from "@/lib/crm/colleges-store";
import { nowMs } from "@/lib/crm/stages";
import { createAdminClient } from "@/lib/supabase/server";
import { AdminPage, LoadError } from "../../_v2/kit";
import { CollegesList } from "./colleges-list";
import { NotYet } from "./not-yet";

export const metadata: Metadata = { title: "Colleges" };
export const dynamic = "force-dynamic";

/** Every college, with the next day to call. */
export default async function CollegesPage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const got = await listColleges(createAdminClient(), isSuperAdmin(me)).catch(() => null);
  const today = crmDay(new Date(nowMs()).toISOString());
  const due = got?.items.filter((c) => c.stage !== "no" && isDueDay(c.next, today)).length ?? 0;
  return (
    <AdminPage title="Colleges" lead={got?.ready ? dueLine(0, due) || "No college waits today" : undefined}>
      {!got ? <LoadError what="the colleges" /> : got.ready ? <CollegesList items={got.items} today={today} canWrite={got.canWrite} /> : <NotYet canWrite={got.canWrite} />}
    </AdminPage>
  );
}
