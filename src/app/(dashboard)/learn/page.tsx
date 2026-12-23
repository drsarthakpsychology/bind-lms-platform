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
import { loadHomeModel } from "@/lib/home/model";

export const metadata: Metadata = { title: "Learn" };

/** What to carry on with, the same as on Today. Nothing left, or it did not load: no tile, and Medicines takes the row. */
async function CarryOn({ nav }: { nav: NonNullable<Awaited<ReturnType<typeof loadNavAccess>>> }) {
  const home = await loadHomeModel(nav.profile, { preview: nav.preview }).catch(() => null);
  return home && !home.allDone ? <ContinueTile step={home.step} progress={home.progress} /> : null;
}

/** Learn (new design): lectures and the study course, as rows. */
export default async function LearnPage() {
  const nav = await loadNavAccess();
  if (!nav) return null;
  // Lectures goes straight to the one course when there is exactly one (no redirect hop through /courses).
  const lectures = await myLecturesHref(nav.profile.id, nav.profile.role, nav.profile.scope);
  const groups = visibleGroups(LEARN_GROUPS, nav.access).map((g) => ({ ...g, rows: withLecturesHref(g.rows, lectures) }));
  if (nav.blocks) {
    return (
      <PageFrame title="Learn" area="learn" className="gap-6 md:gap-8">
        <TileGrid label="Start here" className="ds-tiles-fill">
          <React.Suspense fallback={<TileWait />}>
            <CarryOn nav={nav} />
          </React.Suspense>
          {medicinesOpen(nav.access) ? <MedicinesTile /> : null}
        </TileGrid>
        <HubTileGrid label="Learn" rows={groups.flatMap((g) => g.rows)} />
      </PageFrame>
    );
  }
  return (
    <PageFrame title="Learn" area="learn" band art={<IconTile><BookOpen /></IconTile>}>
      <HubGroups groups={groups} />
    </PageFrame>
  );
}
