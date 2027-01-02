/** The link from the welcome email: it opens, it saves once, and a second press only logs in. */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/setup", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));

import { router } from "expo-router";
import { redirectSystemPath } from "../app-next/+native-intent";
import Page from "../app-next/setup";
import { ApiFailure } from "@/api/errors";
import { api, session } from "@/auth";
import { BadLink, ChoosePassword } from "@/next/gates/setup";
import { signInWords } from "@/next/gates/sign-in";
import { render } from "./utils";

const WORDS = "three green quiet doors";
const used = () => new ApiFailure("conflict", "This setup link has already been used. Ask us for a new one.", 409, { reason: "used" });
const offline = () => new ApiFailure("network", "No answer");
/** Two presses close together count once in the kit. */
const rest = () => new Promise((r) => setTimeout(r, 750));
const fill = async () => {
  await render(<ChoosePassword token="tok" email="riya@example.com" />);
  await fireEvent.changeText(screen.getByTestId("setup-password"), WORDS);
  await fireEvent.press(screen.getByTestId("setup-save"));
};
beforeEach(() => {
  mockParams = {};
  jest.clearAllMocks();
});
afterEach(() => jest.restoreAllMocks());

it("the link as the email has it is checked, and the older form too", async () => {
  for (const name of ["t", "token"]) {
    const inApp = redirectSystemPath({ path: `https://vibhapsychology.com/setup?${name}=abc-123`, initial: true });
    mockParams = Object.fromEntries(new URL(inApp, "https://vibhapsychology.com").searchParams);
    const post = jest.spyOn(api, "post").mockResolvedValue({ valid: true, email: "riya@example.com", reason: null } as never);
    await render(<Page />);
    await waitFor(() => expect(screen.getByText("Choose your password")).toBeTruthy());
    expect(post).toHaveBeenCalledWith("/auth/setup/check", { token: "abc-123" }, { auth: false });
    await screen.unmount();
  }
});

it("saved but not logged in: the next press only logs in", async () => {
  const post = jest.spyOn(api, "post").mockResolvedValue({ email: "riya@example.com" } as never);
  const signIn = jest.spyOn(session, "signIn").mockRejectedValueOnce(offline()).mockResolvedValueOnce(undefined);
  await fill();
  await waitFor(() => expect(screen.getByText("No internet. Check it, then try again.")).toBeTruthy());
  await rest();
  await fireEvent.press(screen.getByTestId("setup-save"));
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
  expect(post).toHaveBeenCalledTimes(1);
  expect(signIn).toHaveBeenCalledTimes(2);
});

it("the answer to the first try got lost: a used link logs in with the typed password", async () => {
  jest.spyOn(api, "post").mockRejectedValue(used());
  const signIn = jest.spyOn(session, "signIn").mockResolvedValue(undefined);
  await fill();
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
  expect(signIn).toHaveBeenCalledWith("riya@example.com", WORDS);
});

it("a link somebody else used says so in the server's words", async () => {
  jest.spyOn(api, "post").mockRejectedValue(used());
  const signIn = jest.spyOn(session, "signIn").mockRejectedValue(new ApiFailure("invalid_credentials", "no", 401));
  await fill();
  await waitFor(() => expect(screen.getByText(/already been used/)).toBeTruthy());
  expect(signIn).toHaveBeenCalledTimes(1);
  expect(router.replace).not.toHaveBeenCalled();
});

it("a link that does not work leads to a new one by email", async () => {
  await render(<BadLink why="expired" />);
  await fireEvent.press(screen.getByText("Send me a new link"));
  expect(router.replace).toHaveBeenCalledWith("/forgot-password");
});

it("how long to wait is said in the server's words", () => {
  expect(signInWords(new ApiFailure("rate_limited", "Try again in an hour.", 429))).toBe("Try again in an hour.");
  expect(signInWords(new ApiFailure("rate_limited", "", 429))).toBe("Too many tries. Wait a minute, then try again.");
});
