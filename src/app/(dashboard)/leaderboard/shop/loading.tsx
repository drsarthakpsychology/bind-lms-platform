import { ListLoading } from "@/components/ds/loading";

/** The XP shop while it loads: the way back, the title, the items. */
export default function Loading() {
  return <ListLoading back="Leaderboard" title="XP shop" rows={5} sub lead />;
}
