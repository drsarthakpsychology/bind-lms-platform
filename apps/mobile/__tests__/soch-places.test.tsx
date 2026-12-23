import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { usePathname } from "expo-router";
import * as fs from "fs";
import * as path from "path";
import * as React from "react";
import { Text } from "react-native";

import { reactions, ReactionLayer, useReactions } from "@/ds/reactions";
import { settingsStore, updateSettings } from "@/lib/settings";
import { SochHello, SochSpot } from "@/soch";
import { render } from "./utils";

const at = (p: string) => (usePathname as jest.Mock).mockReturnValue(p);
const hid = { includeHiddenElements: true };

function Quiz({ about }: { about: string }) {
  const r = useReactions("quiz");
  return <Text onPress={() => r.answer(true, { about })}>answer</Text>;
}

beforeEach(() => {
  at("/home");
  reactions.reset();
  settingsStore.set({ soch: true, reactions: false });
});

describe("Soch in his places (app)", () => {
  it("has the website's list, letter for letter", () => {
    const read = (p: string) => fs.readFileSync(path.join(__dirname, p), "utf8");
    expect(read("../src/soch/places.ts")).toBe(read("../../../src/lib/soch/places.ts"));
  });
  it("shows in a place, and the old picture comes back when he is hidden", async () => {
    await render(<SochSpot place="empty" fallback={<Text>old</Text>} />);
    expect(screen.getByTestId("soch-empty", hid)).toBeTruthy();
    expect(screen.getByLabelText("Soch looking out of an empty box")).toBeTruthy();
    await act(async () => updateSettings({ soch: false }));
    expect(screen.getByText("old")).toBeTruthy();
  });
  it("stays out of attendance and mock tests", async () => {
    at("/clinic/scan");
    await render(<><SochSpot place="offline" /><SochHello /></>);
    expect(screen.queryByTestId("soch-offline", hid)).toBeNull();
    expect(screen.queryByTestId("soch-hello")).toBeNull();
  });
  it("comes after an answer, and his own button only closes him", async () => {
    await render(<><Quiz about="Which test compares three means?" /><ReactionLayer /></>);
    fireEvent.press(screen.getByText("answer"));
    await waitFor(() => expect(screen.getByTestId("reaction-soch", hid)).toBeTruthy());
    fireEvent.press(screen.getByLabelText("Close"));
    await waitFor(() => expect(screen.queryByTestId("reaction-soch", hid)).toBeNull());
    expect(settingsStore.get().soch).toBe(true);
    expect(settingsStore.get().reactions).toBe(false);
  });
  it("says nothing after a heavy question", async () => {
    await render(<><Quiz about="Asking about suicide" /><ReactionLayer /></>);
    fireEvent.press(screen.getByText("answer"));
    await act(async () => void (await new Promise((r) => setTimeout(r, 500))));
    expect(screen.queryByTestId("reaction")).toBeNull();
  });
});
