// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ refresh: vi.fn() }) }));
const saveMarks = vi.hoisted(() => vi.fn(async () => ({ error: null as string | null })));
vi.mock("@/lib/prep/written-actions", () => ({ saveMarks }));

import { MarkDesk } from "./mark-desk";

type Review = Parameters<typeof MarkDesk>[0]["review"];
const review = (over: Partial<Review> = {}) => ({ id: "r1", question: "Describe mania.", points: ["Mood"], marks: [2], ticks: null, ownTicks: [], comment: null, body: "", photoUrls: [], sentAt: "2026-12-27T10:00:00Z", status: "sent", ...over }) as unknown as Review;
const desk = (r: Review) => <MarkDesk review={r} viewerId="a1" canMark next={null} />;
const box = () => screen.getByLabelText("Comment for the student");
const ready = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

beforeEach(() => window.localStorage.clear());

it("a comment is still there after leaving, not in another answer or a newer copy, and is no draft once saved", async () => {
  const first = render(desk(review()));
  await ready();
  fireEvent.change(box(), { target: { value: "Name the duration too." } });
  first.unmount();
  for (const other of [review({ id: "r2" }), review({ sentAt: "2026-12-28T10:00:00Z" })]) {
    const o = render(desk(other));
    await ready();
    expect(box()).toHaveValue("");
    o.unmount();
  }
  const back = render(desk(review()));
  await ready();
  expect(box()).toHaveValue("Name the duration too.");
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Give these marks" })));
  expect(box()).toHaveValue("Name the duration too.");
  back.rerender(desk(review({ comment: "Name the duration too.", status: "marked" })));
  expect(window.localStorage.length).toBe(0);
});

it("opening a marked answer stores nothing, so an old copy never covers a newer comment", async () => {
  const first = render(desk(review({ comment: "First words." })));
  await ready();
  expect(window.localStorage.length).toBe(0);
  first.unmount();
  render(desk(review({ comment: "Newer words." })));
  await ready();
  expect(box()).toHaveValue("Newer words.");
});

it("a comment saved elsewhere is not covered by an old draft: the saved one shows, and mine is offered", async () => {
  const first = render(desk(review({ comment: "First words." })));
  await ready();
  fireEvent.change(box(), { target: { value: "My unsent words." } });
  first.unmount();
  const second = render(desk(review({ comment: "Newer words." })));
  await ready();
  expect(box()).toHaveValue("Newer words.");
  expect(screen.getByRole("region", { name: "Your unsent words" })).toHaveTextContent("My unsent words.");
  fireEvent.click(screen.getByRole("button", { name: "Use these words" }));
  expect(box()).toHaveValue("My unsent words.");
  expect(screen.queryByRole("region", { name: "Your unsent words" })).toBeNull();
  second.unmount();

  // Taken over: from now on it belongs to the newer comment.
  render(desk(review({ comment: "Newer words." })));
  await ready();
  expect(box()).toHaveValue("My unsent words.");
});

it("Throw away forgets the draft, and a draft that says what is saved already is not offered", async () => {
  const leave = async (words: string) => {
    const o = render(desk(review({ comment: "First words." })));
    await ready();
    fireEvent.change(box(), { target: { value: words } });
    o.unmount();
  };
  await leave("My unsent words.");
  const o = render(desk(review({ comment: "Newer words." })));
  await ready();
  fireEvent.click(screen.getByRole("button", { name: "Throw away" }));
  expect(box()).toHaveValue("Newer words.");
  expect(window.localStorage.length).toBe(0);
  o.unmount();
  await leave("Newer words.");
  render(desk(review({ comment: "Newer words." })));
  await ready();
  expect(screen.queryByRole("button", { name: "Use these words" })).toBeNull();
  expect(window.localStorage.length).toBe(0);
});
