import { ListLoading } from "@/components/ds/loading";

/** The league while it loads: the title and the ranked rows. */
export default function Loading() {
  return <ListLoading back="Practise" rows={8} lead width="reading" />;
}
