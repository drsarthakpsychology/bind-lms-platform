import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { markRows } from "@/lib/lab/marks";
import { readLabMarks } from "@/lib/lab/marks-server";
import { AdminPage, LoadError } from "../../_v2/kit";
import { setLabMarkAction } from "./actions";
import { MarksList } from "./marks-list";

export const metadata: Metadata = { title: "Lab experiments" };
export const dynamic = "force-dynamic";

/** /admin/lab/experiments: hide one experiment, or say a teacher has checked it. Any admin reads it; the Super Admin changes it. */
export default async function LabExperimentsPage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const marks = await readLabMarks();
  return (
    <AdminPage title="Lab experiments" lead="Hide one experiment without closing the Lab. Only admins see the teacher mark." back={{ href: "/admin/lab", label: "Lab work" }}>
      {marks ? <MarksList rows={markRows(marks)} canWrite={isSuperAdmin(me)} save={setLabMarkAction} /> : <LoadError what="Lab experiments" href="/admin/lab/experiments" />}
    </AdminPage>
  );
}
