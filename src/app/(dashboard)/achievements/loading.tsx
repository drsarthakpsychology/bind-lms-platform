import { ListLoading } from "@/components/ds/loading";

/** Certificates and badges while they load: the title and the list. */
export default function Loading() {
  return <ListLoading title="Certificates and badges" back="Me" rows={5} sub lead />;
}
