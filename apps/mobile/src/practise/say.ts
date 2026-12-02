import { AccessibilityInfo, Platform } from "react-native";

/**
 * Say a line to a screen reader. `accessibilityLiveRegion` only speaks on
 * Android (TalkBack); VoiceOver needs the line announced. Use `say` where no
 * live region carries the words, and `sayOnIos` beside one, so nothing is
 * read twice.
 */
export function say(line: string | null | undefined): void {
  const text = (line ?? "").replace(/[*`]/g, "").replace(/\s+/g, " ").trim();
  if (text) AccessibilityInfo.announceForAccessibility?.(text);
}

export function sayOnIos(line: string | null | undefined): void {
  if (Platform.OS === "ios") say(line);
}
