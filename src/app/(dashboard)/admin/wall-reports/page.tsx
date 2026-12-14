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
 * /admin/wall-reports: the reported-content queue. Students report a post
 * or reply (wall_reports, open status); faculty resolves each. The queue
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
      <AdminPage width="default" title="Reported content" lead="Students flagged these on the class wall and in Doubts. Resolving closes the report; the writing stays where it is.">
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
        title="Reported content"
        description="Students flagged these on the class wall and in Doubts. Resolve each, or dismiss the report if the content stands."
      />
      <div className="mt-6">
        <WallReportsList
          reports={rows}
        />
      </div>
    </div>
  );
}