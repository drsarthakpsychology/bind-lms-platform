// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./actions", () => ({ dailyMove: vi.fn(), dailyRest: vi.fn(), flagAiCaseAction: vi.fn(), nextAiCase: vi.fn(), nextPractice: vi.fn() }));
import { AI_CASE_LABEL } from "@/lib/ai-cases/types";
import { OtherCases } from "./daily-game";

afterEach(cleanup);
const names = () => screen.getAllByRole("button").map((b) => b.textContent);

describe("Change case, under the patient", () => {
  it("is one closed line; opening it offers the others, never the one on the page", () => {
    const pick = vi.fn();
    render(<OtherCases tab="daily" onPick={pick} aiOn={false} />);
    expect(names()).toEqual(["Change case"]);
    fireEvent.click(screen.getByRole("button", { name: "Change case" }));
    expect(names()).toEqual(["Change case", " A practice case", " Investigate any case"]);
    fireEvent.click(screen.getByRole("button", { name: "A practice case" }));
    expect(pick).toHaveBeenCalledWith("practice");
    expect(names()).toEqual(["Change case"]);
  });
  it("offers an AI case only while the AI service is on", () => {
    render(<OtherCases tab="practice" onPick={() => {}} aiOn />);
    fireEvent.click(screen.getByRole("button", { name: "Change case" }));
    expect(screen.getByRole("button", { name: AI_CASE_LABEL })).toBeTruthy();
  });
});
