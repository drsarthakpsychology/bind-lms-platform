import { FormLoading } from "@/components/ds/loading";

/** Settings while they load: the title and the fields. */
export default function Loading() {
  return <FormLoading title="Settings" fields={5} />;
}
