import { useNavigation } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

/**
 * iPhone goes back with a swipe from anywhere on the page. Where a finger moves something sideways (SwipeRow, Slider)
 * the way back starts only at the left edge, or both would move at once. Parts call it themselves.
 */
export function useEdgeBack(): void {
  const nav = useNavigation();
  React.useEffect(() => {
    if (Platform.OS === "ios") nav.setOptions({ fullScreenGestureEnabled: false } as object);
  }, [nav]);
}
