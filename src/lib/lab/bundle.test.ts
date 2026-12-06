import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { LAB_SOURCES } from "./sources";

/**
 * The Lab's sources, review notes and textbook references (src/lib/lab/sources.ts)
 * are for admins. Nothing the student's browser downloads may reach that file:
 * every "use client" file under the Lab, the Lab pages' client parts and the
 * shared light lists are walked, following run-time imports. Type-only
 * imports are erased and do not count; a "use server" file is a boundary (the
 * browser gets a reference, not its code).
 */

const SRC = path.resolve(__dirname, "../..");
const SOURCES = /\/lib\/lab\/sources(\.ts)?$/;

function files(dir: string): string[] {
  const out: string[] = [];
  for (const n of readdirSync(dir)) {
    const f = path.join(dir, n);
    if (statSync(f).isDirectory()) out.push(...files(f));
    else if (/\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n)) out.push(f);
  }
  return out;
}

function resolve(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec);
  else return null;
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const f = base + ext;
    if (existsSync(f) && statSync(f).isFile() && /\.tsx?$/.test(f)) return f;
  }
  return null;
}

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

const head = (file: string) => readFileSync(file, "utf8").slice(0, 400);
const isServerActions = (file: string) => /^\s*["']use server["']/m.test(head(file));
const isClient = (file: string) => /^\s*["']use client["']/m.test(head(file));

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

const norm = (f: string) => f.split(path.sep).join("/");

describe("Lab: sources and review notes stay off the student's device", () => {
  const entries = [
    ...files(path.join(SRC, "components/lab")).filter(isClient),
    path.join(SRC, "lib/lab/entry-light.ts"),
    path.join(SRC, "lib/lab/experiments.ts"),
    path.join(SRC, "lib/lab/experiments2.ts"),
    path.join(SRC, "lib/lab/experiments3.ts"),
  ].filter((f) => existsSync(f));

  it("finds the client files to walk", () => {
    expect(entries.length).toBeGreaterThan(10);
    expect(entries.map((f) => path.basename(f))).toEqual(expect.arrayContaining(["lab-home.tsx", "thinking.tsx", "experiment-view.tsx", "entry-light.ts"]));
  });

  it.each(entries.map((f) => [path.relative(SRC, f), f]))("%s cannot reach the sources file", (_, entry) => {
    const hits = [...reach(entry)].filter(([f]) => SOURCES.test(norm(f).replace(/\.tsx?$/, "")));
    expect(hits.map(([, chain]) => chain.map((f) => path.relative(SRC, f)).join(" -> "))).toEqual([]);
  });

  it("the sources file is marked server-only", () => {
    expect(readFileSync(path.join(SRC, "lib/lab/sources.ts"), "utf8")).toMatch(/^import "server-only";/m);
  });

  it("the walk does see the sources file from a server page", () => {
    const page = path.join(SRC, "app/(dashboard)/games/lab/[id]/page.tsx");
    expect([...reach(page).keys()].some((f) => SOURCES.test(norm(f).replace(/\.tsx?$/, "")))).toBe(true);
  });

  it("no experiment list carries sources or review notes", () => {
    for (const f of ["experiments.ts", "experiments2.ts", "experiments3.ts"]) {
      const text = readFileSync(path.join(SRC, "lib/lab", f), "utf8");
      // The first study and the first review note of every experiment are in the server-only file, not here.
      for (const s of Object.values(LAB_SOURCES)) {
        expect(text, f).not.toContain(s.refs[0]);
        if (s.review[0]) expect(text, f).not.toContain(s.review[0]);
      }
    }
  });
});
