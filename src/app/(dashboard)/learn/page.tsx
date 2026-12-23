import type { Metadata } from "next";
import { loadNavAccess } from "@/lib/ui/access";
import { LEARN_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { withLecturesHref } from "@/components/navigation/nav-config";
import { myLecturesHref } from "@/lib/courses/my-courses";
import { BookOpen, Pill } from "lucide-react";
import { medicinesOpen } from "@/components/navigation/blocks-config";
import { IconTile, PageFrame, Tile, TileGrid } from "@/components/ds";
import { HubGroups, HubTileGrid } from "@/components/ds/hub";

export const metadata: Metadata = { title: "Learn" };

/** Learn (new design): lectures and the study course, as rows. */
export default async function LearnPage() {
  const nav = await loadNavAccess();
  if (!nav) return null;
  // Lectures goes straight to the one course when there is exactly one (no redirect hop through /courses).
  const lectures = await myLecturesHref(nav.profile.id, nav.profile.role, nav.profile.scope);
  const groups = visibleGroups(LEARN_GROUPS, nav.access).map((g) => ({ ...g, rows: withLecturesHref(g.rows, lectures) }));
  if (nav.blocks) {
    return (
      <PageFrame title="Learn" area="learn">
        {medicinesOpen(nav.access) ? (
          <TileGrid className="lg:grid-cols-2!">
            <Tile tone="blue" art="medicine" size={2} href="/practice/medicines" icon={<Pill />} label="Look up" title="Medicines" meta="Uses, dose, side effects and warnings" className="lg:min-h-36" />
          </TileGrid>
        ) : null}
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
