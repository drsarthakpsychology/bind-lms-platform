// @vitest-environment jsdom
/** The new design keeps every medicine, every section and its order; the frame keeps one header row. */
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { GROUPS, MEDS, medById, medIndex } from "@/lib/meds";
import { mechanismOf } from "@/lib/meds/mechanisms";
import { CLASSES, classIndex, classPage } from "@/lib/meds/classes";
import { medicineSections } from "@/lib/meds/page";
import { SECTION_ORDER } from "@/lib/meds/sections";
import { usesLine } from "@/lib/meds/uses";
import { halfLifeOf, medVisuals } from "@/lib/meds/visuals";
import { MedicinePage } from "./medicine-page";
import { MedicineClassView } from "./medicine-class";
import { MedicineLibrary } from "./medicine-library";
import { GameFrame } from "./game-frame";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push() {}, replace() {}, refresh() {} }),
  usePathname: () => "/games/blitz",
  useSearchParams: () => new URLSearchParams(),
}));

beforeAll(() => {
  window.matchMedia = window.matchMedia || ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) as unknown as MediaQueryList);
});

describe("medicine library", () => {
  it("lists every medicine with what it is for, its class and brands, and no dose; the families sit on top", () => {
    const { container } = render(<MedicineLibrary rows={medIndex()} groups={GROUPS} families={classIndex()} />);
    const links = [...container.querySelectorAll('a[href^="/practice/medicines/"]')].map((a) => a.getAttribute("href")!);
    expect(links.filter((h) => h.includes("/class/"))).toEqual(CLASSES.map((c) => `/practice/medicines/class/${c.id}`));
    expect(links.filter((h) => !h.includes("/class/"))).toEqual(MEDS.map((m) => `/practice/medicines/${m.id}`));
    for (const m of MEDS) {
      const row = container.querySelector(`a[href="/practice/medicines/${m.id}"]`)!;
      expect(row.textContent).toContain(m.name);
      expect(row.textContent).toContain(m.cls);
      expect(row.textContent).toContain(m.uses[0]);
      expect(row.textContent).not.toMatch(/\d+ mg\b/);
      for (const b of m.brands) expect(row.textContent).toContain(b);
    }
  });
});

describe("medicine page", () => {
  const show = (id: string) => {
    const med = medById(id)!;
    const sections = medicineSections(med, mechanismOf(id), medVisuals(id), halfLifeOf(id));
    return { med, sections, ...render(<MedicinePage med={med} sections={sections} related={[]} family={{ href: "/x", name: "Family" }} />) };
  };
  it("shows every section in order, danger before doses, and every line of content", () => {
    for (const { id } of MEDS) {
      const { med, sections, container, unmount } = show(id);
      const ids = [...container.querySelectorAll("[data-section]")].map((el) => el.getAttribute("data-section"));
      expect(ids, id).toEqual([...SECTION_ORDER]);
      expect([...container.querySelectorAll('nav[aria-label="On this page"] a')].map((a) => a.getAttribute("href"))).toEqual(ids.map((x) => `#${x}`));
      expect(container.querySelector('[data-danger="now"]'), id).toBeTruthy();
      const text = container.textContent ?? "";
      for (const line of [usesLine(med.uses), ...med.standout, ...med.checks, ...med.interactions, ...med.care.now, ...med.care.sameDay, ...med.care.slow, ...med.care.notice, ...med.care.tell, ...med.care.stopping, ...med.groups.map((g) => g.text), ...med.doses.flatMap((d) => [d.amount, d.student, d.clinician]), med.forms]) expect(text, `${id}: ${line}`).toContain(line);
      // The folded sections start closed.
      expect(container.querySelectorAll("details").length, id).toBe(sections.filter((s) => !s.open).length);
      expect(container.querySelectorAll("details[open]").length, id).toBe(0);
      unmount();
    }
  }, 120_000);
  it("a link to a folded section opens it", () => {
    Element.prototype.scrollIntoView = vi.fn();
    window.location.hash = "#how-it-works";
    const { container } = show("olanzapine");
    expect(container.querySelector<HTMLDetailsElement>("#how-it-works details")!.open).toBe(true);
    window.location.hash = "";
  });
});

describe("family page", () => {
  it("draws every family: danger, the table with a link to each medicine, how it works, folds", () => {
    for (const c of CLASSES) {
      const page = classPage(c.id)!;
      const { container, unmount } = render(<MedicineClassView page={page} />);
      const text = container.textContent ?? "";
      for (const line of [...c.now, ...c.sameDay, ...c.slow, ...c.notice, c.how, ...c.stopping, c.pregnancy, ...c.tests, ...c.myths.flatMap((m) => [m.myth, m.truth])]) expect(text, `${c.id}: ${line}`).toContain(line);
      for (const r of c.rows) expect(container.querySelector(`a[href="/practice/medicines/${r.id}"]`)?.textContent, r.id).toContain(r.problem);
      unmount();
    }
  });
});

describe("GameFrame", () => {
  it("puts Back, the name and How to play on one row, with the game below", () => {
    const { container } = render(
      <GameFrame title="Blitz" fallback="/games" tip={{ id: "frame-test", steps: ["Answer fast."] }}>
        <p>the game</p>
      </GameFrame>,
    );
    const head = container.querySelector("header")!;
    expect(head.querySelector("a")?.getAttribute("href")).toBe("/games");
    expect(head.querySelector("h1")?.textContent).toBe("Blitz");
    expect(screen.getByText("the game")).toBeTruthy();
    // The how-to is on the screen either as its panel (first visit) or its button.
    expect(container.querySelector('[data-tip="frame-test"]')).toBeTruthy();
  });
});
