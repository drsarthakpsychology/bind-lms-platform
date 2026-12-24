import { redirect } from "next/navigation";

/** Reported doubts are a view of Doubts now. Old links land here. */
export default function AdminWallReportsPage() {
  redirect("/admin/doubts?view=reported");
}
