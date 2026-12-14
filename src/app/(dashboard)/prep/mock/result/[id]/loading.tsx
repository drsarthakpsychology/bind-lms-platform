import { StatsLoading } from "@/components/ds/loading";

/** A mock test result while it loads: the way back, the score numbers, then the parts. */
export default function Loading() {
  return <StatsLoading back="Back to Mock tests" numbers={3} rows={4} />;
}
