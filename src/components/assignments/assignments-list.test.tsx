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

  it("Today holds two to do and the newest mark; the rest is a number, and waiting ones alone show nothing", () => {
    const four = [item("Shut", { closed: true }), item("A"), item("B"), item("C"), item("Sent", { group: "sent" }), item("New mark", { group: "checked" }), item("Old mark", { group: "checked" })];
    const { container, unmount } = render(<AssignmentsList items={four} tasks={{}} viewerId="u" />);
    expect([...container.querySelectorAll("li")].map((l) => l.textContent)).toEqual([expect.stringContaining("A"), expect.stringContaining("B"), expect.stringContaining("New mark")]);
    expect(screen.getByRole("link", { name: "4 more assignments" }).getAttribute("href")).toBe("/assignments");
    unmount();
    expect(render(<AssignmentsList items={[item("Sent", { group: "sent" })]} tasks={{}} viewerId="u" />).container).toBeEmptyDOMElement();
  });
});
