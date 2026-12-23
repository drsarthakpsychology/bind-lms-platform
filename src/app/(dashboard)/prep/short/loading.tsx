import { ListLoading } from "@/components/ds/loading";
import { PREP_SHORT } from "@/lib/prep/catalog";

/** Short answers while they load: the way back and the lists as rows. */
export default function Loading() {
  return <ListLoading back={`Back to ${PREP_SHORT}`} width="reading" rows={6} sub />;
}
