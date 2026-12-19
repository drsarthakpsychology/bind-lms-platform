// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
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
