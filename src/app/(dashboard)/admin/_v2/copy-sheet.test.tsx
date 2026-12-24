// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { CopySheet, tryCopy } from "./copy-sheet";

it("a refused copy is said, and the text stays with its own Copy button", async () => {
  const writeText = vi.fn().mockRejectedValueOnce(new Error("no")).mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  expect(await tryCopy("x")).toBe(false);
  render(<CopySheet text="https://a.test/setup" title="Login details" onClose={() => undefined} />);
  expect(screen.getByLabelText("Login details", { selector: "textarea" })).toHaveValue("https://a.test/setup");
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy" })));
  expect(screen.getByRole("status")).toHaveTextContent("Press and hold the text");
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy" })));
  expect(screen.getByRole("status")).toHaveTextContent("Copied.");
});
