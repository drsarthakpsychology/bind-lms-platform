// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * A doubt or an answer being written is never lost: it is kept on the device
 * (per person; an answer also per thread), comes back after a reload, survives
 * a failed send, and is removed only after a send that saved. Both designs.
 */
const reply = vi.fn<(...a: unknown[]) => Promise<{ error: string | null }>>(async () => ({ error: null }));
const ask = vi.fn<(input: unknown) => Promise<{ error: string | null; id: string | undefined }>>(async () => ({ error: null, id: "new" }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("./conduct-actions", () => ({ agreeToConduct: vi.fn(async () => ({ saved: false })) }));
vi.mock("./actions", () => ({
  askDoubt: (input: unknown) => ask(input),
  replyToDoubt: (...a: unknown[]) => reply(...a),
  markSolved: vi.fn(async () => ({ error: null })),
  reclassifyMine: vi.fn(async () => ({ error: null })),
  voteReply: vi.fn(async () => ({ error: null })),
}));

import { DoubtsV2, DoubtThreadV2 } from "./doubts-v2";
import { DoubtsBoard, DoubtThreadView } from "./doubts-ui";
import type { DoubtThread } from "@/lib/doubts/data";

const thread = (over: Partial<DoubtThread> = {}): DoubtThread => ({ id: "t1", title: "Mood vs affect", body: "", topic: null, kind: "doubt", status: "open", cohortId: null, author: "Asha", mine: false, createdAt: "2026-11-14T05:00:00Z", replies: [], ...over });
const stored = (key: string) => localStorage.getItem(`draft:${key}`);
/** Let the deferred restore (one timer tick) run. */
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

beforeEach(() => {
  // jsdom has no scrollIntoView; the Ask button calls it.
  Element.prototype.scrollIntoView = () => {};
  localStorage.clear();
  reply.mockClear();
  ask.mockClear();
});

describe.each([
  ["new design", DoubtThreadV2],
  ["old design", DoubtThreadView],
])("answer box draft (%s)", (_name, Thread) => {
  const box = () => screen.getByRole("textbox");

  it("keeps the answer per person and per thread, and brings it back", async () => {
    render(<Thread thread={thread()} cohortId={null} viewerId="u1" />);
    await settle();
    fireEvent.change(box(), { target: { value: "Affect is what others see" } });
    expect(stored("doubt-reply:u1:t1")).toBe("Affect is what others see");
    cleanup();

    render(<Thread thread={thread()} cohortId={null} viewerId="u1" />);
    await settle();
    expect(box()).toHaveValue("Affect is what others see");
    cleanup();

    render(<Thread thread={thread({ id: "t2" })} cohortId={null} viewerId="u1" />);
    await settle();
    expect(box()).toHaveValue("");
    cleanup();
    render(<Thread thread={thread()} cohortId={null} viewerId="u2" />);
    await settle();
    expect(box()).toHaveValue("");
  });

  it("a send that fails keeps it; a send that saves removes it", async () => {
    reply.mockResolvedValueOnce({ error: "Your answer was not sent." });
    render(<Thread thread={thread()} cohortId={null} viewerId="u1" />);
    await settle();
    fireEvent.change(box(), { target: { value: "Mood is felt" } });
    fireEvent.click(screen.getByRole("button", { name: /Post answer|Send|Answer/ }));
    await waitFor(() => expect(reply).toHaveBeenCalledTimes(1));
    await settle();
    expect(stored("doubt-reply:u1:t1")).toBe("Mood is felt");
    expect(box()).toHaveValue("Mood is felt");

    fireEvent.click(screen.getByRole("button", { name: /Post answer|Send|Answer/ }));
    await waitFor(() => expect(reply).toHaveBeenCalledTimes(2));
    await settle();
    expect(stored("doubt-reply:u1:t1")).toBeNull();
    expect(box()).toHaveValue("");
  });
});

describe.each([
  ["new design", DoubtsV2],
  ["old design", DoubtsBoard],
])("ask box draft (%s)", (_name, Board) => {
  const open = () => fireEvent.click(screen.getAllByRole("button", { name: /Ask a doubt/ })[0]);
  const boxes = () => screen.getAllByRole("textbox");

  it("keeps the doubt being written per person, brings it back, and removes it once posted", async () => {
    render(<Board items={[]} canAskCohort="c1" viewerId="u1" />);
    await settle();
    open();
    fireEvent.change(boxes()[0], { target: { value: "Mood and affect" } });
    fireEvent.change(boxes()[1], { target: { value: "I mix the two up in case notes" } });
    expect(stored("doubt-ask-title:u1")).toBe("Mood and affect");
    expect(stored("doubt-ask:u1")).toBe("I mix the two up in case notes");
    cleanup();

    render(<Board items={[]} canAskCohort="c1" viewerId="u2" />);
    await settle();
    open();
    expect(boxes()[0]).toHaveValue("");
    cleanup();

    render(<Board items={[]} canAskCohort="c1" viewerId="u1" />);
    await settle();
    open();
    expect(boxes()[0]).toHaveValue("Mood and affect");
    expect(boxes()[1]).toHaveValue("I mix the two up in case notes");

    ask.mockResolvedValueOnce({ error: "Your doubt was not sent.", id: undefined });
    fireEvent.click(screen.getByRole("button", { name: /Post/ }));
    await waitFor(() => expect(ask).toHaveBeenCalledTimes(1));
    await settle();
    expect(stored("doubt-ask:u1")).toBe("I mix the two up in case notes");

    fireEvent.click(screen.getByRole("button", { name: /Post/ }));
    await waitFor(() => expect(ask).toHaveBeenCalledTimes(2));
    await settle();
    expect(stored("doubt-ask-title:u1")).toBeNull();
    expect(stored("doubt-ask:u1")).toBeNull();
  });
});
