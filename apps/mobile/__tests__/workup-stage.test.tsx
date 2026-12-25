import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { play } from "@/practise/api";
import { WorkupBoard, WorkupCase } from "@/practise/cases/workup";
import type { DailyMove, WorkupView } from "@/practise/types";
import fx from "./fixtures/workup.json";
import { render } from "./utils";

/** The taps of a stage show at once and go together at its end; after risk and a first diagnosis today is done. */
jest.mock("@/practise/api", () => ({ ...jest.requireActual("@/practise/api"), play: jest.fn() }));
const F = fx as unknown as Record<"s1" | "s5", WorkupView>;
const move = (workup: WorkupView, ahead: DailyMove["ahead"] = null) => ({ ok: true, view: { caseId: workup.caseId }, meta: { number: 1, streak: 4 }, log: [], justFinished: false, xp: 0, xpSaved: false, workup, ahead }) as unknown as DailyMove & { workup: WorkupView };
const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy());
  await fireEvent.press(screen.getByTestId(id));
};
const ask = { t: "w", k: "ask", id: "family" };

describe("a stage on a weak connection", () => {
  beforeEach(() => (play as jest.Mock).mockReset());
  const start = () => render(<WorkupCase first={move(F.s1, { stage: 1, answers: { family: "An uncle was ill." }, follow: { family: [] } })} mode="daily" another={() => undefined} />);

  it("a tap answers without the server; the end of the stage sends them all", async () => {
    (play as jest.Mock).mockResolvedValue(move(F.s5));
    await start();
    await press("workup-ask-family");
    expect(screen.getByText("An uncle was ill.")).toBeTruthy();
    expect(play).not.toHaveBeenCalled();
    await press("workup-next");
    await waitFor(() => expect(play).toHaveBeenCalledWith("daily", "move", expect.objectContaining({ actions: [ask, { t: "w", k: "next" }], ahead: true })));
  });
  it("a lost connection keeps the taps for the next try; leaving sends what waits", async () => {
    (play as jest.Mock).mockRejectedValue(new Error("offline"));
    const v = await start();
    await press("workup-ask-family");
    await press("workup-next");
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    expect(screen.getByText("An uncle was ill.")).toBeTruthy();
    await act(async () => void (await v.unmount()));
    expect(play).toHaveBeenLastCalledWith("daily", "move", expect.objectContaining({ actions: [ask] }));
  });
});

it("after the first half today is done; the rest waits for a tap, on today's case only", async () => {
  const w = { ...F.s5, stage: 6 };
  const v = await render(<WorkupBoard w={w} title="Daily case #1" pending={false} error={null} act={() => undefined} another={() => undefined} streak={4} half />);
  expect(screen.getByText("Done for today")).toBeTruthy();
  expect(screen.getByText(/4 days in a row/)).toBeTruthy();
  await v.unmount();
  await render(<WorkupBoard w={F.s5} title="Practice case" pending={false} error={null} act={() => undefined} another={() => undefined} />);
  expect(screen.queryByTestId("workup-half")).toBeNull();
});
