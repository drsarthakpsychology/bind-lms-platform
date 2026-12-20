import { redirect } from "next/navigation";

import { studentHref } from "@/components/admin/student-link";
import { clinicAdmin } from "../../_ui/page-bits";

export const dynamic = "force-dynamic";

/** The old address of one student's clinic record. It now lives on the student's own page, under Clinic. */
export default async function ClinicStudentPage({ params, searchParams }: { params: Promise<{ userId: string }>; searchParams: Promise<{ cohort?: string }> }) {
  const { cohort } = await clinicAdmin(searchParams);
  const { userId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(userId)) redirect("/admin/clinic/trackers");
  redirect(studentHref(userId, { tab: "clinic", cohort }));
}
