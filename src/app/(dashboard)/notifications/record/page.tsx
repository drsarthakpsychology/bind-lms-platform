import { redirect } from "next/navigation";
import { isAdminLike, isSuperAdmin } from "@/lib/auth/guards";
import { getSession } from "@/lib/auth/session";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { clinicDb } from "@/lib/clinic/db";
import { isRecordKey, readRecords } from "@/lib/today/record";
import { RecordPageView } from "../record-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "What was decided" };

/** One thing a student asked and how it stands, from the list of a notice or from Done. Admins only. */
export default async function RecordPage({ searchParams }: { searchParams: Promise<{ key?: string; no?: string }> }) {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  if (!isAdminLike(session.profile)) redirect("/notifications");
  const { key = "", no } = await searchParams;
  const [r] = isRecordKey(key) ? await readRecords(clinicDb(), session.profile, [key]) : [];
  return <RecordPageView r={r} canWrite={isSuperAdmin(session.profile)} no={no === "1"} back={{ href: "/notifications?done=1", label: "Done" }} />;
}
