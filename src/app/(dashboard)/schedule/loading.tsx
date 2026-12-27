import { ListLoading } from "@/components/ds/loading";

/** Schedule while it loads: the title and the week as rows. */
export default function Loading() {
  return <ListLoading title="Schedule" back="Clinic" rows={6} sub lead />;
}
