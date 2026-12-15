import { router } from "expo-router";

import { EmptyState, Screen } from "@/ds";

/**
 * An address the app has no screen for (an old link, a website page that is
 * not in the app): say so plainly with one way back, instead of the router's
 * own "unmatched route" page, which lists every screen.
 */
export default function NotFound() {
  return (
    <Screen safeTop testID="not-found">
      <EmptyState mood="missing" title="This page is not in the app" action={{ label: "Home", primary: true, onPress: () => router.replace("/") }} testID="not-found-home" />
    </Screen>
  );
}
