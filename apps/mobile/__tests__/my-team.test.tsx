import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { api, session } from "@/auth";
import { MyTeamScreen } from "@/clinic/screens/my-team";
import { readTeamPage, whenLine } from "@/clinic/team-page";
import { UpdatesBlock } from "@/clinic/team-updates-block";
import { pathFromLink } from "@/nav/targets";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(20_000);

const PAGE = {
  v: 1, ready: true, updatesReady: true, cohortId: "c1", team: { id: "t1", name: "Team Cortex", batch: "morning", time: "11 am to 2 pm" },
  members: [
    { userId: "a", name: "Asha", lead: true, me: false, phone: "9000000001" },
    { userId: "b", name: "Bina", lead: false, me: false, phone: null },
    { userId: "c", name: "Chetan", lead: false, me: true, phone: null },
  ],
  share: null, hasNumber: true, canPost: false,
  updates: [{ id: "u1", teamId: "t1", teamName: "Team Cortex", authorName: "Asha", text: "Come at 11", at: "2026-12-23T05:35:00Z", edited: false, canEdit: false, canDelete: false, removed: false, replies: [] }],
};

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
afterEach(() => jest.restoreAllMocks());

describe("My team", () => {
  it("reads an older or empty answer safely, and knows the website link", () => {
    expect(readTeamPage(null)).toMatchObject({ ready: false, team: null, members: [], share: null, updates: [] });
    expect(pathFromLink("/team")).toBe("/clinic/team");
    expect(whenLine("2026-12-23T05:35:00Z")).toBe("23 Dec, 11:05 am");
  });

  it("asks the number question, shows Call only where a number was shared, and sends one reply", async () => {
    jest.spyOn(api, "get").mockImplementation((async () => PAGE) as never);
    const put = jest.spyOn(api, "put").mockImplementation((async () => ({ ...PAGE, share: true })) as never);
    const post = jest.spyOn(api, "post").mockImplementation((async () => PAGE) as never);
    await render(<MyTeamScreen />);
    await wf(() => expect(screen.getByTestId("my-team-name")).toBeTruthy());
    expect(screen.getByText("Show my number to my team?")).toBeTruthy();
    expect(screen.getByTestId("call-a")).toBeTruthy();
    expect(screen.getByTestId("wa-a")).toBeTruthy();
    expect(screen.queryByTestId("call-b")).toBeNull();
    expect(screen.getByText("Has not shared a number yet")).toBeTruthy();
    expect(screen.getByText("Only your lead and the admin see your reply.")).toBeTruthy();
    expect(screen.queryByTestId("team-post")).toBeNull();
    await fireEvent.press(screen.getByText("Yes"));
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/team/share", { share: true }));
    await fireEvent.press(screen.getByTestId("reply-u1"));
    await fireEvent.changeText(screen.getByTestId("team-reply"), "I will");
    await act(async () => {
      fireEvent.press(screen.getByTestId("team-reply-send"));
      fireEvent.press(screen.getByTestId("team-reply-send"));
    });
    await wf(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post).toHaveBeenCalledWith("/clinic/team/updates/u1/replies", { text: "I will" });
  });

  it("the Updates block draws nothing without updates", async () => {
    await render(<UpdatesBlock updates={[]} />);
    expect(screen.queryByTestId("team-updates-block")).toBeNull();
  });
});
