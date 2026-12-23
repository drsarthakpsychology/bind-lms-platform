import { adminSight } from "@/lib/people/sight";
import { redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { AdminPage } from "../_v2/kit";
import { PageHeader } from "@/components/design-system/page-header";
import { ModulesAdmin } from "./modules-admin";
import { allRows } from "@/lib/db/all-rows";

export const dynamic = "force-dynamic";

/**
 * /admin/modules: publish, schedule, grant and revoke module access.
 * Multi-select + bulk actions: Publish · Schedule · Unpublish · Grant/Revoke
 * to cohort or a single student. Selecting one module expands an explicit
 * access list (who has access, with per-row revoke).
 */
export default async function AdminModulesPage() {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const admin = createAdminClient();

  const [{ data: modules }, { data: allStudents }, { data: grants }, sight] = await Promise.all([
    admin.from("modules").select("id, title, order_index, state, release_at, created_at").order("order_index"),
    allRows(() => admin.from("profiles").select("id, email").eq("role", "student").order("email").order("id")),
    allRows(() => admin.from("module_access").select("module_id, student_id, scope").order("module_id").order("scope").order("student_id")),
    adminSight(),
  ]);
  const students = (allStudents ?? []).filter((s) => !sight.hiddenPeople.has(s.id as string));

  const emailById = new Map((students ?? []).map((s) => [s.id, s.email]));
  const cohortGranted = new Set<string>();
  const grantedByModule = new Map<string, Array<{ id: string; email: string }>>();

  for (const g of grants ?? []) {
    if (g.scope === "cohort") {
      cohortGranted.add(g.module_id);
    } else if (g.student_id && emailById.has(g.student_id)) {
      const list = grantedByModule.get(g.module_id) ?? [];
      list.push({ id: g.student_id, email: emailById.get(g.student_id)! });
      grantedByModule.set(g.module_id, list);
    }
  }

  if (uiV2For(await readFlags(), me.role)) {
    return (
      <AdminPage width="default" title="Modules" lead="Publish, schedule and unpublish modules, and choose exactly who has access.">
        <ModulesAdmin
          v2
          modules={(modules ?? []).map((m) => ({
            id: m.id,
            title: m.title,
            order: m.order_index,
            state: m.state as string,
            releaseAt: m.release_at as string | null,
            cohortGranted: cohortGranted.has(m.id),
            grantedStudents: grantedByModule.get(m.id) ?? [],
          }))}
          students={(students ?? []).map((s) => ({ id: s.id, email: s.email }))}
          canWrite={isSuperAdmin(me)}
        />
      </AdminPage>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Modules"
        description="Publish, schedule and unpublish modules, and control exactly who has access, with the power to revoke it."
      />
      <div className="mt-6">
        <ModulesAdmin
          modules={(modules ?? []).map((m) => ({
            id: m.id,
            title: m.title,
            order: m.order_index,
            state: m.state as string,
            releaseAt: m.release_at as string | null,
            cohortGranted: cohortGranted.has(m.id),
            grantedStudents: grantedByModule.get(m.id) ?? [],
          }))}
          students={(students ?? []).map((s) => ({ id: s.id, email: s.email }))}
          canWrite={isSuperAdmin(me)}
        />
      </div>
    </div>
  );
}
