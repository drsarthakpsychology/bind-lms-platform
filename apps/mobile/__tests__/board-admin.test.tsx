import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { boardPath } from "@/admin/screens/leaderboard";
import { BoardScreen } from "@/practise/board";
import { batchShares } from "@/practise/cases/batch-result";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;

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
  params.mockReturnValue({});
});

describe("board query", () => {
  it("adds only what differs from the defaults", () => {
    const none = { q: "", cohort: "", sort: "rank" as const, page: 1 };
    expect(boardPath("/leaderboards/league", none)).toBe("/leaderboards/league");
    expect(boardPath("/leaderboards/overall", { q: " asha ", cohort: "c1", sort: "name", page: 2 })).toBe("/leaderboards/overall?q=asha&cohort=c1&sort=name&page=2");
  });
});

describe("the leaderboard as an admin", () => {
  beforeAll(async () => signInAs("admin@example.com"));

  it("lists every student with the batch and the other numbers, in pages", async () => {
    await render(<BoardScreen />);
    await waitFor(() => expect(screen.getByText("Page 1 of 2")).toBeTruthy());
    expect(screen.getByText("72 students")).toBeTruthy();
    expect(screen.getAllByText(/^Cohort (One|Two) · last week 40, all time \d+$/).length).toBe(50);
    expect(screen.queryByText(/\(you\)/)).toBeNull();
    await fireEvent.press(screen.getByTestId("board-next"));
    await waitFor(() => expect(screen.getByText("Page 2 of 2")).toBeTruthy());
  });
});

describe("the leaderboard as a student", () => {
  beforeAll(async () => signInAs("ananya@example.com"));

  it("shows my numbers, the first three, me and my neighbours, and no place in the lower half", async () => {
    await render(<BoardScreen />);
    await waitFor(() => expect(screen.getByTestId("board-you")).toBeTruthy());
    expect(screen.getByTestId("points-week")).toHaveProp("accessibilityLabel", "This week. 34. of 100");
    expect(screen.getByTestId("board-podium")).toBeTruthy();
    expect(screen.getByTestId("board-you")).toHaveProp("accessibilityLabel", "Ananya M. (you), 34 points");
    expect(screen.getByTestId("board-line")).toHaveTextContent("4 points to the next place.");
    expect(screen.queryByText(/of 72|last place/i)).toBeNull();
    expect(screen.queryByTestId("board-pager")).toBeNull();
  });

  it("changes tab at once, with nothing asked again", async () => {
    await render(<BoardScreen />);
    await waitFor(() => expect(screen.getByTestId("board-week")).toBeTruthy());
    await fireEvent.press(screen.getByText("OPD teams"));
    expect(screen.getByTestId("board-teams")).toBeTruthy();
    await fireEvent.press(screen.getByText("Most improved"));
    expect(screen.getByTestId("board-empty")).toBeTruthy();
  });

  it("the points sheet says what earns what; the name can be hidden", async () => {
    await render(<BoardScreen />);
    await waitFor(() => expect(screen.getByTestId("points-how")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("points-how"));
    await waitFor(() => expect(screen.getByText("Easy questions stop at 10 points a week.")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("board-name"));
    await waitFor(() => expect(screen.getByText('Your batch sees "A classmate"')).toBeTruthy());
  });

  it("the batch's result on the daily case is shares, never a small count", () => {
    expect(batchShares({ played: 4, solved: 3, within3: 1 })).toBeNull();
    expect(batchShares({ played: 9, solved: 6, within3: 4 })).toEqual({ quick: 44, solved: 23, missed: 33 });
  });
});
