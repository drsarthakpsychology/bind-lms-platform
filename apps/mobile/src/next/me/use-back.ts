import { useNavigation } from "expo-router";
import * as React from "react";

import { useBack } from "@/next/kit";

/** One step back inside a page. While it is on, the iPhone's swipe back is off, so both phones do the same. */
export function useStepBack(on: boolean, close: () => void): void {
  const navigation = useNavigation();
  useBack(on, close);
  React.useEffect(() => {
    navigation.setOptions({ gestureEnabled: !on });
    return () => navigation.setOptions({ gestureEnabled: true });
  }, [navigation, on]);
}
