// @vitest-environment jsdom
import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CASES } from "@/lib/games/daily/cases";
import { applyW, startW, type WAction, type WorkupCase, type WProgress } from "@/lib/games/daily/workup/engine";
import { buildWorkupView } from "@/lib/games/daily/workup/view";
import { WorkupBoard } from "./workup-board";

/**
 * The investigation on the work-up board: the running differential is asked
 * for before examining, tests show their cost against the budget, and the
 * debrief sets the student's path beside the consultant's.
 */

const c = CASES.find((x) => x.id === "dc-009") as WorkupCase;

function board(p: WProgress, onMove = vi.fn()) {
  render(<WorkupBoard w={buildWorkupView(c, p)} pending={false} error={null} onMove={onMove} hints={null} header={null} end={null} />);
  return onMove;
}

const run = (moves: WAction[]) => moves.reduce((p, a) => applyW(c, p, a), startW());

afterEach(cleanup);

describe("investigation on the work-up board", () => {
  it("the first step starts the case as an investigation", () => {
    const onMove = board(startW());
    fireEvent.click(screen.getByRole("button", { name: /Start the history/ }));
    expect(onMove).toHaveBeenCalledWith({ t: "w", k: "next", inv: true });
  });

  it("shows collateral during the history", () => {
    board(run([{ t: "w", k: "next", inv: true }]));
    expect(screen.getByText(/Collateral: whom to ask/)).toBeTruthy();
    expect(screen.getByText(/minutes left for collateral/)).toBeTruthy();
  });

  it("asks for a differential with confidence before examining", () => {
    const onMove = board(run([{ t: "w", k: "next", inv: true }, { t: "w", k: "next" }]));
    expect(screen.getByText("Your differential after the history")).toBeTruthy();
    const pool = buildWorkupView(c, run([{ t: "w", k: "next", inv: true }, { t: "w", k: "next" }])).investigation!.pool!;
    for (const d of pool.slice(0, 3)) fireEvent.click(screen.getByRole("button", { name: d.name }));
    fireEvent.click(screen.getAllByRole("radio", { name: "Possible" })[0]);
    fireEvent.click(screen.getByRole("button", { name: /Commit this list/ }));
    expect(onMove).toHaveBeenCalledWith({ t: "w", k: "ddx-snap", at: "h", ids: pool.slice(0, 3).map((x) => x.id), c: [3, 3, 1] });
  });

  it("shows what tests cost against the family's budget", () => {
    board({ ...run([{ t: "w", k: "next", inv: true }]), stage: 4 });
    expect(screen.getByText(/left for tests/)).toBeTruthy();
    expect(screen.getAllByText(/result (same day|next day|\d+ days)/).length).toBeGreaterThan(0);
  });

  it("the debrief shows the trail beside the consultant's path", () => {
    const ideal = c.workup.ideal!;
    board(run([{ t: "w", k: "next", inv: true }, { t: "w", k: "ask", id: "complaint" }, { t: "w", k: "next" }, { t: "w", k: "ddx-snap", at: "h", ids: ideal.ddx.h.ids, c: ideal.ddx.h.conf }, { t: "giveup" }]));
    expect(screen.getByText("Your reasoning")).toBeTruthy();
    expect(screen.getByText("The consultant's path beside yours")).toBeTruthy();
    expect(screen.getByText(ideal.ddx.h.why)).toBeTruthy();
    expect(screen.getByLabelText(/^Reasoning \d+ out of 30$/)).toBeTruthy();
  });
});
