import { notFound, redirect } from "next/navigation";
import { crmDay } from "@/lib/app-api/contract-crm";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { oneCollege } from "@/lib/crm/colleges-store";
import { nowMs } from "@/lib/crm/stages";
import { createAdminClient } from "@/lib/supabase/server";
import { AdminPage, LoadError } from "../../../_v2/kit";
import { back, CollegeView } from "./college-view";

export const dynamic = "force-dynamic";

export default async function CollegePage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { id } = await params;
  const got = await oneCollege(createAdminClient(), id, isSuperAdmin(me)).catch(() => "failed" as const);
  if (got === "failed") {
    return (
      <AdminPage title="College" back={back}>
        <LoadError what="this college" />
      </AdminPage>
    );
  }
  if (!got) notFound();
  return <CollegeView page={got} today={crmDay(new Date(nowMs()).toISOString())} />;
}
