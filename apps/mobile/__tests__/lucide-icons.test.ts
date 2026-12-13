/**
 * Icons load one file each (plugins/babel-lucide-icons.js).
 * - every icon name the app imports resolves to a real icon file,
 * - after the rewrite no value import of the package root is left, so the
 *   whole icon set (about 2,300 files) never loads at start.
 */
import fs from "fs";
import path from "path";
import { parse } from "@babel/parser";
import { transformSync } from "@babel/core";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const plugin = require("../plugins/babel-lucide-icons");

const ROOT = path.join(__dirname, "..");
const PKG = "lucide-react-native";
const iconsDir = path.join(path.dirname(require.resolve(PKG)), "icons");
const esmIconsDir = path.join(path.dirname(require.resolve(PKG)), "..", "esm", "icons");

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "node_modules") sourceFiles(p, out);
    } else if (/\.(tsx?|jsx?)$/.test(e.name)) {
      const text = fs.readFileSync(p, "utf8");
      if (text.includes(PKG)) out.push(p);
    }
  }
  return out;
}

const files = [...sourceFiles(path.join(ROOT, "src")), ...sourceFiles(path.join(ROOT, "app"))];

type Ast = ReturnType<typeof parse>;
const parseFile = (code: string): Ast =>
  parse(code, { sourceType: "module", plugins: ["typescript", "jsx"] });

function rootValueImports(ast: Ast): string[] {
  const names: string[] = [];
  for (const n of ast.program.body) {
    if (n.type === "ImportDeclaration" && n.source.value === PKG && n.importKind !== "type") {
      for (const s of n.specifiers) {
        if (s.type === "ImportSpecifier" && s.importKind === "type") continue;
        names.push(s.type === "ImportSpecifier" ? (s.imported.type === "Identifier" ? s.imported.name : s.imported.value) : s.type);
      }
    }
    if ((n.type === "ExportNamedDeclaration" || n.type === "ExportAllDeclaration") && n.source?.value === PKG) {
      names.push(`re-export in ${n.type}`);
    }
  }
  return names;
}

describe("icons load one file each", () => {
  it("finds the app's icon imports", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it("every imported icon name resolves to a real icon file", () => {
    const table: Map<string, string> = plugin.iconTable();
    const missing: string[] = [];
    let count = 0;
    for (const f of files) {
      for (const name of rootValueImports(parseFile(fs.readFileSync(f, "utf8")))) {
        count += 1;
        const file = table.get(name);
        if (
          !file ||
          !fs.existsSync(path.join(iconsDir, `${file}.js`)) ||
          !fs.existsSync(path.join(esmIconsDir, `${file}.mjs`))
        ) {
          missing.push(`${path.relative(ROOT, f)}: ${name}`);
        }
      }
    }
    expect(count).toBeGreaterThan(100);
    expect(missing).toEqual([]);
  });

  it("after the rewrite no file imports the package root", () => {
    const left: string[] = [];
    for (const f of files) {
      const out = transformSync(fs.readFileSync(f, "utf8"), {
        filename: f,
        babelrc: false,
        configFile: false,
        plugins: [plugin, [require.resolve("@babel/plugin-transform-typescript"), { isTSX: f.endsWith("x") }]],
      });
      const names = rootValueImports(parseFile(out?.code ?? ""));
      if (names.length) left.push(`${path.relative(ROOT, f)}: ${names.join(", ")}`);
    }
    expect(left).toEqual([]);
  });

  it("keeps aliases, type imports and non-icon names", () => {
    const out = transformSync(
      [
        'import { Check, X as XMark, AlertTriangle, type LucideProps } from "lucide-react-native";',
        'import type { LucideIcon } from "lucide-react-native";',
        'import { Icon, MoreHorizontal } from "lucide-react-native";',
        "export const all = [Check, XMark, AlertTriangle, Icon, MoreHorizontal];",
        "export type P = LucideProps | LucideIcon;",
      ].join("\n"),
      {
        filename: "case.tsx",
        babelrc: false,
        configFile: false,
        plugins: [plugin, [require.resolve("@babel/plugin-transform-typescript"), { isTSX: true }]],
      },
    )?.code;
    expect(out).toContain('import Check from "lucide-react-native/icons/check"');
    expect(out).toContain('import XMark from "lucide-react-native/icons/x"');
    expect(out).toMatch(/import AlertTriangle from "lucide-react-native\/icons\/[a-z-]+"/);
    expect(out).toMatch(/import MoreHorizontal from "lucide-react-native\/icons\/[a-z-]+"/);
    expect(out).toContain('import { Icon } from "lucide-react-native"');
    expect(out).not.toContain("LucideProps");
    expect(out).not.toContain("LucideIcon");
  });

  it("a rewritten icon is the same component the package exports", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const deep = require("lucide-react-native/icons/check").default;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const root = require("lucide-react-native").Check;
    expect(deep).toBe(root);
  });
});
