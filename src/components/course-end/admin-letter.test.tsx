// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import type { AdminCourseRequests, CourseLetter } from "@/lib/app-api/contract";
import { CourseRequestList } from "./admin-requests";

const drafts = { internship: "Internship letter\n\nHours: [Write the hours]", recommendation: "I recommend Asha." };
const letter: CourseLetter = { id: "r1", name: "Asha", purpose: "p", addressedTo: "a", neededBy: null, about: "", body: drafts.internship, saved: false, drafts };
const data = { v: 1, ready: true, canWrite: true, waiting: [], done: [], working: [{ id: "r1", kind: "letter", status: "preparing", step: null, userId: "u1", name: "Asha", letterSaved: false }] } as unknown as AdminCourseRequests;
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const box = () => screen.getByRole("textbox") as HTMLTextAreaElement;

describe("writing a letter", () => {
  it("starts as the internship letter; the recommendation is a choice, and switching loses nothing", async () => {
    const keep = vi.fn(async (_id: string, body: string) => ({ ok: true as const, data: { ...letter, body, saved: true } }));
    render(<CourseRequestList data={data} actions={{ decide: vi.fn(), letter: async () => ({ ok: true, data: letter }), keep }} />);
    await press("Write letter");
    expect(box().value).toBe(drafts.internship);
    // Saved with a blank in it: no PDF yet.
    await press("Save letter");
    expect(screen.queryByText("Download PDF")).toBeNull();
    expect(screen.getByText(/every part in square brackets/)).toBeTruthy();
    fireEvent.change(box(), { target: { value: "Internship letter\n\nHours: 40" } });
    await press("Recommendation letter");
    expect(box().value).toBe(drafts.recommendation);
    await press("Internship letter");
    expect(box().value).toContain("Hours: 40");
    await press("Save letter");
    expect(keep).toHaveBeenLastCalledWith("r1", "Internship letter\n\nHours: 40");
    expect(screen.getByText("Download PDF")).toBeTruthy();
  });
});
