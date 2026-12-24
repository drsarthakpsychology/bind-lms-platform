import { Redirect } from "expo-router";

/** Reported doubts are a view of Doubts and concerns now. Old links and notices land here. */
export default function WallReportsRoute() {
  return <Redirect href="/admin/doubts?view=reported" />;
}

// A problem on this screen stays on this screen: Back and Try again (src/nav/area-error.tsx).
export { AreaErrorBoundary as ErrorBoundary } from "@/nav/area-error";
