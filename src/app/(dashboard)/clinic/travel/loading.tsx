import { FormLoading } from "@/components/ds/loading";

/** Travel while it loads: its own title and form, not the Clinic page's tiles. */
export default function Loading() {
  return <FormLoading title="Travel" width="default" />;
}
