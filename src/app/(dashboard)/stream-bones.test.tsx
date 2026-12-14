// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ refresh: () => {} }) }));

import { ProgressV2Bones } from "./progress/progress-v2";
import { LeaderboardV2Bones, LeagueLeadBone, LeagueTitleBone } from "./leaderboard/leaderboard-v2";
import { NotificationsListV2, NotificationsUnreadRow, NotificationsV2, NotificationsV2Bones } from "./notifications/notifications-v2";

/**
 * Progress, Leaderboard and Notifications show their title at once and
 * stream the slow part under it. The streamed fallback is the same calm
 * shape as the route skeleton, drawn still (no second fade), busy for
 * screen readers.
 */
describe("streamed page bodies", () => {
  it.each([
    ["progress", ProgressV2Bones],
    ["leaderboard", LeaderboardV2Bones],
    ["notifications", NotificationsV2Bones],
  ])("%s: busy, still, no pulse or spinner, no words on screen", (_n, Bones) => {
    const { container } = render(<Bones />);
    const root = container.querySelector("[data-stream-bones]");
    expect(root).not.toBeNull();
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(container.innerHTML).not.toMatch(/animate-pulse|animate-spin/);
    expect(container.querySelectorAll("li").length).toBeGreaterThan(3);
  });

  it("the league title and line keep their places while they load", () => {
    const { container } = render(
      <h1>
        <LeagueTitleBone />
        <LeagueLeadBone />
      </h1>,
    );
    expect(container.querySelectorAll("h1 [aria-hidden]").length).toBe(2);
    // Screen readers hear that the heading is coming, not an empty heading.
    expect(container.querySelector("h1")?.textContent).toBe("Loading your league");
  });

  it("the notifications list is the same whether streamed or drawn whole", () => {
    const rows = [{ key: "n1", href: "/notifications/1", from: "VIBHA team", title: "Hello", when: "2 h ago", unread: true }];
    const whole = render(<NotificationsV2 rows={rows} unread={1} markAll={async () => {}} />).container;
    const streamed = render(<NotificationsListV2 rows={rows} />).container;
    expect(whole.querySelector("ul")?.outerHTML).toBe(streamed.querySelector("ul")?.outerHTML);
    expect(whole.textContent).toContain("1 unread");
    expect(whole.textContent).toContain("Mark all read");
  });

  it("nothing unread: no unread line and no Mark all read box at all", () => {
    const none = render(<NotificationsUnreadRow unread={0} markAll={async () => {}} />).container;
    expect(none.innerHTML).toBe("");
    const some = render(<NotificationsUnreadRow unread={3} markAll={async () => {}} />).container;
    expect(some.textContent).toContain("3 unread");
    expect(some.textContent).toContain("Mark all read");
  });
});
