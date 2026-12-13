/**
 * Babel plugin: load only the icons the app uses.
 *
 * `import { Check, X as XMark } from "lucide-react-native"` becomes
 *   import Check from "lucide-react-native/icons/check";
 *   import XMark from "lucide-react-native/icons/x";
 *
 * Why: the package index re-exports every icon (about 2,300 files) and Metro
 * does not tree-shake, so one root import ran the whole set at start.
 *
 * The name to file table is read from the package's own index, so renamed
 * icons (AlertTriangle -> triangle-alert, MoreHorizontal -> more-horizontal)
 * resolve exactly as the package resolves them.
 *
 * Left alone (kept on the root import):
 * - `import type { ... }` and `type X` specifiers (TypeScript removes them),
 * - names that are not icons (Icon, createLucideIcon, LucideProvider, types),
 * - namespace and default imports.
 * A unit test (`__tests__/lucide-icons.test.ts`) fails if any value import of
 * the package root would survive, so a stray root import cannot slip back in.
 */
const fs = require("fs");
const path = require("path");

const PKG = "lucide-react-native";

let cached = null;

/** Exported name -> icon file name (without extension), from the package index. */
function iconTable() {
  if (cached) return cached;
  // `exports` hides package.json, so resolve the CommonJS entry and step to the ESM index.
  // Resolved from this file, so it finds apps/mobile/node_modules like the app does.
  const main = require.resolve(PKG);
  const index = path.join(path.dirname(main), "..", "esm", "lucide-react-native.mjs");
  const src = fs.readFileSync(index, "utf8");
  const table = new Map();
  const re = /export\s*\{([^}]*)\}\s*from\s*['"]\.\/icons\/([^'"]+)\.mjs['"]/g;
  let m;
  while ((m = re.exec(src))) {
    const file = m[2];
    for (const part of m[1].split(",")) {
      const am = /^\s*default\s+as\s+([A-Za-z0-9_$]+)\s*$/.exec(part);
      if (am) table.set(am[1], file);
    }
  }
  if (table.size < 1000) {
    throw new Error(`babel-lucide-icons: read only ${table.size} icons from ${index}; the package layout changed`);
  }
  cached = table;
  return table;
}

function plugin({ types: t }) {
  return {
    name: "lucide-icons",
    visitor: {
      ImportDeclaration(p) {
        const node = p.node;
        if (node.source.value !== PKG) return;
        if (node.importKind === "type" || node.importKind === "typeof") return;
        const table = iconTable();
        const keep = [];
        const deep = [];
        for (const s of node.specifiers) {
          if (s.type !== "ImportSpecifier" || s.importKind === "type" || s.importKind === "typeof") {
            keep.push(s);
            continue;
          }
          const name = s.imported.type === "StringLiteral" ? s.imported.value : s.imported.name;
          const file = table.get(name);
          if (!file) {
            keep.push(s);
            continue;
          }
          deep.push(
            t.importDeclaration(
              [t.importDefaultSpecifier(t.identifier(s.local.name))],
              t.stringLiteral(`${PKG}/icons/${file}`),
            ),
          );
        }
        if (deep.length === 0) return;
        if (keep.length > 0) {
          node.specifiers = keep;
          p.insertAfter(deep);
        } else {
          p.replaceWithMultiple(deep);
        }
      },
    },
  };
}

module.exports = plugin;
module.exports.iconTable = iconTable;
