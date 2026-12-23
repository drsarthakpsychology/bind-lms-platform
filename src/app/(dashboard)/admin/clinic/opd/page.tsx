import { addExtra, removeExtra, discardPlan, generatePlan, loadOpdSettings, loadOverview, loadPlan, loadQuotas, movePlan, publishPlan, saveOpdSettings, setQuota, setStudentBatch } from "../../../_clinic/bridge";
import Link from "next/link";

import { AdminPage, Block, More, Notice, link } from "../../_v2/kit";
import { OpdSteps } from "../_ui/opd-steps";
import { CohortSwitch } from "../_ui/overview";
import { OpdPlan, OpdSettingsForm, QuotaTable } from "../_ui/opd";
import { casesUnsetLine, planSummary } from "../_ui/opd-logic";
import { clinicAdmin } from "../_ui/page-bits";

import { ClinicLoadError } from "../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "OPD days" };

/** OPD step 7: the OPD days by seats (generate, move, publish) and their seats and settings. Cases per student: step 3 (part=cases). */
export default async function OpdAdminPage({ searchParams }: { searchParams: Promise<{ cohort?: string; part?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort, q } = await clinicAdmin(Promise.resolve(sp));
  const ov = await loadOverview(cohort);
  if (!ov.ok || !ov.data.cohortId) {
    return <AdminPage title="OPD days">{ov.ok ? <p className="type-small text-muted-foreground">Make a cohort first.</p> : <ClinicLoadError res={ov} what="OPD" href={`/admin/clinic/opd${q}`} />}</AdminPage>;
  }
  const cohortId = ov.data.cohortId;
  const [settings, quotas, plan] = await Promise.all([loadOpdSettings(cohortId), loadQuotas(cohortId), loadPlan(cohortId)]);
  const unset = quotas.ok ? casesUnsetLine(quotas.data.rows) : null;
  const casesHref = `/admin/clinic/opd?part=cases&cohort=${cohortId}`;
  // Step 3, Arrange: cases per student, its one place (the table was left on step 7 by mistake; owner 21 Dec 2026).
  if (sp.part === "cases") {
    return (
      <AdminPage title="Cases per student" actions={<CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(id) => `/admin/clinic/opd?part=cases&cohort=${id}`} />}>
        <OpdSteps cohortId={cohortId} here="quota" />
        {unset ? <Notice>{unset}</Notice> : null}
        <Block title="Students">{quotas.ok ? <QuotaTable data={quotas.data} actions={{ setQuota, addExtra, removeExtra, setBatch: setStudentBatch }} canWrite={canWrite} /> : <ClinicLoadError res={quotas} what="the cases" />}</Block>
      </AdminPage>
    );
  }
  return (
    <AdminPage title="OPD days" lead={plan.ok ? planSummary(plan.data) || undefined : undefined} actions={<CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(id) => `/admin/clinic/opd?cohort=${id}`} />}>
      <OpdSteps cohortId={cohortId} here="cases" />
      <p className="type-small">
        Cases per student is in step 3, Arrange.{" "}
        <Link className={link} href={casesHref}>
          Open cases per student
        </Link>
      </p>
      <Block title="Days">{plan.ok ? <OpdPlan key={`${plan.data.state}-${plan.data.days.length}`} plan={plan.data} actions={{ generate: generatePlan, move: movePlan, publish: publishPlan, discard: discardPlan }} canWrite={canWrite} /> : <ClinicLoadError res={plan} what="the OPD days" />}</Block>
      {settings.ok ? (
        <More summary="Seats and settings">
          <OpdSettingsForm s={settings.data} save={saveOpdSettings} canWrite={canWrite} datesHref={`/admin/clinic/opd-board?cohort=${cohortId}&view=list`} />
        </More>
      ) : (
        <ClinicLoadError res={settings} what="the settings" />
      )}
    </AdminPage>
  );
}
