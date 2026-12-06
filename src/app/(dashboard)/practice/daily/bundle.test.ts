import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * The daily case investigation ships no case data to the browser: nothing
 * the page's client components load at run time may reach the case files,
 * the work-ups or the ideal paths (they hold every answer, yield, key and
 * consultant's path). Type-only imports are erased and do not count; a
 * "use server" file is a boundary (the browser gets a reference, not its code).
 */

const SRC = path.resolve(__dirname, "../../../..");
const ENTRIES = ["daily-game.tsx", "workup-board.tsx", "investigate-picker.tsx"].map((f) => path.join(__dirname, f)).filter((f) => existsSync(f));
const DATA = [/\/lib\/games\/daily\/cases(\.ts|-)/, /\/lib\/games\/daily\/workup\/cases\//, /\/lib\/games\/daily\/workup\/ideal\//, /\/lib\/games\/daily\/workup\/investigate\.ts$/];

function resolve(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec);
  else return null; // a package
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const f = base + ext;
    if (existsSync(f) && /\.tsx?$/.test(f)) return f;
  }
  return null; // css modules, json and the like
}

/** The modules this file loads at run time. */
function runtimeImports(file: string): string[] {
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: string[] = [];
  const visit = (n: ts.Node) => {
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const c = n.importClause;
      const typeOnly = c?.isTypeOnly || (c && !c.name && c.namedBindings && ts.isNamedImports(c.namedBindings) && c.namedBindings.elements.length > 0 && c.namedBindings.elements.every((e) => e.isTypeOnly));
      if (!typeOnly) out.push(n.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(n) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) {
      const typeOnly = n.isTypeOnly || (n.exportClause && ts.isNamedExports(n.exportClause) && n.exportClause.elements.every((e) => e.isTypeOnly));
      if (!typeOnly) out.push(n.moduleSpecifier.text);
    } else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteral(n.arguments[0])) {
      out.push(n.arguments[0].text);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

function isServerActions(file: string): boolean {
  return /^\s*["']use server["']/.test(readFileSync(file, "utf8"));
}

/** Every reachable module, with the chain that reached it. */
function reach(entry: string): Map<string, string[]> {
  const seen = new Map<string, string[]>([[entry, [entry]]]);
  const queue = [entry];
  while (queue.length) {
    const f = queue.shift()!;
    if (f !== entry && isServerActions(f)) continue;
    for (const spec of runtimeImports(f)) {
      const g = resolve(f, spec);
      if (!g || seen.has(g)) continue;
      seen.set(g, [...seen.get(f)!, g]);
      queue.push(g);
    }
  }
  return seen;
}

describe("Daily case: no case data in the browser", () => {
  it.each(ENTRIES.map((f) => [path.basename(f), f]))("%s loads no case data at run time", (_, entry) => {
    const hits = [...reach(entry)].filter(([f]) => DATA.some((re) => re.test(f.split(path.sep).join("/"))));
    expect(hits.map(([, chain]) => chain.map((f) => path.relative(SRC, f)).join(" -> "))).toEqual([]);
  });

  it("the check does catch a runtime import of the data", () => {
    // The server actions load the data on purpose: the walk must see it.
    const files = [...reach(path.join(__dirname, "actions.ts")).keys()].map((f) => f.split(path.sep).join("/"));
    expect(files.some((f) => /\/lib\/games\/daily\/workup\/ideal\//.test(f))).toBe(true);
  });
});
