import { redirect } from "next/navigation";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { requireAdmin, isSuperAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { loadRoster } from "@/lib/people/roster-data";
import { AddPeopleButton } from "@/components/admin/add-people-panel";
import { PageHeader } from "@/components/design-system/page-header";
import { Button } from "@/components/ui/button";
import { StudentTable } from "./student-table";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { StudentsTableV2 } from "../_v2/students-table";
import { validNumber } from "@/lib/profile-number/rules";
import { numbersSettled, unseen } from "@/lib/profile-number/store";
import { loadParentGaps } from "@/lib/parent-yes/store";
import { hasDetailsToFix } from "@/lib/people/attention";
import { StudentNumbers, StudentNumbersLine } from "../_v2/student-numbers";
import { AdminPage, btn } from "../_v2/kit";
import { HiddenBatchesLine } from "../_v2/hidden-batches";
import { loadHiddenBatches } from "@/lib/people/hidden-batches";

export const dynamic = "force-dynamic";

/**
 * Students: the one place to see and manage every student (2026-11
 * redesign). One account status for everyone (lib/people/account-status),
 * roll numbers, cohorts, last active and lecture progress in one list with
 * no sideways scrolling. Each student opens a profile with tabs for access,
 * activity, credentials and messages.
 */
/** Of the students who are in: who has no number yet, and who has one but has not seen the page that says who sees it. */
async function numberCounts(rows: Awaited<ReturnType<typeof loadRoster>>["rows"]) {
  const here = rows.filter((r) => r.account === "active" && !r.joinsOn);
  const settled = await numbersSettled().catch(() => null);
  const noNumber = here.filter((r) => !validNumber(r.mobile)).length;
  return { noNumber, notSeen: settled && rows.filter((r) => unseen(r, settled)).length };
}

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ cohort?: string; filter?: string; q?: string; account?: string; activity?: string; sort?: string; turn?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const sp = await searchParams;
  const [{ rows, cohorts }, hidden] = await Promise.all([loadRoster(), loadHiddenBatches()]);
  const canWrite = isSuperAdmin(me);
  const active = rows.filter((r) => r.account === "active").length;
  const onNow = rows.filter((r) => r.presence === "now").length;
  const attention = rows.filter((r) => r.flags.length).length;

  if (uiV2For(await readFlags(), me.role)) {
    const gaps = (await requireSuperAdmin()) ? await loadParentGaps(rows.map((r) => r.id)) : null;
    const gapCount = (g: string) => Object.values(gaps ?? {}).filter((x) => x === g).length;
    const parent = gaps ? { missing: gapCount("missing"), ask: gapCount("ask"), only: sp.filter === "parent" || sp.filter === "parent-ask" ? (sp.filter as "parent" | "parent-ask") : null } : null;
    const numbers = { details: rows.filter((r) => hasDetailsToFix(r.flags)).length, neverIn: rows.filter((r) => r.account !== "active" && r.account !== "locked").length, filtered: sp.filter === "details", ...(await numberCounts(rows)), onlyNumber: sp.filter === "number", parent };
    return (
      <AdminPage
        title="Students"
        lead={<StudentNumbersLine {...numbers} />}
        actions={
          canWrite ? (
            <>
              <Link href="/admin/students/logins" data-in-tabs className={btn.quiet}>
                <KeyRound aria-hidden /> Login links
              </Link>
              <AddPeopleButton cohortId={sp.cohort} label="Add students" />
            </>
          ) : undefined
        }
      >
        <HiddenBatchesLine hidden={hidden} />
        <StudentNumbers notSeen={numbers.notSeen} parent={parent} />
        <StudentsTableV2
          key={sp.filter ?? "all"}
          parentGaps={gaps}
          hidden={hidden}
          rows={rows.map((r) => ({
            id: r.id,
            name: r.name,
            email: r.email,
            roll: r.roll,
            mobile: r.mobile,
            account: r.account,
            joinsOn: r.joinsOn,
            presence: r.presence,
            lastSeen: r.lastSeen,
            cohorts: r.cohorts,
            min7: r.min7,
            lecturesDone: r.lecturesDone,
            lecturesAvailable: r.lecturesAvailable,
            scope: r.scope,
            expiresAt: r.expiresAt,
            flags: r.flags,
          }))}
          cohorts={cohorts.map((c) => ({ id: c.id, name: c.name }))}
          canWrite={canWrite}
          initialCohort={sp.cohort ?? ""}
          initialFilter={sp.filter ?? ""}
          initial={{ q: sp.q, account: sp.account, activity: sp.activity, sort: sp.sort, turn: sp.turn }}
        />
      </AdminPage>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="All students"
        description={`${rows.length} students · ${active} have signed in · ${onNow} on VIBHA right now · ${attention} need attention`}
        actions={
          canWrite ? (
            <>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/students/logins"><KeyRound aria-hidden /> Login links</Link>
              </Button>
              <AddPeopleButton cohortId={sp.cohort} label="Add students" />
            </>
          ) : undefined
        }
      />
      <HiddenBatchesLine hidden={hidden} />
      <StudentTable
        rows={rows.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          roll: r.roll,
          mobile: r.mobile,
          account: r.account,
          joinsOn: r.joinsOn,
          presence: r.presence,
          lastSeen: r.lastSeen,
          cohorts: r.cohorts,
          min7: r.min7,
          lecturesDone: r.lecturesDone,
          lecturesAvailable: r.lecturesAvailable,
          scope: r.scope,
          expiresAt: r.expiresAt,
          flags: r.flags,
        }))}
        cohorts={cohorts.map((c) => ({ id: c.id, name: c.name }))}
        canWrite={canWrite}
        initialCohort={sp.cohort ?? ""}
        initialFilter={sp.filter ?? ""}
      />
    </div>
  );
}
