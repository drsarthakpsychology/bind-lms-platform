import { redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { AdminPage } from "../_v2/kit";
import { loadBatchesToEnd, loadRemoval } from "./actions";
import { RemoveClient } from "./remove-client";

export const metadata = { title: "End a student or batch" };

/**
 * End a batch, a student or a staff account in one of two ways (keep the
 * records, or delete everything), bring ended ones back, and answer the app's
 * account deletion requests. View admins can see it; only a Super Admin can act.
 */
/** Deleting a batch works in runs of up to 40 seconds each. */
export const maxDuration = 120;
export default async function RemovePeoplePage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const [data, batches] = await Promise.all([loadRemoval(), loadBatchesToEnd()]);
  if (!data) redirect("/admin");
  return (
    <AdminPage title="End a student or batch" lead="Two choices: end and keep certificates and records, or end and delete everything for good." back={{ href: "/admin/more", label: "More" }}>
      <RemoveClient data={data} batches={batches} canWrite={isSuperAdmin(me)} />
    </AdminPage>
  );
}
