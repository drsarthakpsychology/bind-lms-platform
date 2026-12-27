import { ListLoading } from "@/components/ds/loading";

/** My attendance while it loads: the title and the sessions as rows. */
export default function Loading() {
  return <ListLoading title="My attendance" back="Clinic" rows={6} sub />;
}
