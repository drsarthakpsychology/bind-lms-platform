import { BulkLockControls } from "../students/bulk-lock";
import { adminSight } from "@/lib/people/sight";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/design-system/page-header";
import { loadAllBlocks } from "@/lib/access/blocks";
import { FEATURES, RESETS } from "@/lib/access/features";
import { AccessManager, type AccessRow } from "./access-manager";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { AdminPage, Notice } from "../_v2/kit";
import { isTestCohort } from "@/lib/test-mode/rules";
import { allRows } from "@/lib/db/all-rows";

export const metadata: Metadata = { title: "Access" };
export const dynamic = "force-dynamic";

/** People → Access: Full or Lectures only, sections on or off, and resets, for one student or many. */
export default async function AccessPage({ searchParams }: { searchParams: Promise<{ q?: string; cohort?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  // Every control here changes access, which is Super Admin only: a View Admin gets one plain line.
  if (!isSuperAdmin(me)) {
    return uiV2For(await readFlags(), me.role) ? (
      <AdminPage title="Access for many">
        <Notice>Only the Super Admin can change access.</Notice>
      </AdminPage>
    ) : (
      <div className="space-y-6">
        <PageHeader eyebrow="People" title="Access" description="Only the Super Admin can change access." />
      </div>
    );
  }
  const sp = await searchParams;
  const admin = createAdminClient();
  const [{ data: profiles }, cohortsRes, membersRes, blocks] = await Promise.all([
    allRows(() => admin.from("profiles").select("id, email, name, scope, status, is_test").eq("role", "student").order("email").order("id")),
    admin.from("cohorts").select("id, name, course_id, status").order("created_at"),
    allRows(() => admin.from("cohort_members").select("cohort_id, user_id").order("cohort_id").order("user_id")),
    loadAllBlocks(),
  ]);
  const sight = await adminSight();
  const cohorts = cohortsRes.error ? [] : (cohortsRes.data ?? []).filter((c) => !isTestCohort(c) && !sight.hiddenCohorts.has(c.id as string)).map((c) => ({ id: c.id as string, name: c.name as string, courseId: (c.course_id as string | null) ?? null }));
  const inCohort = new Map<string, string[]>();
  for (const m of membersRes.error ? [] : (membersRes.data ?? [])) inCohort.set(m.user_id as string, [...(inCohort.get(m.user_id as string) ?? []), m.cohort_id as string]);
  const rows: AccessRow[] = (profiles ?? [])
    .filter((p) => !sight.hiddenPeople.has(p.id as string))
    .map((p) => ({
      id: p.id as string,
      email: String(p.email ?? ""),
      name: (p.name as string | null) ?? null,
      scope: p.scope === "lectures_only" ? "lectures_only" : "full",
      locked: p.status === "blocked",
      cohortIds: inCohort.get(p.id as string) ?? [],
      off: blocks.byUser.get(p.id as string) ?? [],
    }));

  if (uiV2For(await readFlags(), me.role)) {
    return (
      <AdminPage title="Access for many" lead="Tick one student or many, then change their access, switch a section off or on, or start a section again.">
        {!blocks.ready ? <Notice>Switching sections off needs the new database step (2026_11_access_doubts.sql). Full and Lectures only work now.</Notice> : null}
        <AccessManager
          v2
          rows={rows}
          cohorts={cohorts}
          features={FEATURES.map((f) => ({ key: f.key, label: f.label, group: f.group }))}
          resets={RESETS.map((r) => ({ key: r.key, label: r.label }))}
          initialQuery={sp.q ?? ""}
          initialCohort={sp.cohort ?? ""}
        />
        <details className="group min-w-0 border-t border-[var(--ds-hairline)] pt-3">
          <summary className="inline-flex min-h-11 cursor-pointer items-center type-small font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Pause or resume sign in for everyone</summary>
          <div className="mt-2"><BulkLockControls /></div>
        </details>
      </AdminPage>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Access"
        description="Who can use what. Tick one student or many, then change their access, switch a section off or on, or start a section again."
      />
      {!blocks.ready ? (
        <p className="rounded-2xl border-2 border-foreground bg-primary p-3 text-sm font-semibold text-primary-foreground">
          Switching sections off needs the new database step (2026_11_access_doubts.sql). Full / Lectures only works now.
        </p>
      ) : null}
      <AccessManager
        rows={rows}
        cohorts={cohorts}
        features={FEATURES.map((f) => ({ key: f.key, label: f.label, group: f.group }))}
        resets={RESETS.map((r) => ({ key: r.key, label: r.label }))}
        initialQuery={sp.q ?? ""}
        initialCohort={sp.cohort ?? ""}
      />
    </div>
  );
}
