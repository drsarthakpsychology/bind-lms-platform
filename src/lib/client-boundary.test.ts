import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

/**
 * A server page cannot call a plain function that lives in a "use client" file:
 * the page loads, then fails with "Attempted to call x() from the server".
 * Unit tests do not see this (they import the function directly), so it reached
 * the live site twice (the course editor and the Clinic overview, Dec 2026).
 *
 * This test reads every server file under src/app and fails when it imports a
 * lower-case value (a helper, not a component or a hook) from a "use client"
 * file. Move such a helper to a plain file both sides can import.
 */

const ROOT = join(process.cwd(), "src");
const APP = join(ROOT, "app");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name) && !/\.test\./.test(name)) out.push(p);
  }
  return out;
}

const clientCache = new Map<string, boolean>();
function isClient(file: string): boolean {
  let v = clientCache.get(file);
  if (v === undefined) {
    const head = readFileSync(file, "utf8").slice(0, 400);
    v = /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*["']use client["']/.test(head);
    clientCache.set(file, v);
  }
  return v;
}

function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? join(ROOT, spec.slice(2)) : spec.startsWith(".") ? normalize(join(dirname(from), spec)) : null;
  if (!base) return null;
  for (const c of [`${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) if (existsSync(c)) return c;
  return null;
}

const IMPORT = /import\s+(type\s+)?\{([^}]*)\}\s+from\s+["']([^"']+)["']/g;

/** Lower-case values a server file under src/app imports from a "use client" file. */
export function serverCallsIntoClient(): string[] {
  const hits: string[] = [];
  for (const file of walk(APP)) {
    if (isClient(file)) continue;
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(IMPORT)) {
      if (m[1]) continue;
      const target = resolve(file, m[3]);
      if (!target || !isClient(target)) continue;
      for (const raw of m[2].split(",")) {
        const name = raw.trim();
        if (!name || name.startsWith("type ")) continue;
        const local = name.split(" as ").pop()!.trim();
        // Components (Upper case) and hooks are fine to import; a server file only renders or passes them.
        if (/^[a-z]/.test(local) && !/^use[A-Z]/.test(local)) hits.push(`${file.slice(ROOT.length + 1)} imports ${local} from ${target.slice(ROOT.length + 1)}`);
      }
    }
  }
  return hits;
}

describe("server pages never call helpers that live in use client files", () => {
  it("finds none under src/app", () => {
    expect(serverCallsIntoClient()).toEqual([]);
  });
});
