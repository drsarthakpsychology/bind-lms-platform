// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** The wall composer draft is kept per person: a shared computer never shows one student's unsent post to another. */
vi.mock("./conduct-actions", () => ({ agreeToConduct: vi.fn(async () => ({ saved: false })) }));

import { WallView } from "./wall-view";

const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));
const composer = () => screen.getAllByLabelText("Post to the cohort wall")[0];

beforeEach(() => localStorage.clear());

describe("wall composer draft", () => {
  it("is stored under the signed-in person and never under the old shared key", async () => {
    render(<WallView viewerId="u1" initialPosts={[]} />);
    await settle();
    fireEvent.change(composer(), { target: { value: "A hard week on the ward" } });
    expect(localStorage.getItem("draft:wall-composer:u1")).toBe("A hard week on the ward");
    expect(localStorage.getItem("draft:wall-composer")).toBeNull();
    cleanup();

    render(<WallView viewerId="u2" initialPosts={[]} />);
    await settle();
    expect(composer()).toHaveValue("");
    cleanup();

    render(<WallView viewerId="u1" initialPosts={[]} />);
    await settle();
    expect(composer()).toHaveValue("A hard week on the ward");
  });
});

const POSTS = [
  { id: "p1", content: "First post", isAnonymous: false, isFaculty: false, isPinned: false, createdAt: "2026-12-18T05:00:00Z", replies: [], reactions: {} },
  { id: "p2", content: "Second post", isAnonymous: false, isFaculty: false, isPinned: false, createdAt: "2026-12-18T06:00:00Z", replies: [], reactions: {} },
];
const replyButtons = () => screen.getAllByRole("button", { name: "Reply" }).filter((b) => b.hasAttribute("aria-expanded"));
const sendReply = () => screen.getAllByRole("button", { name: "Reply" }).find((b) => !b.hasAttribute("aria-expanded"))!;
const replyBox = () => screen.getByLabelText("Write a reply");

describe("wall drafts", () => {
  it("a draft typed before the update (old shared key) is carried over once", async () => {
    localStorage.setItem("draft:wall-composer", "Typed last week");
    render(<WallView viewerId="u1" initialPosts={[]} />);
    await settle();
    expect(composer()).toHaveValue("Typed last week");
    expect(localStorage.getItem("draft:wall-composer:u1")).toBe("Typed last week");
    expect(localStorage.getItem("draft:wall-composer")).toBeNull();
  });

  it("a post that fails to send is still stored; it is removed only once saved", async () => {
    let answer: (r: Response) => void = () => {};
    const fetchMock = vi.fn(() => new Promise<Response>((r) => (answer = r)));
    vi.stubGlobal("fetch", fetchMock);
    render(<WallView viewerId="u1" initialPosts={[]} />);
    await settle();
    fireEvent.change(composer(), { target: { value: "A hard week" } });
    fireEvent.submit(composer().closest("form")!);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    // On its way: the box looks empty, the draft is still stored.
    expect(composer()).toHaveValue("");
    expect(localStorage.getItem("draft:wall-composer:u1")).toBe("A hard week");
    await act(async () => answer(Response.json({ error: "Could not post." }, { status: 500 })));
    await settle();
    expect(localStorage.getItem("draft:wall-composer:u1")).toBe("A hard week");
    expect(composer()).toHaveValue("A hard week");

    fireEvent.submit(composer().closest("form")!);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await act(async () => answer(Response.json({ id: "new" })));
    await settle();
    expect(localStorage.getItem("draft:wall-composer:u1")).toBeNull();
    vi.unstubAllGlobals();
  });

  it("each post keeps its own reply draft, removed only once that reply has saved", async () => {
    let answer: (r: Response) => void = () => {};
    const fetchMock = vi.fn(() => new Promise<Response>((r) => (answer = r)));
    vi.stubGlobal("fetch", fetchMock);
    render(<WallView viewerId="u1" initialPosts={POSTS} />);
    await settle();
    fireEvent.click(replyButtons()[0]);
    await settle();
    fireEvent.change(replyBox(), { target: { value: "For the first post" } });
    expect(localStorage.getItem("draft:wall-reply:u1:p1")).toBe("For the first post");

    // The other post's box starts empty and never takes the first one's text.
    fireEvent.click(replyButtons()[1]);
    await settle();
    expect(replyBox()).toHaveValue("");
    expect(localStorage.getItem("draft:wall-reply:u1:p2")).toBeNull();
    fireEvent.change(replyBox(), { target: { value: "For the second post" } });

    fireEvent.click(replyButtons()[0]);
    await settle();
    expect(replyBox()).toHaveValue("For the first post");

    // Send fails: still stored, and back in the box.
    fireEvent.click(sendReply());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(localStorage.getItem("draft:wall-reply:u1:p1")).toBe("For the first post");
    await act(async () => answer(Response.json({ error: "No." }, { status: 500 })));
    await settle();
    expect(replyBox()).toHaveValue("For the first post");

    // Send saves: removed. The other post's draft is untouched.
    fireEvent.click(sendReply());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await act(async () => answer(Response.json({ id: "r9" })));
    await settle();
    expect(localStorage.getItem("draft:wall-reply:u1:p1")).toBeNull();
    expect(localStorage.getItem("draft:wall-reply:u1:p2")).toBe("For the second post");
    vi.unstubAllGlobals();
  });
});
