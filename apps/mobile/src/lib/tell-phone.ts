import * as SystemUI from "expo-system-ui";
import { Appearance, Platform } from "react-native";

import { setNavigationBarDark } from "../../modules/system-bars/src";

/**
 * Tells the phone which look the app has now, so its own parts match: the keyboard and alerts (through Appearance), the
 * window behind the app (no white flash when the keyboard opens or a screen slides), and Android's navigation buttons.
 * The status bar follows `<StatusBar>` in the root layout.
 */
export function tellPhone(choice: "system" | "light" | "dark", background: string, dark: boolean): void {
  try {
    if (Platform.OS !== "web" && typeof Appearance.setColorScheme === "function") Appearance.setColorScheme(choice === "system" ? "unspecified" : choice);
  } catch {
    /* an older phone without the override: the app still draws its own colours */
  }
  SystemUI.setBackgroundColorAsync(background).catch(() => undefined);
  setNavigationBarDark(dark);
}
