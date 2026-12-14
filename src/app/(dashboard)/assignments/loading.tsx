import { HubLoading } from "@/components/ds/loading";

/** My tasks while it loads: the title, then groups of rows (the page's own shape). */
export default function Loading() {
  return <HubLoading title="My tasks" groups={2} />;
}
