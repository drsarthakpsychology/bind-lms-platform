/** Back in the middle: chosen answers are asked about before they are gone, and a test that ran out offline is not thrown away. */
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockTask = { id: "a1", lessonId: "l1", courseId: "c1", title: "Three questions", instructions: "", kind: "quiz", submissionType: "text", dueAt: null, allowLate: true, maxFiles: 1, maxFileMb: 20, acceptedFormats: [], submission: null, allows: ["quiz"], resubmit: "once", quiz: [{ q: "One?", options: ["Yes", "No"] }, { q: "Two?", options: ["Up", "Down"] }] };
jest.mock("@/api/queries", () => ({ ...jest.requireActual("@/api/queries"), useLecture: () => ({ data: { id: "l1", title: "L", number: 1, assignment: mockTask }, isPending: false, isError: false, refetch: jest.fn() }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/assignment/l1", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({ lessonId: "l1" }) }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { queryClient } from "@/api/queries";
import { AboveHost } from "@/next/kit";
import { Task } from "@/next/learn/task";
import { stillHere } from "@/next/practise/exam/mock";

it("Back with an answer chosen asks first; with nothing chosen it just goes", async () => {
  await render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <Task />
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
  await fireEvent.press(screen.getByTestId("back"));
  expect(screen.queryByText("Leave without saving?")).toBeNull();
  await fireEvent.press(screen.getByText("Yes"));
  // A second press within a third of a second is the same press.
  await new Promise((r) => setTimeout(r, 400));
  await fireEvent.press(screen.getByTestId("back"));
  expect(await screen.findByText("Leave without saving?")).toBeTruthy();
});

it("a mock test whose time ran out without internet is still there hours later", () => {
  const k = { paper: { deadline: 0 }, skew: 0 };
  expect(stillHere(k, 5 * 3_600_000)).toBe(true);
  expect(stillHere(k, 8 * 24 * 3_600_000)).toBe(false);
});
