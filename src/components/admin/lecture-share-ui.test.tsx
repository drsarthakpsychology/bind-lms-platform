// @vitest-environment jsdom
/**
 * Lecture sharing on the website: every change saves at once (no Apply step),
 * says when it is saved and how many lectures there are now, and offers Undo.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));

const a = vi.hoisted(() => ({
  setPersonLessons: vi.fn(async (_u: string, ids: string[], give: boolean) => ({ error: null as string | null, openCount: give ? 1 + ids.length : 1, stillViaCohort: [] as string[] })),
  setCohortLessons: vi.fn(async (_c: string, ids: string[], on: boolean) => ({ error: null as string | null, sharedCount: on ? 1 + ids.length : 1 })),
}));
vi.mock("@/app/(dashboard)/admin/cohorts/actions", () => ({
  ...a,
  addPeopleFromPaste: vi.fn(),
  createCohort: vi.fn(),
  reopenDetails: vi.fn(),
  removeFromCohort: vi.fn(),
  restoreToCohort: vi.fn(),
  sendLoginLink: vi.fn(),
  setPersonCohorts: vi.fn(),
  setPersonLesson: vi.fn(),
  setPersonScope: vi.fn(),
  updateCohort: vi.fn(),
}));

import { LessonSharing, PersonAccess } from "./cohorts-ui";

const lesson = (id: string, title: string) => ({ id, title, week: 1, status: "unlocked", course_id: "k", course_title: "Psychology", playable: true, coursePublished: true });
const lessons = [lesson("own", "Own lecture"), lesson("a", "Cohort 1 A"), lesson("b", "Cohort 1 B"), lesson("c", "Cohort 1 C"), lesson("d", "Cohort 1 D")];

type Undo = [string, { action: { label: string; onClick: () => void } }];

beforeEach(() => {
  vi.clearAllMocks();
});

function person(grantIds: string[] = []) {
  return render(
    <PersonAccess
      userId="s1"
      name="Asha"
      cohorts={[{ id: "c2", name: "Cohort 2" }]}
      cohortIds={["c2"]}
      scope="full"
      lessons={lessons}
      grantIds={grantIds}
      cohortLessonIds={["own"]}
      cohortLinks={[{ id: "c2", name: "Cohort 2", lessonIds: ["own"] }]}
      detailsConfirmed={false}
    />,
  );
}

describe("one person's lectures", () => {
  it("shows exactly the lectures they have now, and where each comes from", () => {
    person(["a", "b", "c", "d"]);
    expect(screen.getByText("Asha has 5 lectures right now.")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Take .* away from Asha$/ })).toHaveLength(4);
    expect(screen.getByTestId("held-lectures").querySelector("li")?.textContent).toContain("Own lecture");
    expect(screen.getByTestId("held-lectures").querySelector("li")?.textContent).toContain("Cohort 2");
  });

  it("taking one away saves at once, says it is saved with the real count, and Undo gives it back", async () => {
    person(["a"]);
    expect(screen.getByText("Asha has 2 lectures right now.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Take Cohort 1 A away from Asha" }));
    expect(screen.getByText("Asha has 1 lecture right now.")).toBeTruthy();
    await waitFor(() => expect(screen.getByText("Saved. Asha now has 1 lecture.")).toBeTruthy());
    expect(a.setPersonLessons).toHaveBeenCalledWith("s1", ["a"], false);
    const [text, opts] = toastMock.success.mock.calls.at(-1) as Undo;
    expect(text).toContain("Taken away: Cohort 1 A");
    expect(opts.action.label).toBe("Undo");
    await act(async () => opts.action.onClick());
    expect(a.setPersonLessons).toHaveBeenLastCalledWith("s1", ["a"], true);
    await waitFor(() => expect(screen.getByText("Asha has 2 lectures right now.")).toBeTruthy());
  });

  it("a failed save puts the lecture back and says why", async () => {
    a.setPersonLessons.mockResolvedValueOnce({ error: "database said no", openCount: 0, stillViaCohort: [] });
    person(["a"]);
    fireEvent.click(screen.getByRole("button", { name: "Take Cohort 1 A away from Asha" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("database said no"));
    expect(screen.getByText("Asha has 2 lectures right now.")).toBeTruthy();
  });
});

describe("a cohort's lectures", () => {
  it("Share none saves at once with the real count, and Undo shares them again", async () => {
    render(<LessonSharing cohortId="c2" cohortName="Cohort 2" lessons={lessons} sharedIds={["own", "a", "b"]} />);
    fireEvent.click(screen.getByRole("button", { name: /Share none/ }));
    expect(a.setCohortLessons).toHaveBeenCalledWith("c2", ["own", "a", "b"], false);
    await waitFor(() => expect(screen.getByText(/^Saved\. Cohort 2 now has/)).toBeTruthy());
    const [, opts] = toastMock.success.mock.calls.at(-1) as Undo;
    await act(async () => opts.action.onClick());
    expect(a.setCohortLessons).toHaveBeenLastCalledWith("c2", ["own", "a", "b"], true);
  });
});
