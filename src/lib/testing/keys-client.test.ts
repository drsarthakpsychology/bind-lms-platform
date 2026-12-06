/**
 * Guard: the Testing Lab's keys never reach browser code.
 *
 * Every "use client" file is walked through its static and dynamic imports
 * (type-only imports are erased; a "use server" file is a boundary, since
 * the browser only gets a reference to it). No chain may reach the content
 * (tools/*), the scorer, the rubric or the split, which hold or build the
 * answer keys, the reasons and the model paragraphs.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const SRC = path.resolve(import.meta.dirname, "../..");
const FORBIDDEN = /^lib\/testing\/(tools\/[a-z0-9-]+|score|rubric|split|server)\.ts$/;
const EXT = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

function resolve(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec);
  else return null;
  for (const e of EXT) {
    const f = base + e;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

const directive = (src: string, d: string) => new RegExp(`^(\\s*(//[^\\n]*\\n|/\\*[\\s\\S]*?\\*/))*\\s*["']${d}["']`).test(src);

function valueImports(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/(?:^|\n)\s*(import|export)\s+([^;]*?)\s*from\s*["']([^"']+)["']/g)) {
    const clause = m[2].trim();
    if (/^type\b/.test(clause)) continue;
    const braces = clause.match(/^\{([\s\S]*)\}$/);
    if (braces) {
      const names = braces[1].split(",").map((x) => x.trim()).filter(Boolean);
      if (names.length && names.every((n) => /^type\s/.test(n))) continue;
    }
    out.push(m[3]);
  }
  for (const m of src.matchAll(/(?:^|\n)\s*import\s*["']([^"']+)["']/g)) out.push(m[1]);
  for (const m of src.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) out.push(m[1]);
  return out;
}

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) out.push(f);
  }
  return out;
}

const rel = (f: string) => path.relative(SRC, f).split(path.sep).join("/");

function leak(entry: string, cache: Map<string, string>): string[] | null {
  const seen = new Set<string>();
  const stack: { file: string; chain: string[] }[] = [{ file: entry, chain: [rel(entry)] }];
  while (stack.length) {
    const { file, chain } = stack.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    if (FORBIDDEN.test(rel(file))) return chain;
    let src = cache.get(file);
    if (src === undefined) {
      src = fs.readFileSync(file, "utf8");
      cache.set(file, src);
    }
    if (file !== entry && directive(src, "use server")) continue;
    for (const spec of valueImports(src)) {
      const to = resolve(file, spec);
      if (to && !seen.has(to)) stack.push({ file: to, chain: [...chain, rel(to)] });
    }
  }
  return null;
}

describe("Testing Lab keys stay out of browser code", () => {
  const files = walk(SRC);
  const cache = new Map<string, string>();
  const clients = files.filter((f) => directive(fs.readFileSync(f, "utf8"), "use client"));

  it("finds the lab's browser files and its key modules", () => {
    for (const f of ["components/testing/testing-tool.tsx", "components/testing/administer.tsx", "components/testing/protocol-scorer.tsx", "components/testing/norms-table.tsx", "components/testing/report-writer.tsx"])
      expect(clients.map(rel), f).toContain(f);
    expect(files.filter((f) => FORBIDDEN.test(rel(f))).length).toBeGreaterThanOrEqual(10);
  });

  it("the walk follows imports (the server actions reach the content)", () => {
    expect(leak(path.join(SRC, "app/(dashboard)/practice/testing/actions.ts"), cache)).not.toBeNull();
    expect(leak(path.join(SRC, "app/(dashboard)/practice/testing/[id]/page.tsx"), cache)).not.toBeNull();
  });

  it("no 'use client' file imports a Testing Lab key", () => {
    const bad = clients.map((f) => leak(f, cache)).filter((c): c is string[] => !!c);
    expect(bad.map((c) => c.join(" -> "))).toEqual([]);
  });
});
