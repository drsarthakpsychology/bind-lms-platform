// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { packDraft } from "@/lib/drafts/admin-drafts";
import { BYE_COOKIE } from "@/lib/drafts/bye";

const at = vi.hoisted(() => ({ path: "/admin" }));
vi.mock("next/navigation", () => ({ usePathname: () => at.path }));
import { ClearKept } from "./kept-words";

const DAY = 24 * 60 * 60 * 1000;
const keys = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).sort();
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("draft:admin-email:a1:new:subject", packDraft("Hello", ""));
  localStorage.setItem("draft:admin-reply:a1:doubt:d1", packDraft("Old", "", Date.now() - 15 * DAY));
  localStorage.setItem("draft:doubt-ask:u1", "a student's words");
});

it("any page forgets admin drafts older than 14 days, and log out forgets them all; other drafts stay", () => {
  const { rerender } = render(<ClearKept />);
  expect(keys()).toEqual(["draft:admin-email:a1:new:subject", "draft:doubt-ask:u1"]);
  document.cookie = `${BYE_COOKIE}=1; path=/`;
  at.path = "/login";
  rerender(<ClearKept />);
  expect(keys()).toEqual(["draft:doubt-ask:u1"]);
});
