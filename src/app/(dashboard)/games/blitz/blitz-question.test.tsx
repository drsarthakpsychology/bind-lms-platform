// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("./actions", () => ({ answerBlitz: vi.fn(), finishBlitz: vi.fn(), startBlitz: vi.fn() }));

import { Question } from "./blitz-game";

const q = { n: 0, kind: "pick" as const, prompt: "Which one?", options: ["Alpha", "Beta", "Gamma", "Delta"] };

describe("Blitz answer buttons", () => {
  it("the tapped answer stays pressed in while the server checks it, so the tap clearly counted", () => {
    render(<Question q={q} reveal={null} disabled sent={1} onAnswer={() => {}} />);
    const beta = screen.getByRole("button", { name: /Beta/ });
    expect(beta).toHaveAttribute("aria-busy", "true");
    expect(beta).toHaveAttribute("data-sent");
    expect(screen.getByRole("button", { name: /Alpha/ })).not.toHaveAttribute("data-sent");
  });

  it("once the answer is shown, nothing is held pressed", () => {
    render(<Question q={q} reveal={{ picked: 1, answer: 1, right: true }} disabled sent={1} onAnswer={() => {}} />);
    expect(screen.getByRole("button", { name: /Beta/ })).not.toHaveAttribute("data-sent");
  });
});
