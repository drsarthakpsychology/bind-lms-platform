import { ListLoading } from "@/components/ds/loading";

/** Revise while it loads: the way back and the modules as rows. */
export default function Loading() {
  return <ListLoading back rows={7} lead sub />;
}
