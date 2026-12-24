import { ListLoading } from "@/components/ds/loading";

/** Your map while it loads: the way back to Progress, the real title, then the rows to fix. */
export default function Loading() {
  return <ListLoading back="My progress" title="What you know, and what to fix" rows={5} sub />;
}
