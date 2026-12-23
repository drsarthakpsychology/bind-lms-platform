import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { AdminPage } from "../_v2/kit";
import { PageHeader } from "@/components/design-system/page-header";
import { wallReports } from "@/lib/app-api/admin-r2b";
import { reportLabel } from "./report-label";
import { WallReportsList } from "./wall-reports-list";

export const dynamic = "force-dynamic";

/**
 * /admin/wall-reports: the reported-content queue. Students report a doubt
 * or an answer (table wall_reports, open status); faculty resolves each. The queue
 * shows the reported content + reason; resolving sets status → resolved.
 */
export default async function AdminWallReportsPage() {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const admin = createAdminClient();

  const reports = await wallReports(admin);
  const rows = reports.map((r) => ({
    id: r.id,
    content: r.text,
    reason: r.reason,
    createdAt: r.at,
    label: reportLabel(r),
  }));

  if (uiV2For(await readFlags(), me.role)) {
    return (
      <AdminPage width="default" title="Reported doubts" lead="Students flagged these in Doubts. Resolving closes the report; the writing stays where it is.">
        <WallReportsList
          v2
          reports={rows}
        />
      </AdminPage>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Reported doubts"
        description="Students flagged these in Doubts. Resolve each, or dismiss the report if the content stands."
      />
      <div className="mt-6">
        <WallReportsList
          reports={rows}
        />
      </div>
    </div>
  );
}