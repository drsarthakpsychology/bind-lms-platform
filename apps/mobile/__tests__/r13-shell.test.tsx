import * as fs from "node:fs";
import * as path from "node:path";

/**
 * Plan 02, start-up shell. The root layout cannot boot under jest (fonts and
 * the native splash), so this reads its source: the parts that follow every
 * navigation are leaves that render nothing, and the navigator with its screen
 * options is memoised apart from the shell.
 */
const src = fs.readFileSync(path.join(__dirname, "..", "app", "_layout.tsx"), "utf8");
const body = (name: string): string => {
  const start = src.indexOf(`function ${name}(`);
  expect(start).toBeGreaterThan(-1);
  const next = src.indexOf("\nfunction ", start + 10);
  const nextConst = src.indexOf("\nconst ", start + 10);
  const ends = [next, nextConst, src.indexOf("\nexport ", start + 10)].filter((i) => i > 0);
  return src.slice(start, Math.min(...ends));
};

describe("root shell", () => {
  it("the shell itself does not follow every navigation", () => {
    const shell = body("Shell");
    expect(shell).not.toMatch(/useSegments\(|usePathname\(|useGlobalSearchParams\(/);
    expect(shell).not.toMatch(/useGuard\(/);
    expect(shell).toMatch(/<Guard ready \/>/);
    expect(shell).toMatch(/<Crumb \/>/);
    expect(shell).toMatch(/<TopGroup onTop=\{setTop\} \/>/);
  });

  it("the navigator and its screen options are memoised apart from the shell", () => {
    expect(src).toMatch(/const Navigator = React\.memo\(function Navigator\(\)/);
    expect(body("Shell")).toMatch(/<Navigator \/>/);
    expect(body("Shell")).not.toMatch(/<Stack /);
  });
});
