import { useIsFocused } from "expo-router";
import * as React from "react";
import { BackHandler, Platform } from "react-native";

/** This page is in front. What stands outside the pages (the PIN, a choice over the whole app) always is. */
function useFront(): boolean {
  try {
    // It only reads a context, and throws where there is no page.
    return useIsFocused();
  } catch {
    return true;
  }
}

/**
 * Closes the panel in front with the phone's Back, before the page hears of it. Only while its page is in front: a list
 * that is picking must not take the Back of the message that was opened from it.
 */
export function useBack(wish: boolean, close: () => void): void {
  const on = useFront() && wish;
  const fn = React.useRef(close);
  React.useEffect(() => {
    fn.current = close;
  });
  React.useEffect(() => {
    if (!on) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      fn.current();
      return true;
    });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") fn.current();
    };
    if (Platform.OS === "web") window.addEventListener("keydown", key);
    return () => {
      sub.remove();
      if (Platform.OS === "web") window.removeEventListener("keydown", key);
    };
  }, [on]);
}
