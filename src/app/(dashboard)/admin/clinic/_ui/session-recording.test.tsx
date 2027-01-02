// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

import type { AdminSessionRecording } from "@/lib/app-api/contract-day";
import { SessionRecording } from "./session-recording";

const lectures = Array.from({ length: 9 }, (_, i) => ({ id: `l${i}`, title: i === 4 ? "Mood disorders" : `Lecture ${i}`, week: 1, courseTitle: "Foundations", ...(i === 4 ? { only: ["Batch 2"] } : {}) }));
const page = (linked: AdminSessionRecording["linked"] = null): AdminSessionRecording => ({ v: 1, ready: true, canWrite: false, sessionId: "s", linked, lectures });
const press = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));

describe("the recording row on the website", () => {
  it("finds a lecture by name, links it, and removes it again", async () => {
    const save = vi.fn(async (_id: string, b: { lessonId: string | null }) => ({ ok: true as const, data: page(b.lessonId ? { id: "l4", title: "Mood disorders", only: ["Batch 2"] } : null) }));
    render(<SessionRecording first={page()} canWrite save={save} />);
    expect(screen.getByText("Not linked")).toBeTruthy();
    await press("Choose the recording");
    fireEvent.change(screen.getByRole("searchbox", { name: "Find a lecture" }), { target: { value: "mood" } });
    expect(screen.queryByText("Lecture 1")).toBeNull();
    await press(/Mood disorders/);
    expect(save).toHaveBeenLastCalledWith("s", { lessonId: "l4" });
    expect(screen.getByText("Mood disorders. Only Batch 2 can open it")).toBeTruthy();
    await press("Change the recording");
    await press("Remove the link");
    expect(save).toHaveBeenLastCalledWith("s", { lessonId: null });
    expect(screen.getByText("Not linked")).toBeTruthy();
  });
  it("another admin only reads it", () => {
    render(<SessionRecording first={page({ id: "l4", title: "Mood disorders", closed: true })} canWrite={false} save={vi.fn()} />);
    expect(screen.getByText("Mood disorders. Students cannot open it now")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
