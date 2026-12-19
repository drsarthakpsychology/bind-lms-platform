import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The phone app keeps its own copy of the app API contract
 * (apps/mobile/src/api/contract.ts, copied from src/lib/app-api/contract.ts).
 * Nothing compared the two, and they drifted: the server gained a save kind and
 * push fields the app's copy never got, and the app gained a field the server's
 * copy lacks.
 *
 * This test compares the two files type by type (comments and spacing do not
 * count) and fails on any difference that is not in KNOWN below. A type in
 * KNOWN passes only while both sides still read exactly as written there, or
 * once the two copies agree again. So new drift always fails, and fixing an old
 * one never does. When a KNOWN entry is fixed, delete it.
 *
 * To fix a failure: make the same change in both files.
 */

const SERVER = "src/lib/app-api/contract.ts";
const APP = "apps/mobile/src/api/contract.ts";

const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

/** Every top-level declaration of a contract file, by name, with comments removed and spacing flattened. */
export function declarations(source: string): Map<string, string> {
  const out = new Map<string, string>();
  const parts = stripComments(source).split(/\n(?=(?:export\s+)?(?:declare\s+)?(?:type|interface|const|function|enum|class|import)\b)/);
  for (const part of parts) {
    const body = part.replace(/\s+/g, " ").trim();
    if (!body) continue;
    const m = /^(?:export\s+)?(?:declare\s+)?(?:type|interface|const|function|enum|class)\s+([\w$]+)/.exec(body);
    const name = m ? m[1] : `(other) ${body.slice(0, 60)}`;
    out.set(name, out.has(name) ? `${out.get(name)} ${body}` : body);
  }
  return out;
}

export type Drift = { name: string; server: string | null; app: string | null };

export function drift(server: string, app: string): Drift[] {
  const a = declarations(server);
  const b = declarations(app);
  const out: Drift[] = [];
  for (const name of new Set([...a.keys(), ...b.keys()])) {
    const s = a.get(name) ?? null;
    const p = b.get(name) ?? null;
    if (s !== p) out.push({ name, server: s, app: p });
  }
  return out.sort((x, y) => x.name.localeCompare(y.name));
}

/** The differences on 19 Dec 2026, exactly as they stood. null: the type is missing on that side. */
const KNOWN: Drift[] = [
  // Server ahead: the app's copy has no admin notice kinds and no admin fields on a push.
  { name: "AdminAlertKind", server: `export type AdminAlertKind = "session_not_tracked";`, app: null },
  { name: "AdminPushKind", server: `export type AdminPushKind = "new_doubt" | "new_enquiry" | "falling_behind";`, app: null },
  {
    name: "PushData",
    server: `export type PushData = { notificationId: string; type: string; target: AppTarget; admin?: AdminPushKind | AdminAlertKind; id?: string | null; };`,
    app: `export type PushData = { notificationId: string; type: string; target: AppTarget };`,
  },
  // App ahead: the server's copy does not list the opening state of the dopamine pathways figure.
  {
    name: "PathwaysData",
    server: `export type PathwaysData = { system: "dopamine"; title?: Inline; caption?: Inline };`,
    app: `export type PathwaysData = { system: "dopamine"; title?: Inline; caption?: Inline; start?: "none" | "d2" | "d2-2a" | "partial" };`,
  },
  // Server ahead: the app's copy does not know the "practice" save kind.
  {
    name: "SaveKind",
    server: `export type SaveKind = "progress" | "complete" | "learn" | "history" | "events" | "practice";`,
    app: `export type SaveKind = "progress" | "complete" | "learn" | "history" | "events";`,
  },
];

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");

describe("the app's copy of the API contract matches the server's", () => {
  it("has no new differences", () => {
    const known = new Map(KNOWN.map((k) => [k.name, k]));
    const fresh = drift(read(SERVER), read(APP)).filter((d) => {
      const k = known.get(d.name);
      return !(k && k.server === d.server && k.app === d.app);
    });
    expect(fresh, `${SERVER} and ${APP} must change together`).toEqual([]);
  });

  it("reads both files in full", () => {
    expect(declarations(read(SERVER)).size).toBeGreaterThan(350);
    expect(declarations(read(APP)).size).toBeGreaterThan(350);
  });

  it("sees a changed field, a missing type and an extra type, and ignores comments and spacing", () => {
    const base = `/** Note. */\nexport type A = { a: string };\n// why\nexport type B = "x" | "y";\nexport const V = 1;\n`;
    expect(drift(base, `export type A = {\n  a: string;\n};\nexport type B = "x" | "y"; // same\n\nexport const V = 1;\n`.replace("a: string;\n}", "a: string }"))).toEqual([]);
    expect(drift(base, base.replace(`"x" | "y"`, `"x"`)).map((d) => d.name)).toEqual(["B"]);
    expect(drift(base, base.replace("export const V = 1;\n", ""))).toEqual([{ name: "V", server: "export const V = 1;", app: null }]);
    expect(drift(base, `${base}export type C = number;\n`)).toEqual([{ name: "C", server: null, app: "export type C = number;" }]);
  });

  it("a known difference that changes again counts as new", () => {
    const k = KNOWN.find((x) => x.name === "SaveKind")!;
    const moved = drift(`${k.server!.replace(`"practice"`, `"practice" | "notes"`)}\n`, `${k.app}\n`);
    expect(moved).toHaveLength(1);
    expect(moved[0].server).not.toBe(k.server);
  });
});
