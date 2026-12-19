// @vitest-environment jsdom
import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BUILT_IN_TASK_DEFAULT, DB_STEP_LINE, KIND_LOCKED, setupFromDefault, type TaskSetup } from "@/lib/course/task-default";
import { DEFAULT_TASK_INSTRUCTIONS } from "@/lib/course/task";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("./task-default-actions", () => ({ saveTaskDefaultAction: vi.fn(async (d: unknown) => ({ error: null, saved: d })) }));

import { TaskBlock, TASK_CHOICES } from "./task-block";

// jsdom has no ResizeObserver; the switch measures itself with one.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
import { TaskDefaultPanel } from "./task-default";
import { defaultSummary } from "./task-default-summary";

function Harness({ start, onValue, ...rest }: { start: TaskSetup; onValue?: (v: TaskSetup) => void } & Partial<React.ComponentProps<typeof TaskBlock>>) {
  const [v, setV] = React.useState(start);
  return (
    <TaskBlock
      idBase="t"
      value={v}
      onChange={(n) => {
        setV(n);
        onValue?.(n);
      }}
      {...rest}
    />
  );
}
const fresh = () => setupFromDefault(BUILT_IN_TASK_DEFAULT);

describe("Task for students block", () => {
  it("offers all seven choices in the owner's order, LinkedIn picked by default", () => {
    render(<Harness start={fresh()} />);
    expect(TASK_CHOICES.map((c) => c.label)).toEqual(["No task", "LinkedIn post", "Written reflection", "Quiz", "File or document", "External link", "Custom task"]);
    const group = screen.getByRole("radiogroup", { name: "Task kind" });
    expect(within(group).getAllByRole("radio")).toHaveLength(7);
    expect(within(group).getByRole("radio", { name: /LinkedIn post/ })).toBeChecked();
    expect(screen.getByLabelText("Instructions")).toHaveValue(DEFAULT_TASK_INSTRUCTIONS.linkedin);
  });

  it("changing kind refills untouched instructions and keeps typed ones", () => {
    let last = fresh();
    render(<Harness start={fresh()} onValue={(v) => (last = v)} />);
    fireEvent.click(screen.getByRole("radio", { name: /Written reflection/ }));
    expect(last.instructions).toBe(DEFAULT_TASK_INSTRUCTIONS.text);
    fireEvent.change(screen.getByLabelText("Instructions"), { target: { value: "My own words." } });
    fireEvent.click(screen.getByRole("radio", { name: /File or document/ }));
    expect(last).toMatchObject({ kind: "file", instructions: "My own words." });
  });

  it("No task turns it off and hides the settings", () => {
    let last = fresh();
    render(<Harness start={fresh()} onValue={(v) => (last = v)} />);
    fireEvent.click(screen.getByRole("radio", { name: /No task/ }));
    expect(last.on).toBe(false);
    expect(screen.queryByLabelText("Instructions")).toBeNull();
    expect(screen.getByText("No task for this lecture.")).toBeInTheDocument();
  });

  it("due line: counted from when students can watch; a date only once the lecture is open", () => {
    const { rerender } = render(<TaskBlock idBase="t" value={fresh()} onChange={() => undefined} />);
    expect(screen.getByText("Due 72 hours after students can watch it.")).toBeInTheDocument();
    rerender(<TaskBlock idBase="t" value={fresh()} onChange={() => undefined} lectureOpen={false} />);
    expect(screen.getByText("Due 72 hours after students can watch it. Due date is set when you unlock the lecture.")).toBeInTheDocument();
    expect(screen.getByLabelText("Hours after students can watch it")).toHaveValue(72);
  });

  it("an open lecture shows the due time in India time, and lets it be moved", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.parse("2026-12-14T04:30:00.000Z"));
    let last = fresh();
    render(<Harness start={fresh()} onValue={(v) => (last = v)} lectureOpen />);
    expect(screen.getByText("Due Thu 17 Dec, 10:00 am India time.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Move the date" }));
    expect(last).toMatchObject({ dueMoved: true, dueAt: "2026-12-17T04:30:00.000Z" });
    expect(screen.getByLabelText("Due (India time)")).toHaveValue("2026-12-17T10:00");
    fireEvent.change(screen.getByLabelText("Due (India time)"), { target: { value: "2026-12-18T09:00" } });
    expect(last.dueAt).toBe("2026-12-18T03:30:00.000Z");
    vi.useRealTimers();
  });

  it("word limits appear only for text kinds", () => {
    render(<Harness start={{ ...fresh(), kind: "text" }} />);
    expect(screen.getByLabelText("Fewest words")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /External link/ }));
    expect(screen.queryByLabelText("Fewest words")).toBeNull();
  });

  it("custom shows the ticks for written answer, link and file", () => {
    render(<Harness start={fresh()} />);
    fireEvent.click(screen.getByRole("radio", { name: /Custom task/ }));
    for (const n of ["Written answer", "A link", "A file"]) expect(screen.getByRole("checkbox", { name: n })).toBeInTheDocument();
  });

  it("a locked kind: the other kinds are off, No task still works, and it says why", () => {
    render(<Harness start={fresh()} lockedKind="linkedin" exists live />);
    expect(screen.getByText(KIND_LOCKED)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Quiz/ })).toBeDisabled();
    expect(screen.getByRole("radio", { name: /No task/ })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: /No task/ }));
    expect(screen.getByText(/Work already sent is kept/)).toBeInTheDocument();
  });

  it("the database step line shows only when asked", () => {
    const { rerender } = render(<TaskBlock idBase="t" value={fresh()} onChange={() => undefined} />);
    expect(screen.queryByText(DB_STEP_LINE)).toBeNull();
    rerender(<TaskBlock idBase="t" value={fresh()} onChange={() => undefined} needsDbStep />);
    expect(screen.getByText(DB_STEP_LINE)).toBeInTheDocument();
  });

  it("quiz editor: starts with one question, 2 to 5 options, the right one ticked", () => {
    let last = fresh();
    render(<Harness start={fresh()} onValue={(v) => (last = v)} />);
    fireEvent.click(screen.getByRole("radio", { name: /^Quiz/ }));
    expect(last.quiz).toHaveLength(1);
    expect(screen.getByText("Tick the right option.")).toBeInTheDocument();
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Add an option" }));
    expect(last.quiz[0].options).toHaveLength(5);
    expect(screen.queryByRole("button", { name: "Add an option" })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Option 2 is the right answer" }));
    expect(last.quiz[0].answer).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Remove option 1" }));
    expect(last.quiz[0]).toMatchObject({ answer: 0 });
    expect(last.quiz[0].options).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Add a question" }));
    expect(last.quiz).toHaveLength(2);
  });
});

describe("Default task panel", () => {
  it("offers no quiz (it needs questions per lecture) and saves", async () => {
    render(<TaskDefaultPanel initial={BUILT_IN_TASK_DEFAULT} />);
    const group = screen.getByRole("radiogroup", { name: "Default task kind" });
    expect(within(group).queryByRole("radio", { name: /Quiz/ })).toBeNull();
    expect(within(group).getAllByRole("radio")).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: "Save default" }));
    expect(await screen.findByText(defaultSummary(BUILT_IN_TASK_DEFAULT))).toBeInTheDocument();
  });
  it("the summary line says what new lectures start with", () => {
    expect(defaultSummary(BUILT_IN_TASK_DEFAULT)).toBe("New lectures start with: LinkedIn post, due 72 hours after students can watch it.");
    expect(defaultSummary({ ...BUILT_IN_TASK_DEFAULT, on: false })).toBe("New lectures start with no task.");
  });
});
