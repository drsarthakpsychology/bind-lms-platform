/** The fingerprint is offered once, right after the PIN is chosen, and "Not now" is the last time it is asked by itself. */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import * as LocalAuthentication from "expo-local-authentication";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { biometricEnabled, setBiometricEnabled } from "@/auth/biometric";
import { FingerprintOffer, readyFingerprintOffer, useFingerprintOffer } from "@/next/gates/fingerprint";

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
function Gate() {
  const kind = useFingerprintOffer();
  return kind ? <FingerprintOffer kind={kind} /> : null;
}
/** What choosing a PIN does. */
const afterPin = async () => {
  const p = await render(<SafeAreaProvider initialMetrics={metrics}><Gate /></SafeAreaProvider>);
  await act(async () => readyFingerprintOffer());
  return p;
};
const enrolled = LocalAuthentication.isEnrolledAsync as jest.Mock;
const match = LocalAuthentication.authenticateAsync as jest.Mock;

beforeEach(async () => {
  await AsyncStorage.clear();
  await setBiometricEnabled(false);
  enrolled.mockResolvedValue(true);
  match.mockResolvedValue({ success: true });
});

it("a yes, once the phone knows the finger, switches it on and goes on", async () => {
  const p = await afterPin();
  expect(p.getByText("Open with your fingerprint?")).toBeTruthy();
  match.mockResolvedValueOnce({ success: false });
  await fireEvent.press(p.getByTestId("ask-fingerprint-yes"));
  await waitFor(() => expect(p.getByText(/That did not work/)).toBeTruthy());
  expect(await biometricEnabled()).toBe(false);
  // The button is itself again, not a tick, and can be pressed again.
  await act(async () => void (await new Promise((r) => setTimeout(r, 400))));
  expect(p.getByText("Use my fingerprint")).toBeTruthy();
  await fireEvent.press(p.getByTestId("ask-fingerprint-yes"));
  await waitFor(() => expect(p.queryByTestId("ask-fingerprint")).toBeNull());
  expect(await biometricEnabled()).toBe(true);
});

it("Not now goes on without it, and the next PIN does not ask again", async () => {
  const p = await afterPin();
  await fireEvent.press(p.getByTestId("ask-fingerprint-no"));
  expect(p.queryByTestId("ask-fingerprint")).toBeNull();
  expect(await biometricEnabled()).toBe(false);
  await p.unmount();
  const again = await afterPin();
  expect(again.queryByTestId("ask-fingerprint")).toBeNull();
});

it("a phone with no finger or face set up is not asked, and can be asked once it has one", async () => {
  enrolled.mockResolvedValue(false);
  const p = await afterPin();
  expect(p.queryByTestId("ask-fingerprint")).toBeNull();
  await p.unmount();
  enrolled.mockResolvedValue(true);
  expect((await afterPin()).getByTestId("ask-fingerprint")).toBeTruthy();
});
