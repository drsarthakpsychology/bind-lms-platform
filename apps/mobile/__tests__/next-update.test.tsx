/** "New version ready" on Today and Me of the new look: the live app must be able to say that there is a newer one. */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/", useSegments: () => [], useGlobalSearchParams: () => ({}), useIsFocused: () => true, useFocusEffect: () => undefined, Redirect: () => null, useLocalSearchParams: () => ({}) }));
jest.mock("@/lib/open", () => ({ ...jest.requireActual("@/lib/open"), openLink: jest.fn(async () => true) }));

import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { StudentToday } from "@/next/day/today";
import { MePage } from "@/next/me/home";
import { LoHome, LoMe } from "@/next/me/lectures-only";
import { Today } from "@/next/today/home";

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const show = (page: React.ReactElement) => render(<SafeAreaProvider initialMetrics={metrics}><QueryClientProvider client={queryClient}>{page}</QueryClientProvider></SafeAreaProvider>);
const url = "https://vibhapsychology.com/app";
const mine = Number(config.appBuild);
/** Everything else stays without an answer: the line must not wait for the page. */
const server = (build: number | null) => jest.spyOn(api, "get").mockImplementation(((path: string) => (path === "/config" ? Promise.resolve({ update: build === null ? null : { build, url } }) : new Promise(() => undefined))) as never);

afterEach(() => {
  queryClient.clear();
  jest.restoreAllMocks();
  Object.assign(config, { beside: false });
});

const PAGES: [string, React.ReactElement][] = [["Today of a student", <StudentToday key="a" />], ["Me", <MePage key="b" />], ["Today with only lectures", <LoHome key="c" />], ["Me with only lectures", <LoMe key="d" />], ["Kavya's Today", <Today key="e" />]];

it.each(PAGES)("%s offers a newer build and opens its page", async (_, page) => {
  server(mine + 1);
  const p = await show(page);
  await waitFor(() => expect(p.getByText("New version ready")).toBeTruthy());
  await fireEvent.press(p.getByTestId("update-line"));
  expect(openLink).toHaveBeenLastCalledWith(url);
});

it.each(PAGES)("%s says nothing without a newer build, or in the app beside today's", async (_, page) => {
  const get = server(mine);
  const p = await show(page);
  await waitFor(() => expect(get).toHaveBeenCalledWith("/config", { auth: false }));
  expect(p.queryByTestId("update-line")).toBeNull();
  Object.assign(config, { beside: true });
  await queryClient.cancelQueries();
  queryClient.setQueryData(["config"], { update: { build: mine + 1, url } });
  await p.rerender(<SafeAreaProvider initialMetrics={metrics}><QueryClientProvider client={queryClient}>{page}</QueryClientProvider></SafeAreaProvider>);
  expect(p.queryByTestId("update-line")).toBeNull();
});
