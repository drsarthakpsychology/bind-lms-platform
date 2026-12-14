import { ListLoading } from "@/components/ds/loading";

/** Long answers in a topic while they load: the way back and the answers as rows. */
export default function Loading() {
  return <ListLoading back width="reading" rows={6} sub />;
}
