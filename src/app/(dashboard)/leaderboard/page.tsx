import type { Metadata } from "next";
import { Suspense } from "react";
import { PageFrame } from "@/components/ds";
import { Bone, Rows, StreamBones } from "@/components/ds/loading";
import { AdminBoard } from "@/components/standing/admin-board";
import { isAdminLike } from "@/lib/auth/guards";
import { getSession } from "@/lib/auth/session";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import type { PointsBoard } from "@/lib/app-api/contract-practise-admin";
import { loadMyPoints } from "@/lib/points/view";
import { parseAdminQuery } from "@/lib/standing/admin-board";
import { loadAdminBoard } from "@/lib/standing/admin-board-data";
import { LEADERBOARD } from "@/lib/standing/boards";
import { PointsBoardView } from "./points-board";

export const metadata: Metadata = { title: LEADERBOARD.label };
export const dynamic = "force-dynamic";

/** /leaderboard: the one leaderboard. Students see their batch (src/lib/points/view.ts); admins see every student. */
export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  if (isAdminLike(session.profile)) {
    const sp = await searchParams;
    const board = sp.board === "all" ? "overall" : "league";
    return <AdminBoard board={board} data={await loadAdminBoard(board, parseAdminQuery(sp))} />;
  }
  // The title shows at once; the numbers stream in.
  const mine = loadMyPoints(session.profile.id).catch((e: unknown) => {
    console.error("leaderboard:", e instanceof Error ? e.message : e);
    return null;
  });
  return (
    <PageFrame
      width="reading"
      back={{ href: "/practise", label: "Practise" }}
      title={LEADERBOARD.label}
      lead={
        <Suspense fallback={<Bone className="inline-block h-4 w-40 align-middle" />}>
          <Lead mine={mine} />
        </Suspense>
      }
    >
      <Suspense fallback={<Waiting />}>
        <Body mine={mine} />
      </Suspense>
    </PageFrame>
  );
}

type Mine = Promise<PointsBoard | null>;

async function Lead({ mine }: { mine: Mine }) {
  const d = await mine;
  return <>{d ? [d.batch, d.weekLine].filter(Boolean).join(". ") : "Your points and your batch"}</>;
}

async function Body({ mine }: { mine: Mine }) {
  const d = await mine;
  return d ? <PointsBoardView data={d} /> : <p className="type-body">We could not load the leaderboard just now. Please open it again in a minute.</p>;
}

function Waiting() {
  return (
    <StreamBones>
      <div aria-hidden className="ds-tiles ds-tiles-still">
        <Bone className="h-33 rounded-(--ds-radius)" />
        <Bone className="h-33 rounded-(--ds-radius)" />
        <Bone className="col-span-2 h-44 rounded-(--ds-radius)" />
      </div>
      <Rows n={5} lead />
    </StreamBones>
  );
}
