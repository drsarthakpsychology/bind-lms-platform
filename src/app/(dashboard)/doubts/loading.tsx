import { ListLoading } from "@/components/ds/loading";

/** Doubts while they load: the title and the questions as rows. */
export default function Loading() {
  return <ListLoading title="Doubts" rows={6} sub width="reading" />;
}
