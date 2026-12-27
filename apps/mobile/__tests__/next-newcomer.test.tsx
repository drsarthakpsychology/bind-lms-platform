/** What a first-time student can not work out alone: who reads a message, how many leaves are left, where tomorrow is. */
import { render } from "@testing-library/react-native";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/", useSegments: () => [], useIsFocused: () => true, Redirect: () => null, useLocalSearchParams: () => mockParams }));
jest.mock("@/api/queries", () => ({ ...jest.requireActual("@/api/queries"), useMe: () => ({ data: undefined }), useStudyHome: () => ({ data: undefined }), useDoubts: () => ({ data: undefined }) }));
jest.mock("@/next/learn/ask", () => ({ useAsk: () => ({ send: jest.fn(), clear: jest.fn(), error: null, patient: null }) }));
const mockAsks = { q: { data: { left: 2, pending: 1, allowance: 3 } }, asks: [], refetch: jest.fn() };
jest.mock("@/next/clinic/data", () => ({ useAsks: () => mockAsks, useEnded: () => false, useNotSent: () => [], useToday: () => "2026-12-27" }));

import { RequestsPage } from "@/next/clinic/requests";
import { Week } from "@/next/kit";
import { AskPage } from "@/next/learn/ask-page";

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const show = (page: React.ReactElement) => render(<SafeAreaProvider initialMetrics={metrics}>{page}</SafeAreaProvider>);

test("Write to Kavya is private from the start; a doubt is for the batch", async () => {
  mockParams = { to: "kavya" };
  const mine = await show(<AskPage />);
  expect(mine.getByText("Write to Kavya")).toBeTruthy();
  expect(mine.getByText("Your batch does not see it.")).toBeTruthy();
  await mine.unmount();
  mockParams = {};
  const all = await show(<AskPage />);
  expect(all.getByText("Ask a doubt")).toBeTruthy();
  expect(all.queryByText("Your batch does not see it.")).toBeNull();
});

test("leaves left: one that waits for an answer is not free any more, as the form says", async () => {
  mockParams = {};
  const page = await show(<RequestsPage />);
  expect(page.getByText("1 of 3 leaves left")).toBeTruthy();
});

test("on a Sunday the week shown is the coming one, so tomorrow can be seen", async () => {
  const week = await show(<Week value="2026-12-27" onChange={() => undefined} />);
  expect(week.getByText("28")).toBeTruthy();
  expect(week.queryByText("26")).toBeNull();
  await week.rerender(<SafeAreaProvider initialMetrics={metrics}><Week value="2026-12-26" onChange={() => undefined} /></SafeAreaProvider>);
  expect(week.getByText("26")).toBeTruthy();
});
