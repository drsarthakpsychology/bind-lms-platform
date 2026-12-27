import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * Owner rule: nothing a person reads uses a dash as punctuation. The guard in
 * no-dashes-ui.test.ts covers long dashes in web code; this one also covers
 * study content and the Android app, long dashes written as escapes or HTML
 * entities, and " -- " or " - " used as a dash. It reads only text (strings
 * and JSX text), never comments or regular expressions.
 */
const ROOTS = ["src/app", "src/components", "src/lib", "src/content", "content", "apps/mobile/src", "apps/mobile/app", "public"];

const LONG = /[\u2012-\u2015]|&[mn]dash;| -- /;
/** A hyphen with a space each side between two words. Sums use it as a minus sign. */
const SPACED = /[A-Za-z,'")?] - [A-Za-z?'"(]/;
/** Sums written in words or letters: the hyphen here is a minus sign. */
const SUMS =
  /\b[A-Za-z0-9)]+ - mean\b|x - mean x|hit rate - false alarm rate|\brM?Z - rDZ\b|2rDZ - rMZ|rMZ - h²|\b[abcABC] - [abcABC2]\b|A - 2C|\(post - pre\)|\(original - relearning\)|\(Ms - Maf\)|Ms - Maf|\(H - FA\)|\(1 - r\)|trials - repeat trials|mixed blocks - pure blocks|incongruent - neutral|neutral - congruent|\) - (?=[zP]?\()/g;

/** Text that is matched against, never shown, and a book's file name. */
const ALLOWED: Record<string, RegExp> = {
  // Built code of the 3D page in one string: its minus signs are sums. Its words are checked where they are written (src).
  "apps/mobile/src/models3d/generated/page.ts": /^<!doctype html>/,
  // A style sheet: its minus signs are sums.
  "src/components/front/styles/picture-c.ts": /^\n\/\* C, the first case sheet/,
  "src/components/psychopharm/onset-timeline.tsx": /^\d\u2013\d weeks$/,
  "src/lib/knowledge/manifest.ts": /Stephen M Stahl\.pdf$/,
};

const cwd = process.cwd();
const rel = (p: string) => relative(cwd, p).split(sep).join("/");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "node_modules" || name === "__tests__") return [];
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(tsx?|json|md|txt|html|webmanifest)$/.test(name) && !/\.test\.tsx?$|\.d\.ts$/.test(name) ? [p] : [];
  });
}

/** Every piece of text in a source file: strings, template parts and JSX text. */
function textsOf(path: string, source: string): { text: string; line: number }[] {
  if (!/\.tsx?$/.test(path)) return source.split("\n").map((text, i) => ({ text, line: i + 1 }));
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, false, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: { text: string; line: number }[] = [];
  const visit = (n: ts.Node) => {
    if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n) || ts.isJsxText(n)) {
      out.push({ text: n.text, line: file.getLineAndCharacterOfPosition(n.pos).line + 1 });
    }
    ts.forEachChild(n, visit);
  };
  visit(file);
  return out;
}

function dashIn(text: string): boolean {
  return LONG.test(text) || SPACED.test(text.replace(SUMS, "0"));
}

describe("no dash used as punctuation in anything a person reads", () => {
  it("tells a dash from a minus sign", () => {
    expect(dashIn("Crossing - may be fine")).toBe(true);
    expect(dashIn("wait \u2014 then")).toBe(true);
    expect(dashIn("d = 0.80 - 0.30, x - mean x")).toBe(false);
    expect(dashIn("a well-known list\n- one\n- two")).toBe(false);
  });

  for (const root of ROOTS) {
    it(root, () => {
      const hits: string[] = [];
      for (const f of files(join(cwd, root))) {
        const source = readFileSync(f, "utf8");
        if (!/[\u2012-\u2015]|&[mn]dash;| -- | - |\\u201[2-5]/.test(source)) continue;
        const allowed = ALLOWED[rel(f)];
        for (const { text, line } of textsOf(f, source)) {
          if (allowed?.test(text) || !dashIn(text)) continue;
          hits.push(`${rel(f)}:${line}: ${text.slice(0, 120)}`);
        }
      }
      expect(hits).toEqual([]);
    }, 60_000);
  }
});
