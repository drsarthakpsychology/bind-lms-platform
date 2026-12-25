import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import { readFileSync } from "fs";
import path from "path";
import * as React from "react";

import { api, session } from "@/auth";
import { AdminCallsScreen } from "@/calls/admin";
import { GetHelpScreen } from "@/calls/get-help";
import { callsMockState, resetCallsMock } from "@/calls/mock";
import { HelpTiles } from "@/calls/tiles";
import { pathFromLink } from "@/nav/targets";
import { ToastHost } from "@/ds";
import { render } from "./utils";

/** Get help: a call with the admin, and a problem, as on the website. */
async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}
const ui = (el: React.ReactElement) => render(<>{el}<ToastHost /></>);
const params = useLocalSearchParams as jest.Mock;
beforeEach(() => {
  resetCallsMock();
  params.mockReturnValue({});
});

it("the words are the website's own", () => {
  const web = readFileSync(path.join(__dirname, "../../../src/lib/calls/words.ts"), "utf8").replace("@/lib/app-api/contract", "@/api/contract").replace("@/lib/forms/fields", "@/forms/fields");
  expect(readFileSync(path.join(__dirname, "../src/calls/words.ts"), "utf8")).toBe(web);
});

it("links to Get help open it, on the right form", () => {
  expect(pathFromLink("https://vibhapsychology.com/calls")).toBe("/calls");
  expect(pathFromLink("/calls?open=problem")).toBe("/calls?open=problem");
  expect(pathFromLink("/admin/calls")).toBe("/admin/calls");
});

it("a student books a free time, sees it on Today, and can cancel it", async () => {
  await signInAs("ananya@example.com");
  params.mockReturnValue({ open: "call" });
  const view = await ui(<GetHelpScreen />);
  await screen.findByTestId("call-when", {}, { timeout: 8000 });
  await fireEvent.press(screen.getByTestId("call-form-next"));
  expect(await screen.findByText("Pick a time.")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("call-time-16:15"));
  await fireEvent.press(screen.getByTestId("call-form-next"));
  await fireEvent.press(await screen.findByText("Attendance or leave"));
  await waitFor(() => expect(screen.getByText("What do you want to talk about?")).toBeTruthy());
  await fireEvent.changeText(screen.getByTestId("call-form-reason"), "I missed two classes and want to ask");
  await fireEvent.press(screen.getByTestId("call-form-next"));
  await waitFor(() => expect(screen.getByText("Which number should we call?")).toBeTruthy());
  await fireEvent.press(screen.getByTestId("call-form-next"));
  await fireEvent.press(await screen.findByText("Book the call"));
  expect(await screen.findByText(/^Tomorrow, 4:15 pm\. We call you on/, {}, { timeout: 8000 })).toBeTruthy();
  expect(callsMockState().list).toMatchObject([{ topic: "attendance", status: "booked" }]);
  await view.unmount();

  params.mockReturnValue({});
  const tiles = await ui(<HelpTiles />);
  expect(await screen.findByText("Tomorrow, 4:15 pm")).toBeTruthy();
  await tiles.unmount();
  await ui(<GetHelpScreen />);
  await fireEvent.press(await screen.findByTestId("my-call-cancel"));
  await fireEvent.press(screen.getByTestId("my-call-cancel-yes"));
  await waitFor(() => expect(callsMockState().list[0]!.status).toBe("cancelled"));
});

it("a problem goes to the VIBHA team as a private one", async () => {
  await signInAs("ananya@example.com");
  params.mockReturnValue({ open: "problem" });
  const post = jest.spyOn(api, "post");
  await ui(<GetHelpScreen />);
  await fireEvent.press(await screen.findByText("Website or app"));
  await waitFor(() => expect(screen.getByText("What happened?")).toBeTruthy());
  await fireEvent.changeText(screen.getByTestId("problem-form-body"), "The video stops after two minutes");
  await fireEvent.press(screen.getByTestId("problem-form-next"));
  await waitFor(() => expect(post).toHaveBeenCalledWith("/doubts", { title: "Problem: Website or app", body: "The video stops after two minutes", markAs: "complaint" }));
  post.mockRestore();
});

it("nothing shows on Today before calls are switched on", async () => {
  await signInAs("ananya@example.com");
  callsMockState().ready = false;
  await ui(<HelpTiles />);
  await new Promise((r) => setTimeout(r, 300));
  expect(screen.queryByTestId("home-help")).toBeNull();
});

it("the admin writes how a call went, keeps a private note, and sets the hours", async () => {
  await signInAs("admin@example.com");
  const s = callsMockState();
  s.list.push({ id: "c1", userId: "u1", name: "Asha", roll: "R1", note: null, startsAt: new Date(Date.now() - 3_600_000).toISOString(), minutes: 15, topic: "study", reason: "Exam plan", phone: "9825012345", status: "over", cancelledBy: null, cancelReason: null, canCancel: false });
  await ui(<AdminCallsScreen />);
  await fireEvent.press(await screen.findByTestId("call-c1-note"));
  await fireEvent.changeText(await screen.findByTestId("call-sheet-text"), "Needs a study plan");
  await fireEvent.press(screen.getByTestId("call-sheet-save"));
  await waitFor(() => expect(s.list[0]!.note).toBe("Needs a study plan"));
  await fireEvent.press(screen.getByTestId("call-c1-done"));
  await waitFor(() => expect(s.list[0]!.status).toBe("done"));
  await fireEvent.press(screen.getByTestId("calls-hours"));
  await fireEvent.press(await screen.findByTestId("call-minutes-10"));
  await fireEvent.press(screen.getByTestId("call-setup-save"));
  await waitFor(() => expect(callsMockState().setup.minutes).toBe(10));
});
