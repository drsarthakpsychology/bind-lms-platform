import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Round 7: the colours that were written by hand in seven screens now come
 * from the tokens in globals.css. This holds the new tokens to WCAG AA on the
 * surfaces they sit on, in light, dark and colour-blind mode, and keeps the
 * screens free of hand-written colours.
 */
const root = join(__dirname, "..", "..", "..");
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");

function block(selector: string): string {
  const i = css.indexOf(`\n${selector} {`);
  if (i < 0) throw new Error("no block " + selector);
  return css.slice(i, css.indexOf("\n}", i));
}
function token(selector: string, name: string): string {
  const m = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(block(selector));
  if (!m) throw new Error(`no --${name} in ${selector}`);
  return m[1];
}
function contrast(a: string, b: string) {
  const lum = (h: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

describe("round 7 colour tokens", () => {
  it("status dots read at 3:1 or more on every surface they sit on", () => {
    const looks = [
      { ok: token(":root", "status-ok"), warn: token(":root", "status-warn"), on: ["card", "background", "accent"].map((n) => token(":root", n)) },
      { ok: token(".dark", "status-ok"), warn: token(".dark", "status-warn"), on: ["card", "background", "accent", "popover"].map((n) => token(".dark", n)) },
      { ok: token('html[data-cvd="on"]', "status-ok"), warn: token(":root", "status-warn"), on: ["card", "background", "accent"].map((n) => token(":root", n)) },
      { ok: token('html[data-cvd="on"].dark', "status-ok"), warn: token(".dark", "status-warn"), on: ["card", "background", "accent", "popover"].map((n) => token(".dark", n)) },
    ];
    for (const l of looks) {
      for (const surface of l.on) {
        expect(contrast(l.ok, surface)).toBeGreaterThanOrEqual(3);
        expect(contrast(l.warn, surface)).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("a lecture tile's lime number reads on the screen ink, and a chosen chip reads in both themes", () => {
    expect(contrast(token(":root", "primary"), token(":root", "screen"))).toBeGreaterThanOrEqual(7);
    // Chosen chip: bg-foreground with text-primary (light) and text-primary-foreground (dark).
    expect(contrast(token(":root", "primary"), token(":root", "foreground"))).toBeGreaterThanOrEqual(7);
    expect(contrast(token(".dark", "primary-foreground"), token(".dark", "foreground"))).toBeGreaterThanOrEqual(7);
  });

  it("the tokens are wired into Tailwind", () => {
    for (const n of ["status-ok", "status-warn", "screen"]) expect(css).toContain(`--color-${n}: var(--${n});`);
  });

  it("the screens hold no colour written by hand", () => {
    const files = [
      "src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/page.tsx",
      "src/components/course/lesson-thumb.tsx",
      "src/components/course/course-library.tsx",
      "src/components/clinic/sessions.tsx",
      "src/app/(dashboard)/admin/people/people-view.tsx",
      "src/app/(dashboard)/admin/submissions/submission-review-row.tsx",
      "src/app/(dashboard)/me/me-view.tsx",
      "src/components/ds/loading.tsx",
    ];
    const hand = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|\b(?:bg|text|border|ring|fill|stroke)-(?:white|black)\b/g;
    for (const f of files) {
      const code = readFileSync(join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/[^\n]*/gm, "");
      expect({ f, found: code.match(hand) }).toEqual({ f, found: null });
    }
  });

  it("the email composer keeps the sent email's colours in one named place and nowhere else", () => {
    const code = readFileSync(join(root, "src/app/(dashboard)/admin/emails/compose-tab.tsx"), "utf8");
    const i = code.indexOf("const EMAIL = ");
    expect(i).toBeGreaterThan(0);
    const line = code.slice(i, code.indexOf("\n", i));
    expect(code.replace(line, "").replace(/\/\*[\s\S]*?\*\//g, "").match(/#[0-9a-fA-F]{3,8}\b|bg-\[#/g)).toBeNull();
    // Ink on the email's paper.
    expect(contrast("#1a1a1a", "#FFF9F0")).toBeGreaterThanOrEqual(7);
  });
});
