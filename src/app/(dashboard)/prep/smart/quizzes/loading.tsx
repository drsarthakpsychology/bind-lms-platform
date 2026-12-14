import { ListLoading } from "@/components/ds/loading";

/** Quizzes while they load: the way back and the quiz path as rows. */
export default function Loading() {
  return <ListLoading back width="reading" rows={7} lead />;
}
