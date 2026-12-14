import { ListLoading } from "@/components/ds/loading";
import { PREP_SHORT } from "@/lib/prep/catalog";

/** A subject while it loads: the way back, the title, the topics as rows (not the Prep hub's shape). */
export default function Loading() {
  return <ListLoading back={PREP_SHORT} width="reading" rows={7} sub />;
}
