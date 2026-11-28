import { useLocalSearchParams } from "expo-router";

import { PractiseGroup } from "@/practise/hub";

export default function PractiseGroupRoute() {
  const { group = "cases" } = useLocalSearchParams<{ group: string }>();
  return <PractiseGroup group={String(group)} />;
}

// A problem on this screen stays on this screen: Back and Try again (src/nav/area-error.tsx).
export { AreaErrorBoundary as ErrorBoundary } from "@/nav/area-error";
