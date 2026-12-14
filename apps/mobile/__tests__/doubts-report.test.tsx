import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { reportLine } from "@/admin/screens/queues";
import { wallFrom } from "@/admin/live";
import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { toast } from "@/ds/toast";
import { DoubtScreen } from "@/screens/doubts/thread";
import { WallScreen } from "@/screens/wall/wall";
import { render } from "./utils";

/** Report in Doubts (Play needs in-app reporting of posts and people), and report a reply on the class wall. */

const params = useLocalSearchParams as jest.Mock;
const reports = () => mock.log().filter((l) => l.method === "POST" && l.path === "/doubts/reports");

async function pressWhenReady(id: string) {
  await waitFor(() => expect(screen.getByTestId(id).props.accessibilityState?.disabled).not.toBe(true));
  fireEvent.press(screen.getByTestId(id));
}

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  params.mockReturnValue({});
});
afterEach(() => jest.restoreAllMocks());

describe("Report in Doubts", () => {
  it("reports someone else's doubt in one press, and says so", async () => {
    const show = jest.spyOn(toast, "show");
    params.mockReturnValue({ id: "d3" });
    await render(<DoubtScreen />);
    fireEvent.press(await screen.findByTestId("doubt-report-open"));
    await pressWhenReady("doubt-report-content");
    await waitFor(() => expect(reports()).toHaveLength(1));
    expect(reports()[0]!.body).toEqual({ doubtId: "d3", replyId: null, about: "content" });
    await waitFor(() => expect(show).toHaveBeenCalledWith("Reported. Thanks for flagging it."));
  });

  it("reports the person who wrote an answer", async () => {
    params.mockReturnValue({ id: "d3" });
    await render(<DoubtScreen />);
    fireEvent.press(await screen.findByTestId("reply-report-r3"));
    expect((await screen.findByTestId("doubt-report")).props.accessibilityLabel).toBe("Report this answer");
    await pressWhenReady("doubt-report-person");
    await waitFor(() => expect(reports()).toHaveLength(1));
    expect(reports()[0]!.body).toEqual({ doubtId: "d3", replyId: "r3", about: "person" });
  });

  it("offers no report on your own doubt", async () => {
    params.mockReturnValue({ id: "d1" });
    await render(<DoubtScreen />);
    await screen.findByText("How do I tell low mood from clinical depression in a first interview?");
    expect(screen.queryByTestId("doubt-report-open")).toBeNull();
    // Answers by other people can still be reported.
    expect(screen.getByTestId("reply-report-r1")).toBeTruthy();
  });

  it("keeps the choice open and explains when the report does not go through", async () => {
    const show = jest.spyOn(toast, "show");
    params.mockReturnValue({ id: "d3" });
    await render(<DoubtScreen />);
    fireEvent.press(await screen.findByTestId("doubt-report-open"));
    await waitFor(() => expect(screen.getByTestId("doubt-report-content")).toBeTruthy());
    mock.setScenario("error");
    fireEvent.press(screen.getByTestId("doubt-report-content"));
    await waitFor(() => expect(show).toHaveBeenCalledWith(expect.stringMatching(/Try again/)));
    expect(screen.getByTestId("doubt-report-content")).toBeTruthy();
  });
});

describe("Report a reply on the class wall", () => {
  it("sends the reply's id to the wall's reports", async () => {
    await render(<WallScreen />);
    fireEvent.press(await screen.findByTestId("post-replies-p3"));
    fireEvent.press(await screen.findByTestId("wall-reply-report-r3"));
    await pressWhenReady("wall-reply-report-send");
    await waitFor(() => expect(mock.log().some((l) => l.path === "/wall/reports" && (l.body as { replyId?: string })?.replyId === "r3")).toBe(true));
  });
});

describe("Admin reports queue", () => {
  it("reads Doubts reports and older answers safely", () => {
    const [a, b] = wallFrom({ items: [{ id: "1", text: "x", kind: "reply", author: "Bela", source: "doubts", about: "person" }, { id: "2", text: "y", kind: "post" }] });
    expect(a).toMatchObject({ source: "doubts", about: "person" });
    expect(b).toMatchObject({ source: "wall", about: "content" });
    expect(reportLine(a!)).toBe("The person who wrote this answer in Doubts: Bela");
    expect(reportLine(b!)).toBe("A post on the wall by someone posting without their name");
  });
});
