// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ notes: [] as unknown[][], sent: [] as unknown[] }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/history/client", () => ({ noteAnswer: (...a: unknown[]) => h.notes.push(a), historyFor: () => new Map(), useHistoryPrefetch: () => undefined }));
vi.mock("@/lib/prep/written-actions", () => ({ saveMyTry: async () => ({ ok: true }), loadMyTries: async () => [], sendMyTry: async (t: unknown) => (h.sent.push(t), { error: null }), addMyPhoto: async () => ({ path: "me/1.jpg" }), cardsForDrafts: async () => [] }));

import { LongDesk, ShortDesk, type DeskProps } from "./desk";
import { localWork } from "@/lib/prep/written-store";
import { draftKey, ticksKey } from "@/lib/prep/long-store";

const long: DeskProps = {
  owner: "me",
  item: { kind: "long", shape: "long", id: "q1", subject: "psychopathology", subjectTitle: "Psychopathology", topic: "t", topicTitle: "T", question: "Explain depression.", marks: 10, plan: ["Define it", "Give features"], points: ["Low mood", "Anhedonia", "Early waking"], pointMarks: [3.5, 3.5, 3], pitfalls: ["Only a list"], study: null },
  minutes: 15,
  sections: [
    { heading: "Features", node: <p>Features text</p>, covers: [0, 1] },
    { heading: "Sleep", node: <p>Sleep text</p>, covers: [2] },
  ],
  tries: [],
  reviews: [],
  photoUrls: {},
  next: "/next",
};
const box = () => screen.getByRole("textbox", { name: "Your answer" }) as HTMLTextAreaElement;
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  localStorage.clear();
  h.notes.length = 0;
  h.sent.length = 0;
});
afterEach(cleanup);

describe("long answer", () => {
  it("says what to do first, then goes plan, write, check, improve", () => {
    render(<LongDesk {...long} />);
    expect(screen.getByRole("heading", { name: "First, plan it" })).toBeInTheDocument();
    expect(screen.queryByText("Give features")).toBeNull();
    fireEvent.change(screen.getByRole("textbox", { name: "Your points" }), { target: { value: "mood\nsleep" } });
    click("Compare with our plan");
    expect(screen.getByText("Give features")).toBeInTheDocument();

    click(/Start writing/);
    expect(screen.queryByText("Features text")).toBeNull();
    fireEvent.change(box(), { target: { value: "Depressed mood with loss of interest." } });
    click(/Check my answer/);

    const list = screen.getByRole("group", { name: "What the marks are for" });
    const ticks = within(list).getAllByRole("checkbox") as HTMLInputElement[];
    expect(ticks.map((t) => t.checked)).toEqual([true, true, false]);
    expect(within(list).getByText("Key words found")).toBeInTheDocument();
    expect(within(list).getByText("Did you write these?")).toBeInTheDocument();
    // The words we found are marked in the student's own text.
    expect([...document.querySelectorAll("mark")].map((m) => m.textContent)).toContain("Depressed");
    expect(list.textContent).not.toMatch(/wrong/i);
    expect(screen.getByRole("status")).toHaveTextContent("7 of 10 marks");

    click("Save my marks");
    expect(h.notes.at(-1)).toEqual(["long", "q1", true]);
    expect(screen.getByText("Add these next time")).toBeInTheDocument();
    // Our answer opens on the part that was missed.
    expect(screen.getByText("Sleep text").closest("details")).toHaveAttribute("open");
    expect(screen.getByText("Features text").closest("details")).not.toHaveAttribute("open");
    expect(screen.getByText("Only a list")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /Improve it/ })[0]);
    expect(box().value).toBe("Depressed mood with loss of interest.");
    expect(screen.getByText("Missing last time").parentElement).toHaveTextContent("Early waking");
    fireEvent.change(box(), { target: { value: "Better, with early waking and low mood." } });
    cleanup();

    render(<LongDesk {...long} />);
    expect(box().value).toBe("Better, with early waking and low mood.");
    click(/Check my answer/);
    fireEvent.click(screen.getByText("Try 1: 7 of 10"));
    expect(screen.getByText("Depressed mood with loss of interest.")).toBeInTheDocument();
  });

  it("the student can say they did write a point we did not see", () => {
    render(<LongDesk {...long} />);
    click("Write");
    fireEvent.change(box(), { target: { value: "He gets up at 4 am." } });
    click(/Check my answer/);
    fireEvent.click(screen.getByRole("checkbox", { name: /Early waking/ }));
    expect(screen.getByRole("status")).toHaveTextContent("3 of 10 marks");
    expect(screen.getByText("You said you wrote this")).toBeInTheDocument();
  });

  it("brings in what the old screen kept, and leaves the old copy alone", () => {
    localStorage.setItem(draftKey("me", "q1"), "My old answer");
    localStorage.setItem(ticksKey("me", "q1"), "[2]");
    localStorage.setItem(draftKey("me", "q9"), "Another old one");
    localStorage.setItem(draftKey("someone", "q8"), "Not mine");
    expect(localWork("me").map((x) => x.item).sort()).toEqual(["q1", "q9"]);
    render(<LongDesk {...long} />);
    expect(box().value).toBe("My old answer");
    expect(localStorage.getItem(draftKey("me", "q1"))).toBe("My old answer");
  });

  it("the full answer is behind Show at any time, noted quietly, and the timer is off until asked for", () => {
    render(<LongDesk {...long} />);
    click(/Show our full answer/);
    expect(screen.getByText("Features text")).toBeInTheDocument();
    expect(h.notes).toEqual([["long", "q1", null]]);
    expect(JSON.parse(localStorage.getItem("vibha.prepLong.v1.u.me.tries.long.q1")!)[0].peek).toBeGreaterThan(0);
    click("Write");
    expect(screen.getByRole("button", { name: "Start timer" })).toHaveAttribute("aria-pressed", "false");
  });

  it("sends a checked answer to the teacher, and shows the teacher's marks and comment", async () => {
    const t = { kind: "long" as const, item: "q1", n: 1, kept: [], body: { v: "Low mood", at: 5, by: "phone", base: 0 }, check: { v: { ticks: [0], said: [], total: 3, done: true }, at: 6, by: "phone", base: 0 } };
    const { unmount } = render(<LongDesk {...long} tries={[t]} />);
    click(/Send to my teacher/);
    expect(await screen.findByRole("button", { name: /Sent to your teacher/ })).toBeDisabled();
    expect(h.sent).toHaveLength(1);
    unmount();
    render(<LongDesk {...long} tries={[t]} reviews={[{ n: 1, status: "marked", ticks: [0, 1], comment: "Say more about sleep.", markedAt: null }]} />);
    expect(screen.getByRole("status")).toHaveTextContent("7 of 10 marks");
    expect(screen.getByText("From your teacher")).toBeInTheDocument();
    expect(screen.getByText("You gave yourself 3.5")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Early waking/ })).toBeDisabled();
    expect(screen.getByText("Say more about sleep.")).toBeInTheDocument();
  });
});

describe("short answer", () => {
  const short = (shape: "line" | "lines" | "points", points: string[], marks: number): DeskProps => ({ ...long, minutes: 3, sections: [{ heading: null, node: <p>Our short answer</p>, covers: [] }], item: { ...long.item, kind: "short", shape, points, marks, pointMarks: points.map(() => (shape === "points" ? 1 : marks / points.length)), plan: [], pitfalls: [] } });

  it("one line: the words found and not seen are shown, then the answer", () => {
    render(<ShortDesk {...short("line", ["Losing pleasure in things"], 2)} />);
    fireEvent.change(box(), { target: { value: "Less pleasure" } });
    click("Check my answer");
    expect(screen.getByText(/We saw: .*pleasure/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    click("Save my marks");
    expect(screen.getByRole("heading", { name: "Your marks" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("2 of 2 marks");
    expect(h.notes.at(-1)).toEqual(["long", "short:q1", true]);
    expect(screen.getByText("Our short answer")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Next question/ })).toHaveAttribute("href", "/next");
  });

  it("five key points: any five count, and never more than five marks", () => {
    const pts = ["Amygdala", "Hippocampus", "Thalamus", "Cortex", "Insula", "Striatum"];
    render(<ShortDesk {...short("points", pts, 5)} />);
    pts.slice(0, 5).forEach((v, i) => fireEvent.change(screen.getByRole("textbox", { name: `Point ${i + 1}` }), { target: { value: i === 0 ? `${v} insula striatum` : v } }));
    click("Check my answer");
    expect(screen.getByRole("status")).toHaveTextContent("5 of 5 marks");
  });
});
