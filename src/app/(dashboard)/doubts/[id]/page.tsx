import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { isAdminLike } from "@/lib/auth/guards";
import { loadMyCohorts } from "@/lib/cohorts/access";
import { loadDoubt } from "@/lib/doubts/data";
import { doubtsClosed } from "@/lib/doubts/gate";
import { DoubtThreadView } from "../doubts-ui";
import { backLinkClass } from "@/components/design-system/back-link";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { uiV2Role } from "@/lib/ui/v2-server";
import { DoubtThreadV2 } from "../doubts-v2";
import { NumberDecision } from "@/components/profile-number/number-decision";
import { numberAskIn } from "@/lib/profile-number/store";
import { adminDetailsLine, findPatientDetailsBy } from "@/lib/privacy/patient-details";

export const metadata: Metadata = { title: "Doubt" };
export const dynamic = "force-dynamic";

export default async function DoubtPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  // Same rule as the board (../page.tsx): a View Admin reads every thread the board lists.
  const isAdmin = isAdminLike(session.profile);
  if (!isAdmin && (await doubtsClosed(session.profile, id))) redirect("/dashboard?off=1");
  const cohorts = await loadMyCohorts(session.profile.id);
  const thread = await loadDoubt(id, { userId: session.profile.id, isAdmin, cohortIds: cohorts.map((c) => c.id) });
  if (!thread) notFound();

  // The admin sees which posts may name a patient. Private concerns are not checked.
  const look: Record<string, string> = {};
  if (isAdmin && thread.kind === "doubt") {
    for (const p of [{ ...thread, body: `${thread.title}\n${thread.body}` }, ...thread.replies]) {
      const line = p.mine ? null : adminDetailsLine(findPatientDetailsBy(p.author, p.body), p.createdAt);
      if (line) look[p.id] = line;
    }
  }

  // The notice about a hidden number leads here: he decides under the message.
  const decide = session.profile.role === "admin" && thread.kind === "complaint" && (await numberAskIn(id)) ? <NumberDecision doubtId={id} name={thread.author.split(/\s+/)[0] || "them"} /> : null;

  if (await uiV2Role(session.profile.role))
    return (
      <>
        {decide}
        <DoubtThreadV2 thread={thread} cohortId={cohorts[0]?.id ?? null} viewerId={session.profile.id} look={look} />
      </>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/doubts" className={backLinkClass}>
        <ArrowLeft className="size-4" aria-hidden /> Back to Doubts
      </Link>
      {decide}
      <DoubtThreadView thread={thread} cohortId={cohorts[0]?.id ?? null} viewerId={session.profile.id} />
    </div>
  );
}
