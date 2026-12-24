import * as React from "react";
import type { Metadata } from "next";
import { loadNavAccess } from "@/lib/ui/access";
import { LEARN_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { withLecturesHref } from "@/components/navigation/nav-config";
import { myLecturesHref } from "@/lib/courses/my-courses";
import { BookOpen } from "lucide-react";
import { medicinesOpen } from "@/components/navigation/blocks-config";
import { IconTile, PageFrame, TileGrid, TileWait } from "@/components/ds";
import { ContinueTile, HubGroups, HubTileGrid, MedicinesTile } from "@/components/ds/hub";
import { loadHomeModel, type HomeModel } from "@/lib/home/model";
import { ThisWeek } from "./this-week";

export const metadata: Metadata = { title: "Learn" };

/** What to carry on with, the same as on Today. Nothing left, or it did not load: no tile, and Medicines takes the row. */
async function CarryOn({ from }: { from: Promise<HomeModel | null> }) {
  const home = await from;
  return home && !home.allDone ? <ContinueTile step={home.step} progress={home.progress} /> : null;
}

async function OnComputer({ from, lecturesHref }: { from: Promise<HomeModel | null>; lecturesHref: string }) {
  const home = await from;
  return home ? <ThisWeek home={home} lecturesHref={lecturesHref} /> : null;
}

/** Learn (new design): lectures and the study course, as rows. */
export default async function LearnPage() {
  const nav = await loadNavAccess();
  if (!nav) return null;
  // Lectures goes straight to the one course when there is exactly one (no redirect hop through /courses).
  const lectures = await myLecturesHref(nav.profile.id, nav.profile.role, nav.profile.scope);
  const groups = visibleGroups(LEARN_GROUPS, nav.access).map((g) => ({ ...g, rows: withLecturesHref(g.rows, lectures) }));
  if (nav.blocks) {
    const home = loadHomeModel(nav.profile, { preview: nav.preview }).catch(() => null);
    return (
      <PageFrame title="Learn" area="learn" width="hub" className="gap-6 md:gap-8">
        <TileGrid label="Start here" className="ds-tiles-fill">
          <React.Suspense fallback={<TileWait />}>
            <CarryOn from={home} />
          </React.Suspense>
          {medicinesOpen(nav.access) ? <MedicinesTile /> : null}
        </TileGrid>
        <HubTileGrid label="Learn" rows={groups.flatMap((g) => g.rows)} />
        <React.Suspense fallback={null}>
          <OnComputer from={home} lecturesHref={lectures} />
        </React.Suspense>
      </PageFrame>
    );
  }
  return (
    <PageFrame title="Learn" area="learn" band art={<IconTile><BookOpen /></IconTile>}>
      <HubGroups groups={groups} />
    </PageFrame>
  );
}
