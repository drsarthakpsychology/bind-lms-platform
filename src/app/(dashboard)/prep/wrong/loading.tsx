import { ListLoading } from "@/components/ds/loading";
import { PREP_SHORT } from "@/lib/prep/catalog";

/** Questions to try again while they load: the way back and the rows. */
export default function Loading() {
  return <ListLoading back={`Back to ${PREP_SHORT}`} width="reading" rows={6} sub />;
}
