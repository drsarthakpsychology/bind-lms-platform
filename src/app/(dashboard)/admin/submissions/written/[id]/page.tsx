import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { reviewById, reviewList } from "@/lib/prep/written-server";
import { AdminPage } from "../../../_v2/kit";
import { MarkDesk } from "./mark-desk";

export const metadata: Metadata = { title: "Mark an answer" };

/** One written answer beside its point list, for marking. */
export default async function MarkAnswerPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { id } = await params;
  const [r, waiting] = await Promise.all([reviewById(id), reviewList("sent")]);
  if (!r) notFound();
  const next = waiting.find((x) => x.id !== r.id);
  return (
    <AdminPage title={r.student} back={{ href: "/admin/submissions/written", label: "Written answers" }}>
      <MarkDesk key={r.id} review={r} viewerId={me.id} canMark={isSuperAdmin(me)} next={next ? `/admin/submissions/written/${next.id}` : null} />
    </AdminPage>
  );
}
