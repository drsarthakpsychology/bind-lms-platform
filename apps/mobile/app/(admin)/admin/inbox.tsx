import { Redirect } from "expo-router";

/** Old links to the inbox (notifications, saved to-dos) open the Messages tab, where the inbox lives. */
export default function InboxRedirect() {
  return <Redirect href="/admin/messages" />;
}

// A problem on this screen stays on this screen: Back and Try again (src/nav/area-error.tsx).
export { AreaErrorBoundary as ErrorBoundary } from "@/nav/area-error";
