import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CourseRequestsSection } from "@/components/course-end/admin-section";
import { requireAdmin } from "@/lib/auth/guards";
import { AdminPage } from "../../_v2/kit";

export const metadata: Metadata = { title: "Letters, certificates, data" };
export const dynamic = "force-dynamic";

/** Letters, printed certificates and data copies students asked for. */
export default async function AskedForPage() {
  if (!(await requireAdmin())) redirect("/dashboard");
  return (
    <AdminPage title="Letters, certificates, data">
      <CourseRequestsSection title="Waiting" />
    </AdminPage>
  );
}
