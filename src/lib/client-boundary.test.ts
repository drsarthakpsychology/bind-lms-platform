import { afterAll, describe, expect, it } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, normalize, sep } from "node:path";
import { stripComments } from "./strip-comments";

/**
 * A server file cannot use a plain value that lives in a "use client" file:
 * the page loads, then fails with "Attempted to call x() from the server".
 * Unit tests do not see this (they import the function directly), so it reached
 * the live site twice (the course editor and the Clinic overview, Dec 2026).
 *
 * This test reads all of src. It first works out which files run on the server:
 * the route files under src/app (page, layout, route, loading and the like)
 * without "use client", every "use server" file, the proxy and instrumentation,
 * and every plain file those import, also through `await import("...")`
 * (followed until a "use client" file, where the server stops). A plain file
 * that only client files import is not a server file, wherever it lives, so it
 * is never flagged.
 *
 * It fails when a server file takes a helper (lower-case name that is not a
 * hook) or a constant (CAPS_WITH_UNDERSCORE) from a "use client" file: by name
 * (the name in the client file counts, whatever it is renamed to), by default
 * import (the name the client file gives its default export counts), through `import * as`, through `await import("...")`, or through a
 * plain index file that passes the name on. Components (Upper case) and hooks are fine to import; a
 * server file only renders or passes them. Move such a helper to a plain file
 * both sides can import.
 */

const SRC = join(process.cwd(), "src");

type Statement = { kind: "import" | "export" | "dynamic"; typeOnly: boolean; clause: string; spec: string; index?: number };
type Name = { imported: string; local: string };

const IMPORT = /(?:^|\n)[ \t]*import\s+(type\s+)?((?:[\w$]+\s*,?\s*)?(?:\{[^}]*\}|\*\s+as\s+[\w$]+)?)\s*from\s*["']([^"']+)["']/g;
const REEXPORT = /(?:^|\n)[ \t]*export\s+(type\s+)?(\*(?:\s+as\s+[\w$]+)?|\{[^}]*\})\s*from\s*["']([^"']+)["']/g;
const SIDE_EFFECT = /(?:^|\n)[ \t]*import\s*["']([^"']+)["']/g;
/** The file names Next reads as part of a route. Only these start on the server by themselves. */
const ROUTE_FILE = /^(?:page|layout|route|loading|template|default|not-found|forbidden|unauthorized|error|global-error|sitemap|robots|manifest|icon|apple-icon|opengraph-image|twitter-image)\.tsx?$/;
const DYNAMIC = /\bimport\(\s*["']([^"']+)["']\s*\)/g;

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

/**
 * The names a file takes from one `import("...")`, by how the result is used:
 *   const { a, b: c } = await import("x")      a, b
 *   const kit = await import("x")              the whole module, as kit
 *   (await import("x")).a                      a
 *   import("x").then(({ a }) => ...)           a
 *   import("x").then((kit) => kit.a)           the whole module, as kit
 */
function dynamicNames(src: string, at: number): Name[] {
  const before = src.slice(Math.max(0, at - 400), at);
  const call = /^import\(\s*["'][^"']+["']\s*\)/.exec(src.slice(at));
  const after = src.slice(at + (call ? call[0].length : 0), at + 400);
  const destructured = (inner: string): Name[] =>
    inner
      .split(",")
      .map((raw) => raw.trim())
      .filter((part) => part && !part.startsWith("..."))
      .map((part) => {
        const [imported, local] = part.split(/\s*:\s*/);
        return { imported: imported.trim(), local: (local ?? imported).replace(/\s*=.*$/, "").trim() };
      });

  const then = /^\s*\.then\(\s*(?:async\s*)?\(?\s*(?:\{([^}]*)\}|([\w$]+))/.exec(after);
  if (then) return then[1] !== undefined ? destructured(then[1]) : [{ imported: "*", local: then[2] }];
  const member = /^\s*\)\s*\.\s*([A-Za-z_$][\w$]*)/.exec(after);
  if (member && /\(\s*await\s*$/.test(before)) return [{ imported: member[1], local: member[1] }];
  const bound = /(?:const|let|var)\s+(?:\{([^}]*)\}|([\w$]+))\s*(?::[^=]+)?=\s*(?:\(\s*)?await\s*$/.exec(before);
  if (bound) return bound[1] !== undefined ? destructured(bound[1]) : [{ imported: "*", local: bound[2] }];
  return [];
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
    for (const m of s.matchAll(DYNAMIC)) out.push({ kind: "dynamic", typeOnly: false, clause: "", spec: m[1], index: m.index });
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
  const isRouteFile = (f: string) => f.startsWith(appDir) && ROUTE_FILE.test(f.slice(f.lastIndexOf(sep) + 1));
  const queue = all.filter((f) => !isClient(f) && (isRouteFile(f) || directive(f) === "server" || rootEntries.has(f)));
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
  const esc = (name: string) => name.replace(/\$/g, "\\$");
  /** The file a name really lives in and its name there, following plain index files that pass it on (also renamed, also to or from `default`). */
  const origin = (file: string, name: string, depth = 0): { file: string; name: string } => {
    if (isClient(file) || depth > 8) return { file, name };
    let viaStar: { file: string; name: string } | null = null;
    for (const st of parse(file)) {
      if (st.kind !== "export" || st.typeOnly) continue;
      const target = resolve(file, st.spec);
      if (!target) continue;
      if (st.clause.trim() === "*") {
        if (name === "default") continue; // export * never passes a default on
        const from = origin(target, name, depth + 1);
        const declares = new RegExp(`export\\s+(?:async\\s+)?(?:function\\*?|const|let|var|class)\\s+${esc(from.name)}\\b|export\\s*\\{[^}]*\\b${esc(from.name)}\\b[^}]*\\}`);
        if (declares.test(read(from.file))) viaStar = from;
        continue;
      }
      for (const n of namesIn(st.clause)) if (n.local === name && n.imported !== "*") return origin(target, n.imported, depth + 1);
    }
    return viaStar ?? { file, name };
  };

  /** The name a file gives its default export, or null when it has none to go by (`export default () => ...`, `memo(X)`). */
  const defaultName = (file: string): string | null => {
    const src = read(file);
    const declared = /export\s+default\s+(?:async\s+)?(?:function\*?|class)\s+([\w$]+)/.exec(src);
    if (declared) return declared[1];
    const named = /export\s+default\s+([\w$]+)\s*;?[ \t]*(?:\n|$)/.exec(src);
    if (named && !/^(?:function|async|class|new|await|null|true|false)$/.test(named[1])) return named[1];
    const listed = /export\s*\{[^}]*?([\w$]+)\s+as\s+default\b[^}]*\}(?!\s*from)/.exec(src);
    return listed ? listed[1] : null;
  };

  const rel = (file: string) => file.slice(root.length + 1).split(sep).join("/");
  const hits: string[] = [];
  /** The first plain value taken off a whole-module name: `kit.helper`, or `const { helper } = kit`. */
  const memberOf = (file: string, local: string) => {
    const src = read(file);
    const dotted = [...src.matchAll(new RegExp(`(?<![\\w$.])${esc(local)}\\.([A-Za-z_$][\\w$]*)`, "g"))].map((m) => m[1]);
    const unpacked = [...src.matchAll(new RegExp(`(?:const|let|var)\\s*\\{([^}]*)\\}\\s*=\\s*${esc(local)}(?![\\w$.(])`, "g"))].flatMap((m) =>
      m[1]
        .split(",")
        .map((part) => part.trim().split(/\s*[:=]\s*/)[0])
        .filter((part) => part && !part.startsWith("...")),
    );
    return [...dotted, ...unpacked].find(isPlainValue);
  };

  for (const file of server) {
    for (const st of parse(file)) {
      if (st.typeOnly) continue;
      const target = resolve(file, st.spec);
      if (!target) continue;
      let names: Name[];
      if (st.kind === "import" && st.clause) names = namesIn(st.clause);
      else if (st.kind === "dynamic") names = dynamicNames(read(file), st.index ?? 0);
      else continue;
      for (const n of names) {
        if (n.imported === "*") {
          if (!isClient(target)) continue;
          const used = memberOf(file, n.local);
          if (used) hits.push(`${rel(file)} imports ${n.local}.${used} from ${rel(target)}`);
          continue;
        }
        // The name in the client file decides, whatever the server file or an index file calls it.
        // A default export goes by the name its own file gives it, or by the local name when it has none.
        const home = origin(target, n.imported);
        if (!isClient(home.file)) continue;
        const real = home.name === "default" ? (defaultName(home.file) ?? n.local) : home.name;
        if (isPlainValue(real)) hits.push(`${rel(file)} imports ${real === n.local ? real : `${real} (as ${n.local})`} from ${rel(home.file)}`);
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
    expect(serverCallsIntoClient(root)).toEqual(["lib/load.ts imports repeatTag (as tag) from components/kit.tsx"]);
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
      "lib/save-actions.ts imports helper (as Thing) from components/c.tsx",
    ]);
  });

  it("a renamed import goes by its name in the client file", () => {
    const root = tree({
      "app/page.tsx": `import { makeLabel as Label, Card as card } from "@/components/c2";\nexport default function Page() { return [Label(), card]; }\n`,
      "components/c2.tsx": `"use client";\nexport const makeLabel = () => "l";\nexport const Card = () => null;\n`,
    });
    expect(serverCallsIntoClient(root)).toEqual(["app/page.tsx imports makeLabel (as Label) from components/c2.tsx"]);
  });

  it("a default-export helper is caught under any local name, also through an index file", () => {
    const root = tree({
      "app/a/page.tsx": `import Label from "@/components/label";\nexport default function Page() { return Label(); }\n`,
      "app/b/page.tsx": `import Label from "@/components";\nimport { Tag } from "@/components";\nexport default function Page() { return [Label(), Tag()]; }\n`,
      "app/c/page.tsx": `import Fmt from "@/components/fmt";\nimport Listed from "@/components/listed";\nexport default function Page() { return [Fmt(), Listed()]; }\n`,
      "components/index.ts": `export { makeLabel as default } from "./named";\nexport { default as Tag } from "./label";\n`,
      "components/label.tsx": `"use client";\nexport default function makeLabel() { return "l"; }\n`,
      "components/named.tsx": `"use client";\nexport const makeLabel = () => "l";\n`,
      "components/fmt.tsx": `"use client";\nconst formatDay = () => "d";\nexport default formatDay;\n`,
      "components/listed.tsx": `"use client";\nfunction listAll() { return []; }\nexport { listAll as default };\n`,
    });
    expect(serverCallsIntoClient(root)).toEqual([
      "app/a/page.tsx imports makeLabel (as Label) from components/label.tsx",
      "app/b/page.tsx imports makeLabel (as Label) from components/named.tsx",
      "app/b/page.tsx imports makeLabel (as Tag) from components/label.tsx",
      "app/c/page.tsx imports formatDay (as Fmt) from components/fmt.tsx",
      "app/c/page.tsx imports listAll (as Listed) from components/listed.tsx",
    ]);
  });

  it("a whole module taken with await import and unpacked on a later line is checked", () => {
    const root = tree({
      "app/page.tsx": `export default async function Page() {\n  const mod = await import("@/components/c");\n  const { defaultSummary, Card } = mod;\n  return [defaultSummary(), Card];\n}\n`,
      "app/b/page.tsx": `import * as kit from "@/components/c";\nexport default function Page() {\n  const { MAX_ROWS: rows, Card } = kit;\n  return [rows, Card];\n}\n`,
      "components/c.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(root)).toEqual(["app/b/page.tsx imports kit.MAX_ROWS from components/c.tsx", "app/page.tsx imports mod.defaultSummary from components/c.tsx"]);
  });

  it("checks names taken from await import, in every shape", () => {
    const root = tree({
      "app/a/page.tsx": `export default async function Page() {\n  const { defaultSummary, Card, MAX_ROWS: rows } = await import("@/components/c");\n  return [defaultSummary(), Card, rows];\n}\n`,
      "app/b/page.tsx": `export default async function Page() {\n  const kit = await import("@/components/c");\n  return [kit.defaultSummary(), <kit.Card />];\n}\n`,
      "app/c/page.tsx": `export default async function Page() {\n  return (await import("@/components/c")).defaultSummary();\n}\n`,
      "app/d/page.tsx": `export default async function Page() {\n  const a = await import("@/components/c").then(({ defaultSummary }) => defaultSummary());\n  const b = await import("@/components/c").then((m) => m.MAX_ROWS);\n  return [a, b];\n}\n`,
      // Allowed: a component taken lazily, and a plain file loaded lazily.
      "app/e/page.tsx": `import dynamic from "next/dynamic";\nconst Lazy = dynamic(() => import("@/components/c").then((m) => m.Card));\nexport default async function Page() {\n  const { plain } = await import("@/lib/plain");\n  const { Card } = await import("@/components/c");\n  return [<Lazy />, <Card />, plain()];\n}\n`,
      "lib/plain.ts": `export const plain = () => 1;\n`,
      "components/c.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(root)).toEqual([
      "app/a/page.tsx imports MAX_ROWS (as rows) from components/c.tsx",
      "app/a/page.tsx imports defaultSummary from components/c.tsx",
      "app/b/page.tsx imports kit.defaultSummary from components/c.tsx",
      "app/c/page.tsx imports defaultSummary from components/c.tsx",
      "app/d/page.tsx imports defaultSummary from components/c.tsx",
      "app/d/page.tsx imports m.MAX_ROWS from components/c.tsx",
    ]);
  });

  it("a comment sign inside a string, template text or a regular expression hides nothing", () => {
    const root = tree({
      "app/page.tsx": `const GLOB = "files/*";\nconst also = \`docs/* \${"x/*"} more/*\`;\nconst re = /[/*]+\\/*/;\nconst half = 4 / 2; // a /* that opens nothing\nimport { defaultSummary } from "@/components/c";\n/** A real comment. */\nexport default function Page() { return [GLOB, also, re, half, defaultSummary()]; }\n`,
      "components/c.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(root)).toEqual(["app/page.tsx imports defaultSummary from components/c.tsx"]);
    expect(stripComments(`a = "x/*"; /* gone */ b = 'y//'; // gone\nc = \`z/* \${d /* gone */} //\`; e = /\\/\\*/; f`)).toBe(`a = "x/*";   b = 'y//'; \nc = \`z/* \${d  } //\`; e = /\\/\\*/; f`);
  });

  it("a plain file under src/app that only client files import is not a server file", () => {
    const root = tree({
      "app/tool/page.tsx": `import { Tool } from "./tool";\nexport default function Page() { return <Tool />; }\n`,
      "app/tool/tool.tsx": `"use client";\nimport { rows } from "./tool-data";\nexport const Tool = () => rows;\n`,
      "app/tool/tool-data.ts": `import { defaultSummary, MAX_ROWS } from "@/components/c";\nexport const rows = [defaultSummary(), MAX_ROWS];\n`,
      "components/c.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(root)).toEqual([]);
    // The same plain file is a server file the moment a page imports it.
    const reached = tree({
      "app/tool/page.tsx": `import { rows } from "./tool-data";\nexport default function Page() { return rows; }\n`,
      "app/tool/tool-data.ts": `import { defaultSummary } from "@/components/c";\nexport const rows = [defaultSummary()];\n`,
      "components/c.tsx": CLIENT,
    });
    expect(serverCallsIntoClient(reached)).toEqual(["app/tool/tool-data.ts imports defaultSummary from components/c.tsx"]);
  });

  it("stays quiet on everything that is allowed", () => {
    const root = tree({
      // A server page may render components, pass hooks along, take types, and import a client file for its side.
      "app/page.tsx": `import Thing from "@/components/thing";\nimport Arrow from "@/components/arrow";\nimport { Card, useThing, type Props } from "@/components/c";\nimport type { defaultSummary } from "@/components/c";\nimport * as kit from "@/components/c";\nimport "@/components/c";\nimport { plain } from "@/lib/plain";\nexport default function Page() { const { Card: Again } = kit; return [<Thing />, <Arrow />, <Card />, <Again />, <kit.Card />, useThing, plain()]; }\n`,
      "lib/plain.ts": `export const plain = () => 1;\n`,
      "components/thing.tsx": `"use client";\nexport default function Thing() { return null; }\n`,
      "components/arrow.tsx": `"use client";\nconst Arrow = () => null;\nexport default Arrow;\n`,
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
