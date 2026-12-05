// @vitest-environment jsdom
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let path = "/dashboard";
vi.mock("next/navigation", () => ({
  usePathname: () => path,
  useSearchParams: () => new URLSearchParams(),
}));

import { NavProgress, internalLinkKey, shownPlace } from "./nav-progress";
import { getPendingNav, navStart, resetPendingNav } from "@/lib/nav/pending";

function click(el: Element, init: MouseEventInit = {}) {
  const e = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  el.dispatchEvent(e);
  return e;
}

beforeEach(() => {
  resetPendingNav();
  path = "/dashboard";
  window.history.replaceState(null, "", "/dashboard");
});
afterEach(() => resetPendingNav());

describe("NavProgress", () => {
  it("shows the bar the moment a page change starts and hides it when the page arrives", () => {
    const view = render(<NavProgress />);
    const bar = view.container.querySelector("[data-nav-progress]")!;
    expect(bar.getAttribute("data-state")).toBe("done");
    act(() => navStart("/study"));
    expect(bar.getAttribute("data-state")).toBe("loading");
    path = "/study";
    window.history.replaceState(null, "", "/study");
    view.rerender(<NavProgress />);
    expect(getPendingNav()).toBeNull();
    expect(bar.getAttribute("data-state")).toBe("done");
  });

  it("drops a second tap on a link whose page is already loading", () => {
    render(<NavProgress />);
    const a = document.createElement("a");
    a.href = "/courses";
    document.body.append(a);
    const first = click(a);
    expect(first.defaultPrevented).toBe(false);
    act(() => navStart("/courses"));
    expect(a.hasAttribute("data-nav-pending")).toBe(true);
    const second = click(a);
    expect(second.defaultPrevented).toBe(true);
    a.remove();
  });

  it("leaves new-tab clicks, downloads and other sites alone", () => {
    const a = document.createElement("a");
    a.href = "/x";
    document.body.append(a);
    expect(internalLinkKey({ button: 0, metaKey: true, ctrlKey: false, shiftKey: false, altKey: false, target: a })).toBeNull();
    a.setAttribute("download", "");
    expect(internalLinkKey({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, target: a })).toBeNull();
    a.removeAttribute("download");
    a.href = "https://example.org/";
    expect(internalLinkKey({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, target: a })).toBeNull();
    a.remove();
  });

  it("navigation lights the page being opened, with its from= kept", () => {
    expect(shownPlace("/dashboard", null, null)).toEqual({ path: "/dashboard", from: null });
    expect(shownPlace("/dashboard", null, { key: "/study/notes?from=%2Fstudy", path: "/study/notes", at: 0 })).toEqual({ path: "/study/notes", from: "/study" });
  });
});
