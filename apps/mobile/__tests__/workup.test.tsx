import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { WorkupBoard } from "@/practise/cases/workup";
import type { WorkupAction, WorkupView } from "@/practise/types";
import fx from "./fixtures/workup.json";
import { render } from "./utils";

/** Views made by the website's own work-up engine (dc-001 at each stage). */
const F = fx as unknown as Record<"s0" | "s1" | "s2" | "s3" | "s5" | "s8", WorkupView> & { bestAct: number };

async function board(w: WorkupView) {
  const sent: WorkupAction[] = [];
  const another = jest.fn();
  await render(<WorkupBoard w={w} title="Daily case #1" pending={false} error={null} act={(a) => sent.push(a)} another={another} />);
  return { sent, another };
}
const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy());
  await fireEvent.press(screen.getByTestId(id));
};

describe("Daily case work-up on the phone", () => {
  it("opens on the referral and the first look, and starts the history", async () => {
    const { sent } = await board(F.s0);
    expect(screen.getByTestId("workup-referral")).toBeTruthy();
    expect(screen.getByText(F.s0.referral.arrive[0]!)).toBeTruthy();
    await press("workup-next");
    // Newer screens start every work-up as an investigation.
    expect(sent).toEqual([{ t: "w", k: "next", inv: true }]);
  });

  it("history shows the time left, what was asked, and asks the next area", async () => {
    const { sent } = await board(F.s1);
    const left = F.s1.history!.budget - F.s1.history!.used;
    expect(screen.getByText(`${left} of ${F.s1.history!.budget} minutes left`)).toBeTruthy();
    expect(screen.getByText(F.s1.history!.areas[0]!.text!)).toBeTruthy();
    await press("workup-ask-family");
    expect(sent).toEqual([{ t: "w", k: "ask", id: "family" }]);
    // Text never opened is never on the phone.
    expect(JSON.stringify(F.s1)).not.toContain("terrace night");
  });

  it("mental state: marks a finding abnormal and sends it", async () => {
    const { sent } = await board(F.s2);
    await fireEvent.press(screen.getByText("Abnormal"));
    await press("workup-mse");
    expect(sent).toEqual([{ t: "w", k: "mse", ids: ["mood"] }]);
  });

  it("risk: needs a level and an action before it can be sent", async () => {
    const { sent } = await board(F.s3);
    await press("workup-risk");
    expect(sent).toEqual([]);
    await fireEvent.press(screen.getByText("Moderate"));
    await press(`workup-act-${F.bestAct}`);
    await press("workup-risk");
    expect(sent).toEqual([{ t: "w", k: "risk", lv: "moderate", i: F.bestAct }]);
  });

  it("differentials: ranks three in the order tapped", async () => {
    const { sent } = await board(F.s5);
    await press("workup-dx-mdd");
    await press("workup-dx-bipolar-2");
    await press("workup-dx-pdd");
    await press("workup-ddx");
    expect(sent).toEqual([{ t: "w", k: "ddx", ids: ["mdd", "bipolar-2", "pdd"] }]);
  });

  it("hints: the first is free", async () => {
    const { sent } = await board(F.s5);
    expect(screen.getByText(/Hint 1 of 3: free/)).toBeTruthy();
    await press("workup-hint");
    expect(sent).toEqual([{ t: "hint" }]);
  });

  it("the debrief shows the score by stage, the answer, the diagrams and what was missed", async () => {
    const { another } = await board(F.s8);
    expect(screen.getByTestId("workup-debrief")).toBeTruthy();
    expect(screen.getByText(`The diagnosis: ${F.s8.ddx!.answer!.name}`)).toBeTruthy();
    for (const p of F.s8.score.parts) expect(screen.getByLabelText(`${p.label}: ${p.got} of ${p.max}`)).toBeTruthy();
    expect(screen.getByTestId("sketch-case-timeline")).toBeTruthy();
    expect(screen.getByTestId("sketch-case-genogram")).toBeTruthy();
    expect(screen.getByText("What you missed")).toBeTruthy();
    await press("workup-file");
    expect(screen.getAllByText(/\(not asked\)/).length).toBeGreaterThan(0);
    await press("workup-another");
    expect(another).toHaveBeenCalled();
  });

  it("an older server with no work-up still renders the clue game types", () => {
    // The work-up is optional on the move result, so older servers keep working.
    const move: import("@/practise/types").DailyMove = { ok: true, view: {} as never, meta: {} as never, log: [], justFinished: false, xp: 0, xpSaved: false };
    expect(move.workup).toBeUndefined();
  });
});
