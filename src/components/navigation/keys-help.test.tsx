// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { KeysHelp } from "./keys-help";
import { keysFor } from "./page-keys";

afterEach(() => window.history.replaceState(null, "", "/"));

it("lists the page's own keys first, and says where / goes", () => {
  expect(keysFor("/admin/emails", false)[0]).toEqual({ keys: "C", does: "Write an email" });
  expect(keysFor("/admin/submissions", true)[0]).toEqual({ keys: "/", does: "Go to this list's search box" });
  expect(keysFor("/admin/submissions/review/x", false)[0].does).toBe("Next one");
});
it("opens on ?, but not while typing or in a timed test", () => {
  render(<><KeysHelp /><input aria-label="box" /></>);
  fireEvent.keyDown(screen.getByLabelText("box"), { key: "?" });
  expect(screen.queryByRole("dialog")).toBeNull();
  window.history.replaceState(null, "", "/prep/mock/1");
  fireEvent.keyDown(document.body, { key: "?" });
  expect(screen.queryByRole("dialog")).toBeNull();
  window.history.replaceState(null, "", "/dashboard");
  fireEvent.keyDown(document.body, { key: "?" });
  expect(screen.getByRole("dialog")).toHaveTextContent("Search everything");
});
