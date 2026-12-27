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
    for (const href of ["/practise", "/me", "/admin/more"]) expect(tabPrefetch(href)).toBe(true);
  });

  it("Home and pages with progress or counts keep the default (their loading shape first)", () => {
    for (const href of ["/dashboard", "/learn", "/study", "/courses", "/prep", "/notifications", "/doubts", "/admin", "/admin/students", "/practice"]) {
      expect(tabPrefetch(href)).toBeUndefined();
      expect(FULL_PREFETCH.has(href)).toBe(false);
    }
  });

  it("the rendered tab links carry it", () => {
    const { container } = render(<BottomTabBar v2 />);
    const learn = container.querySelector('a[href="/learn"]');
    const practise = container.querySelector('a[href="/practise"]');
    const home = container.querySelector('a[href="/dashboard"]');
    expect(practise?.getAttribute("data-prefetch")).toBe("full");
    expect(learn?.getAttribute("data-prefetch")).toBe("default");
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

describe("the pill's saved place never goes stale", () => {
  /** Tabs 80px apart inside a row that starts at `rowLeft` in the window. */
  function layout(get: () => number) {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const rowLeft = get();
      const href = this.getAttribute("data-tab-pill");
      const i = href ? Array.from(this.ownerDocument.querySelectorAll("nav a")).findIndex((a) => a.getAttribute("href") === href) : 0;
      const left = rowLeft + (href ? i * 80 : 0);
      return { left, top: 0, width: 56, height: 32, right: left + 56, bottom: 32, x: left, y: 0, toJSON: () => ({}) } as DOMRect;
    });
  }
  const setup = () => {
    const animate = vi.fn();
    (HTMLElement.prototype as unknown as { animate: unknown }).animate = animate;
    return animate;
  };
  const go = (view: ReturnType<typeof render>, to: string) => {
    path = to;
    act(() => view.rerender(<BottomTabBar v2 />));
  };

  it("is measured from the tab row: the bar moving in the window does not change the slide", () => {
    const animate = setup();
    let rowLeft = 0;
    layout(() => rowLeft);
    const view = render(<BottomTabBar v2 />);
    rowLeft = 300; // the row moved (wider window, centred bar)
    go(view, "/learn");
    expect(animate).toHaveBeenCalledTimes(1);
    const [frames] = animate.mock.calls[0] as [{ transform: string }[]];
    // Home (tab 0) to Learn (tab 1) is one tab: 80px, not 380px.
    expect(frames[0].transform).toBe("translateX(-80.0px)");
  });

  it("a resize or rotation forgets the old place: the next change does not slide from it", () => {
    const animate = setup();
    layout(() => 0);
    const view = render(<BottomTabBar v2 />);
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    go(view, "/learn");
    expect(animate).not.toHaveBeenCalled();
    act(() => {
      window.dispatchEvent(new Event("orientationchange"));
    });
    go(view, "/me");
    expect(animate).not.toHaveBeenCalled();
    go(view, "/learn");
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it("while the bar is hidden (a lecture) the place is cleared, so coming back does not slide", () => {
    const animate = setup();
    layout(() => 0);
    const view = render(<BottomTabBar v2 />);
    go(view, "/courses/abc/lessons/xyz");
    expect(view.container.querySelector("nav")).toBeNull();
    go(view, "/me");
    expect(animate).not.toHaveBeenCalled();
  });
});

describe("Lectures lands on the one course (no redirect hop)", () => {
  it("a student with one course: the tab goes straight to it and stays lit on the pages it owns", () => {
    path = "/assignments";
    const { container } = render(<BottomTabBar scope="lectures_only" v2 lecturesHref="/courses/c1" />);
    const tab = container.querySelector('a[href="/courses/c1"]');
    expect(tab).not.toBeNull();
    expect(container.querySelector('a[href="/courses"]')).toBeNull();
    expect(tab?.getAttribute("aria-current")).toBe("page");
  });

  it("none or several courses (or nothing known): the list page, as before", () => {
    for (const href of [undefined, "/courses"]) {
      const { container, unmount } = render(<BottomTabBar scope="lectures_only" v2 lecturesHref={href} />);
      expect(container.querySelector('a[href="/courses"]')).not.toBeNull();
      unmount();
    }
  });

  it("the admin bar never takes it", () => {
    const { container } = render(<BottomTabBar mode="admin" v2 lecturesHref="/courses/c1" />);
    expect(container.querySelector('a[href="/courses/c1"]')).toBeNull();
  });
});
