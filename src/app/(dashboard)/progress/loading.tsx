import { StatsLoading } from "@/components/ds/loading";

/** Progress while it loads: the title, the numbers, then rows. */
export default function Loading() {
  return <StatsLoading title="My progress" back="Me" numbers={2} />;
}
