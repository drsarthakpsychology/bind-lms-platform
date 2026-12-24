/** Small per-platform rules: the way back, swipe back beside a drag, a blocked permission, a long pick list. */
import { fireEvent, render, screen } from "@testing-library/react-native";
import * as React from "react";
import { Platform, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { Button, screenList, Sheet } from "@/ds";
import { edgeSwipe, routeMotion } from "@/motion";

const frame = { frame: { x: 0, y: 0, width: 360, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 16 } };

it("a screen with a sideways drag keeps only the edge swipe on iPhone", () => {
  const push = routeMotion("push", { reduce: false, low: false, os: "ios" });
  expect(push.fullScreenGestureEnabled).toBe(true);
  expect({ ...push, ...edgeSwipe }).toMatchObject({ gestureEnabled: true, fullScreenGestureEnabled: false });
});

it("a long list in a sheet draws only what is in view, and Done stays under it", async () => {
  const done = jest.fn();
  const list = screenList({ data: Array.from({ length: 200 }, (_, i) => `Student ${i}`), keyOf: (x) => x, render: (x) => <Text testID="row">{x}</Text> });
  await render(
    <SafeAreaProvider initialMetrics={frame}>
      <Sheet open onClose={() => undefined} title="Pick students" list={list} footer={<Button label="Done" onPress={done} testID="done" />}>
        <Text>Search</Text>
      </Sheet>
    </SafeAreaProvider>,
  );
  expect(screen.getByText("Student 0")).toBeTruthy();
  expect(screen.getAllByTestId("row").length).toBeLessThan(60);
  await fireEvent.press(screen.getByTestId("done"));
  expect(done).toHaveBeenCalled();
});

it("each phone's own way back", async () => {
  const { BackIcon } = jest.requireActual("@/ds/nav") as typeof import("@/ds/nav");
  const os = jest.replaceProperty(Platform, "OS", "android");
  const android = JSON.stringify((await render(<BackIcon color="#111111" />)).toJSON());
  os.replaceValue("ios");
  const ios = JSON.stringify((await render(<BackIcon color="#111111" />)).toJSON());
  os.restore();
  expect(ios).not.toBe(android);
});
