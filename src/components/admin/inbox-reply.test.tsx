// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const draft = vi.fn(async () => ({ error: null, text: "Mania lasts at least a week." }));
const reply = vi.fn(async () => ({ error: null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("@/app/(dashboard)/admin/inbox/actions", () => ({
  draftDoubtAnswer: (...a: unknown[]) => draft(...(a as [])),
  replyFromInbox: (...a: unknown[]) => reply(...(a as [])),
  replyEmailFromInbox: vi.fn(async () => ({ error: null })),
}));

import { InlineReply } from "./inbox-reply";

beforeEach(() => {
  window.localStorage.clear();
  reply.mockClear();
});

describe("InlineReply", () => {
  it("the words are there after leaving, for this doubt only, and gone once sent", async () => {
    const first = render(<InlineReply viewerId="a1" target="doubt" id="d1" label="Reply to Priya" canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    await act(async () => void (await new Promise((r) => setTimeout(r, 5))));
    fireEvent.change(screen.getByLabelText("Reply to Priya"), { target: { value: "Read chapter 3." } });
    first.unmount();
    const other = render(<InlineReply viewerId="a1" target="doubt" id="d2" label="Reply to Dev" canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    await act(async () => void (await new Promise((r) => setTimeout(r, 5))));
    expect(screen.getByLabelText("Reply to Dev")).toHaveValue("");
    other.unmount();
    render(<InlineReply viewerId="a1" target="doubt" id="d1" label="Reply to Priya" canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    await waitFor(() => expect(screen.getByLabelText("Reply to Priya")).toHaveValue("Read chapter 3."));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Send reply/ })));
    expect(window.localStorage.length).toBe(0);
  });

  it("shows nothing to a view-only admin", () => {
    const { container } = render(<InlineReply viewerId="a1" target="doubt" id="d1" label="Reply to Priya" canWrite={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("opens to a reply box; AI only fills the box and never sends", async () => {
    render(<InlineReply viewerId="a1" target="doubt" id="d1" label="Reply to Priya" canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    const box = screen.getByLabelText("Reply to Priya");
    fireEvent.click(screen.getByRole("button", { name: /Draft with AI/ }));
    await waitFor(() => expect(box).toHaveValue("Mania lasts at least a week."));
    expect(screen.getByText(/AI draft\. Check the facts/)).toBeInTheDocument();
    expect(reply).not.toHaveBeenCalled();
  });

  it("an AI draft over written words asks nothing first, and Undo brings the words back", async () => {
    const ask = vi.spyOn(window, "confirm");
    toastMock.mockClear();
    render(<InlineReply viewerId="a1" target="doubt" id="d1" label="Reply to Priya" canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    const box = screen.getByLabelText("Reply to Priya");
    fireEvent.change(box, { target: { value: "My own words." } });
    fireEvent.click(screen.getByRole("button", { name: /Draft with AI/ }));
    await waitFor(() => expect(box).toHaveValue("Mania lasts at least a week."));
    expect(ask).not.toHaveBeenCalled();
    const [line, opts] = toastMock.mock.calls[0] as [string, { action: { label: string; onClick: () => void } }];
    expect(line).toBe("The draft replaced what you wrote.");
    act(() => opts.action.onClick());
    expect(box).toHaveValue("My own words.");
    expect(screen.queryByText(/AI draft\. Check the facts/)).toBeNull();
    ask.mockRestore();
  });

  it("has no AI button for email replies", () => {
    render(<InlineReply viewerId="a1" target="email" id="e1" label="Reply to a@b.c" canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    expect(screen.queryByRole("button", { name: /Draft with AI/ })).toBeNull();
  });

  it("closes on Send, and if it fails opens again with the words kept and a plain line", async () => {
    reply.mockResolvedValueOnce({ error: "Not authorized." } as never);
    render(<InlineReply viewerId="a1" target="doubt" id="d1" label="Reply to Priya" canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    fireEvent.change(screen.getByLabelText("Reply to Priya"), { target: { value: "Read chapter 3." } });
    fireEvent.click(screen.getByRole("button", { name: /Send reply/ }));
    expect(screen.queryByLabelText("Reply to Priya")).toBeNull();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Not sent. Not authorized."));
    expect(screen.getByLabelText("Reply to Priya")).toHaveValue("Read chapter 3.");
  });
});
