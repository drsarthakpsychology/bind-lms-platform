// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Rich } from "./rich";
import { StudyTable } from "./table";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never;
});
afterEach(cleanup);

describe("a key word", () => {
  it("opens its meaning on a tap or a key, and closes again", () => {
    render(<Rich text="He has [[anhedonia = losing the ability to enjoy things]] and **low** mood." />);
    const word = screen.getByRole("button", { name: "anhedonia" });
    expect(screen.queryByText("losing the ability to enjoy things")).toBeNull();
    fireEvent.click(word);
    expect(screen.getByText("losing the ability to enjoy things")).toBeInTheDocument();
    fireEvent.click(word);
    expect(screen.queryByText("losing the ability to enjoy things")).toBeNull();
    fireEvent.keyDown(word, { key: "Enter" });
    expect(screen.getByText("losing the ability to enjoy things")).toBeInTheDocument();
  });
});

describe("a link to another section", () => {
  it("is an ordinary link on its own words", () => {
    render(<Rich text="It works like [[a learned fear -> anxiety/1-2]]." />);
    expect(screen.getByRole("link", { name: "a learned fear" })).toHaveAttribute("href", "/study/anxiety/1-2");
  });
});

describe("two lists in one table", () => {
  it("never pairs one list's item with the other's", () => {
    render(<StudyTable v2 look="lists" head={["Serious", "Common"]} rows={[["Neutropenia", "Sedation"], ["", "Weight gain"]]} />);
    const lists = screen.getAllByRole("list");
    expect(lists.map((l) => l.textContent)).toEqual(["Neutropenia", "SedationWeight gain"]);
  });
});
