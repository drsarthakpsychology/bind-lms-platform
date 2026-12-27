// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  refresh: vi.fn(),
  accept: vi.fn(async () => ({ error: null as string | null })),
  redo: vi.fn(async () => ({ error: null as string | null })),
  reject: vi.fn(async () => ({ error: null as string | null })),
  reopen: vi.fn(async () => ({ error: null as string | null })),
  many: vi.fn(async () => ({ error: null as string | null, accepted: 2, changed: 0 })),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ refresh: h.refresh }) }));
vi.mock("./actions", () => ({
  acceptSubmission: h.accept,
  askRedo: h.redo,
  rejectSubmission: h.reject,
  reopenSubmission: h.reopen,
  acceptMany: h.many,
  getSubmissionFileUrl: vi.fn(),
  getSubmissionAudioUrl: vi.fn(),
}));

import { LectureReviewList, type LectureRowView } from "./lecture-review-list";
import { LectureReviewV2, TaskStatsStrip } from "../_v2/review";
import { REDO_NOTES } from "./review-words";

const URL1 = "https://www.linkedin.com/posts/asha-rao_x-activity-7140000000000000001-AbCd";
const base = (over: Partial<LectureRowView>): LectureRowView => ({
  studentId: "u1",
  name: "Asha Rao",
  email: "asha@x.org",
  rollNumber: null,
  cohorts: ["Cohort 2"],
  submissionId: "s1",
  state: "sent",
  sentLabel: "11 Dec, 3:30 pm",
  late: true,
  link: { url: URL1, handle: "asha-rao" },
  text: null,
  note: null,
  hasAudio: false,
  audioPath: null,
  files: [],
  quiz: null,
  score: null,
  feedback: null,
  redoCount: 0,
  reviewedLabel: null,
  flags: [{ kind: "same_post_other_student", text: "Same post as Ravi" }],
  ...over,
});
const rows = () => [
  base({}),
  base({ studentId: "u2", name: "Ravi", submissionId: "s2", state: "accepted", late: false, flags: [], score: 8 }),
  base({ studentId: "u3", name: "मीरा शर्मा", submissionId: null, state: "not_done", link: null, sentLabel: null, late: false, flags: [] }),
  base({ studentId: "u4", name: "Quiz taker", submissionId: "s4", link: null, quiz: { right: 4, total: 5 }, flags: [] }),
];

beforeEach(() => {
  for (const f of Object.values(h)) f.mockClear();
});

describe("lecture task rows", () => {
  it("'Link not checked' is a quiet note, like 'Name not in link', not a warning", () => {
    const flags = [
      { kind: "link_not_checked", text: "Link not checked. Open it to see the post." },
      { kind: "name_not_in_link", text: "Name not in link" },
      { kind: "same_post_other_student", text: "Same post as Ravi" },
    ];
    render(<LectureReviewList rows={[{ ...rows()[0], link: { url: "https://lnkd.in/dAbC123", handle: null }, flags }]} canWrite={false} maxMarks={10} notReady={false} />);
    const look = (text: string) => screen.getAllByText(text)[0].className;
    expect(look("Link not checked. Open it to see the post.")).toBe(look("Name not in link"));
    expect(look("Link not checked. Open it to see the post.")).not.toBe(look("Same post as Ravi"));
    expect(screen.getAllByRole("link", { name: /lnkd\.in\/dAbC123/ })[0]).toHaveAttribute("href", "https://lnkd.in/dAbC123");
  });
  it("view-only admins see everything and no buttons or ticks", () => {
    render(<LectureReviewList rows={rows()} canWrite={false} maxMarks={10} notReady={false} />);
    const link = screen.getAllByRole("link", { name: /linkedin\.com\/posts\/asha-rao/ })[0];
    expect(link).toHaveAttribute("href", URL1);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer nofollow");
    expect(screen.getAllByText("Sent late").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Name in link: asha-rao").length).toBe(2);
    expect(screen.getByText("Same post as Ravi")).toBeInTheDocument();
    expect(screen.getByText("Not sent")).toBeInTheDocument();
    expect(screen.getByText("Quiz: 4 of 5 right")).toBeInTheDocument();
    expect(screen.getByText("Marks 8 / 10")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("Super Admin: Accept with marks and feedback answers at once", async () => {
    render(<LectureReviewList rows={rows()} canWrite maxMarks={10} notReady={false} />);
    const asha = screen.getByText("Asha Rao").closest("li")!;
    fireEvent.click(within(asha).getByRole("button", { name: "Accept" }));
    fireEvent.change(within(asha).getByLabelText(/Marks/), { target: { value: "9" } });
    fireEvent.change(within(asha).getByLabelText(/Feedback for the student/), { target: { value: "Clear." } });
    await act(async () => {
      fireEvent.click(within(asha).getAllByRole("button", { name: "Accept" })[1]);
    });
    expect(h.accept).toHaveBeenCalledWith("s1", { marks: "9", feedback: "Clear." });
    expect(h.refresh).toHaveBeenCalled();
  });

  it("Ask to redo needs a note; a one-tap note fills it", async () => {
    render(<LectureReviewList rows={rows()} canWrite maxMarks={null} notReady={false} />);
    const asha = screen.getByText("Asha Rao").closest("li")!;
    fireEvent.click(within(asha).getByRole("button", { name: "Ask to redo" }));
    const send = within(asha).getByRole("button", { name: "Send: do it again" });
    expect(send).toBeDisabled();
    fireEvent.click(within(asha).getByRole("button", { name: REDO_NOTES[0] }));
    expect(send).not.toBeDisabled();
    await act(async () => {
      fireEvent.click(send);
    });
    expect(h.redo).toHaveBeenCalledWith("s1", REDO_NOTES[0]);
  });

  it("an error rolls the row back and is read out", async () => {
    h.reject.mockResolvedValueOnce({ error: "This changed since you opened it. Reload the page." });
    render(<LectureReviewList rows={rows()} canWrite maxMarks={null} notReady={false} />);
    const asha = screen.getByText("Asha Rao").closest("li")!;
    fireEvent.pointerDown(within(asha).getByRole("button", { name: "More answers" }), { button: 0, ctrlKey: false, pointerType: "mouse" });
    fireEvent.click(screen.getByRole("menuitem", { name: /Not accepted/ }));
    fireEvent.change(within(asha).getByLabelText("Note for the student"), { target: { value: "Not yours." } });
    await act(async () => {
      fireEvent.click(within(asha).getByRole("button", { name: "Mark not accepted" }));
    });
    expect(within(asha).getByRole("alert")).toHaveTextContent("This changed since you opened it.");
    expect(within(asha).getByText("Sent")).toBeInTheDocument();
  });

  it("an accepted one can be reopened; before the database step redo and reject wait", () => {
    render(<LectureReviewList rows={rows()} canWrite maxMarks={null} notReady />);
    const ravi = screen.getByText("Ravi").closest("li")!;
    expect(within(ravi).getByRole("button", { name: "Reopen" })).toBeDisabled();
    const asha = screen.getByText("Asha Rao").closest("li")!;
    expect(within(asha).getByRole("button", { name: "Accept" })).not.toBeDisabled();
    expect(within(asha).getByRole("button", { name: "Ask to redo" })).toBeDisabled();
  });

  it("tick several, Accept all ticked", async () => {
    render(<LectureReviewList rows={rows()} canWrite maxMarks={null} notReady={false} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Tick Asha Rao" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Tick Quiz taker" }));
    expect(screen.queryByRole("checkbox", { name: "Tick Ravi" })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Accept all ticked (2)" }));
    });
    expect(h.many).toHaveBeenCalledWith(["s1", "s4"]);
    expect(screen.getByText("Accepted 2.")).toBeInTheDocument();
  });
});

describe("lecture header", () => {
  const stats = { roster: 3, sent: 2, toCheck: 1, accepted: 1, redo: 0, rejected: 0, notSent: 1, onTime: 1, late: 1, averageMarks: 8 };
  it("shows the facts, the strip, tabs with counts and the cohort filter", () => {
    render(
      <LectureReviewV2 lessonId="L1" title="History taking" courseTitle="Foundations" courseHref="/admin/courses/K1" facts="LinkedIn post · Due 16 Dec, 6:00 pm · Must do" hasTask notReady stats={stats} maxMarks={10} tab="check" tabs={[{ id: "check", label: "To check", href: "/x", count: 1 }, { id: "notsent", label: "Not sent", href: "/y", count: 1 }]} q="" cohort="" cohorts={["Cohort 2", "Cohort 3"]} emptyText="Nothing is waiting for a check.">
        {null}
      </LectureReviewV2>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("History taking");
    expect(screen.getByText(/LinkedIn post · Due 16 Dec/)).toBeInTheDocument();
    expect(screen.getByText("8 / 10")).toBeInTheDocument();
    expect(screen.getByText("on time / late")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /To check/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("combobox", { name: "Batch" })).toBeInTheDocument();
    expect(screen.getByText(/database update 2026_12_13_lecture_tasks.sql/)).toBeInTheDocument();
    expect(screen.getByText("Nothing is waiting for a check.")).toBeInTheDocument();
  });
  it("a lecture with no task says so", () => {
    render(<LectureReviewV2 lessonId="L1" title="T" courseTitle="C" courseHref="/c" facts="" hasTask={false} notReady={false} stats={stats} maxMarks={null} tab="check" tabs={[]} q="" cohort="" cohorts={[]} emptyText="">{null}</LectureReviewV2>);
    expect(screen.getByText(/has no task/)).toBeInTheDocument();
  });
  it("the strip leaves out marks when the task has none", () => {
    render(<TaskStatsStrip stats={stats} maxMarks={null} />);
    expect(screen.queryByText("average marks")).toBeNull();
    expect(screen.getByText("not sent")).toBeInTheDocument();
  });
});
