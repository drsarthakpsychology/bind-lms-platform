import { ListLoading } from "@/components/ds/loading";

/** An overall board while it loads: the way back, the title, the ranked rows. */
export default function Loading() {
  return <ListLoading back="Leaderboard" width="reading" rows={8} lead />;
}
