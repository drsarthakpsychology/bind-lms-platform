/** Less on the page: what is rare stands behind one row or the three dots, and is still there. */
import { act, fireEvent, render } from "@testing-library/react-native";
import * as React from "react";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockPush = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
jest.mock("expo-router", () => ({ router: { push: (...a: unknown[]) => mockPush(...a), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/clinic", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
// Nothing has arrived from the server yet: the doors of the page must be there all the same.
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(() => new Promise(() => undefined)) } }));

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { visitWords } from "@/next/opd/words";
import { ClinicHome } from "@/next/clinic/home";
import { AboveHost } from "@/next/kit/host";
import { Dots, Under } from "@/next/kit";

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const show = (page: React.ReactElement) =>
  render(
    <QueryClientProvider client={client}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 360, height: 740 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        {page}
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
const press = (n: unknown) => act(async () => void fireEvent.press(n as never));
beforeEach(() => {
  mockPush.mockClear();
  mockParams = {};
});
afterEach(() => client.clear());

it("Under: closed it names what is inside, open it shows it, and an empty one is not there", async () => {
  const r = await show(
    <Under sub="Letters, Saved">
      <Text>Inside</Text>
    </Under>,
  );
  expect(r.getByText("Letters, Saved")).toBeTruthy();
  expect(r.queryByText("Inside")).toBeNull();
  await press(r.getByTestId("under"));
  expect(r.getByText("Inside")).toBeTruthy();
  // A second press in the same moment is a slip of the finger and does nothing.
  await act(async () => new Promise((d) => setTimeout(d, 700)));
  await press(r.getByTestId("under"));
  expect(r.queryByText("Inside")).toBeNull();
  const none = await show(<Under>{null}</Under>);
  expect(none.queryByText("More")).toBeNull();
});

it("Dots: one press closes the panel and does it; without anything to offer there are no dots", async () => {
  const run = jest.fn();
  const r = await show(<Dots items={[null, { icon: "leave", title: "I can’t come", onPress: run, testID: "it" }]} />);
  expect(r.queryByText("I can’t come")).toBeNull();
  await press(r.getByTestId("dots"));
  await press(r.getByTestId("it"));
  expect(run).toHaveBeenCalledTimes(1);
  const none = await show(<Dots testID="none" items={[null, false]} />);
  expect(none.queryByTestId("none")).toBeNull();
});

it("Clinic: one quiet button, and the rare doors under More", async () => {
  const r = await show(<ClinicHome />);
  expect(r.getByTestId("go-cant-come")).toBeTruthy();
  expect(r.queryByTestId("go-travel")).toBeNull();
  await press(r.getByTestId("clinic-more"));
  expect(r.getByTestId("go-answers")).toBeTruthy();
  await press(r.getByTestId("go-travel"));
  await act(async () => new Promise((d) => setTimeout(d, 60)));
  expect(mockPush.mock.calls.flat().map(String).join()).toContain("/clinic/travel");
});

it("OPD: the word that is left out of a row is only the plain one", () => {
  const v = { id: "v", userId: "u", name: "Riya Shah", caseNos: [4], with: [], reached: null, late: null, left: null, mark: "open", papers: "none" } as never;
  expect(visitWords(v, "before" as never, false).state).toBe("Coming");
  expect(visitWords({ ...(v as object), reached: "2027-01-02T05:11:00Z" } as never, "before" as never, false).state).toMatch(/^Reached/);
});
