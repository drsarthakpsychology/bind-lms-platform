import { redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { loadPeople, loadPipeline, nowMs } from "@/lib/crm/people";
import { emailAllowance } from "@/lib/email/personal";
import { PageHeader } from "@/components/design-system/page-header";
import { PeopleView } from "./people-view";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { AdminPage, LoadError } from "../_v2/kit";
import { crmDay, dueLine } from "@/lib/app-api/contract-crm";
import { waitsToday } from "@/lib/crm/stages";
import { PipelineV2 } from "./pipeline-v2";

export const dynamic = "force-dynamic";

/** Null when the people could not be read: the page says so, it never shows an empty or a shorter list. */
const orNull = <T,>(p: Promise<T>): Promise<T | null> =>
  p.catch((e: unknown) => {
    console.error("admin enquiries:", e instanceof Error ? e.message : e);
    return null;
  });
const COULD_NOT = "the enquiries";

/** People: the CRM: every enquiry and student in one pipeline. */
export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { view } = await searchParams;
  const admin = createAdminClient();
  if (uiV2For(await readFlags(), me.role)) {
    const [pipe, allowance, waitingRes] = await Promise.all([
      orNull(loadPipeline(admin)),
      emailAllowance(admin),
      admin.from("email_sends").select("id", { count: "exact", head: true }).eq("status", "pending").eq("template_id", "pipeline"),
    ]);
    if (!pipe) {
      return (
        <AdminPage title="Enquiries">
          <LoadError what={COULD_NOT} />
        </AdminPage>
      );
    }
    const today = crmDay(new Date(nowMs()).toISOString());
    const due = pipe.people.filter((p) => waitsToday(p, today)).length;
    return (
      <AdminPage title="Enquiries" lead={dueLine(due, 0) || "Nobody waits today"}>
        <PipelineV2 people={pipe.people} cohorts={pipe.cohorts} canWrite={isSuperAdmin(me)} paymentReady={pipe.paymentReady} allowance={allowance} waiting={waitingRes.error ? 0 : (waitingRes.count ?? 0)} />
      </AdminPage>
    );
  }
  const people = await orNull(loadPeople(admin));
  if (!people) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="People" title="Enquiries" />
        <LoadError what={COULD_NOT} />
      </div>
    );
  }
  const due = people.filter((p) => p.followUpAt && new Date(p.followUpAt).getTime() <= nowMs() + 86400000).length;
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Enquiries"
        description={`${people.length} people · ${people.filter((p) => p.newEnquiry).length} new enquiries · ${due} follow-up${due === 1 ? "" : "s"} due`}
      />
      <PeopleView people={people} initialView={view} />
    </div>
  );
}
