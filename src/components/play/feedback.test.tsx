// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ResultWord, SrStatus, useFocusOnMount, useFocusOnStep, useFocusWhen } from "./feedback";

afterEach(cleanup);

function Drill() {
  const [step, setStep] = React.useState(0);
  const [shown, setShown] = React.useState(false);
  const feedback = useFocusWhen(shown);
  const question = useFocusOnStep<HTMLParagraphElement>(step);
  return (
    <div>
      <p ref={question} tabIndex={-1}>
        Question {step}
      </p>
      <button type="button" disabled={shown} onClick={() => setShown(true)}>
        Answer
      </button>
      {shown ? (
        <div ref={feedback} tabIndex={-1} data-testid="feedback">
          <ResultWord ok>Right</ResultWord>
          <button
            type="button"
            onClick={() => {
              setShown(false);
              setStep((n) => n + 1);
            }}
          >
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
}

function EndScreen() {
  const head = useFocusOnMount();
  return (
    <h1 ref={head} tabIndex={-1}>
      You win.
    </h1>
  );
}

function Game() {
  const [over, setOver] = React.useState(false);
  return over ? (
    <EndScreen />
  ) : (
    <button type="button" onClick={() => setOver(true)}>
      Last card
    </button>
  );
}

describe("drill feedback helpers", () => {
  it("gives focus to an end screen's heading when it replaces the game", () => {
    render(<Game />);
    act(() => void fireEvent.click(screen.getByRole("button", { name: "Last card" })));
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "You win." }));
  });

  it("does not take focus on first paint", () => {
    render(<Drill />);
    expect(document.activeElement).toBe(document.body);
  });

  it("moves focus to the feedback after an answer, then to the next question", () => {
    render(<Drill />);
    act(() => void fireEvent.click(screen.getByRole("button", { name: "Answer" })));
    expect(document.activeElement).toBe(screen.getByTestId("feedback"));
    act(() => void fireEvent.click(screen.getByRole("button", { name: "Next" })));
    expect(document.activeElement).toBe(screen.getByText("Question 1"));
  });

  it("says the verdict in words and keeps the icon out of the name", () => {
    render(<ResultWord ok={false}>Not right. It is Thought form.</ResultWord>);
    expect(screen.getByText("Not right. It is Thought form.")).toBeTruthy();
    expect(document.querySelector("[aria-hidden]")).toBeTruthy();
  });

  it("SrStatus is a status region", () => {
    render(<SrStatus>30 seconds left</SrStatus>);
    expect(screen.getByRole("status").textContent).toBe("30 seconds left");
  });
});
