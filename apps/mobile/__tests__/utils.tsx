import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import * as React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { PressRoot } from "@/motion";
import { ThemeProvider } from "@/theme";
import { clearDraft } from "@/lib/drafts";

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 24, left: 0, right: 0, bottom: 16 } };

/** Render inside the providers the app has: the gesture root, safe areas, the theme, a fresh query cache. */
export async function render(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } } });
  return rtlRender(
    <GestureHandlerRootView>
      <PressRoot>
      <SafeAreaProvider initialMetrics={metrics}>
        <QueryClientProvider client={client}>
          <ThemeProvider force="light">{ui}</ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
      </PressRoot>
    </GestureHandlerRootView>,
  );
}

/** Open the small Filter button, pick each choice (by testID), and press Apply. */
export async function pickFilter(button: string, ...choices: string[]) {
  await fireEvent.press(screen.getByTestId(button));
  for (const id of choices) await fireEvent.press(screen.getByTestId(id));
  await fireEvent.press(screen.getByTestId(`${button}-apply`));
}

// Half-filled forms wait on the phone: never from one test into the next.
beforeEach(async () => {
  for (const k of ["leave", "opd-form", "details", "request-letter", "request-certificate"]) await clearDraft(k);
});
