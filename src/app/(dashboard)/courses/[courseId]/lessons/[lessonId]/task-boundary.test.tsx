// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn(), createAdminClient: vi.fn() }));
vi.mock("@/lib/course/content-access", () => ({ mayOpenCourseContent: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("./actions", () => ({ submitLinkAssignment: vi.fn(), submitTextAssignment: vi.fn(), submitQuizAssignment: vi.fn(), prepareSubmissionUpload: vi.fn(), submitWithFiles: vi.fn(), unsubmitAssignment: vi.fn() }));

import { DEFAULT_TASK_SETTINGS, taskView } from "@/lib/course/assignment";
import { toStudentTask } from "@/lib/course/student-task";
import { TaskBlock } from "./task-block";

/**
 * The page boundary: the engine's task view goes through toStudentTask, the
 * exact shape the page hands to the browser. Built here with the engine's own
 * pure taskView and a real quiz key, so the test covers the real mapping.
 */
const KEY = [
  { id: "q1", q: "Which is a mood?", options: ["Sad", "Table"], answer: 0, why: "SECRET-WHY-ONE" },
  { id: "q2", q: "Which is a sign?", options: ["Tremor", "Chair"], answer: 0, why: "SECRET-WHY-TWO" },
];
const row = { id: "a1", lesson_id: "L1", title: "Quiz", submission_type: "quiz", due_at: null, allow_late: true, is_published: true };
const saved = { id: "s1", status: "approved", quiz_answers: { picks: [0, 1], right: 1, total: 2 }, score: 5, submitted_at: "2026-12-14T10:00:00Z" };

function props(resubmit: "once" | "never", sub: typeof saved | null) {
  const view = taskView(row, "c1", { ...DEFAULT_TASK_SETTINGS, maxMarks: 10, resubmit }, KEY, sub);
  // A field the engine might add later never crosses.
  const withSecret = { ...view, secretKey: "SECRET-FIELD" } as typeof view;
  return toStudentTask(withSecret);
}
const hasKey = (o: unknown) => /SECRET|"answer"|"why"/.test(JSON.stringify(o));

describe("task data handed to the browser", () => {
  it("before sending: questions and options only, no answers, no explanations, no extra fields", () => {
    const t = props("never", null);
    expect(hasKey(t)).toBe(false);
    expect(t.quiz?.[0]).toEqual({ id: "q1", q: "Which is a mood?", options: ["Sad", "Table"] });
    const { container } = render(<TaskBlock viewerId="u1" task={t} />);
    expect(container.textContent).not.toMatch(/SECRET|Right answer/);
  });

  it("an attempt used with another one left: still no answers or explanations", () => {
    const t = props("once", saved);
    expect(t.submission?.editable).toBe(true);
    expect(hasKey(t)).toBe(false);
    const { container } = render(<TaskBlock viewerId="u1" task={t} />);
    expect(container.textContent).toContain("1 of 2 right");
    expect(container.textContent).not.toMatch(/SECRET|Right answer/);
  });

  it("no attempt left: the review with the right answers and explanations", () => {
    const t = props("never", saved);
    expect(t.submission?.editable).toBe(false);
    expect(JSON.stringify(t)).toContain("SECRET-WHY-TWO");
    expect(JSON.stringify(t)).not.toContain("SECRET-FIELD");
    const { container } = render(<TaskBlock viewerId="u1" task={t} />);
    expect(container.textContent).toContain("Right answer: Tremor");
  });
});
