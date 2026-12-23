import { Redirect, useLocalSearchParams } from "expo-router";

/** One student has one page: this older address opens it on OPD. */
export default function OpdStudentMoved() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={`/student/${encodeURIComponent(String(id ?? ""))}?tab=opd`} />;
}

// A problem on this screen stays on this screen: Back and Try again (src/nav/area-error.tsx).
export { AreaErrorBoundary as ErrorBoundary } from "@/nav/area-error";
