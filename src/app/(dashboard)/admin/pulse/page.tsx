import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { loadNeedHelp } from "@/lib/people/need-help-data";
import { AdminPage } from "../_v2/kit";
import { NeedHelpList } from "./need-help-list";

export const metadata: Metadata = { title: "Students who need help" };
export const dynamic = "force-dynamic";

/**
 * /admin/pulse: the one list of students who need help (owner, 23 Dec 2026),
 * with the reason on each name. Tap a student to open them, or message them.
 * The rules live in src/lib/people/need-help.ts.
 */
export default async function NeedHelpPage() {
  // Layouts don't re-render on every navigation, so the page checks admin itself.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const data = await loadNeedHelp();
  return (
    <AdminPage title="Students who need help">
      <NeedHelpList data={data} canMessage={isSuperAdmin(me)} />
    </AdminPage>
  );
}
