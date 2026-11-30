// @vitest-environment jsdom
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MobileChoiceList } from "./mobile-choice-list";

/**
 * MobileChoiceList — the shared option-row interaction. Tests cover the radio
 * role + aria-checked contract, the reveal states (correct check / wrong x),
 * and the locked-after-reveal behavior shared by every drill.
 */
describe("MobileChoiceList", () => {
  const options = ["Ink", "Peach", "Cream"];

  it("renders a radiogroup with one radio per option", () => {
    render(
      <MobileChoiceList
        options={options}
        correct={[0]}
        picked={[]}
        revealed={false}
        onPick={() => {}}
        label="Which is primary?"
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "Which is primary?" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("fires onPick with the option index", () => {
    const onPick = vi.fn();
    render(
      <MobileChoiceList
        options={options}
        correct={[0]}
        picked={[]}
        revealed={false}
        onPick={onPick}
        label="Pick"
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "Peach" }));
    expect(onPick).toHaveBeenCalledWith(1);
  });

  it("shows a correct check on the right answer when revealed", () => {
    render(
      <MobileChoiceList
        options={options}
        correct={[0]}
        picked={[0]}
        revealed={true}
        onPick={() => {}}
        label="Pick"
      />,
    );
    expect(screen.getByRole("radio", { name: /Ink.*Correct/ })).toBeInTheDocument();
  });

  it("locks options after reveal without dropping keyboard focus", () => {
    const onPick = vi.fn();
    const props = { options, correct: [0], picked: [1], onPick, label: "Pick" };
    const { rerender } = render(<MobileChoiceList {...props} revealed={false} />);
    const peach = screen.getByRole("radio", { name: /Peach/ });
    peach.focus();
    rerender(<MobileChoiceList {...props} revealed={true} />);
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toHaveAttribute("aria-disabled", "true");
      expect(radio).not.toBeDisabled();
    }
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: /Peach/ }));
    fireEvent.click(screen.getByRole("radio", { name: /Cream/ }));
    expect(onPick).not.toHaveBeenCalled();
  });

  it("marks the wrong pick and the right answer with words and an icon", () => {
    render(<MobileChoiceList options={options} correct={[0]} picked={[1]} revealed={true} onPick={() => {}} label="Pick" />);
    // The words are part of each row's name, so a screen reader hears them (an icon label alone is skipped by some).
    const wrong = screen.getByRole("radio", { name: /Peach.*Your answer.*Not this/ });
    expect(wrong.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("radio", { name: /Right answer/ })).toBeInTheDocument();
    // Rows nobody picked stay fully opaque.
    expect(screen.getByRole("radio", { name: /Cream/ }).className).not.toMatch(/opacity-/);
  });

  it("is one tab stop and moves between rows with the arrow keys without picking", () => {
    const onPick = vi.fn();
    render(<MobileChoiceList options={options} correct={[0]} picked={[]} revealed={false} onPick={onPick} label="Pick" />);
    const [ink, peach, cream] = screen.getAllByRole("radio");
    expect(ink).toHaveAttribute("tabindex", "0");
    expect(peach).toHaveAttribute("tabindex", "-1");
    ink.focus();
    fireEvent.keyDown(ink, { key: "ArrowDown" });
    expect(document.activeElement).toBe(peach);
    fireEvent.keyDown(peach, { key: "End" });
    expect(document.activeElement).toBe(cream);
    fireEvent.keyDown(cream, { key: "ArrowDown" });
    expect(document.activeElement).toBe(ink);
    fireEvent.keyDown(ink, { key: "ArrowUp" });
    expect(document.activeElement).toBe(cream);
    expect(onPick).not.toHaveBeenCalled();
  });

  it("renders checkboxes (aria-checked, no radiogroup) in multi mode", () => {
    render(
      <MobileChoiceList
        options={options}
        correct={[0, 2]}
        picked={[0]}
        revealed={false}
        onPick={() => {}}
        label="Select all"
        multi
      />,
    );
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    const checks = screen.getAllByRole("checkbox");
    expect(checks).toHaveLength(3);
    expect(checks[0]).toHaveAttribute("aria-checked", "true");
  });
});
