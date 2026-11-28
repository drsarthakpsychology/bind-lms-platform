import { Redirect } from "expo-router";

/** Learning insights now live in the Learning tab, Whole class view. Old links land there. */
export default function InsightsRedirect() {
  return <Redirect href="/admin/teaching?view=class" />;
}

// A problem on this screen stays on this screen: Back and Try again (src/nav/area-error.tsx).
export { AreaErrorBoundary as ErrorBoundary } from "@/nav/area-error";
