/** The page about the student's own number, in both looks. */
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { usePathname } from "expo-router";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { meView } from "@/api/adapt";
import type { Me } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { netStore } from "@/api/online";
import { api, session } from "@/auth";
import { useNumberStep } from "@/lib/first-steps";
import { toast } from "@/lib/toast";
import { NumberStep as Next } from "@/next/gates/number";
import { NumberStep as Today } from "@/screens/number/step";
import { render } from "./utils";

const path = usePathname as jest.Mock;
const me = { id: "u1", role: "student", scope: "full", mobileNumber: "9876543210", numberAsk: { why: "told", hidden: false } } as unknown as Me;
let post: jest.SpyInstance;
beforeEach(() => {
  path.mockReturnValue("/home");
  post = jest.spyOn(api, "post").mockResolvedValue({ mobileNumber: "9876500000", numberAsk: null } as never);
  jest.spyOn(toast, "show").mockImplementation(() => undefined as never);
  jest.spyOn(session, "refreshMe").mockResolvedValue(null);
});
afterEach(() => {
  netStore.set({ offline: false });
  jest.restoreAllMocks();
});

describe.each([["today's look", Today], ["the new look", Next]] as const)("%s", (_n, Step) => {
  it("says who sees it, has no way past, and Continue sends the number as it stands", async () => {
    await render(<Step me={me} />);
    expect(screen.getByText("Your OPD team and your team lead can see your number, so that you can reach each other.")).toBeTruthy();
    expect(screen.queryByText(/later|skip/i)).toBeNull();
    await fireEvent.changeText(screen.getByTestId("own-number"), "9876500000");
    post.mockRejectedValueOnce(new ApiFailure("bad_request", "This number is not complete.", 400));
    await fireEvent.press(screen.getByTestId("number-continue"));
    expect(await screen.findByText("This number is not complete.")).toBeTruthy();
    // The same tap twice within a moment counts once.
    await act(() => new Promise((r) => setTimeout(r, 700)));
    await fireEvent.press(screen.getByTestId("number-continue"));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(2));
    expect(post).toHaveBeenLastCalledWith("/me/number", { number: "9876500000", team: true });
  });

  it("a reason goes to Kavya with the number, and says that it is hidden", async () => {
    await render(<Step me={me} />);
    await fireEvent.press(screen.getByTestId("number-tell"));
    await fireEvent.changeText(await screen.findByTestId("number-reason"), "Somebody there calls me at night");
    await fireEvent.press(screen.getByTestId("number-send"));
    await waitFor(() => expect(post).toHaveBeenCalledWith("/me/number/reason", { number: "9876543210", reason: "Somebody there calls me at night", clientId: expect.any(String) }));
    await waitFor(() => expect(toast.show).toHaveBeenCalledWith("Sent. Your team does not see your number."));
  });
});

describe("when it stands over the app", () => {
  const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
  const Host = ({ who }: { who: Me | null }) => (
    <SafeAreaProvider initialMetrics={metrics}>
      <Inner who={who} />
    </SafeAreaProvider>
  );
  let put: (who: Me | null) => void = () => undefined;
  function Inner({ who: first }: { who: Me | null }) {
    const [who, set] = React.useState(first);
    React.useEffect(() => {
      put = set;
    }, []);
    return useNumberStep(true, who) ? <Today me={who!} /> : null;
  }
  const on = () => screen.queryByTestId("number-step") !== null;
  it("at the opening; never over a scan, without internet, or for somebody who is done or no student", async () => {
    await render(<Host who={me} />);
    expect(on()).toBe(true);
    path.mockReturnValue("/clinic/scan");
    await act(async () => put({ ...me }));
    expect(on()).toBe(false);
    path.mockReturnValue("/home");
    await act(async () => netStore.set({ offline: true }));
    expect(on()).toBe(false);
    await act(async () => netStore.set({ offline: false }));
    expect(on()).toBe(true);
    await act(async () => put({ ...me, numberAsk: null }));
    expect(on()).toBe(false);
    await act(async () => put({ ...me, role: "admin" }));
    expect(on()).toBe(false);
  });
  it("asked for while a page is open: that page stays until they leave it", async () => {
    path.mockReturnValue("/doubts/ask");
    await render(<Host who={{ ...me, numberAsk: null }} />);
    await act(async () => put(me));
    expect(on()).toBe(false);
    path.mockReturnValue("/doubts");
    await act(async () => put({ ...me }));
    expect(on()).toBe(true);
  });
  it("an older server says nothing, so nobody is asked", () => {
    expect(meView({ role: "student" } as never).numberAsk).toBeNull();
  });
});
