// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const answers: ((a: { error?: string }) => void)[] = [];
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("./actions", () => ({ setLessonStatus: vi.fn(() => new Promise<{ error?: string }>((r) => answers.push(r))) }));

import { LessonStatusToggle } from "./lesson-status-toggle";

const pressed = () => screen.getAllByRole("button").find((b) => b.getAttribute("aria-pressed") === "true")?.textContent;

describe("lesson status answers on the tap", () => {
  it("the chosen status lights at once and stays with Saved", async () => {
    render(<LessonStatusToggle lessonId="l" courseId="c" status="hidden" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Open" })));
    expect(pressed()).toBe("Open");
    await act(async () => answers.shift()!({}));
    expect(pressed()).toBe("Open");
    expect(screen.getByText("Saved")).toBeInTheDocument();
  });

  it("a refused change goes back and says why", async () => {
    render(<LessonStatusToggle lessonId="l" courseId="c" status="live" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Hidden" })));
    expect(pressed()).toBe("Hidden");
    await act(async () => answers.shift()!({ error: "Only a Super Admin can do this." }));
    expect(pressed()).toBe("Coming soon");
    expect(screen.getByRole("alert").textContent).toBe("Only a Super Admin can do this.");
  });
});
