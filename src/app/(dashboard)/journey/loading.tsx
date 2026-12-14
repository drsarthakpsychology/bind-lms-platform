import { ListLoading } from "@/components/ds/loading";

/** My journey while it loads: the title and the entries as rows. */
export default function Loading() {
  return <ListLoading title="My journey" rows={5} sub />;
}
