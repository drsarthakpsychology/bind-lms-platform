import type { Metadata } from "next";
import { loadNavAccess } from "@/lib/ui/access";
import { PRACTISE_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { Stethoscope } from "lucide-react";
import { IconTile, PageFrame } from "@/components/ds";
import { HubGroups, HubTileGrid } from "@/components/ds/hub";

export const metadata: Metadata = { title: "Practise" };

/** Said only where the name alone does not say it. */
const PRACTISE_META = { "/practice/daily": "One new patient every day" };

/** Practise (new design): cases, games and exam prep, as rows. */
export default async function PractisePage() {
  const nav = await loadNavAccess();
  if (!nav) return null;
  const groups = visibleGroups(PRACTISE_GROUPS, nav.access);
  return (
    <PageFrame title="Practise" area="practise" {...(nav.blocks ? {} : { band: true, art: <IconTile><Stethoscope /></IconTile> })}>
      {groups.length ? nav.blocks ? <HubTileGrid label="Practise" rows={groups.flatMap((g) => g.rows)} first meta={PRACTISE_META} /> : <HubGroups groups={groups} /> : <p className="type-body text-muted-foreground">Nothing to practise yet. Your cases and games open here when your course starts.</p>}
    </PageFrame>
  );
}
