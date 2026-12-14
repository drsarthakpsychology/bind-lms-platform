// @vitest-environment jsdom
import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

let path = "/dashboard";
vi.mock("next/navigation", () => ({ usePathname: () => path, useSearchParams: () => null }));
vi.mock("next/link", () => ({
  default: ({ href, prefetch, children, ...rest }: { href: string; prefetch?: boolean; children: React.ReactNode } & Record<string, unknown>) => (
    <a href={href} data-prefetch={prefetch === true ? "full" : "default"} {...rest}>
      {children}
    </a>
  ),
}));

import { BottomTabBar, FULL_PREFETCH, tabPrefetch } from "./bottom-tab-bar";

afterEach(() => {
  vi.restoreAllMocks();
  path = "/dashboard";
});

describe("tab prefetch", () => {
  it("hubs with no personal numbers are fetched whole ahead of the tap", () => {
    for (const href of ["/learn", "/practise", "/me", "/admin/more"]) expect(tabPrefetch(href)).toBe(true);
  });

  it("Home and pages with progress or counts keep the default (their loading shape first)", () => {
    for (const href of ["/dashboard", "/study", "/courses", "/prep", "/notifications", "/doubts", "/admin", "/admin/students", "/practice"]) {
      expect(tabPrefetch(href)).toBeUndefined();
      expect(FULL_PREFETCH.has(href)).toBe(false);
    }
  });

  it("the rendered tab links carry it", () => {
    const { container } = render(<BottomTabBar v2 />);
    const learn = container.querySelector('a[href="/learn"]');
    const home = container.querySelector('a[href="/dashboard"]');
    expect(learn?.getAttribute("data-prefetch")).toBe("full");
    expect(home?.getAttribute("data-prefetch")).toBe("default");
  });
});

describe("the lit pill (no animation library in the shell)", () => {
  it("sits inside the current tab, and slides from the old tab with transform only", () => {
    const animate = vi.fn();
    (HTMLElement.prototype as unknown as { animate: unknown }).animate = animate;
    // Each pill reports where its tab is: tabs are 80px apart.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const href = this.getAttribute("data-tab-pill");
      const i = Array.from(this.ownerDocument.querySelectorAll("nav a")).findIndex((a) => a.getAttribute("href") === href);
      return { left: i * 80, top: 0, width: 56, height: 32, right: i * 80 + 56, bottom: 32, x: i * 80, y: 0, toJSON: () => ({}) } as DOMRect;
    });
    const view = render(<BottomTabBar v2 />);
    const pills = () => view.container.querySelectorAll("[data-tab-pill]");
    expect(pills()).toHaveLength(1);
    expect(pills()[0].getAttribute("data-tab-pill")).toBe("/dashboard");
    expect(animate).not.toHaveBeenCalled();

    const links = Array.from(view.container.querySelectorAll("nav a"));
    const target = links[links.length - 1].getAttribute("href")!;
    path = target;
    act(() => view.rerender(<BottomTabBar v2 />));
    expect(pills()).toHaveLength(1);
    expect(pills()[0].getAttribute("data-tab-pill")).toBe(target);
    expect(animate).toHaveBeenCalledTimes(1);
    const [frames] = animate.mock.calls[0] as [{ transform: string }[]];
    expect(frames[0].transform).toMatch(/^translateX\(-\d+(\.\d)?px\)$/);
    expect(frames[1].transform).toBe("translateX(0)");
  });
});
