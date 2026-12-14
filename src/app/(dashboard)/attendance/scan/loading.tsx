import { FormLoading } from "@/components/ds/loading";

/** The scan screen while it opens: its title and the one panel. */
export default function Loading() {
  return <FormLoading title="Scan attendance" fields={1} />;
}
