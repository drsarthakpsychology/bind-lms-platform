import { ListLoading } from "@/components/ds/loading";
import { PREP_SHORT } from "@/lib/prep/catalog";

/** Mock tests while they load: the way back and the tests as rows. */
export default function Loading() {
  return <ListLoading back={`Back to ${PREP_SHORT}`} width="reading" rows={4} sub />;
}
