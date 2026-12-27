// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push, replace: push, refresh }) }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
const actions = vi.hoisted(() => ({ replyFromInbox: vi.fn(async () => ({ error: null as string | null })), draftDoubtAnswer: vi.fn(async () => ({ error: null as string | null, text: "A drafted answer." })) }));
vi.mock("../inbox/actions", () => actions);

import { DoubtAnswer } from "./doubt-answer";

const base = { id: "d1", viewerId: "a1", body: "What is thought broadcast?", topic: "Psychopathology", concern: false, replies: [], canWrite: true, prevHref: null, nextHref: "/admin/doubts/d2?view=open", listHref: "/admin/doubts?view=open", position: 1, total: 4 };
const box = () => screen.getByRole("textbox", { name: "Your reply" }) as HTMLTextAreaElement;

/** The stored draft is read just after the page is ready. */
const ready = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

beforeEach(() => {
  window.localStorage.clear();
  for (const f of [push, refresh, toast, toast.success, toast.error, actions.replyFromInbox, actions.draftDoubtAnswer]) f.mockClear();
});

describe("answering a doubt inside the admin area", () => {
  it("a reply is still there after leaving, never in another doubt or for another admin, and gone once sent", async () => {
    const first = render(<DoubtAnswer {...base} />);
    await ready();
    fireEvent.change(box(), { target: { value: "A long answer." } });
    // The next doubt in the same place: its own empty box.
    first.rerender(<DoubtAnswer {...base} id="d2" />);
    await ready();
    expect(box()).toHaveValue("");
    first.unmount();
    const else_ = render(<DoubtAnswer {...base} viewerId="a2" />);
    await ready();
    expect(box()).toHaveValue("");
    else_.unmount();
    render(<DoubtAnswer {...base} />);
    await ready();
    expect(box()).toHaveValue("A long answer.");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reply and next" })));
    expect(window.localStorage.length).toBe(0);
  });

  it("a reply that was not sent keeps its draft, and an AI draft still says so after a reload", async () => {
    const first = render(<DoubtAnswer {...base} />);
    await ready();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Draft with AI" })));
    actions.replyFromInbox.mockResolvedValueOnce({ error: "Too many." });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reply and next" })));
    first.unmount();
    render(<DoubtAnswer {...base} />);
    await ready();
    expect(box()).toHaveValue("A drafted answer.");
    expect(screen.getByText(/AI draft\. Check the facts/)).toBeInTheDocument();
  });

  it("Reply and next sends the answer and opens the next doubt of the same list", async () => {
    render(<DoubtAnswer {...base} />);
    expect(screen.getByRole("button", { name: "Reply and next" })).toBeDisabled();
    fireEvent.change(box(), { target: { value: " It is a first rank symptom. " } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reply and next" })));
    expect(actions.replyFromInbox).toHaveBeenCalledWith("d1", "It is a first rank symptom.", expect.any(String));
    expect(push).toHaveBeenCalledWith("/admin/doubts/d2?view=open");
  });

  it("Ctrl and Enter sends; on the last one the button says Send reply and he is back at the list", async () => {
    render(<DoubtAnswer {...base} nextHref={null} />);
    fireEvent.change(box(), { target: { value: "Answer" } });
    await act(async () => fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true }));
    expect(actions.replyFromInbox).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Send reply" })).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/admin/doubts?view=open");
  });

  it("Reply, then the list leaves the rest for later", async () => {
    render(<DoubtAnswer {...base} />);
    fireEvent.change(box(), { target: { value: "Answer" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reply, then the list" })));
    expect(push.mock.calls).toEqual([["/admin/doubts?view=open"]]);
  });

  it("the student's other waiting questions stand as rows of their own", () => {
    render(<DoubtAnswer {...base} author="Asha" others={[{ id: "d7", title: "What is echolalia?", when: "2 d ago", href: "/admin/doubts/d7?view=open" }, { id: "c1", title: "Private concern", when: "1 h ago", href: "/admin/doubts/c1?view=open" }]} />);
    const list = screen.getByRole("list", { name: "Also waiting from Asha" });
    expect([...list.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["/admin/doubts/d7?view=open", "/admin/doubts/c1?view=open"]);
  });

  it("one answer to all of this student: ticked at first, a private concern never offered, and a fault never sends twice", async () => {
    const others = [{ id: "d7", title: "What is echolalia?", when: "2 d ago", href: "/x", canJoin: true }, { id: "d8", title: "What is alogia?", when: "3 d ago", href: "/y", canJoin: true }, { id: "c1", title: "Private concern", when: "1 h ago", href: "/z", canJoin: false }];
    render(<DoubtAnswer {...base} author="Asha" all others={others} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    fireEvent.change(box(), { target: { value: "Read page 4." } });
    actions.replyFromInbox.mockResolvedValueOnce({ error: null }).mockResolvedValueOnce({ error: "Too many." });
    const go = () => act(async () => fireEvent.click(screen.getByRole("button", { name: "Reply to 3 questions" })));
    await go();
    expect(screen.getByRole("alert").textContent).toBe("Your words are still in the box. 2 of 3 went. Press again for the rest. Too many.");
    // Other words now: only the one who did not get it gets them, under the same key.
    fireEvent.change(box(), { target: { value: "Read page 5." } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send to the 1 left" })));
    const calls = actions.replyFromInbox.mock.calls as unknown as string[][];
    expect(calls.map((c) => c.slice(0, 2))).toEqual([["d1", "Read page 4."], ["d7", "Read page 4."], ["d8", "Read page 4."], ["d7", "Read page 5."]]);
    expect(new Set(calls.map((c) => c[2])).size).toBe(1);
    expect(push).toHaveBeenCalledWith("/admin/doubts?view=open");
  });

  it("a reply that fails keeps the words and says so", async () => {
    actions.replyFromInbox.mockResolvedValueOnce({ error: "Only the Super Admin can reply." });
    render(<DoubtAnswer {...base} />);
    fireEvent.change(box(), { target: { value: "Answer" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reply and next" })));
    expect(box().value).toBe("Answer");
    expect(screen.getByRole("alert").textContent).toBe("Not sent. Your words are still in the box. Only the Super Admin can reply.");
    expect(push).not.toHaveBeenCalled();
  });

  it("an AI draft never asks first: it fills the box and Undo brings back what was written", async () => {
    render(<DoubtAnswer {...base} />);
    fireEvent.change(box(), { target: { value: "My own words" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Draft with AI" })));
    expect(box().value).toBe("A drafted answer.");
    expect(screen.getByText("AI draft. Check the facts and edit it before you send.")).toBeInTheDocument();
    const opts = toast.mock.calls.at(-1)![1] as { action: { label: string; onClick: () => void } };
    expect(opts.action.label).toBe("Undo");
    act(() => opts.action.onClick());
    expect(box().value).toBe("My own words");
    expect(actions.replyFromInbox).not.toHaveBeenCalled();
  });

  it("a View Admin reads the thread and moves through the queue, with no reply box", () => {
    render(<DoubtAnswer {...base} canWrite={false} replies={[{ id: "r1", author: "Dr Rao", body: "See Fish.", when: "2 days ago", solution: true }]} />);
    expect(screen.getByText("See Fish.")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("link", { name: /Next/ }).getAttribute("href")).toBe("/admin/doubts/d2?view=open");
  });
});
