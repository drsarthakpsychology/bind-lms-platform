import type { Metadata } from "next";
import { getSession } from "@/lib/auth/session";
import { loadMyCohorts } from "@/lib/cohorts/access";
import { loadConduct } from "@/lib/wall/conduct";
import { doubtsReady, loadDoubts } from "@/lib/doubts/data";
import { DoubtsBoard } from "./doubts-ui";
import Link from "next/link";
import { ArrowRight, MessagesSquare } from "lucide-react";
import { ToolHeader } from "@/components/help/tool-header";
import { loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { blockedBy } from "@/lib/access/features";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { uiV2Role } from "@/lib/ui/v2-server";
import { PageFrame, EmptyLine } from "@/components/ds";
import { DoubtsV2 } from "./doubts-v2";

export const metadata: Metadata = { title: "Doubts" };
export const dynamic = "force-dynamic";

/** The cohort doubts board: students ask and answer each other; complaints go privately to the admin. */
export default async function DoubtsPage({ searchParams }: { searchParams: Promise<{ cohort?: string }> }) {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const isAdmin = session.profile.role === "admin" || session.profile.role === "view_admin";
  const sp = await searchParams;

  const v2 = await uiV2Role(session.profile.role);

  if (!(await doubtsReady())) {
    if (v2) {
      return (
        <PageFrame title="Doubts">
          <EmptyLine title={isAdmin ? "The doubts board is not set up yet" : "Doubts open soon"}>{isAdmin ? "It needs the database step 2026_11_access_doubts.sql." : undefined}</EmptyLine>
        </PageFrame>
      );
    }
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-h1">Doubts</h1>
        <p className="mt-2 rounded-2xl border-2 border-foreground bg-primary p-4 text-sm font-semibold text-primary-foreground">
          {isAdmin ? "The doubts board needs the database step 2026_11_access_doubts.sql." : "Doubts open soon."}
        </p>
      </div>
    );
  }

  const [cohorts, conduct] = await Promise.all([loadMyCohorts(session.profile.id), loadConduct(session.profile)]);
  const items = await loadDoubts({ userId: session.profile.id, isAdmin, cohortIds: cohorts.map((c) => c.id), cohortFilter: isAdmin ? sp.cohort ?? null : null });
  // The Wall link shows only where the Wall opens: full accounts, not switched off for this student.
  const myBlocks: BlocksRead = session.profile.role === "student" ? await loadMyBlocks(session.profile.id) : { ready: true, blocked: [] };
  const wallBlocked = myBlocks.ready ? blockedBy("/wall", myBlocks.blocked) : "/wall"; // unreadable blocks: hide the Wall
  const showWall = !isAdmin && session.profile.scope !== "lectures_only" && !wallBlocked;
  const group = cohorts.length ? cohorts.map((c) => c.name).join(" & ") : "your batch";

  if (v2) {
    return (
      <DoubtsV2
        viewerId={session.profile.id}
        items={items}
        canAskCohort={cohorts[0]?.id ?? null}
        canAsk={!isAdmin}
        group={isAdmin ? undefined : group}
        showWall={showWall}
        conduct={conduct}
        adminNote={
          isAdmin ? (
            <>
              This is the board as students see it. To reply, open{" "}
              <Link href="/admin/doubts" className="font-semibold text-link underline underline-offset-4">
                Doubts and concerns
              </Link>{" "}
              in Review.
            </>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ToolHeader
        eyebrow="Doubts"
        title={isAdmin ? "Doubts board" : "Ask your batch"}
        tip={{
          id: "doubts",
          steps: [`${group[0].toUpperCase()}${group.slice(1)} sees what you post here. Anyone can answer.`, "A concern about the course or your account goes privately to the VIBHA team instead."],
        }}
      />
      {isAdmin ? (
        <p className="rounded-2xl border-2 border-foreground bg-card p-3 text-sm">
          You&apos;re seeing the board as students see it. To reply to doubts and private concerns, use <Link href="/admin/doubts" className="font-bold text-link underline">Review → Doubts &amp; concerns</Link>.
        </p>
      ) : null}
      <DoubtsBoard viewerId={session.profile.id} items={items} canAskCohort={cohorts[0]?.id ?? null} canAsk={!isAdmin} conduct={conduct} />
      {/* The batch Wall is not a menu place of its own: it opens from here. */}
      {showWall ? (
        <Link href="/wall" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-link underline-offset-4 hover:underline">
          <MessagesSquare className="size-4" aria-hidden /> Wall: posts from your batch <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
