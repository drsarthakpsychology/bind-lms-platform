/** A session that is over: the admin links its recording. */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({}) }));

// The movement of the panel is not what is tried here.
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { AboveHost } from "@/next/kit";
import { Recording } from "@/next/teaching/recording";
import { render } from "./utils";

const lectures = Array.from({ length: 9 }, (_, i) => ({ id: `l${i}`, title: i === 4 ? "Mood disorders" : `Lecture ${i}`, week: 1, courseTitle: "Foundations" }));
const page = (linked: object | null = null, ready = true) => ({ v: 1, ready, canWrite: true, sessionId: "s", linked, lectures });
const show = (may = true) =>
  render(
    <>
      <Recording id="s" may={may} />
      <AboveHost />
    </>,
  );

afterEach(() => jest.restoreAllMocks());

it("links a lecture found by its name", async () => {
  const get = jest.spyOn(api, "get").mockResolvedValue(page() as never);
  const put = jest.spyOn(api, "put").mockImplementation(async () => {
    get.mockResolvedValue(page({ id: "l4", title: "Mood disorders" }) as never);
    return page({ id: "l4", title: "Mood disorders" }) as never;
  });
  await show();
  expect(await screen.findByText("Not linked")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("recording-row"));
  await fireEvent.changeText(await screen.findByTestId("search-field"), "mood");
  expect(screen.queryByTestId("recording-l1")).toBeNull();
  await fireEvent.press(screen.getByTestId("recording-l4"));
  await waitFor(() => expect(put).toHaveBeenCalledWith("/clinic/admin/sessions/s/recording", { lessonId: "l4" }));
  expect(await screen.findByText("Mood disorders")).toBeTruthy();
});
it("is not there before the database step or on an older server", async () => {
  const get = jest.spyOn(api, "get").mockResolvedValue(page(null, false) as never);
  await show();
  await waitFor(() => expect(get).toHaveBeenCalled());
  expect(screen.queryByTestId("recording-row")).toBeNull();
  await screen.unmount();
  get.mockRejectedValue(new ApiFailure("not_found", "No", 404));
  await show();
  await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
  expect(screen.queryByTestId("recording-row")).toBeNull();
});
it("another admin reads it and can not open the list", async () => {
  jest.spyOn(api, "get").mockResolvedValue(page({ id: "l4", title: "Mood disorders", closed: true }) as never);
  await show(false);
  expect(await screen.findByText("Mood disorders. Students cannot open it now")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("recording-row"));
  expect(screen.queryByTestId("recording-panel")).toBeNull();
});
