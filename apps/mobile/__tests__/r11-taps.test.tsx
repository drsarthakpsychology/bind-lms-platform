import * as fs from "fs";
import * as path from "path";

/**
 * Round 11: a screen a student taps open goes through pushOnce, so a double tap opens one
 * screen. A bare router.push in a press handler fails here. Opening from a notification or
 * a redirect is not a tap and is the only place left on the list.
 */
const SRC = path.join(__dirname, "..", "src");
const NOT_A_TAP = new Set(["api/prefetch.ts", "push/index.ts", "motion/grow.tsx"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

describe("taps open a screen once", () => {
  it("no press handler calls router.push directly", () => {
    const bad: string[] = [];
    for (const file of walk(SRC)) {
      const rel = path.relative(SRC, file).split(path.sep).join("/");
      if (NOT_A_TAP.has(rel)) continue;
      fs.readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/\brouter\.push\(/.test(line)) bad.push(`${rel}:${i + 1}`);
        });
    }
    expect(bad).toEqual([]);
  });
});
