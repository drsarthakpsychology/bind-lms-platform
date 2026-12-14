import { ListLoading } from "@/components/ds/loading";

/** Notifications while they load: the title and the rows. */
export default function Loading() {
  return <ListLoading title="Notifications" rows={6} sub />;
}
