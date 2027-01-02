// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {}, refresh() {} }), usePathname: () => "/admin", useSearchParams: () => new URLSearchParams() }));

import { noActions, sampleToday } from "@/app/blocks-fixture/today-sample";
import { AdminPage, Empty, Figures, table } from "./kit";
import { MailV2, type OpenMail } from "./mail";
import { AdminTodayBlocks } from "./today-blocks";

/** No empty halves, uneven columns or lines that stop half way (sweep of 2 Jan 2027). */

const mail = { folder: "inbox", folders: [{ id: "inbox", label: "Inbox" }], counts: {}, keys: null, list: [{ id: "m1", href: "#m1", who: "Anika", subject: "Fee receipt", when: "9 Dec" }] };
const open: OpenMail = { subject: "Fee receipt", lead: "From", who: "Anika", address: "a@example.com", peopleHref: "#", body: "Hello", backHref: "#", backLabel: "Inbox" };

it("Messages: the list has the whole width until an email is opened", () => {
  const { rerender } = render(<MailV2 {...mail} />);
  const list = () => screen.getByRole("region", { name: "inbox list" });
  expect(screen.queryByRole("region", { name: "Email" })).toBeNull();
  expect(list().parentElement!.className).not.toContain("xl:grid-cols");
  expect(list()).toHaveTextContent("J / K to move · C to compose");
  rerender(<MailV2 {...mail} open={open} openId="m1" />);
  expect(screen.getByRole("region", { name: "Email" })).toHaveTextContent("Hello");
  expect(list().parentElement!.className).toContain("xl:grid-cols");
});

it("Today: what else waits is read right after the list, and runs under both columns where there are two", () => {
  render(<AdminTodayBlocks today={{ data: sampleToday(), also: [{ key: "doubts", label: "Doubts", count: 2, detail: "Waiting", href: "/admin/doubts" }] }} also={[]} dbPct={10} queue={noActions} calendar={<p>Week</p>} />);
  const also = screen.getByRole("link", { name: /Doubts/ }).closest("[data-slot=also]")!;
  expect(also.previousElementSibling).toHaveAttribute("id", "waiting");
  expect(also.className).toContain("xl:col-span-2");
  expect(within(also.nextElementSibling as HTMLElement).getByText("Week")).toBeTruthy();
});

it("the line of an empty list runs as far as a full one, and column names stand on one line", () => {
  render(<Empty>Nothing waiting.</Empty>);
  // admin-v2.css keeps every other paragraph to 75 letters.
  expect(screen.getByText("Nothing waiting.")).toHaveAttribute("data-keep");
  expect(table.th).toContain("align-middle");
});

it("a narrow page starts where its tabs start, not in the middle", () => {
  const frame = (width: "wide" | "reading") => {
    const { container, unmount } = render(<AdminPage title="A" width={width}>x</AdminPage>);
    const c = container.querySelector("[data-ds=page]")!.className;
    unmount();
    return c;
  };
  expect(frame("reading")).toContain("mx-0");
  expect(frame("reading")).not.toContain("mx-auto");
  expect(frame("wide")).toContain("mx-auto");
});

it("numbers on a phone: the last one never stands alone in its row", () => {
  for (const [n, cols] of [[3, 3], [4, 2], [5, 3], [8, 2], [9, 3]] as const) {
    const { unmount } = render(<Figures items={Array.from({ length: n }, (_, i) => ({ value: i, label: `n${i}` }))} />);
    expect(screen.getByRole("list").className).toContain(`grid-cols-${cols}`);
    expect(n % cols).not.toBe(1);
    unmount();
  }
});
