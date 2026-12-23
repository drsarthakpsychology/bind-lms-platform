// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }) }));
vi.mock("@/lib/auth/actions", () => ({ logout: vi.fn() }));
vi.mock("../../view-mode-actions", () => ({ setViewMode: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {}, refresh() {} }), usePathname: () => "/admin", useSearchParams: () => new URLSearchParams() }));

import { BlocksProvider } from "@/components/ds/v2";
import { blocksMeGroups } from "@/components/navigation/blocks-config";
import { MeView } from "../../me/me-view";
import { NowTile } from "../clinic/_ui/now-tile";
import { AdminMoreScreen } from "../more/more-screen";
import { CoursesListV2 } from "./courses";
import { StudentNumbers } from "./student-numbers";
import { AdminTodayBlocks } from "./today-blocks";

const session = (o: object) => ({ id: "s1", kind: "class", title: "Class 9", start: "10:00", end: "13:00", date: "2026-12-23", status: "scheduled", counts: { expected: 48, in: 31, out: 0, late: 0, onLeave: 2 }, ...o }) as never;

describe("Blocks screens", () => {
  it("Me: progress and certificates first, help in one list, settings with the account, nothing twice", () => {
    const groups = blocksMeGroups({ scope: "full", showStudy: true, blocked: [], flags: { journal: "unlocked" } });
    render(<MeView name="Anika" email={null} roleWord="Student" rollNumber={null} groups={groups} whatsappHref="#w" student preview={false} blocks />);
    const hrefs = screen.getAllByRole("link").map((l) => l.getAttribute("href"));
    expect(hrefs.slice(0, 2)).toEqual(["/progress", "/achievements"]);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toEqual(expect.arrayContaining(["/doubts", "/settings", "#w"]));
    expect(hrefs).not.toContain("/notifications");
    expect(screen.getAllByRole("heading", { level: 2, name: "Help" })).toHaveLength(1);
  });

  it("Courses: a tile opens the course, live ones first, and no publish button to press by mistake", () => {
    render(
      <BlocksProvider value>
        <CoursesListV2 canCreate courses={[{ id: "a", title: "Draft one", published: false, lessons: 1, actions: <button>Publish</button> }, { id: "b", title: "Live one", published: true, lessons: 24, actions: <button>Set to draft</button> }]} />
      </BlocksProvider>,
    );
    const tiles = within(screen.getByRole("list", { name: "Courses" })).getAllByRole("link");
    expect(tiles.map((t) => t.getAttribute("href"))).toEqual(["/admin/courses/b", "/admin/courses/a"]);
    expect(tiles[1]).toHaveTextContent("1 lecture, draft");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("Clinic: the session on now, who is in, and what the tap does", () => {
    const { rerender } = render(<NowTile s={session({})} href="/admin/clinic/session/s1/code" now={630} />);
    const tile = screen.getByRole("link");
    expect(tile).toHaveTextContent("Now: Class 9");
    expect(tile).toHaveTextContent("15 not in yet");
    expect(tile).toHaveTextContent("Tap to show the code");
    rerender(<NowTile s={session({ kind: "opd_morning", title: "OPD" })} href="/admin/clinic/session/s1" now={540} />);
    expect(screen.getByRole("link")).toHaveTextContent("Next: OPD");
    expect(screen.getByRole("link")).toHaveTextContent("Tap to mark who came");
    rerender(<NowTile s={null} href={null} now={540} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("No session today")).toBeInTheDocument();
  });

  it("Students: the numbers filter the list or open the logins, and go away at zero", () => {
    const at = (p: object) => <BlocksProvider value><StudentNumbers attention={2} neverIn={1} filtered={false} {...p} /></BlocksProvider>;
    const { rerender, container } = render(at({}));
    expect(screen.getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(["/admin/students?filter=attention", "/admin/students/logins"]);
    rerender(at({ filtered: true }));
    expect(screen.getAllByRole("link")[0]).toHaveAttribute("href", "/admin/students");
    rerender(at({ attention: 0, neverIn: 0 }));
    expect(container).toBeEmptyDOMElement();
  });

  it("Today with no session: the first waiting job is the blue one; students who need help is one tap away", () => {
    const { container } = render(<AdminTodayBlocks today={{ date: "2026-12-23", clinicFailed: false, sessions: [], waiting: [{ key: "r", label: "Requests", detail: "", href: "/admin/clinic/requests", icon: "calendarOff", count: 3 }] } as never} also={[]} students={62} activeThisWeek={48} onNow={5} dbPct={10} />);
    expect(container.querySelector('[data-tone="blue"] a')).toHaveAttribute("href", "/admin/clinic/requests");
    expect(screen.getByRole("link", { name: /Students who need help/ })).toHaveAttribute("href", "/admin/pulse");
  });

  it("More: three places, then display and account", () => {
    render(<AdminMoreScreen email="a@example.com" viewOnly={false} blocks />);
    expect(within(screen.getByRole("list", { name: "Places" })).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(["/admin/emails", "/admin/people", "/admin/flags"]);
  });
});
