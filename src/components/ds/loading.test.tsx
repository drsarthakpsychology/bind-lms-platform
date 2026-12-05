// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

let path = "/games";
vi.mock("next/navigation", () => ({ usePathname: () => path }));

import { UiV2 } from "./v2";
import { GameLoading, HomeLoading, HubLoading } from "./loading";
import { PlayLoading } from "@/components/play/play-loading";
import HomeRouteLoading from "@/app/(dashboard)/dashboard/loading";
import GamesRouteLoading from "@/app/(dashboard)/games/loading";
import { HomeV2Skeleton } from "@/app/(dashboard)/dashboard/home-v2";

/** Loading screens take the shape of the screen they open (design system section 6). */
describe("loading shapes (new design)", () => {
  it("Home's loading screen is the Home shape: one Continue card on the Home wash, Today and three Up next rows", () => {
    const { container } = render(<HomeLoading />);
    const root = screen.getByRole("status", { name: "Loading" });
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(root).toHaveAttribute("data-area", "home");
    expect(container.querySelectorAll("li")).toHaveLength(3);
    // New design: soft shapes only, no 2px boxes.
    expect(container.innerHTML).not.toMatch(/border-2|hard-shadow/);
  });

  it("the route's first moment and the page's second moment are the same shape, and the second does not fade again", () => {
    const first = render(<UiV2 on><HomeRouteLoading /></UiV2>);
    const firstRoot = first.getByRole("status", { name: "Loading" });
    const shape = (el: Element) => Array.from(el.querySelectorAll("span, div, li")).map((n) => n.tagName).join(",");
    const a = shape(firstRoot);
    first.unmount();
    const second = render(<HomeV2Skeleton />);
    const secondRoot = second.getByRole("status", { name: "Loading" });
    expect(shape(secondRoot)).toBe(a);
    expect(secondRoot.className).toMatch(/still/);
    expect(firstRoot.className).not.toMatch(/still/);
  });

  it("with the new design off, Home keeps its old loading screen", () => {
    const { container } = render(<UiV2 on={false}><HomeRouteLoading /></UiV2>);
    expect(container.querySelector("[data-area='home']")).toBeNull();
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
  });

  it("a game's loading screen is the game frame: the Back row, then the first choices", () => {
    const { container } = render(<GameLoading />);
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(container.firstElementChild!.className).toContain("max-w-4xl");
    expect(container.innerHTML).not.toMatch(/border-2|hard-shadow/);
  });

  it("a hub can draw its leading groups as cards", () => {
    const { container } = render(<HubLoading title="Games" groups={3} cards={2} />);
    expect(screen.getByText("Games")).toBeInTheDocument();
    expect(container.querySelectorAll(".grid")).toHaveLength(2);
    expect(container.querySelectorAll("ul")).toHaveLength(1);
  });

  it("/games shows the hub shape on the hub and the game frame under it", () => {
    path = "/games";
    const hub = render(<PlayLoading hub="/games" title="Games" cards={2} />);
    expect(hub.getByText("Games")).toBeInTheDocument();
    hub.unmount();
    path = "/games/blitz";
    const game = render(<UiV2 on><GamesRouteLoading /></UiV2>);
    expect(game.queryByText("Games")).toBeNull();
    expect(game.container.querySelector(".max-w-4xl")).not.toBeNull();
  });
});
