// @vitest-environment jsdom
import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { hotkeyPassesThrough, useHotkeys } from "./kit";

function Game({ onEnter, scoped = false }: { onEnter: () => void; scoped?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  useHotkeys({ Enter: onEnter, n: onEnter }, true, scoped ? ref : undefined);
  return (
    <>
      <a href="/games">Back</a>
      <button type="button">Outside</button>
      <div data-hotkeys="off">
        <button type="button">Help</button>
      </div>
      <div ref={ref}>
        <button type="button">Option A</button>
        <input aria-label="Answer" />
      </div>
    </>
  );
}

describe("useHotkeys", () => {
  it("leaves Enter to a focused link such as the Back link", () => {
    const onEnter = vi.fn();
    render(<Game onEnter={onEnter} />);
    const back = screen.getByRole("link", { name: "Back" });
    back.focus();
    const notStopped = fireEvent.keyDown(back, { key: "Enter" });
    expect(onEnter).not.toHaveBeenCalled();
    expect(notStopped).toBe(true);
  });

  it("still runs Enter from the page and from a game button, as before", () => {
    const onEnter = vi.fn();
    render(<Game onEnter={onEnter} />);
    fireEvent.keyDown(document.body, { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Option A" }), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Outside" }), { key: "Enter" });
    expect(onEnter).toHaveBeenCalledTimes(3);
  });

  it("buttons in the app's bars, menus and dialogs keep Enter and Space without a scope", () => {
    const onEnter = vi.fn();
    render(
      <>
        <header data-chrome><button type="button">Search</button></header>
        <aside><nav><button type="button">Menu</button></nav></aside>
        <div role="dialog"><button type="button">Close</button></div>
        <Game onEnter={onEnter} />
      </>,
    );
    for (const name of ["Search", "Menu", "Close"]) {
      const b = screen.getByRole("button", { name });
      expect(fireEvent.keyDown(b, { key: "Enter" })).toBe(true);
      expect(fireEvent.keyDown(b, { key: " " })).toBe(true);
    }
    expect(onEnter).not.toHaveBeenCalled();
  });

  it("with a scope, buttons outside the game keep Enter; marked areas always do", () => {
    const onEnter = vi.fn();
    render(<Game onEnter={onEnter} scoped />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Outside" }), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Help" }), { key: " " });
    expect(onEnter).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("button", { name: "Option A" }), { key: "Enter" });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it("letter keys work on a link and are ignored in a field", () => {
    const onEnter = vi.fn();
    render(<Game onEnter={onEnter} />);
    fireEvent.keyDown(screen.getByRole("link", { name: "Back" }), { key: "n" });
    expect(onEnter).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByLabelText("Answer"), { key: "n" });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it("hotkeyPassesThrough: a link keeps Enter but not Space", () => {
    const a = document.createElement("a");
    a.setAttribute("href", "/x");
    expect(hotkeyPassesThrough(a, "Enter")).toBe(true);
    expect(hotkeyPassesThrough(a, " ")).toBe(false);
    expect(hotkeyPassesThrough(document.createElement("div"), "Enter")).toBe(false);
  });
});
