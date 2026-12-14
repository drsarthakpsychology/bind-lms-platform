// @vitest-environment jsdom
import { act, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Card, Hero, PageFrame, Row, RowList, Section, Stat, Tint } from "./index";
import { SheetRow } from "./sheet";
import { CountUp, MOMENT, Moment, momentStyle, PageMotion, SuccessMark } from "./motion";
import { FILL, ProgressLine, StatItem, fillTo } from "./parts";
import { FormPendingButton, PendingRing, SAVE_FAILED, SaveButton, SaveError, SavedMark, useSaveState } from "./save";

describe("ds parts", () => {
  it("PageFrame gives the screen its one H1", () => {
    render(<PageFrame title="Learn">x</PageFrame>);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("Section is a labelled region with no border or background", () => {
    const { container } = render(
      <Section id="up" title="Up next">
        <p>body</p>
      </Section>,
    );
    expect(screen.getByRole("region", { name: "Up next" })).toBeInTheDocument();
    const cls = container.querySelector("section")!.className;
    expect(cls).not.toMatch(/border|bg-|shadow/);
  });

  it("Row links fill the row, wrap long titles and stay 56px tall", () => {
    render(
      <RowList label="Menu">
        <Row href="/progress" title="A very long row title that must wrap rather than be cut off" meta="Quiet line" />
        <Row title="Static" trailing="3" />
      </RowList>,
    );
    const link = screen.getByRole("link", { name: /very long row title/ });
    expect(link).toHaveAttribute("href", "/progress");
    expect(link.className).toContain("min-h-14");
    expect(link.innerHTML).not.toMatch(/truncate|line-clamp/);
    expect(screen.getByRole("list", { name: "Menu" }).children).toHaveLength(2);
  });

  it("Card is a thin outline with no shadow; Tint has no border", () => {
    const { container } = render(
      <>
        <Card>c</Card>
        <Tint>t</Tint>
      </>,
    );
    const [card, tint] = [...container.children] as HTMLElement[];
    expect(card.className).toContain("border-[1.5px]");
    expect(card.className).not.toMatch(/shadow/);
    expect(tint.className).not.toMatch(/border/);
  });

  it("Hero has one action, a progress bar when given, and lime only on the button and bar", () => {
    render(<Hero title="Mood and affect" progress={40} progressLabel="Lecture watched" action={{ href: "/x", label: "Resume" }} />);
    expect(screen.getByRole("link", { name: "Resume" }).className).toContain("bg-primary");
    expect(screen.getByRole("progressbar", { name: "Lecture watched" })).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByRole("region", { name: "Continue" }).className).not.toMatch(/bg-primary|border/);
  });

  it("Hero without progress shows no bar", () => {
    render(<Hero title="Start" action={{ href: "/x", label: "Start" }} />);
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("Stat shows value and label", () => {
    render(<Stat value="12" label="day streak" />);
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("day streak")).toBeInTheDocument();
  });

  it("SheetRow opens its sheet", () => {
    render(
      <SheetRow label="Today's quests" title="Today" trigger={<span>Today</span>}>
        <p>Quest list</p>
      </SheetRow>,
    );
    const btn = screen.getByRole("button", { name: "Today's quests" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(btn);
    expect(screen.getByText("Quest list")).toBeInTheDocument();
  });

  it("CountUp keeps the real number in the page and counts over it", () => {
    const { container } = render(<CountUp value={42} />);
    expect(screen.getByText("42")).toHaveClass("ds-count-real");
    const n = container.querySelector("[data-ds-count]") as HTMLElement;
    expect(n.style.getPropertyValue("--ds-to")).toBe("42");
    expect(container.textContent).toBe("42");
  });

  it("CountUp counts a percentage and leaves other values alone", () => {
    const { container, rerender } = render(<CountUp value="72%" />);
    expect(container.textContent).toBe("72%");
    expect(container.querySelector("[data-ds-count]")).not.toBeNull();
    for (const v of [0, "3/5", "1.5", 12345, "07"]) {
      rerender(<CountUp value={v} />);
      expect(container.querySelector("[data-ds-count]")).toBeNull();
      expect(container.textContent).toBe(String(v));
    }
  });

  it("StatItem and Stat count their numbers up", () => {
    const { container } = render(<StatItem value={7} sub="of 9" label="Tests passed" />);
    expect(container.querySelector("dd [data-ds-count]")).not.toBeNull();
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("PageMotion renders the page where View Transitions are missing", () => {
    render(<PageMotion><p>page</p></PageMotion>);
    expect(screen.getByText("page")).toBeInTheDocument();
  });

  it("rows, progress and the mark carry the motion hooks", () => {
    const { container } = render(
      <>
        <RowList label="L"><Row href="/a" title="A" /></RowList>
        <Hero title="T" progress={30} action={{ href: "/x", label: "Go" }} />
        <SuccessMark />
      </>,
    );
    expect(screen.getByRole("list", { name: "L" })).toHaveAttribute("data-ds-list");
    expect(screen.getByRole("link", { name: "A" }).className).toContain("ds-press");
    expect(container.querySelector(".ds-fill")).not.toBeNull();
    expect(container.querySelector(".ds-success-mark")).toHaveAttribute("aria-hidden", "true");
  });

  it("Moment carries its class and knobs, and the content is in the page at once", () => {
    const { container } = render(<Moment kind="stamp" i={2} delayMs={80} tiltDeg={-6}>Passed</Moment>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain(MOMENT.stamp);
    expect(el.style.getPropertyValue("--ds-i")).toBe("2");
    expect(el.style.getPropertyValue("--ds-moment-delay")).toBe("80ms");
    expect(el.style.getPropertyValue("--ds-stamp-tilt")).toBe("-6deg");
    expect(screen.getByText("Passed")).toBeVisible();
  });

  it("momentStyle keeps a group small and sets nothing it was not given", () => {
    expect(momentStyle()).toEqual({});
    expect(momentStyle({ i: 40 })).toEqual({ "--ds-i": 8 });
  });
});

describe("save feedback", () => {
  afterEach(() => vi.useRealTimers());

  function Harness({ save }: { save: () => Promise<unknown> }) {
    const st = useSaveState();
    return (
      <div>
        <SaveButton status={st.status} onClick={() => void st.run(save)}>
          Send request
        </SaveButton>
        <SaveError message={st.error} />
      </div>
    );
  }

  it("answers on the tap, shows the ring only after 400ms, then Saved for 1.6s, then the label again", async () => {
    vi.useFakeTimers();
    let done!: (v: unknown) => void;
    const save = vi.fn(() => new Promise((r) => (done = r)));
    render(<Harness save={save} />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(button).toHaveAttribute("data-save-status", "pending");
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector("[data-pending-ring]")).toBeNull();
    act(() => vi.advanceTimersByTime(400));
    expect(button).toHaveAttribute("data-save-status", "slow");
    expect(button.querySelector("[data-pending-ring]")).not.toBeNull();
    // A second tap while it waits is answered but not sent twice.
    fireEvent.click(button);
    expect(save).toHaveBeenCalledTimes(1);
    await act(async () => done({ ok: true }));
    expect(button).toHaveAttribute("data-save-status", "saved");
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    act(() => vi.advanceTimersByTime(1600));
    expect(button).toHaveAttribute("data-save-status", "idle");
  });

  it("the label and Saved share one cell, so the width never changes", () => {
    render(<SaveButton status="idle">Save</SaveButton>);
    const cells = screen.getByRole("button").querySelectorAll(".col-start-1.row-start-1");
    expect(cells).toHaveLength(2);
    expect(cells[1]).toHaveTextContent("Saved");
    expect(cells[1].className).toContain("invisible");
  });

  it.each([
    ["a server answer with an error", async () => ({ error: "You have used all your leave days" }), "You have used all your leave days"],
    ["ok: false", async () => ({ ok: false }), SAVE_FAILED],
    ["a thrown error", async () => Promise.reject(new Error("offline")), SAVE_FAILED],
  ])("a failure (%s) goes back to the label and says why in words", async (_n, save, words) => {
    render(<Harness save={save} />);
    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(screen.getByRole("button")).toHaveAttribute("data-save-status", "error");
    expect(screen.getByRole("alert")).toHaveTextContent(words);
    expect(screen.getByRole("button")).toHaveTextContent("Send request");
  });

  it("SavedMark is the tick and the word; PendingRing is decoration that waits before it shows", () => {
    render(<SavedMark />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    const { container } = render(<PendingRing delayMs={600} />);
    const ring = container.querySelector("[data-pending-ring]") as HTMLElement;
    expect(ring).toHaveAttribute("aria-hidden", "true");
    expect(ring.className).toContain("ds-pending-ring");
    expect(ring.style.getPropertyValue("--ds-ring-wait")).toBe("600ms");
  });

  it("a server-action form button turns busy on the tap, keeps its words, and will not send twice", async () => {
    let calls = 0;
    const action = () => {
      calls += 1;
      return new Promise<void>(() => {});
    };
    render(
      <form action={action}>
        <FormPendingButton pendingLabel="Marking all read">Mark all read</FormPendingButton>
      </form>,
    );
    const button = screen.getByRole("button", { name: /Mark all read/ });
    expect(button).not.toHaveAttribute("aria-busy");
    await act(async () => fireEvent.click(button));
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Mark all read");
    expect(button.querySelector("[data-pending-ring]")).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Marking all read");
    await act(async () => fireEvent.click(button));
    expect(calls).toBe(1);
  });
});

describe("ProgressLine", () => {
  it("fills with scaleX, never width, in every size and tone", () => {
    const { container } = render(
      <>
        <ProgressLine pct={40} label="Done" />
        <ProgressLine pct={40} label="Time used" size="lg" tone="brand" framed kind="meter" value={4} max={10} valueText="4 of 10 minutes" />
        <ProgressLine pct={40} />
      </>,
    );
    const bars = container.querySelectorAll("[data-progress-line]");
    for (const b of bars) expect((b.firstElementChild as HTMLElement).style.transform).toBe("scaleX(0.4)");
    expect(container.innerHTML).not.toMatch(/width:/);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "4");
    expect(meter).toHaveAttribute("aria-valuemax", "10");
    expect(meter.className).toMatch(/border-2/);
    expect(bars[2]).toHaveAttribute("aria-hidden", "true");
  });
});

describe("hand-built bars (FILL, fillTo)", () => {
  it("move with transform at the shared fill pace, never width, and clamp to the track", () => {
    expect(FILL).toMatch(/transition-transform/);
    expect(FILL).toMatch(/--ds-fill/);
    expect(FILL).toMatch(/motion-reduce:transition-none/);
    expect(FILL).not.toMatch(/width/);
    expect(fillTo(40)).toEqual({ transform: "translateX(-60.00%)" });
    expect(fillTo(140)).toEqual({ transform: "translateX(0.00%)" });
    expect(fillTo(-5)).toEqual({ transform: "translateX(-100.00%)" });
    expect(fillTo(Number.NaN)).toEqual({ transform: "translateX(-100.00%)" });
  });
});
