// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { DueItem } from "@/lib/course/due";
import type { StudentTask } from "@/lib/course/student-task";
import { AssignmentsList } from "./assignments-list";

vi.mock("@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/task-block", () => ({ TaskBlock: ({ task }: { task: { id: string } }) => <div>form for {task.id}</div> }));

const item = (id: string, over: Partial<DueItem> = {}): DueItem => ({ id, lessonId: "l", courseId: "c", title: id, lessonTitle: "Lecture one", week: 1, dueAt: null, status: "not_started", score: null, state: "not_done", group: "todo", late: false, ...over });

describe("the Assignments block", () => {
  it("shows nothing when there is nothing", () => {
    const { container } = render(<AssignmentsList items={[]} tasks={{}} viewerId="u" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("marks late work, hands it in from there, and shows marks and feedback", () => {
    render(
      <AssignmentsList
        items={[item("Essay", { late: true, dueAt: "2026-12-20T12:00:00Z" }), item("Quiz", { group: "checked", state: "accepted", score: 8, maxMarks: 10, feedback: "Good work" })]}
        tasks={{ Essay: { id: "Essay" } as StudentTask }}
        viewerId="u"
      />,
    );
    expect(screen.getByText("Late")).toBeTruthy();
    expect(screen.getByText("Submit")).toBeTruthy();
    expect(screen.getByText("form for Essay")).toBeTruthy();
    expect(screen.getByText("Good work")).toBeTruthy();
    expect(screen.getByText(/8/, { selector: "span.rounded-full" })).toBeTruthy();
  });
});
