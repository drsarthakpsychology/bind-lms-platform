// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ items: [] as unknown[], off: false, fail: false, asked: [] as Record<string, unknown>[] }));
vi.mock("@/app/(dashboard)/doubts/actions", () => ({
  myDoubtSpots: async () => (h.off ? null : { owner: "me", items: h.items, conduct: { accepted: true, title: "", rules: [], link: "" } }),
  askDoubt: async (input: Record<string, unknown>) => {
    if (h.fail) throw new Error("offline");
    h.asked.push(input);
    return { error: null, id: "d1" };
  },
}));

import { AskHere, forgetSpots } from "./ask-here";
import { readKept } from "@/lib/doubts/outbox";

const place = { at: "quiz" as const, page: "Module 1", q: { key: "k1", text: "Which one?", right: "B", pick: "C" } };

beforeEach(() => {
  Object.assign(h, { items: [], off: false, fail: false, asked: [] });
  forgetSpots();
  window.localStorage.clear();
  window.history.pushState({}, "", "/study/m01/s1");
});
afterEach(cleanup);

const open = async () => {
  render(<AskHere place={place} />);
  await new Promise((r) => setTimeout(r, 20));
  fireEvent.click(screen.getByRole("button", { name: /ask a doubt/i }));
};

describe("Ask here", () => {
  it("sends the place, with the one tap reason", async () => {
    await open();
    expect(screen.getByText(/you picked "C"/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "I think this answer is wrong" }));
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(h.asked).toHaveLength(1));
    expect(h.asked[0]).toMatchObject({ title: "I think this answer is wrong", expectUser: "me", place: { path: "/study/m01/s1", wrong: true, q: { key: "k1" } } });
  });
  it("keeps the words when there is no internet", async () => {
    h.fail = true;
    await open();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Why not C?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await screen.findByText(/Saved/);
    expect(readKept()).toMatchObject([{ title: "Why not C?", owner: "me" }]);
  });
  it("keeps the words when the page is left before sending", async () => {
    await open();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "What is flat affect?" } });
    cleanup();
    await open();
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("What is flat affect?");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(h.asked).toHaveLength(1));
    expect(Object.keys(window.localStorage).filter((k) => k.startsWith("draft:ask"))).toEqual([]);
  });
  it("shows the answer where it was asked", async () => {
    h.items = [{ id: "d1", place: { ...place, path: "/elsewhere" }, answer: { body: "Because B.", by: "faculty" } }];
    render(<AskHere place={place} />);
    expect(await screen.findByText("Because B.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open it" }).getAttribute("href")).toBe("/doubts/d1");
  });
  it("is not there when Doubts is off or for the team", async () => {
    h.off = true;
    const { container } = render(<AskHere place={place} />);
    await waitFor(() => expect(container.innerHTML).toBe(""));
  });
});
