import { router, type ErrorBoundaryProps } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { Button, Screen, T } from "@/ds";
import { space } from "@/theme";

/**
 * A problem drawing one screen (a lecture, a study section, a game, a clinic or admin
 * screen) used to take the whole app to the error page, and its Try again dropped every
 * saved answer. Now only that screen shows this, with Back and Try again; the rest of the
 * app, its tabs and its saved data stay as they were. Route files export it as
 * `ErrorBoundary` (Expo Router wraps that one screen in it).
 */
export function AreaErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  React.useEffect(() => {
    // Logged, never sent to the app-wide error page (that one resets everything).
    try {
      console.error("Caught on this screen:", error);
    } catch {
      /* ignore */
    }
  }, [error]);
  const canBack = (() => {
    try {
      return router.canGoBack();
    } catch {
      return false;
    }
  })();
  const leave = () => {
    try {
      if (router.canGoBack()) router.back();
      else router.replace("/");
    } catch {
      /* no navigator yet */
    }
  };
  return (
    <Screen safeTop testID="area-error" title="Something went wrong here" gap={space[4]}>
      <T tone="muted" style={{ maxWidth: 420 }}>
        Your work is saved. Try again, or go back and open it again.
      </T>
      <View style={{ gap: space[2] }}>
        <Button label="Try again" onPress={() => void retry()} testID="area-error-retry" />
        <Button kind="text" label={canBack ? "Back" : "Home"} onPress={leave} testID="area-error-back" />
      </View>
    </Screen>
  );
}
