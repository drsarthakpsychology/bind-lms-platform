import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { reviewList } from "@/lib/prep/written-server";
import { agoLabel } from "@/lib/analytics/timeline";
import { AdminPage, Empty, RowLink, Rows, ViewTabs } from "../../_v2/kit";

export const metadata: Metadata = { title: "Written answers" };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

/** Long and short answers students sent for marking: waiting (oldest first) and marked. */
export default async function WrittenAnswersPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  if (!(await requireAdmin())) redirect("/dashboard");
  const marked = (await searchParams).show === "marked";
  const list = await reviewList(marked ? "marked" : "sent");
  return (
    <AdminPage title="Written answers" back={{ href: "/admin/submissions", label: "Submitted work" }}>
      <ViewTabs
        label="Which answers"
        current={marked ? "marked" : "sent"}
        tabs={[
          { id: "sent", label: "To mark", href: "/admin/submissions/written", count: marked ? null : list.length },
          { id: "marked", label: "Marked", href: "/admin/submissions/written?show=marked" },
        ]}
      />
      {list.length ? (
        <Rows label={marked ? "Marked answers" : "Answers to mark"}>
          {list.map((r) => (
            <RowLink key={r.id} href={`/admin/submissions/written/${r.id}`} title={r.student} meta={<><span className="block">{r.question}</span>{r.words ? <span className="line-clamp-1">{r.words}</span> : null}</>} end={r.score ?? <><span>{agoLabel(r.sentAt)}</span><span className="type-caption">{day(r.sentAt)}</span></>} />
          ))}
        </Rows>
      ) : (
        <Empty>{marked ? "No marked answers yet." : "Nothing to mark."}</Empty>
      )}
    </AdminPage>
  );
}
