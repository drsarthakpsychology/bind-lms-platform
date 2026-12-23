import { Redirect } from "expo-router";

/** Leave requests moved to the one Requests page. */
export default function LeavesRedirect() {
  return <Redirect href="/admin/clinic/requests" />;
}

// A problem on this screen stays on this screen: Back and Try again (src/nav/area-error.tsx).
export { AreaErrorBoundary as ErrorBoundary } from "@/nav/area-error";
