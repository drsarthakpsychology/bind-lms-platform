import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { loadCrmWeek } from "@/lib/crm/week";
import { createAdminClient } from "@/lib/supabase/server";
import { AdminPage } from "../../_v2/kit";
import { CrmWeekView } from "./week-view";

export const metadata: Metadata = { title: "This week" };
export const dynamic = "force-dynamic";

/** What he reads every Monday: new people, talks, paid, colleges. */
export default async function CrmWeekPage({ searchParams }: { searchParams: Promise<{ back?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const data = await loadCrmWeek(createAdminClient(), Number((await searchParams).back ?? 0));
  return (
    <AdminPage title="This week" width="reading">
      <CrmWeekView data={data} />
    </AdminPage>
  );
}
