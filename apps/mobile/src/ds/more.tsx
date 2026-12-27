import * as React from "react";
import { View } from "react-native";

import { space } from "@/theme";
import { Button } from "./button";
import { T } from "./text";

export { useMorePages } from "@/api/more-pages";

/** "Show older" under a paged list, with the reason when it fails. Nothing when there is no more. */
export function MoreButton({ more, busy, error, onPress, testID }: { more: boolean; busy: boolean; error: string | null; onPress: () => void; testID?: string }) {
  if (!more) return null;
  return (
    <View style={{ gap: space[2] }}>
      {error ? (
        <T v="small" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </T>
      ) : null}
      <Button kind="quiet" label={error ? "Try again" : "Show older"} busy={busy} onPress={onPress} testID={testID} />
    </View>
  );
}
