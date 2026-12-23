// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { emptyState } from "@/lib/learn/engine";
import type { CaseActivity } from "@/lib/casebook/types";
import { CaseView } from "./case-view";

vi.mock("@/lib/learn/track", () => ({ trackLearn: () => {} }));
afterEach(cleanup);

const base = { title: "T", hook: "h", module: "ocd", level: "Foundation" as const, objective: "o", bookRef: { book: "b", chapter: "c", pages: "1" }, reviewFlags: [] };
const play = (activity: CaseActivity) => render(<CaseView activity={activity} moduleTitle="OCD" serverState={emptyState()} save={async () => ({})} isAdmin={false} />);
const press = (name: RegExp | string) => fireEvent.click(screen.getByRole("button", { name }));

describe("the end of a Casebook round teaches", () => {
  it("a wrong diagnosis shows the deciding clue, what was picked, and the next step", () => {
    play({ ...base, id: "t-dx", format: "differential", items: [{ id: "a", vignette: "An older man is confused at night.", options: ["Delirium", "Dementia"], answer: 0, explain: "It began over hours and his alertness swings through the day. Dementia usually starts slowly over months. Next: look for the cause." }] });
    press(/Start/);
    press("Dementia");
    expect(screen.getByText("It began over hours and his alertness swings through the day.")).toBeInTheDocument();
    expect(screen.getByText("You picked: Dementia").parentElement).toHaveTextContent("Dementia usually starts slowly over months.");
    expect(screen.getByText("Next step:").parentElement).toHaveTextContent("Look for the cause.");
    press("See my score");
    const again = screen.getByRole("region", { name: "Look again at these" });
    expect(again).toHaveTextContent("Delirium");
    expect(again).toHaveTextContent("You chose: Dementia");
  });

  it("sorting goes one item at a time and is checked at once", () => {
    play({ ...base, id: "t-sort", format: "sort", categories: [{ id: "x", label: "Obsession" }, { id: "y", label: "Compulsion" }], items: [{ id: "1", text: "Washing", category: "y", explain: "It is an act." }] });
    press(/Start/);
    press("Obsession");
    expect(screen.getByRole("status")).toHaveTextContent("It is an act.");
    press("See my score");
    expect(screen.getByRole("heading", { name: "0 of 1" })).toBeInTheDocument();
  });

  it("a case path ends with the steps taken and the better choice", () => {
    play({ ...base, id: "t-path", format: "branching", start: "n", nodes: [{ id: "n", text: "She is silent.", choices: [{ text: "Fill the silence", next: null, feedback: "She closes up.", good: false }, { text: "Wait", next: null, feedback: "She speaks.", good: true }] }] });
    press("Fill the silence");
    press("See my score");
    const path = within(screen.getByRole("region", { name: "Your path" }));
    expect(path.getByText("She closes up.")).toBeInTheDocument();
    expect(path.getByText("Better:").parentElement).toHaveTextContent("Wait");
  });
});
