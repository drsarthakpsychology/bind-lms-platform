/** Asking for my account to be deleted: the page says that it is asked, also after the app was closed, and never offers a button the server does not have. */
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, Redirect: () => null, useLocalSearchParams: () => ({}) }));
// The panel needs a real phone's gestures; here only its answer counts.
jest.mock("@/next/kit", () => {
  const kit = jest.requireActual("@/next/kit");
  const R = jest.requireActual("react");
  return { ...kit, Confirm: ({ open, yes, onYes }: { open: boolean; yes: string; onYes: () => unknown }) => (open ? R.createElement(kit.Quiet, { onPress: () => void onYes(), testID: "confirm-yes" }, yes) : null) };
});

import { ApiFailure } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { can } from "@/next/api/me";
import { DeletePage } from "@/next/me/delete";

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const show = () => render(<SafeAreaProvider initialMetrics={metrics}><QueryClientProvider client={queryClient}><DeletePage /></QueryClientProvider></SafeAreaProvider>);
const back = can.deletionBack;
beforeEach(() => {
  queryClient.setDefaultOptions({ queries: { retry: false } });
  Object.assign(can, { deletionBack: false });
});
afterEach(() => {
  queryClient.clear();
  jest.restoreAllMocks();
  Object.assign(can, { deletionBack: back });
});

it("shows an open request after a restart", async () => {
  jest.spyOn(api, "get").mockResolvedValue({ askedAt: "2026-12-20T20:00:00.000Z" } as never);
  const p = await show();
  await waitFor(() => expect(p.getByTestId("delete-asked")).toBeTruthy());
  expect(p.queryByTestId("delete-keep")).toBeNull();
  expect(p.getByTestId("delete-write")).toBeTruthy();
  // Half past one at night in India: the 21st.
  expect(queryClient.getQueryData(["me", "deletion"])).toEqual({ askedOn: "2026-12-21", kept: null });
});

it("nothing asked, or a server that does not know the question: the form, and after sending the page says so", async () => {
  const get = jest.spyOn(api, "get").mockRejectedValue(new ApiFailure("not_found", "Not found", 404));
  const post = jest.spyOn(api, "post").mockResolvedValue({ received: true, at: new Date().toISOString() } as never);
  const p = await show();
  await waitFor(() => expect(get).toHaveBeenCalled());
  expect(p.getByTestId("delete")).toBeTruthy();
  await fireEvent.press(p.getByTestId("delete-ask"));
  await fireEvent.press(await p.findByTestId("confirm-yes"));
  await waitFor(() => expect(p.getByTestId("delete-asked")).toBeTruthy());
  expect(post).toHaveBeenCalledWith("/me/deletion-request", { reason: undefined });
});
