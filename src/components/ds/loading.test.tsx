// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

let path = "/games";
vi.mock("next/navigation", () => ({ usePathname: () => path }));

import { UiV2 } from "./v2";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ArticleLoading, BoardLoading, FormLoading, GameLoading, HomeLoading, HubLoading, ListLoading, PanelBones, ProfileLoading, StatsLoading, TableLoading } from "./loading";
import { LoadingV2 } from "@/components/v2me/states";
import { Skeleton } from "@/components/ui/skeleton";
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

describe("round 12 loading kit", () => {
  const shapes = {
    ListLoading: <ListLoading title="Leave" back="Clinic" rows={4} sub />,
    FormLoading: <FormLoading title="Settings" fields={3} />,
    ArticleLoading: <ArticleLoading back />,
    ProfileLoading: <ProfileLoading />,
    StatsLoading: <StatsLoading title="Progress" numbers={3} rows={2} />,
    TableLoading: <TableLoading title="Students" columns={5} rows={3} filters={2} />,
    BoardLoading: <BoardLoading title="Pipeline" columns={4} />,
  };

  it.each(Object.entries(shapes))("%s renders busy, with no loop and no 2px box", (_name, el) => {
    const { container } = render(el);
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(container.innerHTML).not.toMatch(/animate-pulse|animate-spin|shimmer|border-2|hard-shadow/);
    // The slow line is there from the start for screen readers ("Loading"), shown only when slow.
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
  });

  it("a known title and the place to go back to are real words; unknown ones are shapes", () => {
    render(<ListLoading title="Leave" back="Clinic" />);
    expect(screen.getByText("Leave")).toBeInTheDocument();
    expect(screen.getByText("Clinic")).toBeInTheDocument();
    const { container } = render(<ListLoading back />);
    expect(container.querySelector("[data-back-bone]")).not.toBeNull();
  });

  it("a list has the asked number of rows; a table keeps two columns on phones", () => {
    const list = render(<ListLoading rows={7} />);
    expect(list.container.querySelectorAll("li")).toHaveLength(7);
    list.unmount();
    const table = render(<TableLoading columns={4} rows={2} />);
    const header = table.container.querySelector("[style*='--table-cols']")!;
    expect(header.children).toHaveLength(4);
    expect(Array.from(header.children).filter((c) => c.className.includes("hidden md:block"))).toHaveLength(2);
  });

  it("still draws the second moment at once", () => {
    const { container } = render(<ListLoading still />);
    expect(container.firstElementChild!.className).toMatch(/still/);
  });

  it("a panel wait says Loading once to screen readers and never shows the word", () => {
    const { container } = render(<PanelBones rows={3} />);
    const panel = screen.getByRole("status", { name: "Loading" });
    expect(panel).toHaveAttribute("aria-busy", "true");
    expect(container.textContent).toBe("");
    expect(container.querySelectorAll("li")).toHaveLength(3);
  });

  it("the old fallbacks are calm too: LoadingV2 is the list shape, Skeleton is a still fill that fades once", () => {
    const { container } = render(<LoadingV2 rows={4} />);
    expect(container.querySelectorAll("li")).toHaveLength(4);
    expect(container.innerHTML).not.toMatch(/animate-pulse/);
    const sk = render(<Skeleton className="h-4" />).container.firstElementChild!;
    expect(sk.className).toContain("ds-skel");
    expect(sk.className).not.toMatch(/animate-pulse/);
  });

  it("the shared loading files hold no pulse, and the stroke draws on the slow calm curve", () => {
    const root = join(__dirname, "..", "..", "..");
    for (const f of ["src/components/ds/loading.tsx", "src/components/v2me/states.tsx", "src/components/ui/skeleton.tsx", "src/components/design-system/slow-state.tsx"]) {
      expect(readFileSync(join(root, f), "utf8")).not.toMatch(/animate-pulse/);
    }
    const css = readFileSync(join(root, "src/components/ds/loading.module.css"), "utf8");
    expect(css).toMatch(/\.stroke\s*\{[^}]*animation:\s*draw var\(--ds-calm\) var\(--ds-ease-calm\)/);
    expect(css).toMatch(/var\(--ds-skel-wait\)/);
    expect(css).not.toMatch(/infinite/);
  });
});
