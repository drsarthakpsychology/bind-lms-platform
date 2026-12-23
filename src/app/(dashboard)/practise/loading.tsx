import { HubTilesLoading } from "@/components/ds/hub";
import { HubLoading } from "@/components/ds/loading";
import { BlocksSwitch } from "@/components/ds/v2";

/** Practise while it loads: the hub's title and its groups of rows. */
export default function Loading() {
  return <BlocksSwitch next={<HubTilesLoading title="Practise" wide={1} tiles={6} />} old={<HubLoading title="Practise" />} />;
}
