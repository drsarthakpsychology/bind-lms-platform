// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AttendanceFigures } from "@/components/clinic/attendance-view";
import { OpdPlanColumns } from "@/components/clinic/opd-plan-columns";
import { badgeCols } from "./achievements/achievements-v2";

vi.mock("server-only", () => ({}));

const css = readFileSync(join(__dirname, "../globals.css"), "utf8");
const rule = (sel: string) => {
  const i = css.indexOf(`\n${sel} {`);
  return css.slice(i, css.indexOf("}", i));
};

describe("even rows, no holes", () => {
  it("a tile reads from the top: nothing is pushed to its foot", () => {
    expect(rule(".ds-tile")).toContain("justify-content: flex-start");
    expect(rule(".ds-tile")).not.toContain("space-between");
  });

  it("a turned phone: the big number keeps its size, and the real number is seen once it has counted", () => {
    for (const line of css.split("\n").filter((l) => l.includes(".ds-big"))) expect(line).not.toMatch(/font-size:[^;]*vw/);
    expect(css).not.toMatch(/\n\.ds-count-real \{[^}]*transparent/);
    expect(rule(".ds-count::after")).toContain("opacity: 0");
  });

  it("badges: no single one in the last row where the number allows it", () => {
    for (const n of [2, 3, 4, 5, 6, 8, 9, 10, 12]) {
      const [phone, tablet, wide] = badgeCols(n).match(/\d+(?= |$)/g)!.map(Number);
      for (const c of [phone, tablet, wide]) if (n > c) expect(n % c, `${n} badges, ${c} a row`).not.toBe(1);
    }
  });

  it("five attendance numbers stand three and two on a phone, four stand two and two", () => {
    const s = { percent: 75, countedPresent: 6, counted: 8, minutes: 60, present: 5, late: 1, onLeave: 1, absent: 2, leftEarly: 0, noScanOut: 1 };
    const { container, rerender } = render(<AttendanceFigures s={s as never} />);
    expect(container.querySelector("ul")).toHaveClass("grid-cols-3");
    rerender(<AttendanceFigures s={{ ...s, noScanOut: 0 } as never} />);
    expect(container.querySelector("ul")).toHaveClass("grid-cols-2");
  });

  it("My OPD days: two columns beside a day card, one column without it, the same order read aloud", () => {
    const { container, rerender } = render(<OpdPlanColumns card={<p>card</p>} links={<p>links</p>}><p>days</p></OpdPlanColumns>);
    expect(container.textContent).toBe("carddayslinks");
    expect(container.firstElementChild!.className).toContain("lg:grid-cols-2");
    rerender(<OpdPlanColumns card={null} links={<p>links</p>}><p>days</p></OpdPlanColumns>);
    expect(container.firstElementChild!.className).not.toContain("lg:grid-cols-2");
    expect(screen.getByText("days")).toBeInTheDocument();
  });
});
