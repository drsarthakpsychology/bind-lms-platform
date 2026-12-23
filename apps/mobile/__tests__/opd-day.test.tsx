/** Put a student on any open OPD day by hand (owner, 23 Dec 2026): the whole way on the sample server. */
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type * as W from "@/api/contract";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOpdDayScreen } from "@/clinic/admin/opd-day";
import { AdminOpdHubScreen } from "@/clinic/admin/opd-hub";
import { setRoundsMock } from "@/clinic/mock-rounds";
import { readPlaceBoard } from "@/clinic/rounds";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);
const press = (id: string) => act(async () => void fireEvent.press(screen.getByTestId(id)));
const ui = (
  <>
    <AdminOpdDayScreen />
    <ToastHost />
  </>
);

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}
beforeAll(async () => {
  await session.boot();
});
beforeEach(() => {
  mock.reset();
  setRoundsMock("published");
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
});
afterEach(() => jest.restoreAllMocks());

describe("put a student on an OPD day", () => {
  it("an odd answer never breaks it", () => {
    expect(readPlaceBoard({ sessions: [{ date: "x", batch: "morning" }, { date: "2027-01-04", batch: "night" }], people: [{ name: "no id" }] })).toMatchObject({ sessions: [], people: [] });
  });

  it("tap a day, Morning or Evening, Add student, pick, done; the student is on that day", async () => {
    await signInAs("admin@example.com");
    const post = jest.spyOn(api, "post");
    await render(ui);
    await wf(() => expect(screen.getByTestId("opd-day-open")).toBeTruthy());
    // The first day in the calendar with nobody at all.
    await wf(() => expect(screen.getByTestId("opd-cal")).toBeTruthy());
    for (let n = 0; n < 4 && !screen.queryAllByLabelText(/: morning nobody, evening nobody/).length; n++) await press("opd-cal-next");
    await act(async () => void fireEvent.press(screen.getAllByLabelText(/: morning nobody, evening nobody/)[0]!));
    await wf(() => expect(screen.getByTestId("opd-day-nobody")).toBeTruthy());
    await press("opd-day-add");
    await wf(() => expect(screen.getAllByTestId(/^opd-day-row-/).length).toBeGreaterThan(0));
    const id = String(screen.getAllByTestId(/^opd-day-row-/)[0]!.props.testID).replace("opd-day-row-", "");
    await press(`opd-day-row-${id}`);
    await wf(() => expect(screen.getByTestId("opd-day-go")).toBeTruthy());
    expect(screen.getByTestId(`opd-day-what-${id}`)).toBeTruthy();
    await press("opd-day-go");
    await wf(() => expect(post.mock.calls.some((c) => String(c[0]).endsWith("/place"))).toBe(true));
    const body = post.mock.calls.find((c) => String(c[0]).endsWith("/place"))![1] as W.ClinicPlaceBody;
    expect(body).toMatchObject({ action: "add", userIds: [id] });
    await wf(() => expect(screen.getByTestId(`opd-day-who-${id}`)).toBeTruthy());
    expect(String(screen.getByTestId("toast").props.children)).toMatch(/comes on/);
  });

  it("opened from a student: already picked", async () => {
    await signInAs("admin@example.com");
    (useLocalSearchParams as jest.Mock).mockReturnValue({ student: "u3" });
    await render(ui);
    await wf(() => expect(screen.getByTestId("opd-day-what-u3")).toBeTruthy());
    await press("opd-day-remove-u3");
    await wf(() => expect(screen.queryByTestId("opd-day-summary")).toBeNull());
  });

  it("a View Admin looks but cannot add", async () => {
    await signInAs("viewadmin@example.com");
    await render(ui);
    await wf(() => expect(screen.getByTestId("opd-day-open")).toBeTruthy());
    expect(screen.queryByTestId("opd-day-add")).toBeNull();
  });
});

describe("the OPD page", () => {
  it("this week first, then the calendar; a coming day opens the add screen; steps 1 to 4 sit inside Set up OPD", async () => {
    await signInAs("admin@example.com");
    await render(<AdminOpdHubScreen />);
    await wf(() => expect(screen.getByTestId("hub-week")).toBeTruthy());
    expect(screen.getAllByTestId(/^hub-day-/)).toHaveLength(6);
    expect(screen.getByTestId("hub-calendar")).toBeTruthy();
    expect(screen.getByTestId("hub-papers")).toBeTruthy();
    expect(screen.queryByTestId("hub-list")).toBeNull();
    await press("hub-setup-row");
    await wf(() => expect(screen.getByTestId("hub-list")).toBeTruthy());
    expect(screen.getByTestId("hub-published")).toBeTruthy();
  });
});
