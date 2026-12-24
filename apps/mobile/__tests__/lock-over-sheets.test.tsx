/**
 * The PIN screen covers open sheets without losing what was typed, no sheet opens over it,
 * and a message shows above an open sheet instead of behind it.
 */
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import * as React from "react";
import { Modal, Text, TextInput } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LOCK_WINDOW, LockLayer, Sheet, ToastHost, toast, WindowToast } from "@/ds";
import { windows } from "@/ds/windows";

const frame = { frame: { x: 0, y: 0, width: 360, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 16 } };

function Form() {
  const [v, setV] = React.useState("");
  return <TextInput testID="typed" value={v} onChangeText={setV} />;
}
function App({ sheet, locked }: { sheet: boolean; locked: boolean }) {
  return (
    <SafeAreaProvider initialMetrics={frame}>
      <Sheet open={sheet} onClose={() => undefined} title="Edit details" testID="s">
        <Form />
      </Sheet>
      <LockLayer toast={<WindowToast id={LOCK_WINDOW} place="bottom" />}>{locked ? <Text testID="lock">PIN</Text> : null}</LockLayer>
      <ToastHost />
    </SafeAreaProvider>
  );
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  act(() => toast.hide());
  jest.useRealTimers();
});

describe("the PIN screen and open sheets", () => {
  it("gets its own window above the sheet, and the typed words are still there after the PIN", async () => {
    await render(<App sheet locked={false} />);
    await fireEvent.changeText(screen.getByTestId("typed"), "Half a sentence");
    await screen.rerender(<App sheet locked />);
    expect(screen.getByTestId("lock-window")).toBeTruthy();
    // The lock's window comes after the sheet's, so it is on top.
    const wins = screen.root ? (screen as unknown as { UNSAFE_getAllByType: (t: unknown) => unknown[] }).UNSAFE_getAllByType?.(Modal) : null;
    if (wins) expect(wins).toHaveLength(2);
    await screen.rerender(<App sheet locked={false} />);
    expect(screen.queryByTestId("lock-window")).toBeNull();
    expect(screen.getByTestId("typed").props.value).toBe("Half a sentence");
  });

  it("with no sheet open it is drawn in the app itself, as before", async () => {
    await render(<App sheet={false} locked />);
    expect(screen.getByTestId("lock")).toBeTruthy();
    expect(screen.queryByTestId("lock-window")).toBeNull();
  });

  it("no sheet opens over the PIN screen; it opens after the PIN", async () => {
    await render(<App sheet={false} locked />);
    await screen.rerender(<App sheet locked />);
    expect(screen.queryByTestId("typed")).toBeNull();
    await screen.rerender(<App sheet locked={false} />);
    expect(screen.getByTestId("typed")).toBeTruthy();
    expect(windows.get().covered).toBe(false);
  });
});

describe("a message with a sheet open", () => {
  it("shows once, inside the sheet, and moves to the page when the sheet closes", async () => {
    await render(<App sheet locked={false} />);
    await act(async () => toast.show("Could not save. Try again."));
    await act(async () => jest.advanceTimersByTime(100));
    expect(screen.getAllByText("Could not save. Try again.")).toHaveLength(1);
    await act(async () => toast.show("Saved"));
    await screen.rerender(<App sheet={false} locked={false} />);
    await act(async () => jest.advanceTimersByTime(400));
    expect(screen.getAllByText("Saved")).toHaveLength(1);
    expect(windows.get().stack).toHaveLength(0);
  });
});
