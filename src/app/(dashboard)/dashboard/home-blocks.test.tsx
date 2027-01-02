// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeBlocks, UpdateTile, type HomeBlocksProps } from "./home-blocks";

const clinic = {
  opd: { kind: "day", big: "5 Jan", day: "Tuesday", time: "11 am to 2 pm", line: "Team Cortex", now: false },
  nextClass: { big: "27 Dec", day: "Sunday", time: "10 am to 1 pm", title: "Class 9", line: "College", now: false, href: "/clinic?day=2026-12-27#clinic-day" },
  scan: null,
  cases: { big: "2/8", meta: "6 to go", done: 2, required: 8, papers: 0 },
  team: { title: "Team Cortex", meta: "Meera leads, 4 people" },
  leavesLeft: 2,
  note: null,
  form: null,
  logsDue: 0,
} as Exclude<HomeBlocksProps["clinic"], null | "failed">;
const base: HomeBlocksProps = {
  adminPreview: false,
  welcomeBack: true,
  dateLine: "Wed, 23 Dec",
  step: { kind: "lecture", eyebrow: "Continue watching", title: "Mood and affect", meta: null, href: "/courses/c/lessons/l", cta: "Resume" },
  progress: { pct: 40, label: "Lectures watched" },
  allDone: false,
  goal: null,
  upNext: [],
  tasksRow: null,
  sectionOff: false,
  clinic,
};
const cells = (tone: string) => [...document.querySelectorAll(`[data-tone="${tone}"]`)];
const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href"));
/** Half-width tiles come in pairs, so a phone shows no hole. */
const halves = () => document.querySelectorAll('[data-size="1"]').length;

describe("Today, Blocks", () => {
  it("OPD and class are separate tiles; Continue is the one lime tile", () => {
    render(<HomeBlocks {...base} updates={<UpdateTile href="/opd" text="Your day moved." />} />);
    expect(screen.getByRole("link", { name: /Next OPD/ })).toHaveAttribute("href", "/opd");
    expect(screen.getByRole("link", { name: /Next class/ })).toHaveAttribute("href", "/clinic?day=2026-12-27#clinic-day");
    expect(screen.getByRole("link", { name: /^Leave/ })).toHaveAttribute("href", "/leave");
    expect(cells("lime").map((c) => c.textContent)).toEqual([expect.stringContaining("Mood and affect")]);
    expect(halves() % 2).toBe(0);
  });
  it("my cases are read before a message: updates come under the first row", () => {
    render(<HomeBlocks {...base} updates={<UpdateTile href="/opd?from=update" text="Your day moved." />} />);
    const h = hrefs();
    expect(h.indexOf("/opd?from=update")).toBeGreaterThan(h.findIndex((x, i) => i > 0 && x?.startsWith("/opd") && x !== "/opd?from=update"));
    const more = [...screen.getByRole("list", { name: "More for today" }).children].map((c) => c.textContent ?? "");
    expect(more.findIndex((t) => t.includes("Your day moved"))).toBe(2);
    expect(more.slice(0, 2).join()).toContain("My cases");
  });
  it("while a class is open for scanning, Scan is the one lime tile", () => {
    render(<HomeBlocks {...base} clinic={{ ...clinic, scan: { title: "Class 9", open: true, out: false } }} />);
    expect(cells("lime").map((c) => c.querySelector("a")?.getAttribute("href"))).toEqual(["/attendance/scan"]);
  });
  const day = { id: "a1", date: "2027-01-05", start: "11:00", end: "14:00", moment: "before", isToday: false, travel: ["Asha"], who: ["Ravi", "Mira"], also: null, today: "2026-12-23", note: null } as const;
  it("the OPD day card: who comes, who I travel with, one button for the moment", () => {
    render(<HomeBlocks {...base} clinic={{ ...clinic, day: { ...day, travel: [...day.travel], who: [...day.who] } }} />);
    expect(screen.getByText("You travel with Asha")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Next OPD" })).toHaveAttribute("href", "/opd");
    expect(screen.getAllByRole("link", { name: "I can't come" })[0]).toHaveAttribute("href", "/leave?day=2027-01-05");
    expect(cells("lime").map((c) => c.textContent)).toEqual([expect.stringContaining("Mood and affect")]);
    expect(halves() % 2).toBe(0);
  });
  it("while cases are owed, Send is the lime button on the right day and the lesson steps back", () => {
    render(<HomeBlocks {...base} clinic={{ ...clinic, logsDue: 1, day: { ...day, date: "2026-12-23", isToday: true, moment: "send", travel: [], who: [] } }} />);
    expect(screen.getByRole("link", { name: "Send cases and ask for attendance" })).toHaveAttribute("href", "/opd?view=papers&day=a1");
    expect(screen.getByText("Kavya checks it")).toBeTruthy();
    expect(cells("lime")).toHaveLength(0);
    expect(screen.getByRole("link", { name: /My cases/ })).toHaveAttribute("href", "/opd?view=papers");
    expect(screen.getByText("1 OPD day to send")).toBeTruthy();
  });
  it("sent back shows why", () => {
    render(<HomeBlocks {...base} clinic={{ ...clinic, day: { ...day, date: "2026-12-22", moment: "back", note: "Page 2 is not clear", travel: [], who: [] } }} />);
    expect(screen.getByText("The admin says: Page 2 is not clear")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Send again" })).toBeTruthy();
  });
  it.each([
    ["no clinic", { clinic: null }],
    ["no clinic, work due", { clinic: null, tasksRow: { kind: "tasks", title: "Tasks", meta: "Next due 27 Dec", href: "/assignments" } }],
    ["lectures only", { clinic: null, lecturesOnly: true }],
    ["ended batch", { clinic: null, ended: true, tasksRow: { kind: "tasks", title: "Tasks", meta: "Next due 27 Dec", href: "/assignments" } }],
  ] as [string, Partial<HomeBlocksProps>][])("%s: no clinic tiles, no hole", (_n, p) => {
    render(<HomeBlocks {...base} {...p} />);
    for (const h of ["/opd", "/schedule", "/leave", "/clinic", "/attendance/scan"]) expect(hrefs()).not.toContain(h);
    expect(halves() % 2).toBe(0);
    expect(hrefs().includes("/achievements")).toBe(Boolean(p.ended || p.lecturesOnly));
  });
  it("the assignments slot sits under what is next and replaces the small tile", () => {
    const tasksRow = { kind: "tasks" as const, title: "Tasks", meta: "Next due 27 Dec", href: "/assignments" };
    const { unmount } = render(<HomeBlocks {...base} tasksRow={tasksRow} />);
    expect(hrefs()).toContain("/assignments");
    unmount();
    render(<HomeBlocks {...base} tasksRow={tasksRow} assignments={<p>Slot</p>} />);
    expect(hrefs()).not.toContain("/assignments");
    expect(screen.getByRole("list", { name: "Next" }).compareDocumentPosition(screen.getByText("Slot")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("one tile alone is a row, not a wide empty box; beside another it stays a tile", () => {
    const tasksRow = { kind: "tasks", title: "Tasks", meta: "Next due 27 Dec", href: "/assignments" } as unknown as HomeBlocksProps["tasksRow"];
    const { rerender } = render(<HomeBlocks {...base} clinic={null} tasksRow={tasksRow} />);
    expect(screen.queryByRole("list", { name: "More for today" })).toBeNull();
    expect(screen.getByRole("link", { name: /Tasks/ })).toHaveAttribute("href", "/assignments");
    rerender(<HomeBlocks {...base} clinic={null} lecturesOnly tasksRow={tasksRow} />);
    expect(screen.getByRole("list", { name: "More for today" }).children).toHaveLength(2);
  });
  it("a clinic that did not load says so", () => {
    render(<HomeBlocks {...base} clinic="failed" />);
    expect(screen.getByRole("link", { name: /Did not load/ })).toBeInTheDocument();
  });
  it("a day that is today is the one big tile; otherwise the two dates stand side by side", () => {
    const size = (name: RegExp) => screen.getByRole("link", { name }).closest("li")!.getAttribute("data-size");
    const { unmount } = render(<HomeBlocks {...base} />);
    expect([size(/Next OPD/), size(/Next class/)]).toEqual(["1", "1"]);
    unmount();
    const opd = { ...(clinic.opd as object), big: "Today", now: true } as typeof clinic.opd;
    render(<HomeBlocks {...base} clinic={{ ...clinic, opd }} />);
    expect([size(/Next OPD/), size(/Next class/)]).toEqual(["2", "1"]);
    expect(halves() % 2).toBe(0);
  });
  it("the class being scanned is not named a second time", () => {
    const nextClass = { ...clinic.nextClass!, big: "Today", now: true };
    render(<HomeBlocks {...base} clinic={{ ...clinic, nextClass, scan: { title: "Class 9", open: true, out: false } }} />);
    expect(screen.queryByRole("link", { name: /Next class/ })).toBeNull();
    expect(halves() % 2).toBe(0);
  });
});
