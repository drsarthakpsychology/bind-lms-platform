import { HubTilesLoading } from "@/components/ds/hub";
import { HubLoading } from "@/components/ds/loading";
import { BlocksSwitch } from "@/components/ds/v2";

/** Learn while it loads: the hub's title and its groups of rows. */
export default function Loading() {
  return <BlocksSwitch next={<HubTilesLoading title="Learn" wide={1} tiles={4} />} old={<HubLoading title="Learn" />} />;
}
