import { describe, expect, it } from "vitest";
import { MODULES } from "./index";
import { oldPartStarts, splitCriteria, splitSection, type Chunk } from "./chunk";
import { parseModule } from "./parse";
import type { Block } from "./types";

const section = (body: string) => parseModule(`# Part A\n## 1.1 One\n${body}`)[0];
const words = (n: number, w = "word") => Array.from({ length: n }, () => w).join(" ");
const shows = (bs: readonly Block[], view: string): boolean => bs.some((b) => (b.t === "h3" ? false : b.t === "view" ? b.view === view && shows(b.blocks, view) : b.t === "box" ? shows(b.blocks, view) : true));
const all = MODULES.flatMap((m) => m.sections.filter((s) => !s.isTest).map((s) => ({ at: `${m.id}/${s.id}`, s, out: splitSection(s) })));

describe("parts of a section", () => {
  it("every part of the course has something to read in both views", () => {
    for (const { at, out } of all) out.chunks.forEach((c, i) => {
      expect(shows(c.blocks, "student"), `${at} part ${i + 1} student`).toBe(true);
      expect(shows(c.blocks, "clinician"), `${at} part ${i + 1} clinician`).toBe(true);
    });
  });

  it("no text is lost or moved: the blocks come out in the order they were written", () => {
    // Words only: headings are lifted into names, criteria are laid out by letter.
    const flat = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(flat).join("") : v && typeof v === "object" ? Object.entries(v).map(([k, x]) => (["t", "kind", "look", "view", "level"].includes(k) ? "" : flat(x))).join("") : "");
    const bare = (s: string) => s.replace(/\[(core|extra)\]/g, "").replace(/[\s*]/g, "");
    const named = (c: Chunk) => (c.quiet ? "" : c.title);
    for (const { at, s, out } of all) {
      const before = bare(flat(s.blocks.filter((b) => !["recall", "viva", "mcq"].includes(b.t))));
      const after = bare(out.chunks.map((c) => named(c) + flat(c.blocks)).join(""));
      // A lifted box title keeps its place (it was the first words of that part).
      expect(after.length, at).toBe(before.length);
      expect([...after].sort().join(""), at).toBe([...before].sort().join(""));
    }
  });

  it("each part has one heading, printed once, and at most one activity of its own", () => {
    for (const { at, out } of all) out.chunks.forEach((c, i) => {
      expect(c.title, at).toBeTruthy();
      expect(c.title, at).not.toMatch(/\*\*|\[(core|extra)\]/);
      const first = c.blocks[0];
      if (!c.quiet && first.t === "h3") expect(first.text, `${at} part ${i + 1}`).not.toBe(c.title);
      expect(c.blocks.filter((b) => b.t === "widget").length, `${at} part ${i + 1}`).toBeLessThanOrEqual(1);
    });
  });

  it("text for one view joins the part before it, with its heading", () => {
    const out = splitSection(section(`${words(120)}\n\n### For the ward\n:::clinician\n${words(150)}\n:::\n### Next idea\n${words(80)}`));
    expect(out.chunks.map((c) => c.title)).toEqual(["One", "Next idea"]);
    const view = out.chunks[0].blocks[1];
    expect(view.t === "view" && view.blocks[0]).toEqual({ t: "h3", text: "For the ward" });
  });

  it("a part that carries on is named after its own box, and says which heading it is under", () => {
    const out = splitSection(section(`### The signs\n${words(150)}\n\n:::example Panic or heart attack?\n${words(90)}\n:::`));
    expect(out.chunks[1]).toMatchObject({ title: "Panic or heart attack?", under: "The signs" });
    expect(out.chunks[1].blocks[0]).toMatchObject({ t: "box", title: undefined });
    const plain = splitSection(section(`### The signs\n${words(150)}\n\n${words(90)}`));
    expect(plain.chunks[1]).toMatchObject({ title: "The signs, continued", under: "The signs", quiet: true });
  });

  it("a line that introduces the next block goes with it", () => {
    const out = splitSection(section(`${words(180)}\n\nThree signs matter most:\n\n- ${words(60)}`));
    expect(out.chunks[1].blocks.map((b) => b.t)).toEqual(["p", "ul"]);
  });

  it("criteria run into one paragraph become one line for each letter", () => {
    expect(splitCriteria("A. Fear of **crowds**. B. For 6 months. C. Not due to vitamin D. deficiency.")).toEqual(["**A.** Fear of **crowds**.", "**B.** For 6 months.", "**C.** Not due to vitamin D. deficiency."]);
    expect(splitCriteria("A. Beck wrote this.")).toBeNull();
    expect(splitCriteria("Vitamin B. helps.")).toBeNull();
  });
});

describe("places saved before the parts changed", () => {
  it("open on the part that now holds the text they were on", () => {
    let places = 0;
    for (const { at, s, out } of all) {
      const reading = s.blocks.filter((b) => b.t !== "recall" && b.t !== "viva" && b.t !== "mcq");
      const starts = oldPartStarts(reading);
      expect(out.oldParts.length, at).toBe(starts.length);
      starts.forEach((start, i) => {
        // The first thing that old part showed under its heading.
        const b = reading[start].t === "h3" && reading[start + 1] ? reading[start + 1] : reading[start];
        const probe = JSON.stringify(b.t === "p" ? b.text.replace(/[\s*]/g, "").slice(0, 60) : b.t === "ul" || b.t === "ol" ? b.items[0].text : b.t === "table" ? b.rows[0] : b.t === "widget" ? b.data : b.t === "qa" ? b.q : b.t === "view" || b.t === "box" ? firstText(b.blocks) : b.t === "h3" ? "" : "");
        const now = JSON.stringify(out.chunks[out.oldParts[i]]);
        const found = b.t === "p" ? now.replace(/[\s*]/g, "").includes(probe.slice(1, -1)) : now.includes(probe.slice(1, -1));
        expect(found, `${at} old part ${i + 1} opens on ${out.oldParts[i] + 1}`).toBe(true);
        places++;
      });
      // Going forward never sends anyone back.
      expect([...out.oldParts].sort((a, b) => a - b), at).toEqual(out.oldParts);
    }
    expect(places).toBeGreaterThan(5000);
  });
});

function firstText(bs: readonly Block[]): string {
  const b = bs[0];
  return !b ? "" : b.t === "p" && !/^A\. /.test(b.text) ? b.text : b.t === "view" || b.t === "box" ? firstText(b.blocks) : "";
}
