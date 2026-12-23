// @vitest-environment jsdom
/** A picture is shown in full once; under another question it is one closed line that opens it. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/study/widget-map", () => import("@/components/study/widget-map-eager"));
import { PrepVisualView, forgetShownPictures } from "./visual";

const pic = { kind: "layers", data: { title: "The stress ladder", shape: "stack", layers: [{ label: "Top", detail: "First" }] }, caption: "What it means." };
// The widgets load when first shown; on a busy machine that takes longer than one second.
beforeAll(async () => {
  await import("@/components/study/widgets");
}, 60_000);
beforeEach(forgetShownPictures);
afterEach(cleanup);

describe("repeated pictures in Exam Prep", () => {
  it("full the first time, closed under the next question, full again back at the first", async () => {
    const a = render(<PrepVisualView visual={pic} owner="q1" />);
    await waitFor(() => expect(screen.getByText("First")).toBeInTheDocument());
    a.unmount();
    const b = render(<PrepVisualView visual={pic} owner="q2" />);
    await waitFor(() => expect(screen.getByText(/Same picture/)).toBeInTheDocument());
    expect(screen.queryByText("First")).toBeNull();
    const box = b.container.querySelector("details")!;
    box.open = true;
    fireEvent(box, new Event("toggle"));
    expect(screen.getByText("First")).toBeInTheDocument();
    b.unmount();
    render(<PrepVisualView visual={pic} owner="q1" />);
    await waitFor(() => expect(screen.getByText("First")).toBeInTheDocument());
    expect(screen.queryByText(/Same picture/)).toBeNull();
  });
});
