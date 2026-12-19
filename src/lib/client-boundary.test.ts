import { afterAll, describe, expect, it } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, normalize, sep } from "node:path";

/**
 * A server file cannot use a plain value that lives in a "use client" file:
 * the page loads, then fails with "Attempted to call x() from the server".
 * Unit tests do not see this (they import the function directly), so it reached
 * the live site twice (the course editor and the Clinic overview, Dec 2026).
 *
 * This test reads all of src. It first works out which files run on the server:
 * every file under src/app without "use client", every "use server" file, the
 * proxy and instrumentation, and every plain file those import (followed until a
 * "use client" file, where the server stops). A plain file that only client
 * files import is not a server file, so it is never flagged.
 *
 * It fails when a server file takes a helper (lower-case name that is not a
 * hook) or a constant (CAPS_WITH_UNDERSCORE) from a "use client" file: by name,
 * by default import, through `import * as`, or through a plain index file that
 * passes the name on. Components (Upper case) and hooks are fine to import; a
 * server file only renders or passes them. Move such a helper to a plain file
 * both sides can import.
 */

const SRC = join(process.cwd(), "src");

type Statement = { kind: "import" | "export" | "dynamic"; typeOnly: boolean; clause: string; spec: string };
type Name = { imported: string; local: string };

const IMPORT = /(?:^|\n)[ \t]*import\s+(type\s+)?((?:[\w$]+\s*,?\s*)?(?:\{[^}]*\}|\*\s+as\s+[\w$]+)?)\s*from\s*["']([^"']+)["']/g;
const REEXPORT = /(?:^|\n)[ \t]*export\s+(type\s+)?(\*(?:\s+as\s+[\w$]+)?|\{[^}]*\})\s*from\s*["']([^"']+)["']/g;
const SIDE_EFFECT = /(?:^|\n)[ \t]*import\s*["']([^"']+)["']/g;
const DYNAMIC = /\bimport\(\s*["']([^"']+)["']\s*\)/g;

const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");

/** Names a server file must not take from a client file. */
const isPlainValue = (name: string) => (/^[a-z_$]/.test(name) && !/^use[A-Z]/.test(name)) || /^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(name);

function namesIn(clause: string): Name[] {
  const out: Name[] = [];
  const braces = /\{([^}]*)\}/.exec(clause);
  if (braces) {
    for (const raw of braces[1].split(",")) {
      const part = raw.trim();
      if (!part || part.startsWith("type ")) continue;
      const [imported, local] = part.split(/\s+as\s+/);
      out.push({ imported: imported.trim(), local: (local ?? imported).trim() });
    }
  }
  const rest = clause.replace(/\{[^}]*\}/, "");
  const star = /\*\s+as\s+([\w$]+)/.exec(rest);
  if (star) out.push({ imported: "*", local: star[1] });
  const def = /^\s*([\w$]+)/.exec(rest.replace(/\*\s+as\s+[\w$]+/, ""));
  if (def) out.push({ imported: "default", local: def[1] });
  return out;
}

/** Plain values a server file under `root` takes from a "use client" file. One line per finding. */
export function serverCallsIntoClient(root: string = SRC): string[] {
  const text = new Map<string, string>();
  const read = (file: string) => {
    let s = text.get(file);
    if (s === undefined) text.set(file, (s = stripComments(readFileSync(file, "utf8"))));
    return s;
  };

  const directives = new Map<string, string>();
  const directive = (file: string) => {
    let d = directives.get(file);
    if (d === undefined) {
      // The directive is the first statement; only comments and blank lines may come before it.
      const m = /^\s*["']use (client|server)["']/.exec(read(file));
      directives.set(file, (d = m ? m[1] : ""));
    }
    return d;
  };
  const isClient = (file: string) => directive(file) === "client";

  const resolved = new Map<string, string | null>();
  const resolve = (from: string, spec: string): string | null => {
    const base = spec.startsWith("@/") ? join(root, spec.slice(2)) : spec.startsWith(".") ? normalize(join(dirname(from), spec)) : null;
    if (!base) return null;
    let hit = resolved.get(base);
    if (hit === undefined) {
      hit = null;
      for (const c of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) {
        if (/\.tsx?$/.test(c) && existsSync(c) && statSync(c).isFile()) {
          hit = c;
          break;
        }
      }
      resolved.set(base, hit);
    }
    return hit;
  };

  const parsed = new Map<string, Statement[]>();
  const parse = (file: string): Statement[] => {
    let out = parsed.get(file);
    if (out) return out;
    out = [];
    const s = read(file);
    for (const m of s.matchAll(IMPORT)) out.push({ kind: "import", typeOnly: Boolean(m[1]), clause: m[2], spec: m[3] });
    for (const m of s.matchAll(REEXPORT)) out.push({ kind: "export", typeOnly: Boolean(m[1]), clause: m[2], spec: m[3] });
    for (const m of s.matchAll(SIDE_EFFECT)) out.push({ kind: "import", typeOnly: false, clause: "", spec: m[1] });
    for (const m of s.matchAll(DYNAMIC)) out.push({ kind: "dynamic", typeOnly: false, clause: "", spec: m[1] });
    parsed.set(file, out);
    return out;
  };

  const all: string[] = [];
  (function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.tsx?$/.test(name) && !/\.(test|spec)\.|\.d\.ts$/.test(name)) all.push(p);
    }
  })(root);

  // Which files run on the server: the entries, and every plain file they reach.
  const appDir = join(root, "app") + sep;
  const rootEntries = new Set(["proxy.ts", "middleware.ts", "instrumentation.ts"].map((n) => join(root, n)));
  const queue = all.filter((f) => !isClient(f) && (f.startsWith(appDir) || directive(f) === "server" || rootEntries.has(f)));
  const server = new Set<string>();
  while (queue.length) {
    const file = queue.pop()!;
    if (server.has(file)) continue;
    server.add(file);
    for (const st of parse(file)) {
      if (st.typeOnly) continue;
      const target = resolve(file, st.spec);
      if (target && !isClient(target) && !server.has(target)) queue.push(target);
    }
  }

  /** The file a name really lives in, following plain index files that pass it on. */
  const origin = (file: string, name: string, depth = 0): string => {
    if (isClient(file) || depth > 8) return file;
    let viaStar: string | null = null;
    for (const st of parse(file)) {
      if (st.kind !== "export" || st.typeOnly) continue;
      const target = resolve(file, st.spec);
      if (!target) continue;
      if (st.clause.trim() === "*") {
        const from = origin(target, name, depth + 1);
        const declares = new RegExp(`export\\s+(?:async\\s+)?(?:function\\*?|const|let|var|class)\\s+${name.replace(/\$/g, "\\$")}\\b|export\\s*\\{[^}]*\\b${name.replace(/\$/g, "\\$")}\\b[^}]*\\}`);
        if (declares.test(read(from))) viaStar = from;
        continue;
      }
      for (const n of namesIn(st.clause)) if (n.local === name && n.imported !== "*") return origin(target, n.imported, depth + 1);
    }
    return viaStar ?? file;
  };

  const rel = (file: string) => file.slice(root.length + 1).split(sep).join("/");
  const hits: string[] = [];
  for (const file of server) {
    for (const st of parse(file)) {
      if (st.kind !== "import" || st.typeOnly || !st.clause) continue;
      const target = resolve(file, st.spec);
      if (!target) continue;
      for (const n of namesIn(st.clause)) {
        if (n.imported === "*") {
          if (!isClient(target)) continue;
          const used = [...read(file).matchAll(new RegExp(`\\b${n.local.replace(/\$/g, "\\$")}\\.([A-Za-z_$][\\w$]*)`, "g"))].map((m) => m[1]).find(isPlainValue);
          if (used) hits.push(`${rel(file)} imports ${n.local}.${used} from ${rel(target)}`);
          continue;
        }
        const home = n.imported === "default" ? target : origin(target, n.imported);
        if (isClient(home) && isPlainValue(n.local)) hits.push(`${rel(file)} imports ${n.local} from ${rel(home)}`);
      }
    }
  }
  return hits.sort();
}

describe("server files never use helpers that live in use client files", () => {
  it("finds none anywhere in src", () => {
    expect(serverCallsIntoClient()).toEqual([]);
  });
});

/** A small made-up src tree, so the check itself is proven to catch each shape and to stay quiet on the safe ones. */
describe("the check itself", () => {
  const made: string[] = [];
  afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

  function tree(files: Record<string, string>): string {
    const root = mkdtempSync(join(tmpdir(), "client-boundary-"));
    made.push(root);
    for (const [name, body] of Object.entries(files)) {
      const p = join(root, name);
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, body);
    }
    return root;
  }

  const CLIENT = `/**\n * A long note before the directive.\n * ${"words ".repeat(120)}\n */\n"use client";\nexport function defaultSummary() { return "x"; }\nexport const MAX_ROWS = 3;\nexport function Card() { return null; }\nexport function useThing() { return 1; }\nexport default function helper() { return 1; }\n`;

  it("catches the two live crashes: a server page calling a helper from a use client file", () => {
    const root = tree({
      "app/admin/page.tsx": `import { defaultSummary } from "./task-default";\nexport default function Page() { return defaultSummary(); }\n`,
      "app/admin/task-default.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(root)).toEqual(["app/admin/page.tsx imports defaultSummary from app/admin/task-default.tsx"]);
  });

  it("catches it outside src/app: a plain lib file a server page reaches", () => {
    const root = tree({
      "app/page.tsx": `import { load } from "@/lib/load";\nexport default async function Page() { return load(); }\n`,
      "lib/load.ts": `import { Card, repeatTag as tag } from "@/components/kit";\nexport const load = () => [Card, tag()];\n`,
      "components/kit.tsx": `"use client";\nexport const repeatTag = () => "r";\nexport const Card = () => null;\n`,
    });
    expect(serverCallsIntoClient(root)).toEqual(["lib/load.ts imports tag from components/kit.tsx"]);
  });

  it("catches a use server file, a constant, a default import, import * as, and a name passed on by an index file", () => {
    const root = tree({
      "lib/save-actions.ts": `"use server";\nimport Thing, { MAX_ROWS } from "@/components/c";\nexport async function save() { return [Thing, MAX_ROWS]; }\n`,
      "lib/other-actions.ts": `"use server";\nimport helper from "@/components/c";\nimport * as kit from "@/components/c";\nexport async function go() { return [helper(), kit.defaultSummary(), <kit.Card />]; }\n`,
      "app/api/x/route.ts": `import { defaultSummary, Card } from "@/components";\nimport { viaStar } from "@/components/star";\nexport const GET = () => [defaultSummary(), Card, viaStar()];\n`,
      "components/index.ts": `export { defaultSummary, Card } from "./c";\n`,
      "components/star/index.ts": `export * from "./plain";\nexport * from "./client";\n`,
      "components/star/plain.ts": `export const other = 1;\n`,
      "components/star/client.tsx": `"use client";\nexport function viaStar() { return 1; }\n`,
      "components/c.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(root)).toEqual([
      "app/api/x/route.ts imports defaultSummary from components/c.tsx",
      "app/api/x/route.ts imports viaStar from components/star/client.tsx",
      "lib/other-actions.ts imports helper from components/c.tsx",
      "lib/other-actions.ts imports kit.defaultSummary from components/c.tsx",
      "lib/save-actions.ts imports MAX_ROWS from components/c.tsx",
    ]);
  });

  it("stays quiet on everything that is allowed", () => {
    const root = tree({
      // A server page may render components, pass hooks along, take types, and import a client file for its side.
      "app/page.tsx": `import Thing, { Card, useThing, type Props } from "@/components/c";\nimport type { defaultSummary } from "@/components/c";\nimport * as kit from "@/components/c";\nimport "@/components/c";\nimport { plain } from "@/lib/plain";\nexport default function Page() { return [<Thing />, <Card />, <kit.Card />, useThing, plain()]; }\n`,
      "lib/plain.ts": `export const plain = () => 1;\n`,
      // A plain file with no directive that only client files import runs in the browser, not on the server.
      "components/scenes/data.ts": `import { defaultSummary, MAX_ROWS } from "@/components/c";\nexport const data = [defaultSummary(), MAX_ROWS];\n`,
      "components/scenes/scene.tsx": `"use client";\nimport { data } from "./data";\nimport { defaultSummary } from "@/components/c";\nexport const Scene = () => [data, defaultSummary()];\n`,
      "app/scene/page.tsx": `import { Scene } from "@/components/scenes/scene";\nexport default function Page() { return <Scene />; }\n`,
      // Mentions inside comments and tests do not count.
      "app/notes.ts": `// import { defaultSummary } from "@/components/c";\n/* import { MAX_ROWS } from "@/components/c"; */\nexport const n = 1;\n`,
      "app/page.test.tsx": `import { defaultSummary } from "@/components/c";\nexport const t = defaultSummary();\n`,
      "components/c.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(root)).toEqual([]);
  });
});
