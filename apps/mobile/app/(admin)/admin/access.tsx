import { BulkAccessScreen } from "@/admin/screens/access";
import { CardPage } from "@/ds";

/** Slides up as a card (its own window on iPhone, see src/ds/windows.tsx). */
export default function Page() {
  return (
    <CardPage>
      <BulkAccessScreen />
    </CardPage>
  );
}

// A problem on this screen stays on this screen: Back and Try again (src/nav/area-error.tsx).
export { AreaErrorBoundary as ErrorBoundary } from "@/nav/area-error";
