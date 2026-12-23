import { redirect } from "next/navigation";

/** Leave requests moved to the one Requests page. */
export default async function ClinicLeavePage({ searchParams }: { searchParams: Promise<{ cohort?: string }> }) {
  const { cohort } = await searchParams;
  redirect(`/admin/clinic/requests${cohort ? `?cohort=${encodeURIComponent(cohort)}` : ""}#leave`);
}
