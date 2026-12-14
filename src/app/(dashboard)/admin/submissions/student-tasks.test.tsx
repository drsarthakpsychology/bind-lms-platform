// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("@/lib/admin/submissions-review", () => ({ loadStudentTasks: h.load }));

import { StudentTasks } from "./student-tasks";

describe("Tasks on the admin student page", () => {
  it("lists lecture, status, late, link and marks, with must-do sent", async () => {
    h.load.mockResolvedValueOnce({
      tasks: [
        { lessonId: "L1", lectureTitle: "History taking", courseTitle: "F", kindLabel: "LinkedIn post", required: true, state: "accepted", late: true, link: "https://www.linkedin.com/feed/update/urn:li:activity:1", score: 8, maxMarks: 10, sentAt: null },
        { lessonId: "L2", lectureTitle: "Mental status", courseTitle: "F", kindLabel: "Quiz", required: true, state: "not_done", late: false, link: null, score: null, maxMarks: null, sentAt: null },
      ],
      mustDo: { sent: 1, total: 2 },
    });
    render(await StudentTasks({ userId: "u1" }));
    expect(screen.getByText("Sent 1 of 2 must-do tasks")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "History taking" })[0]).toHaveAttribute("href", "/admin/submissions?lesson=L1");
    expect(screen.getAllByText("Accepted").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Not sent").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Sent late").length).toBeGreaterThan(0);
    expect(screen.getAllByText("8 / 10").length).toBe(1);
    const link = screen.getAllByRole("link", { name: /linkedin\.com\/feed/ })[0];
    expect(link).toHaveAttribute("rel", "noopener noreferrer nofollow");
  });
  it("nothing to show, or the read failed", async () => {
    h.load.mockResolvedValueOnce({ tasks: [], mustDo: { sent: 0, total: 0 } });
    const { unmount } = render(await StudentTasks({ userId: "u1" }));
    expect(screen.getByText("No must-do tasks yet")).toBeInTheDocument();
    unmount();
    h.load.mockRejectedValueOnce(new Error("down"));
    expect(await StudentTasks({ userId: "u1" })).toBeNull();
  });
});
